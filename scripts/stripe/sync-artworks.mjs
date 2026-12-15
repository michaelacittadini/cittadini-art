#!/usr/bin/env node
// Sync artworks -> Stripe Products/Prices/Payment Links, write public link map to src/data/stripe-links.json.
//   STRIPE_API_KEY=rk_test_... node scripts/stripe/sync-artworks.mjs [--dry-run] [--tax]
// - Only works with status: available AND a price get a Payment Link (limit 1 completed sale: originals are unique).
// - sold / nfs / no price -> existing link is deactivated and removed from the map.
// - Price change -> new Price and new link (the old Price is archived when its link is retired).
// - Make-before-break (2026-12-15): a REPLACED link is never switched off here. It stays active and goes into the
//   retire queue (.stripe-retire.json, not in git); `npm run publish` switches it off once the live page no longer
//   shows it (scripts/stripe/retire-replaced.mjs). Sold / unlisted works are still switched off at once.
// - --tax turns on Stripe Tax (automatic_tax) on links; only use once Misha's tax registrations exist in Stripe.
// Products are matched by metadata.slug, so re-running is safe (idempotent).
import fs from 'node:fs';
import path from 'node:path';
import { stripe, mode } from './lib.mjs';
import { loadQueue, saveQueue, enqueue } from './retire-queue.mjs';

const DRY = process.argv.includes('--dry-run');
const TAX = process.argv.includes('--tax');
// Online checkout only for smaller works (Misha 2026-11-02): larger paintings stay "Enquire"
// so she can quote crating/shipping per collector. US shipping only, flat fee per size band.
const MAX_ONLINE_PRICE = Number(process.env.MAX_ONLINE_PRICE || 1500);
function shippingCents(w) { return w.price <= 500 ? 10000 : 15000; } // $100 small (12x12 etc), $150 up to 24x24
const SHIP_TAX_CODE = 'txcd_92010001'; // Stripe Tax: shipping
const GOODS_TAX_CODE = 'txcd_99999999'; // Stripe Tax: general tangible goods
const SITE = process.env.SITE_URL || 'https://cittadini.art';
const base = 'src/content/artworks';
const out = 'src/data/stripe-links.json';

function fm(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---/); const o = {};
  if (!m) return o;
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':'); if (i < 0) continue;
    let v = line.slice(i + 1).trim();
    if (/^".*"$/.test(v)) v = JSON.parse(v); else if (/^-?\d+(\.\d+)?$/.test(v)) v = Number(v);
    o[line.slice(0, i).trim()] = v;
  }
  return o;
}

const works = fs.readdirSync(base).filter((d) => fs.existsSync(path.join(base, d, 'index.md')))
  .map((slug) => ({ slug, ...fm(fs.readFileSync(path.join(base, slug, 'index.md'), 'utf8')) }));
const prev = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : { links: {} };
const links = {};
const queue = loadQueue();
const queued = () => new Set(queue.map((q) => q.id));
let replacedCount = 0;
console.log(`mode=${mode} works=${works.length} dry=${DRY} tax=${TAX}`);

async function findProduct(slug) {
  const r = await stripe('GET', '/products/search', { query: `metadata['slug']:'${slug}'`, limit: 1 });
  return r.data[0];
}

async function activeLinks() {
  const all = []; let after;
  for (;;) {
    const r = await stripe('GET', '/payment_links', { active: true, limit: 100, ...(after ? { starting_after: after } : {}) });
    all.push(...r.data); if (!r.has_more) break; after = r.data[r.data.length - 1].id;
  }
  return all;
}

const shipPriceCache = {};
async function shippingPrice(amount) {
  if (shipPriceCache[amount]) return shipPriceCache[amount];
  const key = `shipping-us-${amount}`;
  let prod = (await stripe('GET', '/products/search', { query: `metadata['slug']:'${key}'`, limit: 1 })).data[0];
  if (!prod) prod = await stripe('POST', '/products', { name: 'Shipping & handling (US)', tax_code: SHIP_TAX_CODE, metadata: { slug: key, kind: 'shipping' },
    default_price_data: { currency: 'usd', unit_amount: amount, tax_behavior: 'exclusive' } });
  return (shipPriceCache[amount] = prod.default_price);
}
for (const w of works) {
  const sellable = w.status === 'available' && !w.enquiryEmail && typeof w.price === 'number' && w.price > 0 && w.price <= MAX_ONLINE_PRICE;
  const cents = sellable ? Math.round(w.price * 100) : 0;
  if (DRY) { if (sellable) console.log(`would sell ${w.slug} $${w.price}`); continue; }
  let product = await findProduct(w.slug);
  if (!sellable) {
    if (product) {
      for (const l of (await activeLinks()).filter((l) => l.metadata?.slug === w.slug)) await stripe('POST', `/payment_links/${l.id}`, { active: false });
      for (let i = queue.length - 1; i >= 0; i--) if (queue[i].slug === w.slug) queue.splice(i, 1); // switched off already
      if (product.active && w.status === 'sold') await stripe('POST', `/products/${product.id}`, { active: false });
      console.log(`unlisted ${w.slug} (${w.status})`);
    }
    continue;
  }
  const desc = [w.year, w.medium, w.dimensions].filter(Boolean).join(' · ') + ' — original artwork by Misha Cittadini';
  const productParams = { name: w.title, description: desc, url: `${SITE}/works/${w.slug}/`, tax_code: 'txcd_99999999', shippable: true, metadata: { slug: w.slug, source: 'cittadini-art' } };
  if (!product) product = await stripe('POST', '/products', { ...productParams, default_price_data: { currency: 'usd', unit_amount: cents, tax_behavior: 'exclusive' } });
  else await stripe('POST', `/products/${product.id}`, { ...productParams, active: true });
  product = await stripe('GET', `/products/${product.id}`);
  let priceId = product.default_price;
  const price = priceId ? await stripe('GET', `/prices/${priceId}`) : null;
  let priceChanged = false; let oldPrice;
  if (!price || price.unit_amount !== cents) {
    const np = await stripe('POST', '/prices', { product: product.id, currency: 'usd', unit_amount: cents, tax_behavior: 'exclusive' });
    await stripe('POST', `/products/${product.id}`, { default_price: np.id });
    priceId = np.id; priceChanged = true;
  }
  const skip = queued();
  const mine = (await activeLinks()).filter((l) => l.metadata?.slug === w.slug && l.metadata?.kind !== 'pickup' && !skip.has(l.id));
  const existing = mine.find((l) => l.url === prev.links?.[w.slug]) || mine[0];
  // Other active Buy links for this work (e.g. left by an interrupted run): keep them working until publish, then retire.
  for (const l of mine) if (l !== existing && l.url !== prev.links?.[w.slug]) enqueue(queue, { id: l.id, url: l.url, slug: w.slug, kind: 'buy', why: 'duplicate', mode });
  let link = existing;
  const why = [];
  if (existing) {
    // Compare the price the link actually charges (retry-safe: the product's default may already be the new one).
    const items = await stripe('GET', `/payment_links/${existing.id}/line_items`, { limit: 10 });
    const linkPrice = items.data.map((x) => x.price).find((pr) => pr && (typeof pr.product === 'string' ? pr.product : pr.product?.id) === product.id)?.id;
    if (existing.metadata?.ship !== String(shippingCents(w))) why.push('shipping');
    if (priceChanged || (linkPrice && linkPrice !== priceId)) { why.push('price'); if (linkPrice && linkPrice !== priceId) oldPrice = linkPrice; }
    if (Boolean(existing.automatic_tax?.enabled) !== TAX) why.push(TAX ? 'tax on' : 'tax off');
  }
  if (why.length) {
    enqueue(queue, { id: existing.id, url: existing.url, slug: w.slug, kind: 'buy', why: why.join('+'), oldPrice, mode });
    replacedCount++; link = null;
    console.log(`${w.slug}: replacing link (${why.join('+')}); old link stays active until the site is republished`);
  }
  if (!link) {
    link = await stripe('POST', '/payment_links', {
      line_items: { 0: { price: priceId, quantity: 1 }, 1: { price: await shippingPrice(shippingCents(w)), quantity: 1 } },
      restrictions: { completed_sessions: { limit: 1 } },
      shipping_address_collection: { allowed_countries: { 0: 'US' } },
      phone_number_collection: { enabled: true },
      automatic_tax: { enabled: TAX },
      after_completion: { type: 'redirect', redirect: { url: `${SITE}/thanks/?work=${w.slug}` } },
      metadata: { slug: w.slug, ship: String(shippingCents(w)) },
    });
  }
  links[w.slug] = link.url;
  console.log(`${w.slug}: $${w.price} -> ${link.url}`);
}
if (!DRY) {
  saveQueue(queue);
  if (queue.length) console.log(`retire queue: ${queue.length} old link(s) still active (${replacedCount} added now). Commit + release + \`npm run publish\`; publish switches them off once the live site no longer shows them.`);
  fs.writeFileSync(out, JSON.stringify({ mode, updated: new Date().toISOString(), links, pickup: Object.fromEntries(Object.entries(prev.pickup || {}).filter(([k]) => links[k])) }, null, 2) + '\n');
  console.log(`wrote ${out} (${Object.keys(links).length} links, previously ${Object.keys(prev.links || {}).length})`);
}
