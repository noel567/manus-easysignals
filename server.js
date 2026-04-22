/**
 * Manus — EasySignals Integration Server
 * VPS: 72.62.35.65 | Port: 8000
 * Deployment: /opt/manus | Auto-Pull via Jarvis Cron
 */

'use strict';

const http = require('http');
const os   = require('os');

const PORT    = process.env.PORT    || 8000;
const VERSION = process.env.VERSION || '1.0.0';
const ENV     = process.env.NODE_ENV || 'production';

// ── Uptime tracking ──────────────────────────────────────────────────────────
const START_TIME = Date.now();

function uptimeHuman() {
  const s = Math.floor((Date.now() - START_TIME) / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}h ${m}m ${sec}s`;
}

// ── Status payload ───────────────────────────────────────────────────────────
function statusPayload() {
  return {
    service:   'manus',
    status:    'online',
    version:   VERSION,
    env:       ENV,
    host:      os.hostname(),
    uptime:    uptimeHuman(),
    timestamp: new Date().toISOString(),
    memory: {
      total_mb: Math.round(os.totalmem()  / 1024 / 1024),
      free_mb:  Math.round(os.freemem()   / 1024 / 1024),
    },
    load: os.loadavg(),
  };
}

// ── Router ───────────────────────────────────────────────────────────────────
function router(req, res) {
  const url    = req.url.split('?')[0];
  const method = req.method;

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin',  '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // ── GET /health ──────────────────────────────────────────────────────────
  if (method === 'GET' && url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', timestamp: new Date().toISOString() }));
    return;
  }

  // ── GET /status ──────────────────────────────────────────────────────────
  if (method === 'GET' && url === '/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(statusPayload(), null, 2));
    return;
  }

  // ── GET / ────────────────────────────────────────────────────────────────
  if (method === 'GET' && (url === '/' || url === '')) {
    const html = `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Manus — EasySignals</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: #0a0a0f;
      color: #e2e8f0;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
    }
    .card {
      background: #111827;
      border: 1px solid #1f2937;
      border-radius: 12px;
      padding: 40px 48px;
      max-width: 480px;
      width: 100%;
      text-align: center;
    }
    .badge {
      display: inline-block;
      background: #10b981;
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      padding: 4px 12px;
      border-radius: 20px;
      margin-bottom: 20px;
    }
    h1 { font-size: 28px; font-weight: 700; margin-bottom: 8px; }
    .sub { color: #6b7280; font-size: 14px; margin-bottom: 32px; }
    .meta { 
      background: #0f172a; 
      border-radius: 8px; 
      padding: 16px; 
      text-align: left; 
      font-size: 13px; 
      line-height: 2;
    }
    .meta span { color: #6b7280; }
    .meta strong { color: #a5f3fc; }
    .endpoints { margin-top: 24px; text-align: left; }
    .endpoints h3 { font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
    .ep { 
      display: flex; align-items: center; gap: 8px; 
      padding: 6px 0; border-bottom: 1px solid #1f2937; 
      font-size: 13px;
    }
    .ep:last-child { border-bottom: none; }
    .method { 
      background: #1e3a5f; color: #60a5fa; 
      font-size: 10px; font-weight: 700; 
      padding: 2px 6px; border-radius: 4px; 
      min-width: 36px; text-align: center;
    }
    .path { color: #e2e8f0; font-family: monospace; }
    .desc { color: #6b7280; font-size: 12px; margin-left: auto; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">● Online</div>
    <h1>Manus</h1>
    <p class="sub">EasySignals Integration Layer · v${VERSION}</p>
    <div class="meta">
      <div><span>Host</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<strong>${os.hostname()}</strong></div>
      <div><span>Uptime</span> &nbsp;&nbsp;&nbsp;<strong>${uptimeHuman()}</strong></div>
      <div><span>Environment</span> <strong>${ENV}</strong></div>
      <div><span>Node.js</span> &nbsp;&nbsp;&nbsp;<strong>${process.version}</strong></div>
    </div>
    <div class="endpoints">
      <h3>Endpoints</h3>
      <div class="ep"><span class="method">GET</span><span class="path">/</span><span class="desc">Dashboard</span></div>
      <div class="ep"><span class="method">GET</span><span class="path">/health</span><span class="desc">Health check</span></div>
      <div class="ep"><span class="method">GET</span><span class="path">/status</span><span class="desc">System status JSON</span></div>
    </div>
  </div>
</body>
</html>`;
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }

  // ── 404 ──────────────────────────────────────────────────────────────────
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found', path: url }));
}

// ── Server ───────────────────────────────────────────────────────────────────
const server = http.createServer(router);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[manus] v${VERSION} running on port ${PORT} (${ENV})`);
  console.log(`[manus] Host: ${os.hostname()}`);
  console.log(`[manus] Started: ${new Date().toISOString()}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('[manus] SIGTERM received — shutting down gracefully');
  server.close(() => process.exit(0));
});

process.on('SIGINT', () => {
  console.log('[manus] SIGINT received — shutting down');
  server.close(() => process.exit(0));
});
