import { describe, expect, test } from "bun:test";
import { createRelay, HASH_RE, KEY_RE } from "./server";

const KEY = "INV-0007-k3j9x2ab";
const HASH = "0x" + "a".repeat(64);
const SOL = "5".repeat(88);
const T0 = 1_796_000_000_000;
const LOCK = { amount: 2_000_000, coin: "USDC", network: "Base", ref: 16_000, cents: 12_626 };

function setup(opts: Partial<Parameters<typeof createRelay>[0]> = {}) {
  let now = T0;
  const relay = createRelay({ now: () => now, ...opts });
  const call = (method: string, path: string, body?: unknown, ip = "1.1.1.1", raw?: string) =>
    relay.handle(
      new Request("http://x" + path, {
        method,
        headers: { "x-forwarded-for": `${ip}, 10.0.0.1`, "content-type": "application/json" },
        body: raw ?? (body === undefined ? undefined : JSON.stringify(body)),
      }),
    );
  const lock = (key = KEY, body: Record<string, unknown> = {}, ip?: string) => call("POST", `/api/lock/${key}`, { ...LOCK, ...body }, ip);
  const pay = (key = KEY, body: Record<string, unknown> = {}, ip?: string) => call("POST", `/api/pay/${key}`, { hash: HASH, ...body }, ip);
  const status = (key = KEY, ip?: string) => call("GET", `/api/status/${key}`, undefined, ip);
  return { relay, call, lock, pay, status, tick: (ms: number) => (now += ms), at: () => now };
}

describe("relay lock", () => {
  test("assigns a pool slot, keeps the base amount when free, locks 5 min", async () => {
    const s = setup();
    const r = await s.lock();
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ...LOCK, slot: 0, ms: 300_000, lockUntil: T0 + 300_000 });
  });
  test("a second open invoice with the same amount goes to the emptiest wallet", async () => {
    const s = setup();
    await s.lock("INV-0001-aaaaaaaa");
    const b = await (await s.lock("INV-0002-aaaaaaaa")).json();
    const c = await (await s.lock("INV-0003-aaaaaaaa")).json();
    expect([b.slot, b.cents]).toEqual([1, 12_626]);
    expect([c.slot, c.cents]).toEqual([2, 12_626]);
  });
  test("when every wallet holds that amount, it steps down 0.01 until unique on one wallet", async () => {
    const s = setup();
    for (const i of [1, 2, 3]) await s.lock(`INV-000${i}-aaaaaaaa`);
    const d = await (await s.lock("INV-0004-aaaaaaaa")).json();
    const e = await (await s.lock("INV-0005-aaaaaaaa")).json();
    expect([d.slot, d.cents]).toEqual([0, 12_625]);
    expect([e.slot, e.cents]).toEqual([1, 12_625]);
  });
  test("no two open locks share wallet, coin, network and amount", async () => {
    const s = setup({ rateMax: 1000 });
    const seen = new Set<string>();
    for (let i = 1; i <= 40; i++) {
      const j = await (await s.lock(`INV-${String(i).padStart(4, "0")}-aaaaaaaa`, { cents: 12_626 - (i % 3) })).json();
      const k = `${j.coin}/${j.network}/${j.slot}/${j.cents}`;
      expect(seen.has(k)).toBe(false);
      seen.add(k);
    }
  });
  test("other coins and networks do not collide", async () => {
    const s = setup();
    await s.lock("INV-0001-aaaaaaaa");
    expect((await (await s.lock("INV-0002-aaaaaaaa", { network: "Solana" })).json()).cents).toBe(12_626);
    expect((await (await s.lock("INV-0003-aaaaaaaa", { coin: "IDRX", ref: 1 })).json()).cents).toBe(12_626);
  });
  test("re-locking the same invoice replaces its old lock and frees the amount", async () => {
    const s = setup();
    for (const i of [1, 2, 3]) await s.lock(`INV-000${i}-aaaaaaaa`);
    const again = await (await s.lock("INV-0001-aaaaaaaa", { network: "Solana" })).json();
    expect(again.network).toBe("Solana");
    const d = await (await s.lock("INV-0004-aaaaaaaa")).json();
    expect([d.slot, d.cents]).toEqual([0, 12_626]);
  });
  test("expired locks free their amount", async () => {
    const s = setup();
    for (const i of [1, 2, 3]) await s.lock(`INV-000${i}-aaaaaaaa`);
    s.tick(300_000);
    expect((await (await s.lock("INV-0004-aaaaaaaa")).json()).cents).toBe(12_626);
  });
  test("accepts USDT on Solana", async () => {
    const r = await setup().lock(KEY, { coin: "USDT", network: "Solana" });
    expect(r.status).toBe(200);
    expect(await r.json()).toMatchObject({ coin: "USDT", network: "Solana" });
  });
  test("rejects coins and networks outside the list, and junk fields", async () => {
    const s = setup();
    for (const bad of [{ coin: "USDT" }, { coin: "USDT", network: "Base" }, { network: "Tron" }, { network: "Ethereum" }, { cents: 0 }, { cents: 1.5 }, { ref: "16000" }, { ref: 0 }, { amount: 5 }, { amount: "2000000" }])
      expect((await s.lock(KEY, bad)).status).toBe(400);
    expect((await s.call("POST", `/api/lock/${KEY}`, undefined, "1.1.1.1", "not json")).status).toBe(400);
  });
});

describe("relay pay and status", () => {
  test("status is 404 before payment", async () => {
    expect((await setup().status()).status).toBe(404);
  });
  test("pay without a lock is 410", async () => {
    expect((await setup().pay()).status).toBe(410);
  });
  test("pay stores the payer's choice and status returns it to the merchant", async () => {
    const s = setup();
    await s.lock(KEY, { network: "Solana", coin: "IDRX", ref: 1, cents: 201_005_025 });
    s.tick(1000);
    const p = await s.pay(KEY, { hash: SOL });
    expect(p.status).toBe(200);
    s.tick(2000);
    const g = await s.status();
    expect(g.status).toBe(200);
    expect(await g.json()).toEqual({
      amount: 2_000_000,
      coin: "IDRX",
      network: "Solana",
      ref: 1,
      slot: 0,
      cents: 201_005_025,
      lockUntil: T0 + 300_000,
      paidAt: T0 + 1000,
      hash: SOL,
      method: "wallet",
      age: 2000,
    });
  });
  test("pay from an exchange account stores method and exchange for the merchant", async () => {
    const s = setup();
    await s.lock();
    expect((await s.pay(KEY, { method: "pakd", exchange: "Indodax" })).status).toBe(200);
    expect(await (await s.status()).json()).toMatchObject({ method: "pakd", exchange: "Indodax", hash: HASH, coin: "USDC" });
  });
  test("an old payload without method is still a wallet payment", async () => {
    const s = setup();
    await s.lock();
    const r = await s.call("POST", `/api/pay/${KEY}`, { hash: HASH });
    expect(r.status).toBe(200);
    const j = await (await s.status()).json();
    expect(j.method).toBe("wallet");
    expect(j.exchange).toBeUndefined();
  });
  test("rejects unknown methods and exchanges without spending the lock", async () => {
    const s = setup();
    await s.lock();
    for (const b of [{ method: "bank" }, { method: "pakd" }, { method: "pakd", exchange: "Binance" }, { method: "wallet", exchange: "Tokocrypto" }])
      expect((await s.pay(KEY, b)).status).toBe(400);
    expect((await s.pay(KEY, { method: "pakd", exchange: "Tokocrypto" })).status).toBe(400);
    expect((await s.pay(KEY, { method: "pakd", exchange: "Indodax" })).status).toBe(200);
  });
  test("the latest lock is what gets paid when the payer changed coin first", async () => {
    const s = setup();
    await s.lock(KEY, { coin: "IDRX", ref: 1, cents: 201_005_025 });
    await s.lock(KEY, { network: "Solana" });
    await s.pay();
    expect(await (await s.status()).json()).toMatchObject({ coin: "USDC", network: "Solana", cents: 12_626 });
  });
  test("second payment is 409 with the stored record, and a paid invoice cannot re-lock", async () => {
    const s = setup();
    await s.lock();
    await s.pay();
    const r = await s.pay(KEY, { hash: "0x" + "b".repeat(64) });
    expect(r.status).toBe(409);
    expect(await r.json()).toMatchObject({ hash: HASH });
    expect((await s.lock()).status).toBe(409);
  });
  test("rejects a payment after the lock ran out", async () => {
    const s = setup();
    await s.lock();
    s.tick(300_000);
    expect((await s.pay()).status).toBe(410);
    expect((await s.status()).status).toBe(404);
  });
  test("accepts Base and Solana hashes, rejects junk", async () => {
    expect(HASH_RE.test("0x" + "f".repeat(64))).toBe(true);
    expect(HASH_RE.test(SOL)).toBe(true);
    for (const h of ["zz", "0x" + "f".repeat(63), "0".repeat(88), "5".repeat(60)]) expect(HASH_RE.test(h)).toBe(false);
    const s = setup();
    await s.lock();
    expect((await s.pay(KEY, { hash: "zz" })).status).toBe(400);
    expect((await s.call("POST", `/api/pay/${KEY}`, undefined, "1.1.1.1", "not json")).status).toBe(400);
  });
});

describe("relay input limits", () => {
  test("key regex is strict", async () => {
    expect(KEY_RE.test(KEY)).toBe(true);
    for (const k of ["INV-0007", "INV-0007-K3J9X2AB", "INV-7-k3j9x2ab", "x".repeat(40), "INV-0007-k3j9x2ab/..", "inv-0007-k3j9x2ab"]) expect(KEY_RE.test(k)).toBe(false);
    const s = setup();
    expect((await s.status("INV-0007-K3J9X2AB")).status).toBe(404);
    expect((await s.pay("bad")).status).toBe(404);
    expect((await s.lock("bad")).status).toBe(404);
  });
  test("body over 1 KB is rejected", async () => {
    const s = setup();
    expect((await s.lock(KEY, { pad: "x".repeat(1100) })).status).toBe(413);
    expect((await s.pay(KEY, { pad: "x".repeat(1100) })).status).toBe(413);
  });
  test("unknown routes and methods are 404 or 405", async () => {
    const s = setup();
    expect((await s.call("GET", "/api/other")).status).toBe(404);
    expect((await s.call("DELETE", `/api/pay/${KEY}`)).status).toBe(405);
    expect((await s.call("GET", `/api/lock/${KEY}`)).status).toBe(405);
    expect((await s.call("POST", `/api/status/${KEY}`, {})).status).toBe(405);
  });
});

describe("relay memory bounds", () => {
  test("paid records expire after the TTL", async () => {
    const s = setup({ ttlMs: 2 * 3600e3 });
    await s.lock();
    await s.pay();
    s.tick(2 * 3600e3 - 1);
    expect((await s.status()).status).toBe(200);
    s.tick(2);
    expect((await s.status()).status).toBe(404);
  });
  test("capacity drops the oldest paid record and the oldest lock", async () => {
    const s = setup({ capacity: 3, rateMax: 1000 });
    for (let i = 1; i <= 4; i++) {
      await s.lock(`INV-000${i}-aaaaaaaa`);
      expect((await s.pay(`INV-000${i}-aaaaaaaa`)).status).toBe(200);
      s.tick(1);
    }
    expect(s.relay.size()).toBe(3);
    expect(s.relay.locks()).toBe(3);
    expect((await s.status("INV-0001-aaaaaaaa")).status).toBe(404);
    expect((await s.status("INV-0004-aaaaaaaa")).status).toBe(200);
  });
  test("expired locks are swept", async () => {
    const s = setup();
    for (const i of [1, 2, 3]) await s.lock(`INV-000${i}-aaaaaaaa`);
    s.tick(300_000);
    await s.lock("INV-0004-aaaaaaaa");
    expect(s.relay.locks()).toBe(1);
  });
});

describe("relay rate limit", () => {
  test("30 requests per 10 s per client ip, from the leftmost X-Forwarded-For", async () => {
    const s = setup({ rateMax: 30, rateWindowMs: 10_000 });
    for (let i = 0; i < 30; i++) expect((await s.status(KEY, "9.9.9.9")).status).toBe(404);
    expect((await s.status(KEY, "9.9.9.9")).status).toBe(429);
    expect((await s.lock(KEY, {}, "9.9.9.9")).status).toBe(429);
    expect((await s.status(KEY, "8.8.8.8")).status).toBe(404);
    s.tick(10_000);
    expect((await s.status(KEY, "9.9.9.9")).status).toBe(404);
  });
  test("the ip table stays bounded", async () => {
    const s = setup({ rateMax: 30, maxIps: 100 });
    for (let i = 0; i < 500; i++) await s.status(KEY, `10.0.${i >> 8}.${i & 255}`);
    expect(s.relay.ips()).toBeLessThanOrEqual(100);
  });
});
