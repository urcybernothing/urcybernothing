//---------- © itzstalker@subdict
//---------- ᴘʀᴏJᴇᴄᴛ - Cinematic Portfolio
//---------- Made by t.me/subdict
//-------------------------------------------------------
// Zero-dependency static build:  portfolio.config.js + src/  →  dist/
//   node scripts/build.js
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, 'dist');
const CONFIG = path.join(ROOT, 'portfolio.config.js');

// ── helpers ────────────────────────────────────────────────
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hash = (s) => crypto.createHash('md5').update(s).digest('hex').slice(0, 8);
const hexOk = (h) => /^#[0-9a-f]{6}$/i.test(h);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(' ');
const clean = (s) => (s || '').trim();

function build() {
  const warnings = [];
  const warn = (m) => warnings.push(m);

  delete require.cache[require.resolve(CONFIG)];
  const cfg = require(CONFIG);
  const site = cfg.site || {};
  const profile = cfg.profile || {};
  const labels = cfg.labels || {};
  const acts = labels.acts || {};
  const features = cfg.features || {};
  const theme = { accent: '#e0101f', highlight: '#ff2233', buttonTop: '#ff3344', buttonBottom: '#b5000f', ...(cfg.theme || {}) };

  if (!clean(profile.name)) throw new Error('config: profile.name is required');
  for (const k of Object.keys(theme)) if (!hexOk(theme[k])) throw new Error(`config: theme.${k} must be a 6-digit hex color like #e0101f`);

  // asset path → validated relative url
  const asset = (p, what) => {
    p = clean(p);
    if (!p) return '';
    if (/^https?:\/\//i.test(p)) { warn(`${what}: external URLs are blocked by the CSP — download it into assets/ (${p})`); return p; }
    if (!p.startsWith('assets/')) warn(`${what}: path should start with "assets/" (${p})`);
    if (!fs.existsSync(path.join(ROOT, p))) warn(`${what}: file not found → ${p}`);
    return esc(p);
  };
  const link = (url, what) => {
    url = clean(url);
    if (!/^(https?:\/\/|mailto:|tg:|#)/i.test(url)) throw new Error(`config: ${what} has an unsafe or invalid url "${url}"`);
    return esc(url);
  };
  const a = (l, what, cls) => {
    const u = link(l.url, what);
    const ext = /^https?:/i.test(u) ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a class="cut${(l.style || cls) === 'ghost' ? ' ghost' : ''}" href="${u}"${ext}>${esc(l.label)}</a>`;
  };
  const img = (src, alt, extra = '') => `<img src="${asset(src, alt)}" alt="${esc(alt)}"${extra} decoding="async">`;
  const posAttr = (p) => (['left', 'right', 'top', 'bottom'].includes(p) ? ` data-pos="${p}"` : '');
  const split = (t) => `<div class="stage"><div class="split"><b>${esc(t)}</b><b aria-hidden="true">${esc(t)}</b></div></div>`;
  const act = (t) => `<section class="scene act" aria-label="${esc(t)}">${split(t)}</section>`;
  const band = (rows) => {
    const line = (items) => items.map((w) => `${esc(w)} ✦ `).join('').repeat(3);
    return `<div class="band" aria-hidden="true"><p data-run="1">${line(rows[0] || [])}</p><p data-run="-1">${line(rows[1] || [])}</p></div>`;
  };

  const name = clean(profile.name);
  const skills = cfg.skills || [];
  const projects = cfg.projects || [];
  const contact = cfg.contact || [];
  const sh = cfg.showcase, ch = cfg.channel;
  const firstScene = clean(profile.description) ? '#story' : skills.length ? '#craft' : projects.length ? '#work' : '#hero';

  // ── sections ─────────────────────────────────────────────
  const out = [];

  out.push(`<section id="hero" class="scene"><div class="stage">
  ${clean(profile.pfp) ? img(profile.pfp, `${name} artwork`, ' class="art" width="800" height="800" fetchpriority="high"') : ''}
  ${clean(profile.tagline) ? `<p class="px">${esc(profile.tagline)}</p>` : ''}
  <h1 data-split>${esc(name.toUpperCase())}</h1>
  ${clean(profile.greeting) ? `<p class="hey">${esc(profile.greeting)}</p>` : ''}
  ${clean(profile.button) && firstScene !== '#hero' ? `<button class="cut" data-go="${firstScene}">${esc(profile.button)}</button>` : ''}
</div></section>`);

  if (cfg.bands && cfg.bands[0]) out.push(band(cfg.bands[0]));

  if (clean(profile.description)) out.push(`<section id="story" class="scene"><div class="stage">
  <p id="words">${esc(profile.description)}</p>
</div></section>`);

  if (skills.length) {
    if (skills.length > 8) warn('skills: more than 8 cards — the sticky stack is tuned for 8');
    out.push(`<section id="craft"><h2 class="rise">${esc(labels.skills || 'What I do')}</h2><div class="pile">${skills.map((s, i) =>
      `<article${s.highlight ? ' class="hot"' : ''}><div class="ph${s.fit === 'contain' ? ' contain' : ''}">${img(s.image, s.title || `skill ${i + 1}`, posAttr(s.position) + (s.fit === 'contain' ? ' data-fit="contain"' : ''))}</div><div class="tx"><h3>${esc(s.title)}</h3><p>${esc(s.description)}</p></div></article>`).join('')}</div></section>`);
  }

  if (projects.length) {
    if (acts.projects) out.push(act(acts.projects));
    out.push(`<section id="work" class="scene"><div class="stage"><h2 class="rise">${esc(labels.projects || 'Now showing')}</h2><div id="reel">
${projects.map((p, i) => {
  const shot = p.poster
    ? `<div class="shot poster"><b>${esc(p.poster.symbol)}</b><span class="px">${esc(p.poster.caption)}</span></div>`
    : `<div class="shot${p.fit === 'contain' ? ' contain' : ''}">${img(p.image, p.name || `project ${i + 1}`, posAttr(p.position))}</div>`;
  const links = (p.links || []).map((l, j) => a(l, `projects[${i}].links[${j}]`, j ? 'ghost' : '')).join('');
  return `<article class="frame">${shot}<h3>${esc(p.name)}</h3><p>${esc(p.description)}</p>${links ? `<div class="row">${links}</div>` : ''}</article>`;
}).join('\n')}
</div></div></section>`);
  }

  if (sh && clean(sh.video)) {
    if (acts.showcase) out.push(act(acts.showcase));
    out.push(`<section id="showcase" class="scene"><div class="stage">
  ${clean(sh.backText) ? `<b class="back" aria-hidden="true">${esc(sh.backText)}</b>` : ''}
  <div class="phone"${/^\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?$/.test(clean(sh.aspect)) ? ` data-aspect="${esc(sh.aspect)}"` : ''}><video src="${asset(sh.video, 'showcase.video')}"${clean(sh.poster) ? ` poster="${asset(sh.poster, 'showcase.poster')}"` : ''} muted loop autoplay playsinline preload="metadata" disablepictureinpicture controlslist="nodownload"></video></div>
  <h3>${esc(sh.title)}</h3><p>${esc(sh.description)}</p>
  ${sh.link ? `<div class="row">${a(sh.link, 'showcase.link')}</div>` : ''}
</div></section>`);
  }

  if (cfg.bands && cfg.bands[1]) out.push(band(cfg.bands[1]));

  if (ch) out.push(`<section id="channel" class="scene"><div class="stage">
  ${clean(ch.image) ? img(ch.image, 'Channel artwork', ' class="eye"') : ''}
  <h2 class="ru">${esc(ch.title)}</h2>
  ${(ch.texts || []).map((t) => `<p${t.lang ? ` lang="${esc(t.lang)}"` : ''}>${esc(t.text)}</p>`).join('\n  ')}
  ${ch.link ? `<div class="row">${a(ch.link, 'channel.link')}</div>` : ''}
</div></section>`);

  if (contact.length) {
    if (acts.finale) out.push(act(acts.finale));
    out.push(`<section id="credits">
  <h2 class="rise">${esc(labels.contact || 'Cast and contact')}</h2>
${contact.map((c, i) => {
  const u = link(c.url, `contact[${i}].url`);
  const ext = /^https?:/i.test(u) ? ' target="_blank" rel="noopener noreferrer"' : '';
  return `  <a class="credit rise" href="${u}"${ext}><span>${esc(c.label)}</span><b${c.pixel ? ' class="ru"' : ''}>${esc(c.value)}</b></a>`;
}).join('\n')}
  ${clean(labels.end) ? `<p class="fin rise">${esc(labels.end)}</p>` : ''}
  ${clean(labels.replay) ? `<button class="cut ghost" data-go="#hero">${esc(labels.replay)}</button>` : ''}
</section>`);
  }

  // ── head ─────────────────────────────────────────────────
  const title = clean(site.title) || name;
  const desc = clean(site.description);
  const base = clean(site.url).replace(/\/?$/, '/');
  const absolute = (p) => (clean(site.url) && p ? base + p.replace(/^\//, '') : '');
  const ogImg = clean(site.ogImage) ? (asset(site.ogImage, 'site.ogImage'), absolute(clean(site.ogImage))) : '';
  const head = [
    `<title>${esc(title)}</title>`,
    desc && `<meta name="description" content="${esc(desc)}">`,
    clean(site.url) && `<link rel="canonical" href="${esc(base)}">`,
    `<meta name="theme-color" content="${esc(site.themeColor || '#000000')}">`,
    clean(site.favicon) && `<link rel="icon" href="${asset(site.favicon, 'site.favicon')}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${esc(title)}">`,
    desc && `<meta property="og:description" content="${esc(desc)}">`,
    clean(site.url) && `<meta property="og:url" content="${esc(base)}">`,
    ogImg && `<meta property="og:image" content="${esc(ogImg)}">`,
    `<meta name="twitter:card" content="${ogImg ? 'summary_large_image' : 'summary'}">`,
  ].filter(Boolean).join('\n');

  // ── assemble ─────────────────────────────────────────────
  const flag = (k) => (features[k] === false ? '0' : '1');
  const typing = (profile.typing && profile.typing.length ? profile.typing : [name]).map(String);
  const themeCss = `:root{--ac:${theme.accent};--ac-rgb:${rgb(theme.accent)};--hi:${theme.highlight};--hi-rgb:${rgb(theme.highlight)};--b1:${theme.buttonTop};--b2:${theme.buttonBottom}}`;

  const css = fs.readFileSync(path.join(SRC, 'style.css'), 'utf8').replace('/*@theme*/', themeCss);
  const js = fs.readFileSync(path.join(SRC, 'app.js'), 'utf8');
  const html = fs.readFileSync(path.join(SRC, 'index.template.html'), 'utf8')
    .replace('{{LANG}}', esc(site.lang || 'en'))
    .replace('{{HTML_CLASS}}', features.protectContent === false ? '' : 'protect')
    .replace('{{HEAD}}', () => head)
    .replace('{{CSS_HASH}}', hash(css))
    .replace('{{JS_HASH}}', hash(js))
    .replace('{{BODY_ATTRS}}', `data-intro="${flag('intro')}" data-stars="${flag('starfield')}" data-grain="${flag('filmGrain')}" data-protect="${flag('protectContent')}"`)
    .replace('{{INTRO_HINT}}', esc(profile.introHint || 'tap to skip'))
    .replace('{{NAME}}', esc(name))
    .replace('{{TYPING}}', esc(JSON.stringify(typing)))
    .replace('{{MAIN}}', () => out.join('\n\n'));

  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'index.html'), html);
  fs.writeFileSync(path.join(OUT, 'style.css'), css);
  fs.writeFileSync(path.join(OUT, 'app.js'), js);
  if (fs.existsSync(path.join(ROOT, 'assets'))) fs.cpSync(path.join(ROOT, 'assets'), path.join(OUT, 'assets'), { recursive: true, filter: (s) => !/README\.md$/i.test(s) });
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n${clean(site.url) ? `Sitemap: ${base}sitemap.xml\n` : ''}`);
  if (clean(site.url)) fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${esc(base)}</loc></url></urlset>\n`);

  return { warnings, bytes: html.length + css.length + js.length };
}

module.exports = { build };

if (require.main === module) {
  try {
    const { warnings } = build();
    warnings.forEach((w) => console.warn('⚠  ' + w));
    console.log(`✔ Cinematic Portfolio built → dist/${warnings.length ? `  (${warnings.length} warning${warnings.length > 1 ? 's' : ''})` : ''}`);
  } catch (e) {
    console.error('✖ ' + e.message);
    process.exit(1);
  }
}
