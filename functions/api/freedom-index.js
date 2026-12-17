// Cloudflare Pages Function: GET /api/freedom-index
// Proxies Anna's Archive torrent health metrics from freedomindex.dogpat.ch
// server-side so visitors' browsers never leak their IP to the third-party host.

const STATUS_URL = 'https://freedomindex.dogpat.ch/api/v1/status';
const HTML_URL = 'https://freedomindex.dogpat.ch/';
const FETCH_TIMEOUT_MS = 8000;
const USER_AGENT = 'FreePassage-FreedomIndex/1.0 (+https://www.freepassage.org)';

const isCount = (v) => Number.isSafeInteger(v) && v >= 0;

function formatPercent(fraction) {
  const p = fraction * 100;
  if (p > 0 && p < 0.005) return '<0.01';
  if (p < 100 && p >= 99.995) return '>99.99';
  return p === 100 ? '100' : p.toFixed(2);
}

function formatShare(part, whole) {
  if (!whole) return '—';
  const p = (part / whole) * 100;
  if (p > 0 && p < 0.05) return '<0.1%';
  if (p < 100 && p >= 99.95) return '>99.9%';
  return `${p === 100 ? '100' : p.toFixed(1)}%`;
}

function parseStatus(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const keys = ['torrents', 'catalog', 'b0', 'b1', 'b2', 'b3', 'contributors'];
  if (!keys.every((k) => isCount(raw[k]))) return null;
  const sampledMs = isCount(raw.sampledMs) && raw.sampledMs <= 8.64e15 ? raw.sampledMs : null;
  const totalPieces = raw.b0 + raw.b1 + raw.b2 + raw.b3;
  if (totalPieces <= 0 || sampledMs === null) return null;

  const healthyPieces = raw.b3;
  const scarcePieces = raw.b1 + raw.b2;
  const missingPieces = raw.b0;
  const healthyFraction = healthyPieces / totalPieces;
  const coverageFraction = raw.catalog > 0 ? raw.torrents / raw.catalog : 0;

  return {
    ok: true,
    healthyPercent: formatPercent(healthyFraction),
    healthyFraction: Number(healthyFraction.toFixed(6)),
    healthyPieces,
    scarcePieces,
    missingPieces,
    totalPieces,
    coveragePercent: formatShare(raw.torrents, raw.catalog),
    coverageFraction: Number(coverageFraction.toFixed(6)),
    torrentsMeasured: raw.torrents,
    catalogTotal: raw.catalog,
    contributors: raw.contributors,
    sampledMs,
    sampledAt: new Date(sampledMs).toISOString(),
    source: HTML_URL,
  };
}

async function fetchStatusJson() {
  const res = await fetch(STATUS_URL, {
    headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`status endpoint HTTP ${res.status}`);
  return await res.json();
}

async function fetchHtmlFallback() {
  const res = await fetch(HTML_URL, {
    headers: { Accept: 'text/html', 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`html endpoint HTTP ${res.status}`);
  const html = await res.text();
  const match = html.match(/<script[^>]*id="initial"[^>]*>([\s\S]*?)<\/script>/i);
  if (!match) throw new Error('initial snapshot script not found');
  return JSON.parse(match[1]);
}

export async function onRequestGet() {
  let raw = null;
  try {
    raw = await fetchStatusJson();
  } catch {
    try {
      raw = await fetchHtmlFallback();
    } catch {
      raw = null;
    }
  }

  const data = parseStatus(raw);
  if (!data) {
    return new Response(JSON.stringify({ ok: false }), {
      status: 502,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  return new Response(JSON.stringify(data), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
