/** Format milliseconds → "3:42" */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/** "2005-09-27" → 2005 */
export function formatYear(dateStr: string): number {
  return parseInt(dateStr.slice(0, 4), 10);
}

/** Truncate a string to n chars with ellipsis */
export function truncate(str: string, n: number): string {
  return str.length > n ? str.slice(0, n - 1) + '…' : str;
}

/** Spotify key index → musical key name */
const KEY_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const MODE_NAMES = ['minor', 'major'];

export function formatKey(key: number, mode: number): string {
  if (key === -1) return 'Unknown';
  return `${KEY_NAMES[key]} ${MODE_NAMES[mode]}`;
}

/** 132.4 → "132 BPM" */
export function formatBpm(bpm: number): string {
  return `${Math.round(bpm)} BPM`;
}

/** Date → "Mar 15, 2025" */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** "2025-03-15T12:34:56Z" or Date → "Mar 15" */
export function formatShortDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** 0.82 → "82%" */
export function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

/** Capitalize first letter */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
