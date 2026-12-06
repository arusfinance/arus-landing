import { COINS, LOCK_MS, MAX_AMOUNT, MIN_AMOUNT, POOL_SIZE, parseVia, type Via } from "../src/demo/logic";

export const KEY_RE = /^INV-\d{4,6}-[0-9a-z]{8}$/;
export const HASH_RE = /^(0x[0-9a-f]{64}|[1-9A-HJ-NP-Za-km-z]{87,88})$/;
const MAX_BODY = 1024;
const MAX_CENTS = 1e12;
const MAX_STEPS = 10_000;

type Lock = { amount: number; coin: string; network: string; ref: number; slot: number; cents: number; lockUntil: number };
type Paid = Lock & { paidAt: number; hash: string } & Via;
type Opts = { now?: () => number; ttlMs?: number; capacity?: number; rateMax?: number; rateWindowMs?: number; maxIps?: number };

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

const posInt = (x: unknown, max: number) => Number.isInteger(x) && (x as number) >= 1 && (x as number) <= max;

export function createRelay({ now = Date.now, ttlMs = 2 * 3600e3, capacity = 5000, rateMax = 300, rateWindowMs = 10_000, maxIps = 10_000 }: Opts = {}) {
  const store = new Map<string, Paid>();
  const locks = new Map<string, Lock>();
  const hits = new Map<string, { start: number; count: number }>();

  const limited = (ip: string, t: number) => {
    const h = hits.get(ip);
    if (!h || t - h.start >= rateWindowMs) {
      if (!h && hits.size >= maxIps) {
        for (const [k, v] of hits) if (t - v.start >= rateWindowMs) hits.delete(k);
        while (hits.size >= maxIps) hits.delete(hits.keys().next().value!);
      }
      hits.delete(ip);
      hits.set(ip, { start: t, count: 1 });
      return false;
    }
    return ++h.count > rateMax;
  };

  const sweep = (t: number) => {
    for (const [k, v] of store) {
      if (t - v.paidAt < ttlMs) break;
      store.delete(k);
    }
    for (const [k, v] of locks) {
      if (v.lockUntil > t) break;
      locks.delete(k);
    }
  };

  const allocate = (coin: string, network: string, cents: number) => {
    const open = [...locks.values()].filter((l) => l.network === network);
    const load = (s: number) => open.filter((l) => l.slot === s).length;
    for (let c = cents; c >= 1 && c > cents - MAX_STEPS; c--) {
      const free = Array.from({ length: POOL_SIZE }, (_, s) => s).filter((s) => !open.some((l) => l.slot === s && l.coin === coin && l.cents === c));
      if (free.length) return { slot: free.reduce((a, s) => (load(s) < load(a) ? s : a)), cents: c };
    }
    return null;
  };

  const view = (p: Paid, t: number) => ({ ...p, age: Math.max(0, t - p.paidAt) });

  async function body(req: Request): Promise<Record<string, unknown> | Response> {
    if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) return json(413, { error: "size" });
    let text: string;
    try {
      text = await req.text();
    } catch {
      return json(400, { error: "body" });
    }
    if (text.length > MAX_BODY) return json(413, { error: "size" });
    try {
      const b = JSON.parse(text);
      return b && typeof b === "object" ? b : json(400, { error: "json" });
    } catch {
      return json(400, { error: "json" });
    }
  }

  async function handle(req: Request) {
    const t = now();
    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "-";
    if (limited(ip, t)) return json(429, { error: "rate" });

    const m = new URL(req.url).pathname.match(/^\/api\/(pay|status|lock)\/([^/]+)$/);
    if (!m) return json(404, { error: "route" });
    const [, op, key] = m;
    if (req.method !== (op === "status" ? "GET" : "POST")) return json(405, { error: "method" });
    if (!KEY_RE.test(key)) return json(404, { error: "key" });

    sweep(t);
    const found = store.get(key);

    if (op === "status") return found ? json(200, view(found, t)) : json(404, { error: "unpaid" });

    const b = await body(req);
    if (b instanceof Response) return b;

    if (op === "lock") {
      const { amount, coin, network, ref, cents } = b;
      const c = typeof coin === "string" && Object.hasOwn(COINS, coin) ? COINS[coin as keyof typeof COINS] : null;
      if (!c || typeof network !== "string" || !c.networks.includes(network) || !posInt(amount, MAX_AMOUNT) || (amount as number) < MIN_AMOUNT || !posInt(ref, 1e7) || !posInt(cents, MAX_CENTS))
        return json(400, { error: "fields" });
      if (found) return json(409, view(found, t));
      locks.delete(key);
      const a = allocate(coin as string, network, cents as number);
      if (!a) return json(503, { error: "pool" });
      while (locks.size >= capacity) locks.delete(locks.keys().next().value!);
      const lock: Lock = { amount: amount as number, coin: coin as string, network, ref: ref as number, slot: a.slot, cents: a.cents, lockUntil: t + LOCK_MS };
      locks.set(key, lock);
      return json(200, { ...lock, ms: LOCK_MS });
    }

    const { hash } = b;
    const via = parseVia(b);
    if (typeof hash !== "string" || !HASH_RE.test(hash) || !via) return json(400, { error: "fields" });
    if (found) return json(409, view(found, t));
    const lock = locks.get(key);
    if (!lock || lock.lockUntil <= t) return json(410, { error: "expired" });

    while (store.size >= capacity) store.delete(store.keys().next().value!);
    const paid: Paid = { ...lock, paidAt: t, hash, ...via };
    store.set(key, paid);
    return json(200, view(paid, t));
  }

  return { handle, size: () => store.size, locks: () => locks.size, ips: () => hits.size };
}

if (import.meta.main) {
  const relay = createRelay();
  const port = Number(process.env.PORT ?? 3195);
  Bun.serve({ hostname: "127.0.0.1", port, maxRequestBodySize: 4096, fetch: (req) => relay.handle(req) });
  console.log(`arus relay on 127.0.0.1:${port}`);
}
