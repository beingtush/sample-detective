import { NormalizedGenre } from '@/types/cache';

const GENRE_MAP: Array<{ keywords: string[]; genre: NormalizedGenre }> = [
  { keywords: ['hip hop', 'hip-hop', 'rap', 'trap', 'boom bap', 'gangsta rap', 'conscious rap', 'dirty south', 'crunk', 'grime'], genre: 'hip-hop' },
  { keywords: ['electronic', 'house', 'techno', 'edm', 'drum and bass', 'dnb', 'dubstep', 'trance', 'ambient', 'idm', 'breakbeat', 'garage'], genre: 'electronic' },
  { keywords: ['soul', 'funk', 'r&b', 'rnb', 'motown', 'disco', 'neo-soul', 'neo soul', 'rhythm and blues', 'gospel'], genre: 'soul-funk' },
  { keywords: ['rock', 'alternative', 'punk', 'metal', 'indie', 'grunge', 'classic rock', 'hard rock', 'post-punk', 'new wave'], genre: 'rock' },
  { keywords: ['pop', 'synth-pop', 'synth pop', 'dance-pop', 'dance pop', 'electropop', 'art pop', 'teen pop', 'k-pop'], genre: 'pop' },
];

export function normalizeGenre(genre: string): NormalizedGenre {
  const lower = genre.toLowerCase().trim();
  if (!lower) return 'other';

  for (const { keywords, genre: normalized } of GENRE_MAP) {
    if (keywords.some((kw) => lower.includes(kw) || kw.includes(lower))) {
      return normalized;
    }
  }

  return 'other';
}
