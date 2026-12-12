import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isDemoPath } from "../demo/logic";
import {
  CHAIN,
  COIN2,
  DEFAULT_CART,
  NETWORKS2,
  ORDER_ID,
  PRODUCTS,
  SITES,
  STEPS2,
  cartTotal,
  chainStage,
  countdown,
  dashboardRows,
  effectiveCart,
  isDemo2Path,
  orderQuote,
  parseStep,
  rupiahLine,
  siteOf,
  stepHash,
  tiles,
  toggleCart,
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
  test("each step belongs to one of three sites", () => {
    expect(SITES.map((s) => s.id)).toEqual(["toko", "pakd", "arus"]);
    expect(siteOf("toko")).toBe("toko");
    expect(siteOf("checkout")).toBe("toko");
    expect(siteOf("selesai")).toBe("toko");
    expect(siteOf("arus")).toBe("toko");
    expect(siteOf("login")).toBe("pakd");
    expect(siteOf("pakd")).toBe("pakd");
    expect(siteOf("onchain")).toBe("pakd");
    expect(siteOf("dashboard")).toBe("arus");
    for (const s of SITES) expect(STEPS2).toContain(s.first);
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
  test("USDT at Rp16,000 ref gives 126.39 USDT", () => {
    const q = orderQuote(2_000_000);
    expect(COIN2).toBe("USDT");
    expect(q.fee).toBe(2_000);
    expect(q.total).toBe(2_002_000);
    expect(q.rate).toBe(15_840);
    expect(q.amountText).toBe("126.39");
    expect(q.rateText).toBe("Rp15,840");
    expect(q.nominalText).toBe("Rp2,000,000");
  });
  test("networks: Solana default, Base allowed, distinct ARUS wallets", () => {
    expect(NETWORKS2).toEqual(["Solana", "Base"]);
    const s = walletAddress("Solana");
    const b = walletAddress("Base");
    expect(s).toHaveLength(44);
    expect(b).toMatch(/^0x[0-9a-f]{40}$/);
    expect(walletAddress("Solana")).toBe(s);
  });
  test("countdown mm:ss, floors at zero", () => {
    expect(countdown(5 * 60e3)).toBe("05:00");
    expect(countdown(299_001)).toBe("05:00");
    expect(countdown(298_000)).toBe("04:58");
    expect(countdown(-5)).toBe("00:00");
  });
});

describe("on-chain stage", () => {
  test("sent, then confirmations, then done, then back to store", () => {
    expect(chainStage(0)).toEqual({ confirmations: 0, detected: false, done: false, back: false });
    expect(chainStage(CHAIN.SEND_MS)).toMatchObject({ detected: true, confirmations: 1 });
    expect(chainStage(CHAIN.SEND_MS + CHAIN.CONF_MS)).toMatchObject({ confirmations: 2, done: false });
    expect(chainStage(CHAIN.SEND_MS + 2 * CHAIN.CONF_MS)).toMatchObject({ confirmations: 3, done: true, back: false });
    expect(chainStage(CHAIN.SEND_MS + 2 * CHAIN.CONF_MS + CHAIN.BACK_MS)).toMatchObject({ confirmations: 3, done: true, back: true });
    expect(chainStage(1e9).confirmations).toBe(3);
  });
});

describe("dashboard", () => {
  const now = Date.UTC(2026, 11, 12, 5, 0);
  test("rupiah line in WIB, no bank name", () => {
    expect(rupiahLine(2_000_000, now)).toBe("Rp2,000,000 masuk ke rekening IDR merchant, 12.00 WIB");
  });
  test("current order on top only once settled", () => {
    expect(dashboardRows(now, null)[0].id).not.toBe(ORDER_ID);
    const rows = dashboardRows(now, { amount: 2_000_000, network: "Solana", at: now });
    expect(rows[0]).toMatchObject({ id: ORDER_ID, amount: 2_000_000, network: "Solana", at: now });
    expect(rows[0].amountText).toBe("126.39 USDT");
    expect(rows.every((r) => r.at <= now)).toBe(true);
  });
  test("tiles sum rupiah received, merchant holds no crypto", () => {
    const rows = dashboardRows(now, { amount: 2_000_000, network: "Solana", at: now });
    const t = tiles(rows);
    expect(t[0].value).toBe(`Rp${new Intl.NumberFormat("en-US").format(rows.reduce((a, r) => a + r.amount, 0))}`);
    expect(t[1].value).toBe(String(rows.length));
    expect(t[2].value).toBe("0 USDT");
  });
});

const FORBIDDEN = [/\bbayar\b/i, /\bpembayar\b/i, /\bpembayaran\b/i, /\bmembayar\b/i, /\bpayment\b/i, /\bpay\b/i, /\bbank\b/i, /\bBCA\b/, /\bINA\b/, /\bMandiri\b/i, /subaccount/i, /indodax/i, /dimsky/i, /simulasi/i, /—/];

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
