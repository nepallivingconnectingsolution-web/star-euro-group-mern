/*
|--------------------------------------------------------------------------
| STAR GROUP — Machine translation helper
|--------------------------------------------------------------------------
| Used for every language that has no complete built-in dictionary
| (all country languages such as pl, fr, es, sq, sk, hr, mt ...).
|
| Why this file exists: the first version called ONE unofficial Google URL
| with a GET request. When that single call failed (rate limit, long text,
| blocked IP) the text silently stayed English. Now:
|   - several providers are tried one after another
|   - every call is retried with a short pause
|   - texts are sent with POST (no URL-length limit)
|   - {placeholders}, **bold** markers and numbers survive translation
|   - calls are throttled so we do not trip rate limits
|
| Providers (in order):  google  ->  google-alt  ->  mymemory  ->  lingva
| Set TRANSLATE_PROVIDERS=google,mymemory in .env to change the order.
|--------------------------------------------------------------------------
*/

const https = require('https');

const TIMEOUT_MS = 9000;
const UA = 'Mozilla/5.0 (compatible; StarGroupWeb/2.0)';

/* Language codes that need a different code at the translation provider. */
const PROVIDER_CODE = {
  zh: 'zh-CN',
  nb: 'no',
  cnr: 'bs' /* Montenegrin is written in Latin; the providers' 'sr' returns Cyrillic */
};

function providerCode(code) {
  const c = String(code || '').toLowerCase();
  return PROVIDER_CODE[c] || c;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/* ---------------------------------------------------------------
   Small HTTPS helper (GET or POST, returns { status, body })
--------------------------------------------------------------- */
function request(urlString, options = {}) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (v) => {
      if (!settled) {
        settled = true;
        resolve(v);
      }
    };

    let url;
    try {
      url = new URL(urlString);
    } catch (e) {
      return done({ status: 0, body: '' });
    }

    const payload = options.body ? Buffer.from(options.body, 'utf8') : null;
    const headers = Object.assign(
      { 'User-Agent': UA, Accept: 'application/json,text/plain,*/*' },
      options.headers || {}
    );
    if (payload) headers['Content-Length'] = payload.length;

    const req = https.request(
      {
        method: options.method || 'GET',
        hostname: url.hostname,
        port: url.port || 443,
        path: url.pathname + url.search,
        headers,
        timeout: TIMEOUT_MS
      },
      (resp) => {
        const chunks = [];
        resp.on('data', (c) => chunks.push(c));
        resp.on('end', () => done({ status: resp.statusCode, body: Buffer.concat(chunks).toString('utf8') }));
        resp.on('error', () => done({ status: 0, body: '' }));
      }
    );
    req.on('timeout', () => {
      req.destroy();
      done({ status: 0, body: '' });
    });
    req.on('error', () => done({ status: 0, body: '' }));
    if (payload) req.write(payload);
    req.end();
  });
}

/* ---------------------------------------------------------------
   Protect things that must not be translated:
   {country}  {n}  {company}  **bold**  →  ⟦0⟧ ⟦1⟧ ...
--------------------------------------------------------------- */
const PROTECT_RE = /\{[a-zA-Z_]+\}|\*\*/g;

function protect(text) {
  const tokens = [];
  const out = String(text).replace(PROTECT_RE, (m) => {
    tokens.push(m);
    return `[[${tokens.length - 1}]]`;
  });
  return { out, tokens };
}

function restore(text, tokens) {
  if (!tokens.length) return text;
  let result = String(text);
  tokens.forEach((tok, i) => {
    /* providers sometimes add spaces inside the brackets */
    const re = new RegExp(`\\[\\s*\\[\\s*${i}\\s*\\]\\s*\\]`, 'g');
    result = result.replace(re, tok);
  });
  /* if any token got lost the translation is not safe to use */
  const lost = tokens.some((tok) => !result.includes(tok));
  return lost ? null : result;
}

/* ---------------------------------------------------------------
   Providers — each takes (text, target) and returns text or null
--------------------------------------------------------------- */
async function googleGtx(text, target, client) {
  const body =
    `client=${client}&sl=en&tl=${encodeURIComponent(providerCode(target))}&dt=t&q=${encodeURIComponent(text)}`;
  const resp = await request('https://translate.googleapis.com/translate_a/single', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body
  });
  if (resp.status !== 200) return null;
  try {
    const parsed = JSON.parse(resp.body);
    if (Array.isArray(parsed) && Array.isArray(parsed[0])) {
      const out = parsed[0].map((seg) => (Array.isArray(seg) ? seg[0] || '' : '')).join('');
      return out ? out.trim() : null;
    }
  } catch (e) { /* ignore */ }
  return null;
}

async function myMemory(text, target) {
  if (text.length > 480) return null; /* free tier limit per request */
  const pair = `en|${providerCode(target)}`;
  const email = process.env.MAIL_TO || process.env.ADMIN_EMAIL || '';
  const url =
    'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) +
    '&langpair=' + encodeURIComponent(pair) +
    (email ? '&de=' + encodeURIComponent(email) : '');
  const resp = await request(url);
  if (resp.status !== 200) return null;
  try {
    const parsed = JSON.parse(resp.body);
    const t = parsed && parsed.responseData && parsed.responseData.translatedText;
    if (!t || /MYMEMORY WARNING|INVALID/i.test(t)) return null;
    return String(t).trim();
  } catch (e) {
    return null;
  }
}

async function lingva(text, target) {
  if (text.length > 900) return null;
  const hosts = ['lingva.ml', 'lingva.lunar.icu'];
  for (const host of hosts) {
    const resp = await request(
      `https://${host}/api/v1/en/${encodeURIComponent(providerCode(target))}/${encodeURIComponent(text)}`
    );
    if (resp.status !== 200) continue;
    try {
      const parsed = JSON.parse(resp.body);
      if (parsed && parsed.translation) return String(parsed.translation).trim();
    } catch (e) { /* try next host */ }
  }
  return null;
}

const PROVIDERS = {
  google: (t, l) => googleGtx(t, l, 'gtx'),
  'google-alt': (t, l) => googleGtx(t, l, 'dict-chrome-ex'),
  mymemory: myMemory,
  lingva
};

function providerOrder() {
  const wanted = String(process.env.TRANSLATE_PROVIDERS || 'google,google-alt,mymemory,lingva')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter((s) => PROVIDERS[s]);
  return wanted.length ? wanted : ['google', 'google-alt', 'mymemory', 'lingva'];
}

/* If a provider fails several times in a row, skip it for a while. */
const health = {};
function isCoolingDown(name) {
  const h = health[name];
  return Boolean(h && h.until && h.until > Date.now());
}
function markResult(name, ok) {
  const h = health[name] || (health[name] = { fails: 0, until: 0 });
  if (ok) {
    h.fails = 0;
    h.until = 0;
  } else {
    h.fails += 1;
    if (h.fails >= 6) {
      h.until = Date.now() + 60 * 1000;
      h.fails = 0;
    }
  }
}

/* ---------------------------------------------------------------
   Throttle — max 3 provider calls at the same time
--------------------------------------------------------------- */
let active = 0;
const waiters = [];
async function acquire() {
  if (active < 3) {
    active += 1;
    return;
  }
  await new Promise((r) => waiters.push(r));
  active += 1;
}
function release() {
  active -= 1;
  const next = waiters.shift();
  if (next) next();
}

/* ---------------------------------------------------------------
   Translate ONE text (with protection, providers, retries)
--------------------------------------------------------------- */
async function translateOne(text, target) {
  const { out, tokens } = protect(text);
  const order = providerOrder();

  for (let round = 0; round < 2; round++) {
    for (const name of order) {
      if (isCoolingDown(name) && round === 0) continue;
      await acquire();
      let result = null;
      try {
        result = await PROVIDERS[name](out, target);
      } catch (e) {
        result = null;
      } finally {
        release();
      }
      markResult(name, Boolean(result));
      if (!result) continue;

      const safe = restore(result, tokens);
      if (safe && safe.trim()) return safe.trim();
    }
    await sleep(350 * (round + 1));
  }
  return null;
}

/* ---------------------------------------------------------------
   Translate MANY texts. Small texts are sent together in one request
   (one per line) to save calls; if the answer does not come back as
   exactly the same number of non-empty lines, each text is sent on its own.
--------------------------------------------------------------- */
const SEP = '\n';

async function translateMany(texts, target) {
  const results = new Array(texts.length).fill(null);
  const shortIdx = [];
  const longIdx = [];

  texts.forEach((t, i) => {
    if (t.length <= 160 && !PROTECT_RE.test(t)) shortIdx.push(i);
    else longIdx.push(i);
    PROTECT_RE.lastIndex = 0;
  });

  /* group short texts into requests of up to ~1500 characters */
  const groups = [];
  let cur = [];
  let len = 0;
  shortIdx.forEach((i) => {
    if (cur.length && (len + texts[i].length > 1500 || cur.length >= 20)) {
      groups.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(i);
    len += texts[i].length + SEP.length;
  });
  if (cur.length) groups.push(cur);

  const single = [...longIdx];

  for (const group of groups) {
    if (group.length === 1) {
      single.push(group[0]);
      continue;
    }
    const joined = group.map((i) => texts[i]).join(SEP);
    let translated = null;
    for (const name of providerOrder()) {
      if (isCoolingDown(name) || name === 'mymemory') continue;
      await acquire();
      try {
        translated = await PROVIDERS[name](joined, target);
      } catch (e) {
        translated = null;
      } finally {
        release();
      }
      markResult(name, Boolean(translated));
      if (translated) break;
    }
    let ok = false;
    if (translated) {
      const parts = translated.split(/\r?\n/).map((s) => s.trim());
      if (parts.length === group.length && parts.every((p) => p.length > 0)) {
        group.forEach((i, k) => {
          results[i] = parts[k];
        });
        ok = true;
      }
    }
    if (!ok) single.push(...group);
  }

  for (const i of single) {
    results[i] = await translateOne(texts[i], target);
  }

  return results;
}

module.exports = { translateMany, translateOne, providerCode };
