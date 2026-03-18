"""
Sample Detective — WhoSampled Scraper Microservice
FastAPI + BeautifulSoup4 + SQLite cache

Deploy on Railway:
  web: uvicorn main:app --host 0.0.0.0 --port $PORT
"""

import asyncio
import hashlib
import json
import logging
import os
import time
from typing import Optional

import aiosqlite
import httpx
from bs4 import BeautifulSoup
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Sample Detective Scraper", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

DB_PATH = os.getenv("DB_PATH", "cache.db")
CACHE_TTL_SECONDS = int(os.getenv("CACHE_TTL", str(24 * 3600)))  # 24h default
USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/120.0.0.0 Safari/537.36"
)

# ---- Models ----

class SampleRef(BaseModel):
    title: str
    artist: str
    year: Optional[int] = None
    element: str
    direction: str  # "sampled_from" | "sampled_by"


class ScrapeResult(BaseModel):
    title: str
    artist: str
    sampledFrom: list[SampleRef]
    sampledBy: list[SampleRef]
    producers: list[str]
    trivia: Optional[str] = None
    scrapedAt: float


# ---- Database ----

async def init_db():
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("""
            CREATE TABLE IF NOT EXISTS cache (
                key TEXT PRIMARY KEY,
                data TEXT NOT NULL,
                created_at REAL NOT NULL
            )
        """)
        await db.commit()


async def get_cached(key: str) -> Optional[dict]:
    async with aiosqlite.connect(DB_PATH) as db:
        async with db.execute(
            "SELECT data, created_at FROM cache WHERE key = ?", (key,)
        ) as cursor:
            row = await cursor.fetchone()
            if row:
                data, created_at = row
                if time.time() - created_at < CACHE_TTL_SECONDS:
                    return json.loads(data)
                # Expired — delete it
                await db.execute("DELETE FROM cache WHERE key = ?", (key,))
                await db.commit()
    return None


async def set_cached(key: str, data: dict):
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute(
            "INSERT OR REPLACE INTO cache (key, data, created_at) VALUES (?, ?, ?)",
            (key, json.dumps(data), time.time()),
        )
        await db.commit()


def make_cache_key(artist: str, title: str) -> str:
    raw = f"{artist.lower().strip()}|{title.lower().strip()}"
    return hashlib.md5(raw.encode()).hexdigest()


# ---- Scraping ----

def slugify(text: str) -> str:
    """Convert 'Kanye West' → 'Kanye-West' for WhoSampled URLs."""
    import re
    text = re.sub(r"[^\w\s-]", "", text)
    text = re.sub(r"\s+", "-", text.strip())
    return text


def parse_sample_list(soup: BeautifulSoup, direction: str) -> list[SampleRef]:
    """Parse sampled-from or sampled-by blocks from WhoSampled page."""
    refs = []

    # WhoSampled uses different class names; we look for .trackDetails sections
    section_id = "sampled-from" if direction == "sampled_from" else "sampled-by"
    container = soup.find("div", {"id": section_id}) or soup.find(
        "section", class_=lambda c: c and section_id.replace("-", "") in c.lower()
    )
    if not container:
        return refs

    items = container.find_all("div", class_="trackDetails") or \
            container.find_all("li", class_="sample-item")

    for item in items[:20]:  # cap at 20 results
        title_el = item.find("span", class_="trackName") or item.find("h3")
        artist_el = item.find("span", class_="trackArtist") or item.find("p", class_="artist")
        element_el = item.find("span", class_="sampleType") or item.find("div", class_="type")

        if not title_el:
            continue

        title = title_el.get_text(strip=True)
        artist = artist_el.get_text(strip=True) if artist_el else "Unknown"
        element = element_el.get_text(strip=True) if element_el else "Sample"

        # Normalise element names
        element_map = {
            "drums": "Drum Pattern",
            "drum break": "Drum Break",
            "bass": "Bass Line",
            "vocals": "Vocal/Hook",
            "hook": "Vocal/Hook",
            "melody": "Melody",
            "strings": "Strings",
            "horns": "Horns",
        }
        normalised = element.lower()
        for k, v in element_map.items():
            if k in normalised:
                element = v
                break

        refs.append(
            SampleRef(
                title=title,
                artist=artist,
                element=element,
                direction=direction,
            )
        )

    return refs


async def scrape_whosampled(artist: str, title: str) -> Optional[ScrapeResult]:
    url = f"https://www.whosampled.com/{slugify(artist)}/{slugify(title)}/"
    headers = {"User-Agent": USER_AGENT}

    try:
        async with httpx.AsyncClient(follow_redirects=True, timeout=15) as client:
            resp = await client.get(url, headers=headers)
            if resp.status_code == 404:
                return None
            if resp.status_code == 403:
                logger.warning("WhoSampled returned 403 — likely bot protection")
                return None
            resp.raise_for_status()
    except httpx.HTTPError as e:
        logger.error(f"HTTP error scraping {url}: {e}")
        return None

    soup = BeautifulSoup(resp.text, "html.parser")

    sampled_from = parse_sample_list(soup, "sampled_from")
    sampled_by = parse_sample_list(soup, "sampled_by")

    # Producers — look for "Produced by" text
    producers: list[str] = []
    for el in soup.find_all(string=lambda t: t and "Produced by" in t):
        parent = el.parent
        if parent:
            text = parent.get_text(strip=True).replace("Produced by", "").strip()
            if text:
                producers = [p.strip() for p in text.split(",") if p.strip()]
                break

    return ScrapeResult(
        title=title,
        artist=artist,
        sampledFrom=sampled_from,
        sampledBy=sampled_by,
        producers=producers,
        scrapedAt=time.time(),
    )


# ---- Endpoints ----

@app.on_event("startup")
async def startup():
    await init_db()
    logger.info("Sample Detective scraper started")


@app.get("/health")
async def health():
    return {"status": "ok", "service": "sample-detective-scraper"}


@app.get("/api/samples")
async def get_samples(
    artist: str = Query(..., description="Artist name"),
    song: str = Query(..., description="Song title"),
):
    """
    Fetch sample connections for a song.

    Returns the same SampleConnection shape used by the mobile app's
    local dataset so the frontend service can use it transparently.
    """
    cache_key = make_cache_key(artist, song)

    # Check cache first
    cached = await get_cached(cache_key)
    if cached:
        logger.info(f"Cache hit: {artist} - {song}")
        return cached

    logger.info(f"Scraping WhoSampled for: {artist} - {song}")
    result = await scrape_whosampled(artist, song)

    if result is None:
        raise HTTPException(
            status_code=404,
            detail=f"No data found for '{song}' by {artist} on WhoSampled",
        )

    response = result.dict()
    await set_cached(cache_key, response)
    return response


@app.delete("/cache")
async def clear_cache():
    """Clear the SQLite cache (admin use)."""
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("DELETE FROM cache")
        await db.commit()
    return {"message": "Cache cleared"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "8000")), reload=True)
