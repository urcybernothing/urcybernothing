//---------- © itzstalker@subdict
//---------- ᴘʀᴏJᴇᴄᴛ - Cinematic Portfolio
//---------- Made by t.me/subdict
//-------------------------------------------------------
// Zero-dependency dev server: builds, serves dist/ with the same
// security headers as vercel.json, and rebuilds on every save.
//   npm run dev        (PORT=4000 npm run dev to change the port)
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { build } = require('./build');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT) || 3000;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
};

// reuse the production headers so CSP problems show up locally
const sec = {};
try {
  const v = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  for (const h of (v.headers.find((x) => x.source === '/(.*)') || { headers: [] }).headers) {
    if (h.key !== 'Strict-Transport-Security') sec[h.key] = h.value;
  }
} catch { /* optional */ }

const rebuild = () => {
  try {
    const { warnings } = build();
    warnings.forEach((w) => console.warn('⚠  ' + w));
    console.log(`✔ built ${new Date().toLocaleTimeString()}`);
  } catch (e) { console.error('✖ ' + e.message); }
};

http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.normalize(path.join(DIST, p));
  if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('Not found'); }

  const size = fs.statSync(file).size;
  const headers = { ...sec, 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' };
  const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');   // video needs byte ranges (Safari)
  if (range) {
    const start = range[1] ? Number(range[1]) : 0;
    const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(200, { ...headers, 'Content-Length': size });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`\n  Cinematic Portfolio → http://localhost:${PORT}\n`));

rebuild();
let t;
const again = () => { clearTimeout(t); t = setTimeout(rebuild, 150); };
for (const target of ['src', 'assets', 'portfolio.config.js']) {
  try { fs.watch(path.join(ROOT, target), { recursive: true }, again); } catch { /* unsupported platform: restart to rebuild */ }
}
