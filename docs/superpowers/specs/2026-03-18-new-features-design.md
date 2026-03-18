# Sample Detective — New Features Design Spec

## Overview

Four-phase feature roadmap for Sample Detective's pre-launch and post-launch growth. Phases are sequenced by impact: content depth first (the core "wow"), then retention mechanics, then social features. Monetization is deferred until user base is established.

---

## Phase 1: Content Depth (Launch)

### 1.1 Live Scraper + Firestore Cache

**Goal:** Eliminate dead ends by fetching sample data on-demand instead of relying on an 80-song curated dataset.

**How it works:**
- Deploy the existing FastAPI scraper (`scraper/main.py`) to Railway or Render
- When a user views a song's detail screen, `services/samples.ts` hits the scraper API
- On success, cache the scraped result in Firestore at `samples/{spotifyId}`
- Subsequent lookups for the same song read from Firestore cache (instant)
- If the scraper is down or blocked, fall back to the local `assets/data/samples.json` dataset

**Firestore schema addition:**
```
samples/{spotifyId} → {
  title: string,
  artist: string,
  year: number,
  genre: string,
  normalizedGenre: "hip-hop" | "electronic" | "soul-funk" | "rock" | "pop" | "other",
  producers: string[],
  sampledFrom: CachedSampleRef[],
  sampledBy: CachedSampleRef[],
  trivia?: string,
  bpm?: number,
  key?: string,
  scrapedAt: Timestamp,
  source: "scraper" | "curated"
}

CachedSampleRef → {
  spotifyId: string,
  title: string,
  artist: string,
  year: number,
  albumArtUrl?: string,
  element: string,        // "synth", "vocal", "drums", "bass", "hook", etc.
  timestamp?: string,     // e.g. "0:32"
  confidence?: number     // 0-100
}
```

`CachedSampleRef` stores denormalized song metadata alongside the sample relationship data. This means cached reads do NOT require additional Spotify API calls to hydrate song info — the card can render immediately from cache. Spotify is only called for the focused song's full details (audio features, preview URL) and when the cache misses.

**Cache invalidation:** Re-scrape if `scrapedAt` is older than 30 days.

**No breaking changes:** The `services/samples.ts` interface already tries the scraper first and falls back to local data. The main work is deploying the scraper and adding the Firestore caching layer.

### 1.2 Vertical Story Scroll (Sample Tree)

**Goal:** Replace the flat "Sampled From / Sampled By" tab list with a visually compelling, scrollable sample chain.

**Design: Vertical Story Scroll**
- Full-width cards stacked vertically on the Song Detail screen
- Cards connected by glowing gradient ribbons labeled with sample type (synth, vocal, drum loop, chop, interpolation)
- Each card contains: album art thumbnail, song title, artist, year, waveform hint, inline play button
- The focused song (the one the user navigated to) is visually elevated with a highlighted border and larger card
- Color coding: amber/gold for origins (sampled from), green for descendants (sampled by), purple for the focused song

**Chain depth:** 2 levels deep by default. The user sees:
- Songs this track sampled (level 1) and what those songs sampled (level 2)
- Songs that sampled this track (level 1) and what sampled those (level 2)

**Data fetching strategy for 2-level chains:**
1. Fetch level-1 data: call `getSampleData(focusedSongId)` — returns direct `sampledFrom` and `sampledBy` connections
2. Fetch level-2 data: for each level-1 connection, call `getSampleData(connectionId)` in parallel (Promise.all)
3. Cap at 5 parallel level-2 fetches per direction (10 total max) to limit API calls. If a song has more than 5 connections in a direction, only the top 5 by confidence score get level-2 expansion; the rest show as leaf nodes with a "Tap to explore" indicator.
4. Level-2 results come from Firestore cache when available (instant), scraper on miss.
5. New hook: `useSampleChain(spotifyId)` orchestrates the two-phase fetch with loading states for level 1 and level 2 independently — level-1 cards appear first, level-2 cards animate in as they load.

**Interaction:**
- Tap any card to re-center the chain around that song (navigates to its Song Detail)
- "View Full Chain" button at the bottom opens an immersive full-screen mode
- Full-screen mode: same vertical scroll but with pinch-to-zoom and pan gestures for exploring large chains
- Back button / swipe-down to return to normal Song Detail view

**Replaces:** The current `SampleList` component with its "Sampled From" / "Sampled By" tabs. The new component handles both directions in a single unified scroll.

**Implementation notes:**
- New component: `components/song/SampleChain.tsx` (replaces `SampleList.tsx`)
- New component: `components/song/SampleChainNode.tsx` (replaces `SampleNode.tsx`)
- New component: `components/song/SampleChainRibbon.tsx` (connection ribbons)
- New screen: `app/song/chain/[id].tsx` (full-screen immersive view)
- Animations: React Native Reanimated 3 for card entrances (FadeInDown, staggered) and ribbon drawing

### 1.3 Genre/Era Browsing on Discover Tab

**Goal:** Give users a way to explore samples without a specific song in mind.

**Location:** New sections on the Discover tab (`app/(tabs)/index.tsx`), below the search bar and above the existing "Where to start" quick starters.

**UI elements:**
- **Genre cards row:** Horizontal scroll of tappable genre cards (Hip-Hop, Electronic, Soul/Funk, Rock, Pop). Each card has an icon and label.
- **Decade filter pills:** Row of toggleable pills (70s, 80s, 90s, 00s, 10s). Combinable with genre selection.
- **Results:** When a genre and/or decade is selected, show a list of top sampled songs matching the filter. Tapping a song navigates to Song Detail.

**Data source:** Queries against the Firestore `samples/` collection. As the scraper cache grows, genre/era browsing becomes richer. For launch, seed with data from the curated dataset.

**Genre normalization:** Free-form genre strings from Spotify/scraper are mapped to 5 browsable categories plus a catch-all:
- `"hip-hop"` — hip-hop, rap, trap, boom bap, etc.
- `"electronic"` — electronic, house, techno, EDM, drum and bass, etc.
- `"soul-funk"` — soul, funk, r&b, motown, disco, etc.
- `"rock"` — rock, punk, alternative, metal, indie, etc.
- `"pop"` — pop, synth-pop, dance-pop, etc.
- `"other"` — jazz, classical, reggae, country, etc. (shown in results but no dedicated card)

A `normalizeGenre(genre: string): NormalizedGenre` utility maps raw genre strings to these categories using keyword matching. The normalized value is stored as `normalizedGenre` on the Firestore cache document (see Section 1.1 schema).

**Firestore query:** Filter by `normalizedGenre` and `year` range. Composite index on `normalizedGenre + year` for performance.

---

## Phase 2: Engagement & Retention (Week 1–2 Post-Launch)

### 2.1 Daily Trivia Challenge

**Goal:** Give users a reason to open the app every day.

**Format:** Multiple choice — "Which of these 4 songs sampled [song]?" One question per day.

**Flow:**
1. User sees a trivia banner/card on the Discover tab (or top of Trending)
2. Taps to play — sees the question with 4 answer options
3. Selects an answer — correct/incorrect animation
4. Correct answer reveals a mini sample chain showing the connection
5. Streak counter displayed: "5 day streak!"

**Data:**
- Questions generated from the Firestore sample cache
- One correct answer (a real sample connection) + three plausible distractors (songs from similar genre/era)
- Daily question selected by a Firebase Cloud Function running on a cron schedule, stored in `content/dailyTrivia`

**Persistence:**
- Streak count and last-played date stored in `users/{uid}/profile`
- Anonymous users can play but streaks aren't persisted

**Firestore schema addition:**
```
content/dailyTrivia → {
  date: string (YYYY-MM-DD),
  questionSongId: string,
  questionSongTitle: string,
  correctAnswerId: string,
  correctAnswerTitle: string,
  distractors: { id: string, title: string, artist: string }[],
  sampleElement: string,
  triviaNote?: string
}

users/{uid}/profile → {
  ...existing fields,
  streak: number,
  lastTriviaDate: string (YYYY-MM-DD)
}
```

### 2.2 Personalized Recommendations

**Goal:** Surface interesting sample chains tailored to the user's taste.

**Location:** "For You" section on the Discover tab, visible to signed-in users with 3+ songs in their crate.

**Algorithm:**
1. Analyze genres, eras, and artists in the user's crate
2. Query Firestore for sample chains involving similar genres/artists the user hasn't explored
3. Rank by connection count (more connections = more interesting)
4. Show top 5-8 recommendations as a horizontal scroll of song cards

**Fallback:** Users with fewer than 3 crate items (or anonymous users) see "Popular Chains" instead — the most-viewed sample chains across all users.

**Computation:** Run client-side for MVP. If performance becomes an issue, move to a Cloud Function that pre-computes recommendations nightly.

### 2.3 Fresh Content Rotation

**Goal:** Keep the Trending tab feeling alive, not static.

**Changes to Trending tab:**

- **Sample of the Day:** Currently hardcoded in `trending.json`. Move to Firestore `content/daily` and rotate via Cloud Function or manual curation.
- **Weekly Staff Picks:** New section — curated collections grouped by theme. Examples: "Samples That Defined 90s Hip-Hop", "Electronic Music's Soul Roots", "The Amen Break Family Tree."
- **Stored in Firestore:**

```
content/daily → {
  date: string,
  songId: string,
  title: string,
  artist: string,
  trivia: string,
  albumArtUrl: string
}

content/weeklyPicks → {
  weekOf: string,
  title: string,
  description: string,
  songs: { songId: string, title: string, artist: string, albumArtUrl: string }[]
}
```

- The existing static `trending.json` data becomes the fallback if Firestore content isn't available yet.

---

## Phase 3: Community & Social (Month 1–2 Post-Launch)

### 3.1 Share Cards

**Goal:** Let users share discoveries outside the app, driving organic growth.

**Card design:**
- Single song format: album art (large), song title, artist, year, genre badge, sample connection count ("Connected to 12 samples")
- Dark theme matching the app's aesthetic with gradient accent colors
- Small "Discovered on Sample Detective" watermark at the bottom
- Deep link URL back to the song in the app

**Generation:** Render the card as a React Native view, capture as PNG using `react-native-view-shot` (or `expo-screen-capture`).

**Sharing:** Native share sheet via `expo-sharing` — supports iMessage, Instagram Stories, Twitter, etc.

**Entry point:** Share icon button on the Song Detail screen, in the SongHero component next to the existing play and crate buttons.

**New component:** `components/song/ShareCard.tsx` — the renderable card view (hidden off-screen, captured to image).

### 3.2 User Profiles & Follows

**Goal:** Build a social layer where users can discover each other's taste.

**Public profile:**
- Display name, avatar (from Google auth), bio (optional, editable)
- Public crate — list of saved songs visible to followers
- Stats: crate size, sample chains explored, daily streak

**Follow system:**
- Follow/unfollow button on other users' profiles
- Follower/following counts on profile
- Activity feed: see when followed users add songs to their crate

**Discovery:**
- "Popular Curators" section — users with the most followers or most active crates
- Searchable by display name

**Firestore schema additions:**
```
users/{uid}/profile → {
  ...existing fields,
  bio?: string,
  followerCount: number,
  followingCount: number,
  isPublic: boolean (default true)
}

users/{uid}/followers/{followerUid} → { followedAt: Timestamp }
users/{uid}/following/{followingUid} → { followedAt: Timestamp }

feed/{uid}/items/{itemId} → {
  type: "crate_add" | "streak_milestone",
  actorUid: string,
  actorName: string,
  songId?: string,
  songTitle?: string,
  timestamp: Timestamp
}
```

**Feed generation:** When a user adds to their crate, write a feed item to each follower's feed subcollection. Fan-out on write pattern. Acceptable at small scale; revisit if follower counts grow large.

**UI location:** Enhanced Profile tab for own profile. New screen `app/user/[uid].tsx` for viewing other profiles. Community/feed could live as a section on the Profile tab or become a 5th tab if warranted.

---

## What's Explicitly NOT in Scope

- **Monetization / freemium** — Deferred until user base is established
- **Collaborative crates** — Potential future social feature
- **Comments / reactions on samples** — Potential future engagement feature
- **Radial or orbital graph visualizations** — Story scroll is the chosen direction
- **Batch scraping / pre-populated database** — On-demand + cache for now
- **Side-by-side audio comparison** — Potential future content depth feature

---

## Technical Dependencies & Sequencing

1. **Scraper deployment (1.1) unblocks everything downstream.** Genre browsing, trivia, and recommendations all benefit from a growing Firestore sample cache. Deploy first.
2. **Firebase Cloud Functions** needed for Phase 2 (daily trivia generation, content rotation, optionally recommendation pre-computation). Set up the Functions project as part of Phase 2 work.
3. **User profiles schema (3.2)** extends the existing `users/{uid}/profile` document. The Phase 2 streak counter should be designed with the Phase 3 schema in mind to avoid migration.
4. **The Vertical Story Scroll (1.2)** is the largest UI change and the most complex component. It replaces core Song Detail functionality, so it needs careful testing.

---

## Phase Timeline

| Phase | Timing | Features |
|-------|--------|----------|
| 1 — Content Depth | Launch | Live scraper + cache, Story Scroll, Genre/Era browsing |
| 2 — Engagement | Week 1–2 post-launch | Daily trivia, Personalized recs, Fresh content rotation |
| 3 — Social | Month 1–2 post-launch | Share cards, User profiles & follows |
