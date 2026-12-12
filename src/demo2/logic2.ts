import { LOCK_MS, baseCents, clock, invoiceAddress, quoteBreakdown, rp, rpRate, tokenAmount } from "../demo/logic";

const BASE = "/demo2";
export const isDemo2Path = (p: string) => p === BASE || p.startsWith(`${BASE}/`);

export const STEPS2 = ["toko", "checkout", "arus", "login", "pakd", "onchain", "selesai", "dashboard"] as const;
export type Step2 = (typeof STEPS2)[number];
export type SiteId = "toko" | "pakd" | "arus";

export const SITES: { id: SiteId; label: string; first: Step2 }[] = [
  { id: "toko", label: "Toko online", first: "toko" },
  { id: "pakd", label: "Exchange (PAKD)", first: "login" },
  { id: "arus", label: "Dashboard ARUS", first: "dashboard" },
];

const SITE_OF: Record<Step2, SiteId> = {
  toko: "toko",
  checkout: "toko",
  arus: "toko",
  login: "pakd",
  pakd: "pakd",
  onchain: "pakd",
  selesai: "toko",
  dashboard: "arus",
};
export const siteOf = (s: Step2) => SITE_OF[s];
export const parseStep = (hash: string): Step2 => {
  const h = hash.replace(/^#\/?/, "") as Step2;
  return STEPS2.includes(h) ? h : "toko";
};
export const stepHash = (s: Step2) => `#/${s}`;

export const STORE = { name: "Rumah Jati", tagline: "Furnitur kayu jati untuk rumah", city: "Jepara, Jawa Tengah" };
export const ORDER_ID = "RJ-10482";

export type Product = { id: string; name: string; detail: string; price: number; tone: string };
export const PRODUCTS: Product[] = [
  { id: "kursi-santai", name: "Kursi santai jati", detail: "Jati solid, dudukan rotan", price: 2_000_000, tone: "#c89f74" },
  { id: "meja-kopi", name: "Meja kopi bundar", detail: "Diameter 80 cm", price: 1_350_000, tone: "#a77a52" },
  { id: "rak-buku", name: "Rak buku 5 susun", detail: "Tinggi 180 cm", price: 2_750_000, tone: "#8c6443" },
  { id: "bangku-teras", name: "Bangku teras", detail: "Panjang 150 cm", price: 1_800_000, tone: "#b88c63" },
  { id: "nakas", name: "Nakas dua laci", detail: "Finishing natural", price: 950_000, tone: "#d4b48e" },
  { id: "cermin", name: "Cermin bingkai jati", detail: "60 x 90 cm", price: 1_150_000, tone: "#9b7350" },
];
export const DEFAULT_CART = ["kursi-santai"];
export const BUYER = {
  name: "Sari Wulandari",
  email: "sari.wulandari@contoh.id",
  phone: "0812 3456 7890",
  address: "Jl. Kaliurang Km 7 No. 12, Sleman, DI Yogyakarta 55581",
};

export const toggleCart = (cart: string[], id: string) => (cart.includes(id) ? cart.filter((x) => x !== id) : [...cart, id]);
export const effectiveCart = (cart: string[]) => (cart.length ? cart : DEFAULT_CART);
export const cartItems = (cart: string[]) => cart.map((id) => PRODUCTS.find((p) => p.id === id)!).filter(Boolean);
export const cartTotal = (cart: string[]) => cartItems(cart).reduce((a, p) => a + p.price, 0);

export const COIN2 = "USDT" as const;
export const REF2 = 16_000;
export const NETWORKS2 = ["Solana", "Base"] as const;
export type Network2 = (typeof NETWORKS2)[number];
export const LOCK2_MS = LOCK_MS;

export function orderQuote(amount: number) {
  const q = quoteBreakdown(amount, COIN2, REF2);
  return {
    ...q,
    nominalText: rp(amount),
    feeText: rp(q.fee),
    totalText: rp(q.total),
    rateText: rpRate(q.rate),
    amountText: tokenAmount(q.cents),
  };
}
export const walletAddress = (network: string) => invoiceAddress(`demo2:${ORDER_ID}`, network);

const pad = (n: number) => String(n).padStart(2, "0");
export const countdown = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
};

export const CHAIN = { SEND_MS: 1600, CONF_MS: 1200, BACK_MS: 1800, TOTAL: 3 };
export function chainStage(t: number) {
  if (t < CHAIN.SEND_MS) return { confirmations: 0, detected: false, done: false, back: false };
  const confirmations = Math.min(CHAIN.TOTAL, 1 + Math.floor((t - CHAIN.SEND_MS) / CHAIN.CONF_MS));
  const doneAt = CHAIN.SEND_MS + (CHAIN.TOTAL - 1) * CHAIN.CONF_MS;
  return { confirmations, detected: true, done: t >= doneAt, back: t >= doneAt + CHAIN.BACK_MS };
}

export const rupiahLine = (amount: number, at: number) => `${rp(amount)} masuk ke rekening IDR merchant, ${clock(at)} WIB`;

export type Settled = { amount: number; network: string; at: number; item?: string };
export type Row = { id: string; buyer: string; item: string; amount: number; network: string; at: number; amountText: string; status: string };

const SEED: [string, string, string, number, string, number][] = [
  ["RJ-10481", "Andi Pratama", "Meja kopi bundar", 1_350_000, "Base", 12],
  ["RJ-10479", "Maya Lestari", "Rak buku 5 susun", 2_750_000, "Solana", 47],
  ["RJ-10476", "Dewi Anggraini", "Nakas dua laci", 950_000, "Solana", 85],
  ["RJ-10473", "Rizky Hidayat", "Bangku teras", 1_800_000, "Base", 140],
];
const usdt = (amount: number) => `${tokenAmount(baseCents(amount, COIN2, REF2))} ${COIN2}`;
const RECEIVED = "Rupiah diterima";

export function dashboardRows(now: number, current: Settled | null): Row[] {
  const rows: Row[] = SEED.map(([id, buyer, item, amount, network, ago]) => ({
    id,
    buyer,
    item,
    amount,
    network,
    at: now - ago * 60e3,
    amountText: usdt(amount),
    status: RECEIVED,
  }));
  if (!current) return rows;
  return [{ id: ORDER_ID, buyer: BUYER.name, item: current.item ?? "Pesanan online", amount: current.amount, network: current.network, at: current.at, amountText: usdt(current.amount), status: RECEIVED }, ...rows];
}

export function tiles(rows: Row[]) {
  return [
    { value: rp(rows.reduce((a, r) => a + r.amount, 0)), label: "Rupiah masuk ke rekening IDR hari ini" },
    { value: String(rows.length), label: "Transaksi dengan aset kripto" },
    { value: `0 ${COIN2}`, label: "Aset kripto disimpan merchant" },
  ];
}
