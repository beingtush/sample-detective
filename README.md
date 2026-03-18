# Sample Detective

> **Shazam meets Wikipedia for music samples.** Search any song, uncover its DNA.

A React Native mobile app that lets you explore what any song sampled — and what songs have sampled it. Infinite rabbit holes, powered by Spotify.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native (Expo SDK 52) |
| Language | TypeScript |
| Navigation | Expo Router (file-based) |
| State | Zustand |
| Styling | NativeWind (Tailwind CSS) |
| Audio | expo-av (Spotify 30s previews) |
| Backend/Auth | Firebase (Firestore + Google Auth) |
| HTTP | Axios |
| Animations | React Native Reanimated 3 |
| Scraper | Python FastAPI + BeautifulSoup4 |

---

## Features

- **Search** any song via Spotify Web API
- **Explore** what songs a track sampled, and what songs sampled it
- **Play** 30-second Spotify preview clips with a persistent mini-player
- **Save** favorites to a personal "My Crate" (Firebase Firestore)
- **Sync** crate across devices via Google Auth
- **Trending** screen with curated lists (Most Sampled Ever, Deepest Rabbit Holes)
- **Recursive navigation** — tap any sample to explore its own sample chain

---

## Setup

### 1. Install dependencies

```bash
cd sample-detective
npm install
npx expo install
```

### 2. Configure environment variables

```bash
cp .env.example .env
# Fill in your Spotify and Firebase credentials
```

**Spotify:** Create an app at [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard). Use the Client Credentials flow (no user OAuth needed).

**Firebase:** Create a project at [console.firebase.google.com](https://console.firebase.google.com). Enable Google Auth and Firestore.

### 3. Run on your phone

```bash
npx expo start
# Scan QR code with Expo Go (Android/iOS)
```

---

## Project Structure

```
app/               Expo Router screens
  (tabs)/          Tab navigation (Discover, Trending, Crate, Profile)
  song/[id].tsx    Dynamic song detail screen
components/
  ui/              Reusable components (SearchBar, SongCard, AudioMiniPlayer)
  song/            Song-specific components (SongHero, SampleList, SampleNode)
  crate/           CrateItem component
services/          API integrations (Spotify, Firebase, Audio)
stores/            Zustand state (search, player, crate, auth)
hooks/             useDebounce, useAudioPlayer, useSampleData
assets/data/       Local JSON sample dataset (80 songs, 10 sample chains)
scraper/           Python FastAPI microservice (Week 6 stretch goal)
```

---

## Sample Dataset

The local dataset (`assets/data/samples.json`) contains **80 curated songs** with fully bidirectional sample connections, including:

- **Chain 1:** Edwin Birdsong → Daft Punk → Kanye West
- **Chain 2:** Isley Brothers → Ice Cube / Notorious B.I.G.
- **Chain 3:** Bob James → Pete Rock & CL Smooth / Eric B. & Rakim
- **Chain 4:** James Brown → Public Enemy / LL Cool J / Dr. Dre
- **Chain 5:** Curtis Mayfield / Stevie Wonder → Coolio / Kanye West
- **Chain 6:** The Charmels → Wu-Tang Clan
- **Chain 7:** Skull Snaps / Ray Charles / Michael McDonald → Nas / Kanye / Warren G
- **Chain 8:** Dido → Eminem
- **Chain 9:** Led Zeppelin → Beastie Boys
- **Chain 10:** George Clinton / Roy Ayers / Mtume → Snoop / Dr. Dre / Biggie

---

## Scraper Microservice (Stretch Goal)

A FastAPI microservice in `/scraper` that scrapes WhoSampled and returns live sample data.

```bash
cd scraper
pip install -r requirements.txt
uvicorn main:app --reload
# GET /api/samples?artist=Kanye+West&song=Stronger
```

**Deploy to Railway:**
```bash
# railway.json is pre-configured — just connect your repo
```

---

## Build for sharing

```bash
eas build --platform android --profile preview
```

---

## Portfolio Talking Points

1. Multi-API orchestration (Spotify + Firebase + custom scraper)
2. Real-time audio playback with global state across screens
3. Recursive navigation — infinite exploration pattern
4. Clean architecture: screens → components → stores → services
5. TypeScript throughout with strict mode
