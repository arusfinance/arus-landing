import { describe, expect, test } from "bun:test";
import { addressFor, decodePay, demoRoute, encodePay, guestUrl, isDemoPath, merchantUrl, newInvoice, newToken, relayKey, resolvePayer, SETTLE_MS, stageAt, type Invoice } from "./logic";
import { KEY_RE } from "../../relay/server";

const NOW = 1_796_000_000_000;
const TOKEN = "k3j9x2ab";
const base = () => newInvoice(7, 2_000_000, "Kamar Deluxe 1 malam", NOW, TOKEN);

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
    expect(encodePay(base()).length).toBeLessThanOrEqual(50);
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
    const other: Invoice = { ...base(), amount: 500_000, desc: "Sarapan 2 orang", token: "zzzzzzzz" };
    expect(resolvePayer(other, link)).toEqual({ inv: link!, local: false });
    const oldLink = decodePay("INV-0007", encodePay({ ...base(), token: undefined }))!;
    expect(resolvePayer({ ...other, token: undefined }, oldLink)).toEqual({ inv: oldLink, local: false });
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

describe("relay token", () => {
  test("is 8 random base36 characters", () => {
    const a = newToken();
    expect(a).toMatch(/^[0-9a-z]{8}$/);
    expect(new Set(Array.from({ length: 200 }, newToken)).size).toBe(200);
  });
  test("new invoices get one", () => {
    expect(newInvoice(7, 2_000_000, "x", NOW).token).toMatch(/^[0-9a-z]{8}$/);
  });
  test("travels in the pay link", () => {
    expect(decodePay("INV-0007", encodePay(base()))!.token).toBe(TOKEN);
  });
  test("old links without a token still open, without one", () => {
    const old = encodePay({ ...base(), token: undefined });
    expect(old.split(".")[1]).toBe("00");
    const inv = decodePay("INV-0007", old)!;
    expect(inv.amount).toBe(2_000_000);
    expect(inv.token).toBeUndefined();
    expect(relayKey(inv)).toBeNull();
  });
  test("rejects a malformed token", () => {
    expect(decodePay("INV-0007", "16ck0.00K3J9X2AB.cc0.tfq.x")).toBeNull();
    expect(decodePay("INV-0007", "16ck0.00k3j9.cc0.tfq.x")).toBeNull();
  });
  test("relay key is unique per invoice and token, and passes the server check", () => {
    const k = relayKey(base())!;
    expect(k).toBe("INV-0007-k3j9x2ab");
    expect(KEY_RE.test(k)).toBe(true);
    expect(relayKey({ ...base(), token: "zzzzzzzz" })).not.toBe(k);
  });
  test("the saved invoice only counts as this phone's when the token matches", () => {
    const stored = base();
    expect(resolvePayer(stored, decodePay("INV-0007", encodePay(base())))).toEqual({ inv: stored, local: true });
    const other = decodePay("INV-0007", encodePay({ ...base(), token: "zzzzzzzz" }))!;
    expect(resolvePayer(stored, other)).toEqual({ inv: other, local: false });
  });
});

describe("stageAt", () => {
  const t0 = NOW;
  test("detected at once with no confirmations", () => {
    expect(stageAt(t0, t0)).toEqual({ status: "terdeteksi", confirmations: 0 });
    expect(stageAt(t0, t0 - 500)).toEqual({ status: "terdeteksi", confirmations: 0 });
  });
  test("confirmation k lands at 1.3k s", () => {
    expect(stageAt(t0, t0 + 1299)).toEqual({ status: "terdeteksi", confirmations: 0 });
    expect(stageAt(t0, t0 + 1300)).toEqual({ status: "terdeteksi", confirmations: 1 });
    expect(stageAt(t0, t0 + 2600)).toEqual({ status: "terdeteksi", confirmations: 2 });
    expect(stageAt(t0, t0 + 3900)).toEqual({ status: "terdeteksi", confirmations: 3 });
  });
  test("paid at 1.3*3+0.6 s and after", () => {
    expect(SETTLE_MS).toBe(4500);
    expect(stageAt(t0, t0 + 4499).status).toBe("terdeteksi");
    expect(stageAt(t0, t0 + 4500)).toEqual({ status: "lunas", confirmations: 3 });
    expect(stageAt(t0, t0 + 3_600_000)).toEqual({ status: "lunas", confirmations: 3 });
  });
});
