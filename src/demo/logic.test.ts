import { describe, expect, test } from "bun:test";
import { addressFor, decodePay, demoRoute, encodePay, guestUrl, isDemoPath, merchantUrl, newInvoice, resolvePayer, type Invoice } from "./logic";

const NOW = 1_796_000_000_000;
const base = () => newInvoice(7, 2_000_000, "Kamar Deluxe 1 malam", NOW);

describe("addressFor", () => {
  test("is stable for the same invoice and network", () => {
    expect(addressFor("INV-0007", "Tron")).toBe(addressFor("INV-0007", "Tron"));
  });
  test("differs across invoices and networks", () => {
    expect(addressFor("INV-0007", "Tron")).not.toBe(addressFor("INV-0008", "Tron"));
    expect(addressFor("INV-0007", "Polygon")).not.toBe(addressFor("INV-0007", "Base"));
  });
  test("keeps the network address shape", () => {
    expect(addressFor("INV-0007", "Tron")).toMatch(/^T[1-9A-HJ-NP-Za-km-z]{33}$/);
    expect(addressFor("INV-0007", "Ethereum")).toMatch(/^0x[0-9a-f]{40}$/);
  });
  test("new invoices use it", () => {
    expect(base().address).toBe(addressFor("INV-0007", "Tron"));
  });
});

describe("pay link", () => {
  test("round trips the fields the payer sees", () => {
    const inv: Invoice = { ...base(), coin: "USDC", network: "Base", ref: 15_985, address: addressFor("INV-0007", "Base") };
    const out = decodePay(inv.id, encodePay(inv))!;
    expect(out).not.toBeNull();
    expect(out.id).toBe("INV-0007");
    expect(out.amount).toBe(2_000_000);
    expect(out.desc).toBe("Kamar Deluxe 1 malam");
    expect(out.coin).toBe("USDC");
    expect(out.network).toBe("Base");
    expect(out.ref).toBe(15_985);
    expect(out.address).toBe(inv.address);
    expect(out.status).toBe("menunggu");
    expect(Math.abs(out.lockUntil - inv.lockUntil)).toBeLessThan(1000);
  });
  test("keeps dots, slashes, symbols and non-ascii in the description", () => {
    const desc = "Spa 2 org. / 50% off + tip & pajak, café";
    expect(decodePay("INV-0007", encodePay({ ...base(), desc }))!.desc).toBe(desc);
  });
  test("stays short", () => {
    expect(encodePay(base()).length).toBeLessThanOrEqual(42);
    expect(guestUrl(base())).toBe(`/demo/customer/INV-0007/${encodePay(base())}`);
  });
  test("has no characters that need escaping in a URL fragment for ascii text", () => {
    expect(encodePay(base())).toMatch(/^[A-Za-z0-9._~!*'()+-]+$/);
  });
  test("returns null for missing or broken data", () => {
    expect(decodePay("INV-0007", undefined)).toBeNull();
    expect(decodePay("INV-0007", "")).toBeNull();
    expect(decodePay("INV-0007", "zz")).toBeNull();
    expect(decodePay("INV-0007", "abc.99.cc0.x.desc")).toBeNull();
    expect(decodePay("INV-0007", "%E0%A4%A.00.cc0.tfq.x")).toBeNull();
    expect(decodePay("INV-0007", "16ck0.00.cc0.tfq.%E0%A4%A")).toBeNull();
  });
  test("rejects amounts outside the invoice limits", () => {
    expect(decodePay("INV-0007", encodePay({ ...base(), amount: 5 }))).toBeNull();
  });
});

describe("resolvePayer", () => {
  const stored: Invoice = { ...base(), status: "lunas", ref: 16_030 };
  const link = decodePay("INV-0007", encodePay(base()));
  test("prefers the invoice saved on this phone", () => {
    expect(resolvePayer(stored, link)).toEqual({ inv: stored, local: true });
  });
  test("uses the link when this phone has no such invoice", () => {
    expect(resolvePayer(undefined, link)).toEqual({ inv: link!, local: false });
  });
  test("uses the link when this phone holds a different invoice with the same number", () => {
    const other: Invoice = { ...base(), amount: 500_000, desc: "Sarapan 2 orang" };
    expect(resolvePayer(other, link)).toEqual({ inv: link!, local: false });
  });
  test("uses the saved invoice for old links without data", () => {
    expect(resolvePayer(stored, null)).toEqual({ inv: stored, local: true });
  });
  test("returns nothing for an old link on another phone", () => {
    expect(resolvePayer(undefined, null)).toEqual({ inv: undefined, local: false });
  });
});

describe("demo routes", () => {
  test("only /demo and paths under it open the demo", () => {
    expect(isDemoPath("/demo")).toBe(true);
    expect(isDemoPath("/demo/")).toBe(true);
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
    expect(demoRoute("/demo/merchant", "#/baru")).toEqual({ route: "baru" });
  });
  test("reads the customer page from the path", () => {
    expect(demoRoute("/demo/customer/INV-0007/abc.00.x", "")).toEqual({ route: "customer/INV-0007/abc.00.x" });
    expect(demoRoute("/demo/customer/INV-0001/x", "")).toEqual({ route: "customer/INV-0001/x" });
  });
  test("sends /demo and unknown paths to the merchant app", () => {
    expect(demoRoute("/demo", "")).toEqual({ redirect: "/demo/merchant" });
    expect(demoRoute("/demo/", "")).toEqual({ redirect: "/demo/merchant" });
    expect(demoRoute("/demo/apa", "")).toEqual({ redirect: "/demo/merchant" });
  });
  test("moves old hash links to their actor", () => {
    expect(demoRoute("/demo", "#/bayar/INV-0007/16v7k.00.ccg.tpkwr6.Kamar+Deluxe+1+malam")).toEqual({
      redirect: "/demo/customer/INV-0007/16v7k.00.ccg.tpkwr6.Kamar+Deluxe+1+malam",
    });
    expect(demoRoute("/demo/", "#/tagihan/INV-0007")).toEqual({ redirect: "/demo/merchant#/tagihan/INV-0007" });
    expect(demoRoute("/demo", "#/riwayat")).toEqual({ redirect: "/demo/merchant#/riwayat" });
  });
  test("customer url survives a browser round trip with spaces, symbols and non-ascii", () => {
    for (const desc of ["Kamar Deluxe 1 malam", "Spa 2 org. / 50% off + tip & pajak? #3, café", "朝食 ラーメン 🍜", "a..b/../c"]) {
      const inv = { ...base(), desc };
      const u = new URL("https://arus.dimsky.xyz" + guestUrl(inv));
      expect(u.hash).toBe("");
      expect(u.search).toBe("");
      const r = demoRoute(u.pathname, u.hash) as { route: string };
      const [screen, id, ...rest] = r.route.split("/");
      expect(screen).toBe("customer");
      expect(id).toBe("INV-0007");
      expect(decodePay(id, rest.join("/"))!.desc).toBe(desc);
    }
  });
  test("an old link and its redirect decode to the same invoice", () => {
    const data = encodePay(base());
    const r = demoRoute("/demo", `#/bayar/INV-0007/${data}`) as { redirect: string };
    const u = new URL("https://arus.dimsky.xyz" + r.redirect);
    const [, id, ...rest] = (demoRoute(u.pathname, u.hash) as { route: string }).route.split("/");
    expect(decodePay(id, rest.join("/"))!.amount).toBe(2_000_000);
  });
});
