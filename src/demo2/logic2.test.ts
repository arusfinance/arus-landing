import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isDemoPath } from "../demo/logic";
import {
  CHAIN,
  COIN2,
  DEFAULT_CART,
  METHOD_LABEL,
  NETWORKS2,
  ORDER_ID,
  PRODUCTS,
  SEED_LAST_VW,
  SITES,
  STEPS2,
  VW_NOTE,
  VW_POOL,
  allocateWallet,
  cartTotal,
  chainStage,
  countdown,
  dashboardRows,
  effectiveCart,
  firstStepOf,
  isDemo2Path,
  journey,
  orderQuote,
  parseStep,
  rupiahLine,
  siteOf,
  stepHash,
  tiles,
  toggleCart,
  vwLabel,
  vwName,
  walletAddress,
} from "./logic2";

describe("routing", () => {
  test("demo2 paths", () => {
    expect(isDemo2Path("/demo2")).toBe(true);
    expect(isDemo2Path("/demo2/")).toBe(true);
    expect(isDemo2Path("/demo2/anything")).toBe(true);
    expect(isDemo2Path("/demo")).toBe(false);
    expect(isDemo2Path("/demo22")).toBe(false);
    expect(isDemo2Path("/")).toBe(false);
  });
  test("old demo check does not catch demo2", () => {
    expect(isDemoPath("/demo2")).toBe(false);
    expect(isDemoPath("/demo2/x")).toBe(false);
  });
});

describe("steps", () => {
  test("parse hash, default toko", () => {
    expect(parseStep("")).toBe("toko");
    expect(parseStep("#/pakd")).toBe("pakd");
    expect(parseStep("#/dashboard")).toBe("dashboard");
    expect(parseStep("#/nonsense")).toBe("toko");
    expect(stepHash("checkout")).toBe("#/checkout");
  });
  test("each step belongs to one of four sites", () => {
    expect(SITES.map((s) => s.id)).toEqual(["toko", "arus", "metode", "dash"]);
    expect(siteOf("toko")).toBe("toko");
    expect(siteOf("checkout")).toBe("toko");
    expect(siteOf("selesai")).toBe("toko");
    expect(siteOf("arus")).toBe("arus");
    expect(siteOf("onchain")).toBe("arus");
    expect(siteOf("login")).toBe("metode");
    expect(siteOf("pakd")).toBe("metode");
    expect(siteOf("wallet")).toBe("metode");
    expect(siteOf("dashboard")).toBe("dash");
    for (const s of SITES) expect(STEPS2).toContain(s.first);
  });
  test("two equal transaction methods, each with its own first screen", () => {
    expect(METHOD_LABEL).toEqual({ pakd: "Akun PAKD", wallet: "Wallet non-kustodian" });
    expect(firstStepOf("pakd")).toBe("login");
    expect(firstStepOf("wallet")).toBe("wallet");
    expect(parseStep("#/wallet")).toBe("wallet");
  });
});

describe("cart and order", () => {
  test("default order is Rp2,000,000", () => {
    expect(cartTotal(DEFAULT_CART)).toBe(2_000_000);
    expect(effectiveCart([])).toEqual(DEFAULT_CART);
    expect(PRODUCTS.find((p) => p.id === DEFAULT_CART[0])?.price).toBe(2_000_000);
  });
  test("toggle adds and removes", () => {
    const a = toggleCart([], DEFAULT_CART[0]);
    expect(a).toEqual(DEFAULT_CART);
    expect(toggleCart(a, DEFAULT_CART[0])).toEqual([]);
    const other = PRODUCTS[1].id === DEFAULT_CART[0] ? PRODUCTS[0] : PRODUCTS[1];
    expect(cartTotal(toggleCart(a, other.id))).toBe(2_000_000 + other.price);
  });
  test("order id looks like a store order", () => {
    expect(ORDER_ID).toMatch(/^RJ-\d+$/);
  });
});

describe("quote", () => {
  test("fixed platform fee of Rp2,500 is added to the transaction value", () => {
    const q = orderQuote(2_000_000);
    expect(q.fee).toBe(2_500);
    expect(q.total).toBe(2_002_500);
    expect(q.feeText).toBe("Rp2,500");
    expect(q.totalText).toBe("Rp2,002,500");
    expect(orderQuote(950_000).fee).toBe(2_500);
    expect(orderQuote(950_000).total).toBe(952_500);
  });
  test("agreed example: Rp15,840 per USDT, user sends 126.42 USDT, sold for Rp2,022,720", () => {
    const q = orderQuote(2_000_000);
    expect(COIN2).toBe("USDT");
    expect(q.refText).toBe("Rp16,000");
    expect(q.rate).toBe(15_840);
    expect(q.rateText).toBe("Rp15,840");
    expect(q.amountText).toBe("126.42");
    expect(q.sold).toBe(2_022_720);
    expect(q.soldText).toBe("Rp2,022,720");
    expect(q.revenue).toBe(22_720);
    expect(q.nominalText).toBe("Rp2,000,000");
  });
  test("countdown mm:ss, floors at zero", () => {
    expect(countdown(5 * 60e3)).toBe("05:00");
    expect(countdown(299_001)).toBe("05:00");
    expect(countdown(298_000)).toBe("04:58");
    expect(countdown(-5)).toBe("00:00");
  });
});

describe("virtual wallet on-chain", () => {
  test("pool of 30, the demo order gets #17 after the seeded #16", () => {
    expect(VW_POOL).toBe(30);
    expect(SEED_LAST_VW).toBe(16);
    expect(allocateWallet(SEED_LAST_VW)).toBe(17);
    expect(vwLabel(17)).toBe("Virtual wallet on-chain #17");
    expect(vwName(17)).toBe("virtual wallet on-chain #17");
    expect(VW_NOTE).toBe("alamat blockchain milik ARUS, bukan rekening bank");
  });
  test("rotates through the pool and wraps after 30", () => {
    expect(allocateWallet(29)).toBe(30);
    expect(allocateWallet(30)).toBe(1);
    const seen = new Set<number>();
    let n = 0;
    for (let i = 0; i < VW_POOL; i++) seen.add((n = allocateWallet(n)!));
    expect(seen.size).toBe(VW_POOL);
    expect(Math.min(...seen)).toBe(1);
    expect(Math.max(...seen)).toBe(VW_POOL);
  });
  test("skips wallets still in their cooling period, none left when all are busy", () => {
    expect(allocateWallet(16, [17, 18])).toBe(19);
    expect(allocateWallet(30, [1])).toBe(2);
    expect(allocateWallet(5, Array.from({ length: VW_POOL }, (_, i) => i + 1))).toBeNull();
  });
  test("one stable address per wallet and network, different wallets differ", () => {
    expect(NETWORKS2).toEqual(["Solana", "Base"]);
    expect(walletAddress(17, "Solana")).toHaveLength(44);
    expect(walletAddress(17, "Base")).toMatch(/^0x[0-9a-f]{40}$/);
    expect(walletAddress(17, "Solana")).toBe(walletAddress(17, "Solana"));
    expect(walletAddress(18, "Solana")).not.toBe(walletAddress(17, "Solana"));
  });
});

describe("on-chain stage", () => {
  test("asset in, final network confirmation, webhook, then back to store", () => {
    const inAt = CHAIN.IN_MS;
    const finalAt = inAt + CHAIN.FINAL_MS;
    const hookAt = finalAt + CHAIN.HOOK_MS;
    expect(chainStage(0)).toEqual({ received: false, final: false, webhook: false, back: false });
    expect(chainStage(inAt)).toEqual({ received: true, final: false, webhook: false, back: false });
    expect(chainStage(finalAt)).toEqual({ received: true, final: true, webhook: false, back: false });
    expect(chainStage(hookAt)).toEqual({ received: true, final: true, webhook: true, back: false });
    expect(chainStage(hookAt + CHAIN.BACK_MS)).toEqual({ received: true, final: true, webhook: true, back: true });
  });
});

describe("journey", () => {
  test("follows the agreed sequence: in, final, webhook, pass through, sold, forwarded", () => {
    const j = journey(2_000_000, 17, "pakd").map((x) => x.label);
    expect(j).toEqual([
      "126.42 USDT masuk ke virtual wallet on-chain #17",
      "Konfirmasi final jaringan",
      "Webhook ke toko: transaksi berhasil",
      "Pass through: saldo virtual wallet #17 kembali 0 USDT",
      "Dijual di PAKD Rp2,022,720",
      "Rp2,000,000 diteruskan ke rekening IDR merchant",
    ]);
  });
  test("names the method the asset came from", () => {
    expect(journey(2_000_000, 17, "pakd")[0].sub).toBe("Dikirim on-chain dari akun PAKD pengguna");
    expect(journey(2_000_000, 17, "wallet")[0].sub).toBe("Dikirim on-chain dari wallet non-kustodian pengguna");
    expect(journey(2_000_000, 17, "wallet")[5].sub).toBe("ARUS tidak menyimpan rupiah merchant");
  });
});

describe("dashboard", () => {
  const now = Date.UTC(2026, 11, 12, 5, 0);
  test("rupiah line in WIB, no bank name", () => {
    expect(rupiahLine(2_000_000, now)).toBe("Rp2,000,000 diteruskan ke rekening IDR merchant, 12.00 WIB");
  });
  test("current order on top only once settled", () => {
    expect(dashboardRows(now, null)[0].id).not.toBe(ORDER_ID);
    const rows = dashboardRows(now, { amount: 2_000_000, network: "Solana", at: now, vw: 17, via: "pakd" });
    expect(rows[0]).toMatchObject({ id: ORDER_ID, amount: 2_000_000, network: "Solana", at: now, vw: 17 });
    expect(rows[0].amountText).toBe("126.42 USDT");
    expect(rows.slice(1).map((r) => r.vw)).toEqual([16, 15, 14, 13]);
    expect(rows.every((r) => r.at <= now)).toBe(true);
  });
  test("tiles sum rupiah forwarded, merchant holds no crypto", () => {
    const rows = dashboardRows(now, { amount: 2_000_000, network: "Solana", at: now, vw: 17, via: "wallet" });
    const t = tiles(rows);
    expect(t[0].value).toBe(`Rp${new Intl.NumberFormat("en-US").format(rows.reduce((a, r) => a + r.amount, 0))}`);
    expect(t[1].value).toBe(String(rows.length));
    expect(t[2].value).toBe("0 USDT");
  });
});

const FORBIDDEN = [/bayar/i, /\bpayment\b/i, /\bpay\b/i, /pembeli/i, /purwarupa|prototype|mock-?up|\btesting\b|acquirer|\bPJT\b/i, /24 jam|batch|09\.00|15\.00|rekening penampung|dana talangan/i, /0\.1%|126\.39|2,022,240/, /(?<!bukan rekening )\bbank\b/i, /\bBCA\b/, /\bINA\b/, /\bMandiri\b/i, /subaccount/i, /indodax/i, /dimsky/i, /simulasi/i, /—/];

function visibleStrings(src: string): string[] {
  const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
  const out: string[] = [];
  for (const m of code.matchAll(/"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)) out.push(m[1] ?? m[2] ?? m[3]);
  for (const m of code.matchAll(/>([^<>{}]+)</g)) out.push(m[1]);
  return out;
}

describe("wording rules", () => {
  const dir = import.meta.dir;
  const files = readdirSync(dir).filter((f) => f.endsWith(".tsx") || f === "logic2.ts");
  test("scans the demo2 sources", () => {
    expect(files).toContain("logic2.ts");
    expect(files).toContain("Demo2.tsx");
  });
  test("extractor catches strings and JSX text", () => {
    const s = visibleStrings(`const a = "Bayar sekarang"; <p className="x">Silakan pay</p>; t = \`x — y\``);
    expect(s.some((x) => FORBIDDEN[0].test(x))).toBe(true);
    expect(s.some((x) => /\bpay\b/i.test(x))).toBe(true);
    expect(s.some((x) => x.includes("—"))).toBe(true);
    expect(visibleStrings(`import { payerRate } from "x"`).some((x) => /\bpay\b/i.test(x))).toBe(false);
  });
  for (const f of ["logic2.ts", "Demo2.tsx"]) {
    test(`${f} has no forbidden words in strings or JSX text`, () => {
      const hits = visibleStrings(readFileSync(join(dir, f), "utf8")).filter((s) => FORBIDDEN.some((r) => r.test(s)));
      expect(hits).toEqual([]);
    });
    test(`${f} has no em-dash anywhere`, () => {
      expect(readFileSync(join(dir, f), "utf8").includes("—")).toBe(false);
    });
  }
  test("every tsx in demo2 is clean", () => {
    for (const f of files) {
      const hits = visibleStrings(readFileSync(join(dir, f), "utf8")).filter((s) => FORBIDDEN.some((r) => r.test(s)));
      expect({ f, hits }).toEqual({ f, hits: [] });
    }
  });
});
