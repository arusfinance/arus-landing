import { LOCK_MS, baseCents, clock, invoiceAddress, quoteBreakdown, rp, rpRate, tokenAmount } from "../demo/logic";

const BASE = "/demo2";
export const isDemo2Path = (p: string) => p === BASE || p.startsWith(`${BASE}/`);

export const STEPS2 = ["toko", "checkout", "arus", "login", "pakd", "wallet", "onchain", "selesai", "dashboard"] as const;
export type Step2 = (typeof STEPS2)[number];
export type SiteId = "toko" | "arus" | "metode" | "dash";
export type Via = "pakd" | "wallet";

export const SITES: { id: SiteId; label: string; first: Step2 }[] = [
  { id: "toko", label: "Toko online", first: "toko" },
  { id: "arus", label: "Checkout ARUS", first: "arus" },
  { id: "metode", label: "Akun PAKD atau wallet", first: "login" },
  { id: "dash", label: "Dashboard merchant", first: "dashboard" },
];

const SITE_OF: Record<Step2, SiteId> = {
  toko: "toko",
  checkout: "toko",
  arus: "arus",
  login: "metode",
  pakd: "metode",
  wallet: "metode",
  onchain: "arus",
  selesai: "toko",
  dashboard: "dash",
};
export const siteOf = (s: Step2) => SITE_OF[s];
export const parseStep = (hash: string): Step2 => {
  const h = hash.replace(/^#\/?/, "") as Step2;
  return STEPS2.includes(h) ? h : "toko";
};
export const stepHash = (s: Step2) => `#/${s}`;
export const firstStepOf = (via: Via): Step2 => (via === "pakd" ? "login" : "wallet");
export const METHOD_LABEL: Record<Via, string> = { pakd: "Akun PAKD", wallet: "Wallet non-kustodian" };
export const METHOD_FROM: Record<Via, string> = { pakd: "akun PAKD", wallet: "wallet non-kustodian" };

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
    refText: rp(REF2),
    rateText: rpRate(q.rate),
    amountText: tokenAmount(q.cents),
    soldText: rp(q.sold),
  };
}

export const VW_POOL = 30;
export const SEED_LAST_VW = 16;
export function allocateWallet(last: number, busy: number[] = []): number | null {
  for (let i = 1; i <= VW_POOL; i++) {
    const n = ((last + i - 1) % VW_POOL) + 1;
    if (!busy.includes(n)) return n;
  }
  return null;
}
export const vwName = (n: number) => `virtual wallet on-chain #${n}`;
export const vwLabel = (n: number) => `Virtual wallet on-chain #${n}`;
export const VW_NOTE = "alamat blockchain milik ARUS, bukan rekening bank";
export const walletAddress = (n: number, network: string) => invoiceAddress(`demo2:vw:${n}`, network);

const pad = (n: number) => String(n).padStart(2, "0");
export const countdown = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
};

export const CHAIN = { IN_MS: 1600, FINAL_MS: 2400, HOOK_MS: 1200, BACK_MS: 1800 };
export function chainStage(t: number) {
  const inAt = CHAIN.IN_MS;
  const finalAt = inAt + CHAIN.FINAL_MS;
  const hookAt = finalAt + CHAIN.HOOK_MS;
  return { received: t >= inAt, final: t >= finalAt, webhook: t >= hookAt, back: t >= hookAt + CHAIN.BACK_MS };
}

export const rupiahLine = (amount: number, at: number) => `${rp(amount)} diteruskan ke rekening IDR merchant, ${clock(at)} WIB`;

export function journey(amount: number, vw: number, via: Via) {
  const q = orderQuote(amount);
  return [
    { label: `${q.amountText} ${COIN2} masuk ke ${vwName(vw)}`, sub: `Dikirim on-chain dari ${METHOD_FROM[via]} pengguna` },
    { label: "Konfirmasi final jaringan", sub: "Tercatat on-chain, dapat ditelusuri OJK dan PPATK" },
    { label: "Webhook ke toko: transaksi berhasil", sub: `Pesanan diproses oleh ${STORE.name}` },
    { label: `Pass through: saldo virtual wallet #${vw} kembali 0 ${COIN2}`, sub: "Aset langsung diteruskan ke akun ARUS di PAKD" },
    { label: `Dijual di PAKD ${q.soldText}`, sub: `${q.amountText} ${COIN2} x ${q.refText}` },
    { label: `${q.nominalText} diteruskan ke rekening IDR merchant`, sub: "ARUS tidak menyimpan rupiah merchant" },
  ];
}

export type Settled = { amount: number; network: string; at: number; vw: number; via: Via; item?: string };
export type Row = { id: string; buyer: string; item: string; amount: number; network: string; vw: number; at: number; amountText: string; status: string };

const SEED: [string, string, string, number, string, number, number][] = [
  ["RJ-10481", "Andi Pratama", "Meja kopi bundar", 1_350_000, "Base", 16, 12],
  ["RJ-10479", "Maya Lestari", "Rak buku 5 susun", 2_750_000, "Solana", 15, 47],
  ["RJ-10476", "Dewi Anggraini", "Nakas dua laci", 950_000, "Solana", 14, 85],
  ["RJ-10473", "Rizky Hidayat", "Bangku teras", 1_800_000, "Base", 13, 140],
];
const usdt = (amount: number) => `${tokenAmount(baseCents(amount, COIN2, REF2))} ${COIN2}`;
const FORWARDED = "Rupiah diteruskan";

export function dashboardRows(now: number, current: Settled | null): Row[] {
  const rows: Row[] = SEED.map(([id, buyer, item, amount, network, vw, ago]) => ({
    id,
    buyer,
    item,
    amount,
    network,
    vw,
    at: now - ago * 60e3,
    amountText: usdt(amount),
    status: FORWARDED,
  }));
  if (!current) return rows;
  return [{ id: ORDER_ID, buyer: BUYER.name, item: current.item ?? "Pesanan online", amount: current.amount, network: current.network, vw: current.vw, at: current.at, amountText: usdt(current.amount), status: FORWARDED }, ...rows];
}

export function tiles(rows: Row[]) {
  return [
    { value: rp(rows.reduce((a, r) => a + r.amount, 0)), label: "Rupiah diteruskan ke rekening IDR merchant hari ini" },
    { value: String(rows.length), label: "Transaksi dengan aset kripto" },
    { value: `0 ${COIN2}`, label: "Aset kripto disimpan merchant" },
  ];
}
