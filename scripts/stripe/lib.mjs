// Minimal Stripe REST client (no dependency). Key comes ONLY from env STRIPE_API_KEY
// (on oc-misha: ~/.openclaw/.env). Never commit keys. Restricted keys (rk_...) are preferred.
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { execFileSync } from 'node:child_process';
function envFileKey() { // fallback: STRIPE_API_KEY=... line in ~/.openclaw/.env (not in git)
  try { const m = readFileSync(homedir() + '/.openclaw/.env', 'utf8').match(/^STRIPE_API_KEY=(.*)$/m); return m ? m[1].trim().replace(/^['"]|['"]$/g, '') : ''; } catch { return ''; }
}
function opKey() { // fallback 2: Misha's 1Password (vault oc-misha infrastructure, item "Stripe - API Key") via op-misha, same source as workspace/scripts/stripe-qbo-sync.py.
  // Added 2026-12-14 when STRIPE_API_KEY was removed from ~/.openclaw/.env (per-connection keys).
  try { const v = execFileSync('op-misha', ['item', 'get', 'rh2jwwye32lvezcd4zl7bdzuem', '--vault', 'oc-misha infrastructure', '--fields', 'label=credential', '--reveal'], { encoding: 'utf8', timeout: 60000, stdio: ['ignore', 'pipe', 'ignore'] }).trim(); return /^(rk|sk)_/.test(v) ? v : ''; } catch { return ''; }
}
export const key = process.env.STRIPE_API_KEY || envFileKey() || opKey();
export const mode = key.includes('_live_') ? 'live' : key.includes('_test_') ? 'test' : 'none';

function enc(obj, prefix = '', out = []) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const name = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === 'object') enc(v, name, out); else out.push(`${encodeURIComponent(name)}=${encodeURIComponent(String(v))}`);
  }
  return out;
}

export async function stripe(method, path, params) {
  if (!key) throw new Error('STRIPE_API_KEY not set');
  let url = 'https://api.stripe.com/v1' + path;
  const init = { method, headers: { Authorization: 'Bearer ' + key, 'Stripe-Version': '2024-06-20' } };
  if (params && method === 'GET') url += '?' + enc(params).join('&');
  else if (params) { init.body = enc(params).join('&'); init.headers['Content-Type'] = 'application/x-www-form-urlencoded'; }
  const res = await fetch(url, init);
  const json = await res.json();
  if (!res.ok) throw new Error(`Stripe ${method} ${path}: ${json.error?.message || res.status}`);
  return json;
}
