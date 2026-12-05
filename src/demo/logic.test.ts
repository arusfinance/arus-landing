import { describe, expect, test } from "bun:test";
import { addressFor, decodePay, encodePay, newInvoice, payPath, resolvePayer, type Invoice } from "./logic";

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
    expect(payPath(base())).toBe(`bayar/INV-0007/${encodePay(base())}`);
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
