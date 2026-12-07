import { describe, expect, test } from "bun:test";
import { copy, langOf, pathOf } from "./i18n";
import { isDemoPath } from "./demo/logic";

const leaves = (o: unknown, p = ""): [string, unknown][] =>
  o !== null && typeof o === "object"
    ? Object.entries(o).flatMap(([k, v]) => leaves(v, p ? `${p}.${k}` : k))
    : [[p, o]];

describe("i18n", () => {
  const en = new Map(leaves(copy.en));
  const id = new Map(leaves(copy.id));

  test("every en key exists and is non-empty in id", () => {
    for (const k of en.keys()) expect([k, typeof id.get(k) === "string" && (id.get(k) as string).trim() !== ""]).toEqual([k, true]);
  });

  test("every id key exists and is non-empty in en", () => {
    for (const k of id.keys()) expect([k, typeof en.get(k) === "string" && (en.get(k) as string).trim() !== ""]).toEqual([k, true]);
  });

  test("no em-dash in any copy", () => {
    for (const [k, v] of [...en, ...id]) expect([k, String(v).includes("—")]).toEqual([k, false]);
  });

  test("id never frames crypto as a payment instrument", () => {
    for (const [k, v] of id) expect([k, /pembayaran (dengan|menggunakan|pakai) (aset )?kripto/i.test(String(v))]).toEqual([k, false]);
  });

  test("url decides the language", () => {
    expect(langOf("/")).toBe("en");
    expect(langOf("/id")).toBe("id");
    expect(langOf("/id/")).toBe("id");
    expect(langOf("/idx")).toBe("en");
    expect(langOf("/demo")).toBe("en");
    expect(pathOf("en")).toBe("/");
    expect(pathOf("id")).toBe("/id");
  });

  test("/id does not hit demo routing", () => {
    expect(isDemoPath("/id")).toBe(false);
    expect(isDemoPath("/demo/merchant")).toBe(true);
  });
});
