import { describe, expect, test } from "bun:test";
import { createRelay, KEY_RE } from "./server";

const KEY = "INV-0007-k3j9x2ab";
const HASH = "a".repeat(64);
const T0 = 1_796_000_000_000;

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
  const pay = (key = KEY, body: Record<string, unknown> = {}, ip?: string) =>
    call("POST", `/api/pay/${key}`, { lockUntil: now + 60_000, amount: 2_000_000, hash: HASH, ...body }, ip);
  const status = (key = KEY, ip?: string) => call("GET", `/api/status/${key}`, undefined, ip);
  return { relay, call, pay, status, tick: (ms: number) => (now += ms), at: () => now };
}

describe("relay pay and status", () => {
  test("status is 404 before payment", async () => {
    const r = await setup().status();
    expect(r.status).toBe(404);
  });
  test("pay stores the record and status returns it", async () => {
    const s = setup();
    const p = await s.pay();
    expect(p.status).toBe(200);
    expect(await p.json()).toMatchObject({ paidAt: T0, hash: HASH, amount: 2_000_000, age: 0 });
    s.tick(2000);
    const g = await s.status();
    expect(g.status).toBe(200);
    expect(await g.json()).toEqual({ paidAt: T0, hash: HASH, amount: 2_000_000, age: 2000 });
  });
  test("second payment is 409 with the stored record", async () => {
    const s = setup();
    await s.pay();
    s.tick(500);
    const r = await s.pay(KEY, { hash: "b".repeat(64) });
    expect(r.status).toBe(409);
    expect(await r.json()).toMatchObject({ paidAt: T0, hash: HASH, amount: 2_000_000 });
  });
  test("rejects a payment after lockUntil", async () => {
    const s = setup();
    const r = await s.pay(KEY, { lockUntil: s.at() - 1 });
    expect(r.status).toBe(410);
    expect((await s.status()).status).toBe(404);
  });
  test("accepts tron and evm hashes, rejects junk fields", async () => {
    const s = setup();
    expect((await s.pay("INV-0001-aaaaaaaa", { hash: "0x" + "f".repeat(64) })).status).toBe(200);
    expect((await s.pay("INV-0002-aaaaaaaa", { hash: "zz" })).status).toBe(400);
    expect((await s.pay("INV-0003-aaaaaaaa", { amount: "2000000" })).status).toBe(400);
    expect((await s.pay("INV-0004-aaaaaaaa", { amount: 5 })).status).toBe(400);
    expect((await s.pay("INV-0005-aaaaaaaa", { lockUntil: "soon" })).status).toBe(400);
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
  });
  test("body over 1 KB is rejected", async () => {
    const s = setup();
    const r = await s.pay(KEY, { pad: "x".repeat(1100) });
    expect(r.status).toBe(413);
    expect((await s.status()).status).toBe(404);
  });
  test("unknown routes and methods are 404 or 405", async () => {
    const s = setup();
    expect((await s.call("GET", "/api/other")).status).toBe(404);
    expect((await s.call("DELETE", `/api/pay/${KEY}`)).status).toBe(405);
    expect((await s.call("POST", `/api/status/${KEY}`, {})).status).toBe(405);
  });
});

describe("relay memory bounds", () => {
  test("records expire after the TTL", async () => {
    const s = setup({ ttlMs: 2 * 3600e3 });
    await s.pay();
    s.tick(2 * 3600e3 - 1);
    expect((await s.status()).status).toBe(200);
    s.tick(2);
    expect((await s.status()).status).toBe(404);
  });
  test("capacity drops the oldest record", async () => {
    const s = setup({ capacity: 3, rateMax: 1000 });
    for (let i = 1; i <= 4; i++) {
      expect((await s.pay(`INV-000${i}-aaaaaaaa`)).status).toBe(200);
      s.tick(1);
    }
    expect(s.relay.size()).toBe(3);
    expect((await s.status("INV-0001-aaaaaaaa")).status).toBe(404);
    expect((await s.status("INV-0004-aaaaaaaa")).status).toBe(200);
  });
});

describe("relay rate limit", () => {
  test("30 requests per 10 s per client ip, from the leftmost X-Forwarded-For", async () => {
    const s = setup({ rateMax: 30, rateWindowMs: 10_000 });
    for (let i = 0; i < 30; i++) expect((await s.status(KEY, "9.9.9.9")).status).toBe(404);
    expect((await s.status(KEY, "9.9.9.9")).status).toBe(429);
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
