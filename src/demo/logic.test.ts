import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import {
  addressOf,
  LOGO,
  baseCents,
  choiceLabel,
  STEPS,
  networkWarning,
  soonLine,
  expiredLine,
  transferLine,
  transferRef,
  INSTANT_LINE,
  networkCount,
  startRefs,
  COINS,
  COIN_LIST,
  decodePay,
  EXCHANGES,
  SOON_EXCHANGES,
  paidFrom,
  parseVia,
  demoRoute,
  encodePay,
  fakeHash,
  guestUrl,
  isDemoPath,
  merchantUrl,
  newInvoice,
  newToken,
  payerRate,
  poolFor,
  POOL_SIZE,
  relayKey,
  resolvePayer,
  seed,
  SETTLE_MS,
  stageAt,
  toPaid,
  toQuote,
  tokenAmount,
  type Invoice,
} from "./logic";
import { HASH_RE, KEY_RE } from "../../relay/server";

const NOW = 1_796_000_000_000;
const TOKEN = "k3j9x2ab";
const base = () => newInvoice(7, 2_000_000, "Kamar Deluxe 1 malam", NOW, TOKEN);

describe("coins and networks", () => {
  test("USDT, USDC and IDRX, only Solana and Base", () => {
    expect(Object.keys(COINS)).toEqual(["USDT", "USDC", "IDRX"]);
    expect(COINS.USDC.networks).toEqual(["Solana", "Base"]);
    expect(COINS.IDRX.networks).toEqual(["Solana", "Base"]);
  });
  test("USDT only on Solana, the one of the two that Tether issues on", () => {
    expect(COINS.USDT.networks).toEqual(["Solana"]);
  });
});

describe("new invoice", () => {
  test("holds only rupiah amount, description and relay token", () => {
    const inv = base();
    expect(inv).toMatchObject({ id: "INV-0007", amount: 2_000_000, desc: "Kamar Deluxe 1 malam", token: TOKEN, status: "menunggu" });
    expect(inv.quote).toBeUndefined();
  });
  test("gets a random token by default", () => {
    expect(newInvoice(7, 2_000_000, "x", NOW).token).toMatch(/^[0-9a-z]{8}$/);
  });
});

describe("wallet pool", () => {
  test("has a small fixed pool per network", () => {
    for (const n of ["Solana", "Base"]) {
      expect(poolFor(n)).toHaveLength(POOL_SIZE);
      expect(new Set(poolFor(n)).size).toBe(POOL_SIZE);
      expect(poolFor(n)).toEqual(poolFor(n));
    }
    expect(poolFor("Solana")[0]).not.toBe(poolFor("Base")[0]);
  });
  test("uses the address shape of each network", () => {
    for (const a of poolFor("Base")) expect(a).toMatch(/^0x[0-9a-f]{40}$/);
    for (const a of poolFor("Solana")) expect(a).toMatch(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/);
  });
  test("addressOf reads the slot from the pool", () => {
    expect(addressOf({ network: "Base", slot: 2 })).toBe(poolFor("Base")[2]);
  });
});

describe("token amount", () => {
  test("follows the methodology example: 2,000,000 at Rp15,840 is 126.26", () => {
    expect(payerRate("USDC", 16_000)).toBe(15_840);
    expect(baseCents(2_000_000, "USDC", 16_000)).toBe(12_626);
    expect(tokenAmount(12_626)).toBe("126.26");
  });
  test("USDT is priced like USDC", () => {
    expect(payerRate("USDT", 16_000)).toBe(15_840);
    expect(baseCents(2_000_000, "USDT", 16_000)).toBe(12_626);
  });
  test("IDRX uses its own spread", () => {
    expect(payerRate("IDRX", 1)).toBeCloseTo(0.995);
    expect(baseCents(2_000_000, "IDRX", 1)).toBe(201_005_025);
    expect(tokenAmount(201_005_025)).toBe("2,010,050.25");
  });
});

describe("relay answers", () => {
  const lock = { amount: 2_000_000, coin: "USDC", network: "Base", ref: 16_000, slot: 1, cents: 12_625, ms: 300_000 };
  test("toQuote turns a lock answer into a quote on this phone's clock", () => {
    expect(toQuote(lock, NOW)).toEqual({ coin: "USDC", network: "Base", ref: 16_000, slot: 1, cents: 12_625, lockUntil: NOW + 300_000 });
  });
  test("toQuote rejects unknown coins, networks, slots and junk", () => {
    expect(toQuote({ ...lock, coin: "USDT" }, NOW)).toBeNull();
    expect(toQuote({ ...lock, coin: "DAI", network: "Solana" }, NOW)).toBeNull();
    expect(toQuote({ ...lock, network: "Tron" }, NOW)).toBeNull();
    expect(toQuote({ ...lock, slot: POOL_SIZE }, NOW)).toBeNull();
    expect(toQuote({ ...lock, cents: "12625" }, NOW)).toBeNull();
    expect(toQuote(null, NOW)).toBeNull();
  });
  test("toQuote accepts USDT on Solana", () => {
    expect(toQuote({ ...lock, coin: "USDT", network: "Solana" }, NOW)).toMatchObject({ coin: "USDT", network: "Solana" });
  });
  test("toPaid carries the payer's choice, hash and start time", () => {
    const p = toPaid({ ...lock, lockUntil: NOW + 1, paidAt: NOW - 5000, hash: "a".repeat(64), age: 2000 }, NOW);
    expect(p).toEqual({ start: NOW - 2000, hash: "a".repeat(64), quote: { coin: "USDC", network: "Base", ref: 16_000, slot: 1, cents: 12_625, lockUntil: NOW - 2000 }, via: { method: "wallet" } });
    expect(toPaid({ ...lock, age: 1 }, NOW)).toBeNull();
  });
  test("toPaid reads where the payer paid from, old records count as wallet", () => {
    const rec = { ...lock, hash: "a".repeat(64), age: 0 };
    expect(toPaid(rec, NOW)!.via).toEqual({ method: "wallet" });
    expect(toPaid({ ...rec, method: "pakd", exchange: "Tokocrypto" }, NOW)).toBeNull();
    expect(toPaid({ ...rec, method: "pakd", exchange: "Binance" }, NOW)).toBeNull();
  });
});

describe("pay source", () => {
  test("only Indodax is available, Tokocrypto and Pintu are coming soon", () => {
    expect(EXCHANGES).toEqual(["Indodax"]);
    expect(SOON_EXCHANGES).toEqual(["Tokocrypto", "Pintu"]);
  });
  test("parseVia accepts wallet, pakd with a listed exchange, and no method as wallet", () => {
    expect(parseVia({})).toEqual({ method: "wallet" });
    expect(parseVia({ method: "wallet" })).toEqual({ method: "wallet" });
    expect(parseVia({ method: "pakd", exchange: "Indodax" })).toEqual({ method: "pakd", exchange: "Indodax" });
  });
  test("parseVia rejects unknown methods, missing or unknown exchanges, and an exchange on a wallet payment", () => {
    for (const b of [
      { method: "bank" },
      { method: "pakd" },
      { method: "pakd", exchange: "Binance" },
      { method: "pakd", exchange: "indodax" },
      { method: "wallet", exchange: "Indodax" },
      { exchange: "Indodax" },
      { method: 1 },
      { method: "toString" },
      { method: "pakd", exchange: "toString" },
    ])
      expect(parseVia(b)).toBeNull();
  });
  test("paidFrom names the exchange or the wallet", () => {
    expect(paidFrom({ method: "pakd", exchange: "Indodax" })).toBe("Dibayar dari Indodax");
    expect(paidFrom({ method: "wallet" })).toBe("Dibayar dari wallet");
    expect(paidFrom(undefined)).toBe("Dibayar dari wallet");
  });
});

describe("tx hash", () => {
  test("Base hash is 0x hex, Solana signature is base58, both pass the relay", () => {
    expect(fakeHash("Base")).toMatch(/^0x[0-9a-f]{64}$/);
    expect(fakeHash("Solana")).toMatch(/^[1-9A-HJ-NP-Za-km-z]{87,88}$/);
    expect(HASH_RE.test(fakeHash("Base"))).toBe(true);
    expect(HASH_RE.test(fakeHash("Solana"))).toBe(true);
  });
});

describe("pay link", () => {
  test("round trips amount, description and token, nothing about coin or network", () => {
    const out = decodePay("INV-0007", encodePay(base()))!;
    expect(out).toMatchObject({ id: "INV-0007", amount: 2_000_000, desc: "Kamar Deluxe 1 malam", token: TOKEN, status: "menunggu" });
    expect(out.quote).toBeUndefined();
  });
  test("keeps dots, slashes, symbols and non-ascii in the description", () => {
    const desc = "Spa 2 org. / 50% off + tip & pajak, café";
    expect(decodePay("INV-0007", encodePay({ ...base(), desc }))!.desc).toBe(desc);
  });
  test("stays short and url safe", () => {
    expect(encodePay(base()).length).toBeLessThanOrEqual(40);
    expect(encodePay(base())).toMatch(/^[A-Za-z0-9._~!*'()+-]+$/);
    expect(guestUrl(base())).toBe(`/demo/customer/INV-0007/${encodePay(base())}`);
  });
  test("returns null for missing, broken or tokenless data", () => {
    expect(decodePay("INV-0007", undefined)).toBeNull();
    expect(decodePay("INV-0007", "")).toBeNull();
    expect(decodePay("INV-0007", "zz")).toBeNull();
    expect(decodePay("INV-0007", "16ck0.K3J9X2AB.x")).toBeNull();
    expect(decodePay("INV-0007", "16ck0.k3j9.x")).toBeNull();
    expect(decodePay("INV-0007", "16ck0.00.cc0.tfq.x")).toBeNull();
    expect(decodePay("INV-0007", "16ck0.k3j9x2ab.%E0%A4%A")).toBeNull();
  });
  test("rejects amounts outside the invoice limits", () => {
    expect(decodePay("INV-0007", encodePay({ ...base(), amount: 5 }))).toBeNull();
  });
});

describe("resolvePayer", () => {
  const stored: Invoice = { ...base(), status: "lunas" };
  const link = decodePay("INV-0007", encodePay(base()));
  test("prefers the invoice saved on this phone when the token matches", () => {
    expect(resolvePayer(stored, link)).toEqual({ inv: stored, local: true });
  });
  test("uses the link when this phone has no such invoice", () => {
    expect(resolvePayer(undefined, link)).toEqual({ inv: link!, local: false });
  });
  test("uses the link when this phone holds a different invoice with the same number", () => {
    const other = decodePay("INV-0007", encodePay({ ...base(), token: "zzzzzzzz" }))!;
    expect(resolvePayer(stored, other)).toEqual({ inv: other, local: false });
  });
  test("returns nothing for a broken link on another phone", () => {
    expect(resolvePayer(undefined, null)).toEqual({ inv: undefined, local: false });
  });
});

describe("relay key", () => {
  test("is per invoice and token, independent of the coin chosen, and passes the server check", () => {
    const k = relayKey(base());
    expect(k).toBe("INV-0007-k3j9x2ab");
    expect(KEY_RE.test(k)).toBe(true);
    expect(relayKey({ ...base(), quote: { coin: "IDRX", network: "Solana", ref: 1, slot: 0, cents: 1, lockUntil: NOW } })).toBe(k);
  });
  test("tokens are random base36", () => {
    expect(newToken()).toMatch(/^[0-9a-z]{8}$/);
    expect(new Set(Array.from({ length: 200 }, newToken)).size).toBe(200);
  });
});

describe("seed", () => {
  test("paid history uses only the allowed coins and networks", () => {
    for (const i of seed(NOW).invoices) {
      expect(i.status).toBe("lunas");
      expect(COINS[i.quote!.coin].networks).toContain(i.quote!.network);
      expect(HASH_RE.test(i.txHash!)).toBe(true);
      expect(parseVia(i.via ?? {})).toEqual(i.via!);
    }
  });
  test("paid history includes a USDT payment on Solana", () => {
    expect(seed(NOW).invoices.some((i) => i.quote!.coin === "USDT" && i.quote!.network === "Solana")).toBe(true);
  });
  test("paid history shows both wallet and exchange payments", () => {
    const methods = new Set(seed(NOW).invoices.map((i) => paidFrom(i.via)));
    expect(methods.has("Dibayar dari wallet")).toBe(true);
    expect(methods.has("Dibayar dari Indodax")).toBe(true);
  });
});

describe("demo routes", () => {
  test("only /demo and paths under it open the demo", () => {
    expect(isDemoPath("/demo")).toBe(true);
    expect(isDemoPath("/demo/merchant")).toBe(true);
    expect(isDemoPath("/demo/customer/INV-0001/x")).toBe(true);
    expect(isDemoPath("/")).toBe(false);
    expect(isDemoPath("/demonstrate")).toBe(false);
  });
  test("builds merchant urls with a hash route", () => {
    expect(merchantUrl()).toBe("/demo/merchant");
    expect(merchantUrl("tagihan/INV-0007")).toBe("/demo/merchant#/tagihan/INV-0007");
  });
  test("reads the merchant app and its hash route", () => {
    expect(demoRoute("/demo/merchant", "")).toEqual({ route: "" });
    expect(demoRoute("/demo/merchant/", "#/")).toEqual({ route: "" });
    expect(demoRoute("/demo/merchant", "#/tagihan/INV-0007")).toEqual({ route: "tagihan/INV-0007" });
  });
  test("reads the customer page from the path", () => {
    expect(demoRoute("/demo/customer/INV-0007/abc.k3j9x2ab.x", "")).toEqual({ route: "customer/INV-0007/abc.k3j9x2ab.x" });
  });
  test("sends /demo and unknown paths to the merchant app, old hash links to their actor", () => {
    expect(demoRoute("/demo", "")).toEqual({ redirect: "/demo/merchant" });
    expect(demoRoute("/demo/apa", "")).toEqual({ redirect: "/demo/merchant" });
    expect(demoRoute("/demo", "#/bayar/INV-0007/x")).toEqual({ redirect: "/demo/customer/INV-0007/x" });
    expect(demoRoute("/demo/", "#/riwayat")).toEqual({ redirect: "/demo/merchant#/riwayat" });
  });
  test("customer url survives a browser round trip with spaces, symbols and non-ascii", () => {
    for (const desc of ["Kamar Deluxe 1 malam", "Spa 2 org. / 50% off + tip & pajak? #3, café", "朝食 ラーメン 🍜", "a..b/../c"]) {
      const u = new URL("https://arus.finance" + guestUrl({ ...base(), desc }));
      expect(u.hash).toBe("");
      const [screen, id, ...rest] = (demoRoute(u.pathname, u.hash) as { route: string }).route.split("/");
      expect(screen).toBe("customer");
      expect(decodePay(id, rest.join("/"))!.desc).toBe(desc);
    }
  });
});

describe("stageAt", () => {
  test("confirmation k lands at 1.3k s, paid at 4.5 s", () => {
    expect(stageAt(NOW, NOW)).toEqual({ status: "terdeteksi", confirmations: 0 });
    expect(stageAt(NOW, NOW + 1300)).toEqual({ status: "terdeteksi", confirmations: 1 });
    expect(stageAt(NOW, NOW + 3900)).toEqual({ status: "terdeteksi", confirmations: 3 });
    expect(SETTLE_MS).toBe(4500);
    expect(stageAt(NOW, NOW + 4500)).toEqual({ status: "lunas", confirmations: 3 });
  });
});

describe("checkout choice", () => {
  test("network count reads like Confirmo's token list", () => {
    expect(networkCount("USDC")).toBe("2 jaringan");
    expect(networkCount("IDRX")).toBe("2 jaringan");
    expect(networkCount("USDT")).toBe("Hanya jaringan Solana");
  });
  test("the network button names amount, token and network", () => {
    expect(choiceLabel(baseCents(2_000_000, "USDC", 16_000), "USDC", "Base")).toBe("126.26 USDC di jaringan Base");
    expect(choiceLabel(201_005, "IDRX", "Solana")).toBe("2,010.05 IDRX di jaringan Solana");
  });
  test("start refs hold one rate per coin so the button and the lock agree", () => {
    const r = startRefs();
    expect(Object.keys(r)).toEqual(["USDT", "USDC", "IDRX"]);
    expect(r.IDRX).toBe(1);
    expect(Math.abs(r.USDC - 16_000)).toBeLessThanOrEqual(40);
    expect(Math.abs(r.USDT - 16_000)).toBeLessThanOrEqual(40);
  });
});

describe("rupiah transfer", () => {
  const paidAt = Date.UTC(2026, 11, 6, 7, 3);
  test("rupiah goes out per invoice right after it is paid", () => {
    expect(INSTANT_LINE).toBe("Rupiah dikirim ke rekening Anda secara instan setelah lunas.");
    expect(transferLine(paidAt)).toBe("Ditransfer ke rekening BCA ****1234, 14.03 WIB");
  });
  test("each invoice gets its own transfer reference", () => {
    expect(transferRef({ id: "INV-0007", paidAt })).toBe("BIFAST-2612061403-0007");
    expect(transferRef({ id: "INV-0008", paidAt })).not.toBe(transferRef({ id: "INV-0007", paidAt }));
  });
});

describe("payment screen copy", () => {
  test("three steps: token, network, payment", () => {
    expect(STEPS).toEqual(["Token", "Jaringan", "Bayar"]);
  });
  test("one network warning worded for the active tab", () => {
    expect(networkWarning("address", "USDC", "Base")).toBe("Kirim hanya USDC di jaringan Base. Token atau jaringan yang salah bisa membuat dana hilang.");
    expect(networkWarning("exchange", "IDRX", "Solana")).toBe("Penarikan dari Indodax harus IDRX di jaringan Solana. Jaringan lain tidak terpantau di tagihan ini.");
  });
  test("exchanges that are not live yet are one plain sentence", () => {
    expect(soonLine()).toBe("Tokocrypto dan Pintu segera tersedia.");
  });
  test("expired rate reads as plain text with the WIB time", () => {
    expect(expiredLine(Date.UTC(2026, 11, 6, 4, 58))).toBe("Kurs habis 11.58 WIB");
  });
});

describe("logos", () => {
  test("every coin and network has an official logo file", () => {
    const names = [...COIN_LIST, ...new Set(COIN_LIST.flatMap((c) => COINS[c].networks))];
    for (const n of names) {
      expect(LOGO[n]).toBe(`/logos/${n.toLowerCase()}.svg`);
      expect(existsSync(`public${LOGO[n]}`)).toBe(true);
    }
  });
});
