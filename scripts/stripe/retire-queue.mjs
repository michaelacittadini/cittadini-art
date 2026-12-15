// Retire queue for make-before-break (Mr Admin, 2026-12-15, after the 15 Dec Buy-button outage).
// When a sync replaces a Payment Link, the old link must keep working until the site is republished
// with the new URL. The sync adds it here at once (before creating the new link); scripts/stripe/retire-replaced.mjs
// switches it off after publish. File: .stripe-retire.json in the repo root (server state on oc-misha, not in git).
import fs from 'node:fs';
export const QUEUE_FILE = process.env.STRIPE_RETIRE_FILE || '.stripe-retire.json';
export function loadQueue() {
  if (!fs.existsSync(QUEUE_FILE)) return [];
  let j;
  try { j = JSON.parse(fs.readFileSync(QUEUE_FILE, 'utf8')); } catch (e) { throw new Error(`${QUEUE_FILE} is damaged (${e.message}); fix it by hand, nothing was changed`); }
  if (!j || !Array.isArray(j.links) || j.links.some((x) => !x || typeof x.id !== 'string' || typeof x.url !== 'string' || typeof x.slug !== 'string'))
    throw new Error(`${QUEUE_FILE} has an unexpected format; fix it by hand, nothing was changed`);
  return j.links;
}
export function saveQueue(q) { // atomic: write a temp file, then rename
  if (!q.length) { if (fs.existsSync(QUEUE_FILE)) fs.unlinkSync(QUEUE_FILE); return; }
  const tmp = QUEUE_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify({ note: 'Old Stripe links kept active until the live site shows their replacement. npm run stripe:retire', links: q }, null, 2) + '\n');
  fs.renameSync(tmp, QUEUE_FILE);
}
export function enqueue(q, e) { // saves immediately, so a crash later in the run cannot lose a replaced link
  if (q.some((x) => x.id === e.id)) return;
  q.push({ ...e, queuedAt: new Date().toISOString() });
  saveQueue(q);
}
