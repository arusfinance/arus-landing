export const KEY_RE = /^INV-\d{4,6}-[0-9a-z]{8}$/;
const HASH_RE = /^(0x)?[0-9a-f]{64}$/;
const MAX_BODY = 1024;

type Paid = { paidAt: number; hash: string; amount: number };
type Opts = { now?: () => number; ttlMs?: number; capacity?: number; rateMax?: number; rateWindowMs?: number; maxIps?: number };

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export function createRelay({ now = Date.now, ttlMs = 2 * 3600e3, capacity = 5000, rateMax = 300, rateWindowMs = 10_000, maxIps = 10_000 }: Opts = {}) {
  const store = new Map<string, Paid>();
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
  };

  const view = (p: Paid, t: number) => ({ ...p, age: Math.max(0, t - p.paidAt) });

  async function handle(req: Request) {
    const t = now();
    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "-";
    if (limited(ip, t)) return json(429, { error: "rate" });

    const m = new URL(req.url).pathname.match(/^\/api\/(pay|status)\/([^/]+)$/);
    if (!m) return json(404, { error: "route" });
    const [, op, key] = m;
    if (req.method !== (op === "pay" ? "POST" : "GET")) return json(405, { error: "method" });
    if (!KEY_RE.test(key)) return json(404, { error: "key" });

    sweep(t);
    const found = store.get(key);

    if (op === "status") return found ? json(200, view(found, t)) : json(404, { error: "unpaid" });

    if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) return json(413, { error: "size" });
    let text: string;
    try {
      text = await req.text();
    } catch {
      return json(400, { error: "body" });
    }
    if (text.length > MAX_BODY) return json(413, { error: "size" });
    let b: { lockUntil?: unknown; amount?: unknown; hash?: unknown };
    try {
      b = JSON.parse(text);
    } catch {
      return json(400, { error: "json" });
    }
    const { lockUntil, amount, hash } = b ?? {};
    if (typeof lockUntil !== "number" || !Number.isInteger(amount) || (amount as number) < 10_000 || (amount as number) > 100_000_000 || typeof hash !== "string" || !HASH_RE.test(hash))
      return json(400, { error: "fields" });

    if (found) return json(409, view(found, t));
    if (lockUntil <= t) return json(410, { error: "expired" });

    while (store.size >= capacity) store.delete(store.keys().next().value!);
    const paid: Paid = { paidAt: t, hash, amount: amount as number };
    store.set(key, paid);
    return json(200, view(paid, t));
  }

  return { handle, size: () => store.size, ips: () => hits.size };
}

if (import.meta.main) {
  const relay = createRelay();
  const port = Number(process.env.PORT ?? 3195);
  Bun.serve({ hostname: "127.0.0.1", port, maxRequestBodySize: 4096, fetch: (req) => relay.handle(req) });
  console.log(`arus relay on 127.0.0.1:${port}`);
}
