#!/usr/bin/env node
// Switch off Payment Links that a sync replaced, but only once the LIVE site shows their replacement
// (make-before-break, 2026-12-15). Run by `npm run publish` after the push; safe to run any time.
//   node scripts/stripe/retire-replaced.mjs [--dry-run] [--wait SECONDS]
// For each queued link: fetch SITE/works/<slug>/. Retire only when the page answers 200 (no redirect), no longer
// contains the old URL AND contains the current URL from src/data/stripe-links.json for that work. If the work is
// no longer in the map (not sellable any more), absence of the old URL on a 200 or 404 page is enough. Anything
// else (errors, timeouts, odd redirects) keeps the link. Retiring also archives the old Price unless it is still the
// product's current one, and reports a SOLD warning if the old link took a payment.
// Exit 0 = queue empty; 3 = links still queued (publish prints a warning); 1 = error.
import fs from 'node:fs';
import { loadQueue, saveQueue } from './retire-queue.mjs';

const DRY = process.argv.includes('--dry-run');
const wi = process.argv.indexOf('--wait');
const WAIT = wi > 0 ? Number(process.argv[wi + 1] || 0) : 0;
const SITE = (process.env.SITE_URL || 'https://cittadini.art').replace(/\/$/, '');
const queue = loadQueue();
if (!queue.length) { console.log('retire: nothing queued'); process.exit(0); }
const { stripe, mode } = await import('./lib.mjs'); // only needs the key when there is work
const map = JSON.parse(fs.readFileSync('src/data/stripe-links.json', 'utf8')); // fail closed if unreadable
const want = (e) => ((e.kind === 'pickup' ? map.pickup : map.links) || {})[e.slug];
const listed = (slug) => Boolean((map.links || {})[slug] || (map.pickup || {})[slug]);
const inMap = new Set([...Object.values(map.links || {}), ...Object.values(map.pickup || {})]);
const deadline = Date.now() + WAIT * 1000;

async function verdict(e) {
  if (e.mode && e.mode !== mode) return `queued for ${e.mode} mode, key is ${mode}`;
  if (inMap.has(e.url)) return 'still in stripe-links.json';
  const ms = Math.max(5000, Math.min(20000, deadline - Date.now()));
  let res;
  try { res = await fetch(`${SITE}/works/${e.slug}/?retire=${Date.now()}`, { redirect: 'manual', headers: { 'Cache-Control': 'no-cache' }, signal: AbortSignal.timeout(ms) }); }
  catch (err) { return `could not check live page (${err.name === 'TimeoutError' ? 'timeout' : err.message})`; }
  const cur = want(e);
  if (!cur) {
    if (res.status === 404 && !listed(e.slug)) return null;
    if (res.status !== 200) return `live page answered HTTP ${res.status}`;
    let body; try { body = await res.text(); } catch (err) { return `could not read live page (${err.name})`; }
    return body.includes(e.url) ? 'live page still shows the old link; publish first' : null;
  }
  if (res.status !== 200) return `live page answered HTTP ${res.status}`;
  let html; try { html = await res.text(); } catch (err) { return `could not read live page (${err.name})`; }
  if (html.includes(e.url)) return 'live page still shows the old link; publish first';
  if (!html.includes(cur)) return 'live page does not show the new link yet';
  return null;
}

for (;;) {
  for (let i = queue.length - 1; i >= 0; i--) {
    if (WAIT && Date.now() > deadline) break;
    const e = queue[i];
    const why = await verdict(e);
    if (why) { console.log(`keep ${e.slug} ${e.kind || 'buy'}: ${why}`); continue; }
    if (DRY) { console.log(`would retire ${e.slug} ${e.kind || 'buy'} link ${e.id} (${e.why})`); continue; }
    const l = await stripe('GET', `/payment_links/${e.id}`);
    if (l.active) await stripe('POST', `/payment_links/${e.id}`, { active: false });
    if ((l.restrictions?.completed_sessions?.count || 0) > 0) console.log(`SOLD: the old ${e.kind || 'buy'} link of ${e.slug} took a payment; check for a double sale, mark it sold and run sync-pickup-links`);
    if (e.oldPrice) {
      const p = await stripe('GET', `/prices/${e.oldPrice}`);
      const prod = await stripe('GET', `/products/${typeof p.product === 'string' ? p.product : p.product.id}`);
      const def = typeof prod.default_price === 'string' ? prod.default_price : prod.default_price?.id;
      if (p.active && def !== p.id) await stripe('POST', `/prices/${p.id}`, { active: false });
    }
    console.log(`retired ${e.slug} ${e.kind || 'buy'} link ${e.id} (${e.why})`);
    queue.splice(i, 1);
    saveQueue(queue);
  }
  if (!queue.length || DRY || Date.now() >= deadline) break;
  await new Promise((r) => setTimeout(r, Math.min(20000, Math.max(0, deadline - Date.now()))));
}
console.log(`retire: mode=${mode} ${queue.length} still queued`);
if (queue.length && !DRY) { console.log('retire: some old links are still active; run npm run stripe:retire again once the site update is live.'); process.exit(3); }
