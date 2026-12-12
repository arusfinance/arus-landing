import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  invoiceAddress,
  invoiceRef,
  payRequest,
  feeOf,
  quoteBreakdown,
  FEE_RATE,
  LOCK_MS,
  driftRef,
  parseScan,
  pakdUrl,
  LOGO,
  baseCents,
  choiceLabel,
  STEPS,
  networkWarning,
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

describe("per-invoice address", () => {
  const K = "INV-0007-k3j9x2ab";
  test("each invoice gets its own address per network, stable across calls", () => {
    expect(invoiceAddress(K, "Solana")).toBe(invoiceAddress(K, "Solana"));
    expect(invoiceAddress(K, "Solana")).not.toBe(invoiceAddress("INV-0008-k3j9x2ab", "Solana"));
    expect(invoiceAddress(K, "Solana")).not.toBe(invoiceAddress(K, "Base"));
    const many = new Set(Array.from({ length: 100 }, (_, i) => invoiceAddress(`INV-${String(i).padStart(4, "0")}-k3j9x2ab`, "Base")));
    expect(many.size).toBe(100);
  });
  test("uses the address shape of each network", () => {
    expect(invoiceAddress(K, "Base")).toMatch(/^0x[0-9a-f]{40}$/);
    expect(invoiceAddress(K, "Solana")).toMatch(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/);
    expect(invoiceRef(K)).toMatch(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/);
    expect(invoiceRef(K)).not.toBe(invoiceAddress(K, "Solana"));
  });
});

describe("payment request in the QR", () => {
  const K = "INV-0007-k3j9x2ab";
  test("Solana follows Solana Pay: address, amount, token mint, reference, label, invoice", () => {
    const u = payRequest({ coin: "USDT", network: "Solana", cents: 12_639 }, K, "INV-0007");
    expect(u).toBe(
      `solana:${invoiceAddress(K, "Solana")}?amount=126.39&spl-token=Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB&reference=${invoiceRef(K)}&label=Villa%20Kemuning&message=INV-0007`,
    );
  });
  test("Base follows EIP-681: token contract on chain 8453, transfer to the invoice address in base units", () => {
    const u = payRequest({ coin: "USDC", network: "Base", cents: 12_639 }, K, "INV-0007");
    expect(u).toBe(`ethereum:0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913@8453/transfer?address=${invoiceAddress(K, "Base")}&uint256=126390000`);
  });
});

describe("token amount", () => {
  test("platform fee is 0.1% of the bill, paid by the payer", () => {
    expect(FEE_RATE).toBe(0.001);
    expect(feeOf(2_000_000)).toBe(2_000);
    expect(feeOf(750_000)).toBe(750);
  });
  test("follows the agreed example: bill 2,000,000 + fee 2,000 at Rp15,840 is 126.39 USDT", () => {
    expect(payerRate("USDT", 16_000)).toBe(15_840);
    expect(baseCents(2_000_000, "USDT", 16_000)).toBe(12_639);
    expect(tokenAmount(12_639)).toBe("126.39");
  });
  test("breakdown: ARUS sells 126.39 at Indodax Rp16,000 for 2,022,240, merchant gets 2,000,000, ARUS keeps 22,240", () => {
    expect(quoteBreakdown(2_000_000, "USDT", 16_000)).toEqual({ bill: 2_000_000, fee: 2_000, total: 2_002_000, rate: 15_840, cents: 12_639, sold: 2_022_240, revenue: 22_240 });
  });
  test("USDC is priced like USDT", () => {
    expect(payerRate("USDC", 16_000)).toBe(15_840);
    expect(baseCents(2_000_000, "USDC", 16_000)).toBe(12_639);
  });
  test("IDRX uses its own spread plus the same fee", () => {
    expect(payerRate("IDRX", 1)).toBeCloseTo(0.995);
    expect(baseCents(2_000_000, "IDRX", 1)).toBe(201_206_030);
    expect(tokenAmount(201_206_030)).toBe("2,012,060.30");
  });
  test("the rate stays locked for 5 minutes and the reference price does not drift", () => {
    expect(LOCK_MS).toBe(300_000);
    expect(driftRef("USDT")).toBe(16_000);
    expect(driftRef("USDC")).toBe(16_000);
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
  test("the PAKD example is Indodax", () => {
    expect(EXCHANGES).toEqual(["Indodax"]);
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
  test("paidFrom names the PAKD app or the wallet as the transaction source", () => {
    expect(paidFrom({ method: "pakd", exchange: "Indodax" })).toBe("Transaksi dari app PAKD (Indodax)");
    expect(paidFrom({ method: "wallet" })).toBe("Transaksi dari wallet");
    expect(paidFrom(undefined)).toBe("Transaksi dari wallet");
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

describe("PAKD scan", () => {
  test("reads an invoice from a scanned or pasted link, with or without the domain", () => {
    const path = guestUrl(base());
    for (const t of [path, `https://arus.finance${path}`, `  arus.finance${path}\n`]) expect(parseScan(t)).toMatchObject({ id: "INV-0007", amount: 2_000_000, token: TOKEN, desc: "Kamar Deluxe 1 malam" });
  });
  test("returns null for anything that is not an ARUS invoice link", () => {
    for (const t of ["", "hello", "https://example.com/x", "/demo/customer/INV-0007", "solana:abc?amount=1"]) expect(parseScan(t)).toBeNull();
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
    expect(methods.has("Transaksi dari wallet")).toBe(true);
    expect(methods.has("Transaksi dari app PAKD (Indodax)")).toBe(true);
  });
});

describe("demo routes", () => {
  test("only /demo and paths under it open the demo", () => {
    expect(isDemoPath("/demo")).toBe(true);
    expect(isDemoPath("/demo/merchant")).toBe(true);
    expect(isDemoPath("/demo/customer/INV-0001/x")).toBe(true);
    expect(isDemoPath("/demo/pakd")).toBe(true);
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
  test("opens the PAKD app page", () => {
    expect(pakdUrl()).toBe("/demo/pakd");
    expect(demoRoute("/demo/pakd", "")).toEqual({ route: "pakd" });
    expect(demoRoute("/demo/pakd/", "#/x")).toEqual({ route: "pakd" });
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
    expect(choiceLabel(baseCents(2_000_000, "USDC", 16_000), "USDC", "Base")).toBe("126.39 USDC di jaringan Base");
    expect(choiceLabel(201_005, "IDRX", "Solana")).toBe("2,010.05 IDRX di jaringan Solana");
  });
  test("start refs hold one rate per coin so the button and the lock agree", () => {
    const r = startRefs();
    expect(Object.keys(r)).toEqual(["USDT", "USDC", "IDRX"]);
    expect(r.IDRX).toBe(1);
    expect(r.USDC).toBe(16_000);
    expect(r.USDT).toBe(16_000);
  });
});

describe("rupiah transfer", () => {
  const paidAt = Date.UTC(2026, 11, 6, 7, 3);
  test("rupiah lands in the merchant IDR account per invoice right after it is paid", () => {
    expect(INSTANT_LINE).toBe("Rupiah masuk ke rekening IDR Anda secara instan setelah lunas.");
    expect(transferLine(paidAt)).toBe("Masuk ke rekening IDR ****1234, 14.03 WIB");
  });
  test("each invoice gets its own settlement reference", () => {
    expect(transferRef({ id: "INV-0007", paidAt })).toBe("IDR-2612061403-0007");
    expect(transferRef({ id: "INV-0008", paidAt })).not.toBe(transferRef({ id: "INV-0007", paidAt }));
  });
});

describe("checkout screen copy", () => {
  test("three steps: token, network, send", () => {
    expect(STEPS).toEqual(["Token", "Jaringan", "Kirim"]);
  });
  test("one network warning for sending from a wallet", () => {
    expect(networkWarning("USDC", "Base")).toBe("Kirim hanya USDC di jaringan Base. Token atau jaringan yang salah bisa membuat dana hilang.");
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

const FORBIDDEN = [/\b(bayar|membayar|pembayar|pembayaran|dibayar)\b/i, /bank ina|subaccount/i, /—/];
const ROUTE_LITERAL = /"bayar"/g;

const forbiddenHits = (src: string) =>
  src.replace(ROUTE_LITERAL, "").split("\n").filter((line) => FORBIDDEN.some((r) => r.test(line)));

describe("wording rules", () => {
  test("scanner catches strings, JSX text and text between JSX expressions, but not the legacy route literal", () => {
    const src = `const a = "Bayar sekarang";\n<p>{rp(x)} masuk ke subaccount {BANK}</p>\nt = \`x — y\`;\nif (screen === "bayar") relayPay(payerRate);`;
    expect(forbiddenHits(src)).toHaveLength(3);
  });
  for (const f of ["logic.ts", "Demo.tsx"]) {
    test(`${f} shows no payment words, bank names, subaccount or em-dash`, () => {
      expect(forbiddenHits(readFileSync(join(import.meta.dir, f), "utf8"))).toEqual([]);
    });
  }
});
