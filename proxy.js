// Simple Spotify API proxy — runs on your PC, app calls this instead of Spotify directly.
// Loads .env manually since plain Node doesn't auto-load it like Expo does.
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

// ---- Load .env manually ----
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    process.env[key] = val;
  }
  console.log('[proxy] Loaded .env');
} else {
  console.error('[proxy] WARNING: .env not found at', envPath);
}

const PORT = 3001;
// Support both prefixed and non-prefixed env var names
const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID || process.env.EXPO_PUBLIC_SPOTIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET || process.env.EXPO_PUBLIC_SPOTIFY_CLIENT_SECRET;

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('[proxy] FATAL: SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET not set');
  process.exit(1);
}
console.log('[proxy] Spotify Client ID:', CLIENT_ID.substring(0, 8) + '...');

let tokenCache = null;

function httpsRequest(options, body) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => resolve({
        status: res.statusCode,
        headers: res.headers,
        data,
      }));
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

async function getToken(forceRefresh = false) {
  if (!forceRefresh && tokenCache && Date.now() < tokenCache.expiresAt) {
    return tokenCache.token;
  }

  const creds = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64');
  const res = await httpsRequest({
    hostname: 'accounts.spotify.com',
    path: '/api/token',
    method: 'POST',
    headers: {
      Authorization: `Basic ${creds}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  }, 'grant_type=client_credentials');

  if (res.status !== 200) {
    console.error('[proxy] Auth failed:', res.status, res.data);
    throw new Error('Spotify auth failed');
  }

  const json = JSON.parse(res.data);
  tokenCache = { token: json.access_token, expiresAt: Date.now() + (json.expires_in - 60) * 1000 };
  console.log('[proxy] Got Spotify token:', tokenCache.token.substring(0, 20) + '...');
  return tokenCache.token;
}

async function spotifyRequest(url, retryCount = 0) {
  const token = await getToken();
  const spotifyRes = await httpsRequest({
    hostname: 'api.spotify.com',
    path: url,
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });

  // Handle 401 — token expired, refresh and retry once
  if (spotifyRes.status === 401 && retryCount === 0) {
    console.log('[proxy] 401 received, refreshing token and retrying...');
    tokenCache = null;
    return spotifyRequest(url, retryCount + 1);
  }

  // Handle 429 — rate limited, respect Retry-After header with exponential backoff
  if (spotifyRes.status === 429 && retryCount < 3) {
    const retryAfter = parseInt(spotifyRes.headers['retry-after'] || '1', 10);
    const delay = retryAfter * 1000 * Math.pow(2, retryCount);
    console.log(`[proxy] 429 rate limited, waiting ${delay}ms (retry ${retryCount + 1}/3)...`);
    await new Promise((resolve) => setTimeout(resolve, delay));
    return spotifyRequest(url, retryCount + 1);
  }

  return spotifyRes;
}

const server = http.createServer(async (req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', '*');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  console.log('[proxy]', req.method, req.url);

  // Only proxy /v1/* paths
  if (!req.url.startsWith('/v1/')) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  try {
    const spotifyRes = await spotifyRequest(req.url);

    console.log('[proxy] Spotify responded:', spotifyRes.status, 'for', req.url.substring(0, 80));
    res.writeHead(spotifyRes.status, { 'Content-Type': 'application/json' });
    res.end(spotifyRes.data);
  } catch (err) {
    console.error('[proxy] Error:', err.message);
    res.writeHead(500);
    res.end(JSON.stringify({ error: 'Proxy error', message: err.message }));
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[proxy] Running on http://0.0.0.0:${PORT}`);
});
