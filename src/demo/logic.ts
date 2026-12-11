export type Coin = "USDT" | "USDC" | "IDRX";
export type Status = "menunggu" | "terdeteksi" | "lunas";

export const EXCHANGES = ["Indodax"] as const;
export type Exchange = (typeof EXCHANGES)[number];
export type Via = { method: "wallet" } | { method: "pakd"; exchange: Exchange };

export type Quote = { coin: Coin; network: string; ref: number; slot: number; cents: number; lockUntil: number };

export type Invoice = {
  id: string;
  amount: number;
  desc: string;
  createdAt: number;
  status: Status;
  token: string;
  quote?: Quote;
  txHash?: string;
  confirmations?: number;
  paidAt?: number;
  via?: Via;
};

export type State = { seq: number; invoices: Invoice[] };

export const MERCHANT = { name: "Villa Kemuning", place: "Ubud, Bali" };
export const BANK = "Bank INA ****1234";
export const FEE_RATE = 0.001;
export const OPEN_TTL_MS = 30 * 60 * 1000;
export const LOCK_MS = 5 * 60 * 1000;
export const CONFIRMATIONS = 3;
export const MIN_AMOUNT = 10_000;
export const MAX_AMOUNT = 100_000_000;
export const CONFIRM_MS = 1300;
export const SETTLE_MS = CONFIRM_MS * 3 + 600;
export const POOL_SIZE = 3;
export const LINK_TTL_MS = 2 * 3600e3;
const WIB = 7 * 3600 * 1000;
const DAY = 24 * 3600 * 1000;
const KEY = "arus-demo-merchant-v3";

export const COINS: Record<Coin, { ref: number; spread: number; networks: string[] }> = {
  USDT: { ref: 16_000, spread: 0.01, networks: ["Solana"] },
  USDC: { ref: 16_000, spread: 0.01, networks: ["Solana", "Base"] },
  IDRX: { ref: 1, spread: 0.005, networks: ["Solana", "Base"] },
};
export const COIN_LIST = Object.keys(COINS) as Coin[];
export const LOGO: Record<string, string> = { USDT: "/logos/usdt.svg", USDC: "/logos/usdc.svg", IDRX: "/logos/idrx.svg", Solana: "/logos/solana.svg", Base: "/logos/base.svg" };

export const payerRate = (coin: Coin, ref: number) => ref * (1 - COINS[coin].spread);
export const feeOf = (amount: number) => Math.round(amount * FEE_RATE);
export const baseCents = (amount: number, coin: Coin, ref: number) => Math.round(((amount + feeOf(amount)) / payerRate(coin, ref)) * 100);
export function quoteBreakdown(amount: number, coin: Coin, ref: number) {
  const fee = feeOf(amount);
  const cents = baseCents(amount, coin, ref);
  const sold = Math.round((cents * ref) / 100);
  return { bill: amount, fee, total: amount + fee, rate: payerRate(coin, ref), cents, sold, revenue: sold - amount };
}

const en2 = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const en0 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const en3 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 3 });
export const rp = (n: number) => "Rp" + en0.format(n);
export const rpRate = (n: number) => "Rp" + (n < 10 ? en3.format(n) : en0.format(n));
export const tokenAmount = (cents: number) => en2.format(cents / 100);
export const crypto = (q: Pick<Quote, "cents" | "coin">) => `${tokenAmount(q.cents)} ${q.coin}`;
export const choiceLabel = (cents: number, coin: Coin, network: string) => `${tokenAmount(cents)} ${coin} di jaringan ${network}`;
export const STEPS = ["Token", "Jaringan", "Bayar"] as const;
export const networkWarning = (coin: Coin, network: string) => `Kirim hanya ${coin} di jaringan ${network}. Token atau jaringan yang salah bisa membuat dana hilang.`;
export const networkCount = (coin: Coin) => {
  const n = COINS[coin].networks;
  return n.length === 1 ? `Hanya jaringan ${n[0]}` : `${n.length} jaringan`;
};
export const digits = (s: string) => Number(s.replace(/[^0-9]/g, "")) || 0;
export const grouped = (n: number) => (n ? en0.format(n) : "");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const wib = (ts: number) => new Date(ts + WIB);
const pad = (n: number) => String(n).padStart(2, "0");
export const clock = (ts: number) => `${pad(wib(ts).getUTCHours())}.${pad(wib(ts).getUTCMinutes())}`;
export const expiredLine = (lockUntil: number) => `Kurs habis ${clock(lockUntil)} WIB`;
export const dayLabel = (ts: number) => `${wib(ts).getUTCDate()} ${MONTHS[wib(ts).getUTCMonth()]}`;
export const longDay = (ts: number) => `${DAYS[wib(ts).getUTCDay()]}, ${dayLabel(ts)}`;
export const dayStart = (ts: number) => Math.floor((ts + WIB) / DAY) * DAY - WIB;
export const sameDay = (a: number, b: number) => dayStart(a) === dayStart(b);

export const INSTANT_LINE = "Rupiah masuk ke subaccount Anda di Bank INA secara instan setelah lunas.";
export const transferLine = (paidAt: number) => `Masuk ke subaccount ${BANK}, ${clock(paidAt)} WIB`;
export const transferRef = (inv: Pick<Invoice, "id" | "paidAt">) => {
  const t = wib(inv.paidAt ?? 0);
  return `INA-${String(t.getUTCFullYear()).slice(2)}${pad(t.getUTCMonth() + 1)}${pad(t.getUTCDate())}${pad(t.getUTCHours())}${pad(t.getUTCMinutes())}-${inv.id.slice(4)}`;
};

const hex = (n: number) => Array.from({ length: n }, () => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join("");
const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function seeded(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function addressFor(seedText: string, network: string) {
  const r = seeded(`${seedText}:${network}`);
  const pick = (abc: string, n: number) => Array.from({ length: n }, () => abc[Math.floor(r() * abc.length)]).join("");
  return network === "Solana" ? pick(B58, 44) : "0x" + pick("0123456789abcdef", 40);
}
export const invoiceAddress = (key: string, network: string) => addressFor(`inv:${key}`, network);
export const invoiceRef = (key: string) => addressFor(`ref:${key}`, "Solana");

const TOKENS: Record<string, Record<string, { id: string; decimals: number }>> = {
  Solana: {
    USDT: { id: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB", decimals: 6 },
    USDC: { id: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", decimals: 6 },
    IDRX: { id: "idrxTdNftk6tYedPv2M7tCFHBVCpk5rkiNRd8yUArhr", decimals: 2 },
  },
  Base: {
    USDC: { id: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6 },
    IDRX: { id: "0x18Bc5bcC660cf2B9cE3cd51a404aFe1a0cBD3C22", decimals: 2 },
  },
};
export function payRequest(q: Pick<Quote, "coin" | "network" | "cents">, key: string, invoiceId: string) {
  const t = TOKENS[q.network][q.coin];
  const address = invoiceAddress(key, q.network);
  if (q.network === "Solana")
    return `solana:${address}?amount=${(q.cents / 100).toFixed(2)}&spl-token=${t.id}&reference=${invoiceRef(key)}&label=${encodeURIComponent(MERCHANT.name)}&message=${encodeURIComponent(invoiceId)}`;
  const units = (BigInt(q.cents) * 10n ** BigInt(t.decimals)) / 100n;
  return `ethereum:${t.id}@8453/transfer?address=${address}&uint256=${units}`;
}
const b58 = (n: number) => Array.from({ length: n }, () => B58[Math.floor(Math.random() * 58)]).join("");
export const fakeHash = (network: string) => (network === "Solana" ? b58(88) : "0x" + hex(64));
export const short = (s: string, a = 8, b = 6) => (s.length > a + b + 3 ? `${s.slice(0, a)}...${s.slice(-b)}` : s);

export const driftRef = (coin: Coin) => COINS[coin].ref;

export const startRefs = () => Object.fromEntries(COIN_LIST.map((c) => [c, driftRef(c)])) as Record<Coin, number>;

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object";
const int = (x: unknown) => Number.isInteger(x);
function quoteFields(d: Record<string, unknown>): Omit<Quote, "lockUntil"> | null {
  const { coin, network, ref, slot, cents } = d;
  if (typeof coin !== "string" || !COIN_LIST.includes(coin as Coin)) return null;
  if (typeof network !== "string" || !COINS[coin as Coin].networks.includes(network)) return null;
  if (!int(ref) || !int(cents) || !int(slot) || (slot as number) < 0 || (slot as number) >= POOL_SIZE || (cents as number) < 1) return null;
  return { coin: coin as Coin, network, ref: ref as number, slot: slot as number, cents: cents as number };
}

export function toQuote(d: unknown, now: number): Quote | null {
  if (!isObj(d) || typeof d.ms !== "number") return null;
  const q = quoteFields(d);
  return q && { ...q, lockUntil: now + d.ms };
}

export function parseVia(d: Record<string, unknown>): Via | null {
  const { method, exchange } = d;
  if (method === undefined || method === "wallet") return exchange === undefined ? { method: "wallet" } : null;
  if (method === "pakd" && EXCHANGES.includes(exchange as Exchange)) return { method, exchange: exchange as Exchange };
  return null;
}

export const paidFrom = (via: Via | undefined) => `Transaksi dari ${via?.method === "pakd" ? `app PAKD (${via.exchange})` : "wallet"}`;

export type PaidView = { start: number; hash: string; quote: Quote; via: Via };
export function toPaid(d: unknown, now: number): PaidView | null {
  if (!isObj(d) || typeof d.hash !== "string" || typeof d.age !== "number") return null;
  const q = quoteFields(d);
  const via = parseVia(d);
  const start = now - d.age;
  return q && via && { start, hash: d.hash, quote: { ...q, lockUntil: start }, via };
}

export function newToken() {
  const b = new Uint8Array(8);
  globalThis.crypto.getRandomValues(b);
  return Array.from(b, (x) => (x % 36).toString(36)).join("");
}

export const relayKey = (inv: Pick<Invoice, "id" | "token">) => `${inv.id}-${inv.token}`;

export function stageAt(start: number, now: number): { status: Status; confirmations: number } {
  const t = Math.max(0, now - start);
  if (t >= SETTLE_MS) return { status: "lunas", confirmations: CONFIRMATIONS };
  return { status: "terdeteksi", confirmations: Math.min(CONFIRMATIONS, Math.floor(t / CONFIRM_MS)) };
}

export function newInvoice(seq: number, amount: number, desc: string, now: number, token = newToken()): Invoice {
  return { token, id: `INV-${String(seq).padStart(4, "0")}`, amount, desc, createdAt: now, status: "menunggu" };
}

function seedPaid(seq: number, amount: number, desc: string, coin: Coin, network: string, paidAt: number, via: Via): Invoice {
  const ref = COINS[coin].ref;
  const quote: Quote = { coin, network, ref, slot: seq % POOL_SIZE, cents: baseCents(amount, coin, ref), lockUntil: paidAt };
  return { ...newInvoice(seq, amount, desc, paidAt - 3 * 60e3), quote, status: "lunas", paidAt, txHash: fakeHash(network), confirmations: CONFIRMATIONS, via };
}

export function encodePay(inv: Pick<Invoice, "amount" | "desc" | "token">) {
  return [inv.amount.toString(36), inv.token, encodeURIComponent(inv.desc).replace(/%20/g, "+")].join(".");
}

const DEMO = "/demo";
export const isDemoPath = (p: string) => p === DEMO || p.startsWith(`${DEMO}/`);
export const merchantUrl = (r = "") => `${DEMO}/merchant${r ? `#/${r}` : ""}`;
export const pakdUrl = () => `${DEMO}/pakd`;
export const guestUrl = (inv: Pick<Invoice, "id" | "amount" | "desc" | "token">) =>
  `${DEMO}/customer/${inv.id}/${encodePay(inv)}`;

export function demoRoute(pathname: string, hash: string): { route: string } | { redirect: string } {
  const parts = pathname.slice(DEMO.length).split("/").filter(Boolean);
  const h = hash.replace(/^#\/?/, "");
  if (parts[0] === "merchant") return { route: h };
  if (parts[0] === "customer") return { route: parts.join("/") };
  if (parts[0] === "pakd") return { route: "pakd" };
  if (parts.length) return { redirect: merchantUrl() };
  const [screen, ...rest] = h.split("/");
  if (screen === "bayar") return { redirect: `${DEMO}/customer/${rest.join("/")}` };
  return { redirect: merchantUrl(h) };
}

export function decodePay(id: string, payload: string | undefined): Invoice | null {
  if (!payload) return null;
  const [a, token, ...rest] = payload.split(".");
  if (!rest.length || !/^[0-9a-z]+$/.test(a) || !/^[0-9a-z]{8}$/.test(token ?? "")) return null;
  const amount = parseInt(a, 36);
  if (amount < MIN_AMOUNT || amount > MAX_AMOUNT) return null;
  let desc: string;
  try {
    desc = decodeURIComponent(rest.join(".").replace(/\+/g, " ")) || "Tagihan";
  } catch {
    return null;
  }
  return { id, amount, desc, token, createdAt: 0, status: "menunggu" };
}

export function parseScan(text: string): Invoice | null {
  const m = text.trim().match(/\/demo\/customer\/(INV-\d{4,6})\/([^/?#\s]+)$/);
  return m ? decodePay(m[1], m[2]) : null;
}

export function resolvePayer(stored: Invoice | undefined, link: Invoice | null): { inv: Invoice | undefined; local: boolean } {
  if (stored && link && stored.token === link.token) return { inv: stored, local: true };
  return { inv: link ?? undefined, local: false };
}

export function seed(now: number): State {
  const m = 60e3;
  const W: Via = { method: "wallet" };
  const rows: [number, string, Coin, string, number, Via][] = [
    [600_000, "Antar jemput bandara", "USDC", "Base", 22 * 60 * m, W],
    [4_500_000, "Sewa villa 3 malam", "USDC", "Solana", 19 * 60 * m, { method: "pakd", exchange: "Indodax" }],
    [750_000, "Kelas memasak Bali", "IDRX", "Base", 5 * 60 * m, W],
    [1_200_000, "Tur sunrise Gunung Batur", "USDT", "Solana", 4 * 60 * m, W],
    [1_500_000, "Sewa villa 1 malam", "USDC", "Base", 3 * 60 * m + 10 * m, { method: "wallet" }],
    [350_000, "Sarapan dan spa", "IDRX", "Solana", 100 * m, W],
    [2_250_000, "Sewa villa 1 malam, kamar keluarga", "USDC", "Solana", 25 * m, { method: "pakd", exchange: "Indodax" }],
  ];
  const invoices = rows.map(([a, d, c, n, ago, via], i) => seedPaid(i + 1, a, d, c, n, now - ago, via)).reverse();
  return { seq: rows.length, invoices };
}

export function load(now: number): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as State;
      if (Array.isArray(s.invoices)) {
        return {
          ...s,
          invoices: s.invoices.map((i) =>
            i.status === "terdeteksi" ? { ...i, status: "lunas", paidAt: i.paidAt ?? now, confirmations: CONFIRMATIONS } : i,
          ),
        };
      }
    }
  } catch {}
  return seed(now);
}

export function save(s: State) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}

export function clearSaved() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}

const SAT = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
const join = (a: string, b: string) => (b ? `${a} ${b}` : a);
function words(n: number): string {
  if (n < 12) return SAT[n];
  if (n < 20) return `${words(n - 10)} belas`;
  if (n < 100) return join(`${words(Math.floor(n / 10))} puluh`, words(n % 10));
  if (n < 200) return join("seratus", words(n - 100));
  if (n < 1000) return join(`${words(Math.floor(n / 100))} ratus`, words(n % 100));
  if (n < 2000) return join("seribu", words(n - 1000));
  if (n < 1e6) return join(`${words(Math.floor(n / 1000))} ribu`, words(n % 1000));
  if (n < 1e9) return join(`${words(Math.floor(n / 1e6))} juta`, words(n % 1e6));
  if (n < 1e12) return join(`${words(Math.floor(n / 1e9))} miliar`, words(n % 1e9));
  return String(n);
}
export const terbilang = (n: number) => (Math.floor(n) === 0 ? "nol" : words(Math.floor(n)));

let actx: AudioContext | null = null;
function audio() {
  const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!actx && C) actx = new C();
  if (actx && actx.state === "suspended") actx.resume();
  return actx;
}

export function unlockSound() {
  try {
    audio();
    const s = window.speechSynthesis;
    if (s) s.speak(new SpeechSynthesisUtterance(""));
  } catch {}
}

function chime() {
  const ctx = audio();
  if (!ctx) return;
  const t = ctx.currentTime;
  [
    [880, 0],
    [1320, 0.16],
  ].forEach(([f, dt]) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t + dt);
    g.gain.exponentialRampToValueAtTime(0.3, t + dt + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.28);
    o.connect(g).connect(ctx.destination);
    o.start(t + dt);
    o.stop(t + dt + 0.3);
  });
}

type SpeakLog = { text: string; at: number; ok: boolean; error?: string };
declare global {
  interface Window {
    __arusSpeak?: SpeakLog[];
  }
}

export function speak(text: string) {
  const log = (window.__arusSpeak ||= []);
  try {
    const s = window.speechSynthesis;
    if (!s) throw new Error("speechSynthesis tidak tersedia");
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "id-ID";
    const v = s.getVoices().find((x) => /^id/i.test(x.lang));
    if (v) u.voice = v;
    s.speak(u);
    log.push({ text, at: Date.now(), ok: true });
  } catch (e) {
    log.push({ text, at: Date.now(), ok: false, error: String(e) });
  }
}

export function announce(amount: number) {
  try {
    chime();
  } catch {}
  window.setTimeout(() => speak(`Tagihan lunas, ${terbilang(amount)} rupiah`), 600);
}

export type RelayResult = { status: number; data?: unknown };
export const RELAY_TIMEOUT_MS = 4000;
export const POLL_MS = 1500;

async function relay(path: string, body?: unknown): Promise<RelayResult> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), RELAY_TIMEOUT_MS);
  try {
    const r = await fetch(`/api/${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      signal: ctl.signal,
    });
    const data = (r.headers.get("content-type") ?? "").includes("json") ? await r.json() : undefined;
    return { status: r.status, data };
  } finally {
    clearTimeout(t);
  }
}

export const relayStatus = (key: string) => relay(`status/${key}`);
export const relayLock = (key: string, amount: number, coin: Coin, network: string, ref: number) =>
  relay(`lock/${key}`, { amount, coin, network, ref, cents: baseCents(amount, coin, ref) });
export const relayOpen = (inv: Pick<Invoice, "id" | "token" | "amount" | "desc">) => relay(`open/${relayKey(inv)}`, { amount: inv.amount, desc: inv.desc });
export const relayLatest = () => relay("latest");
export function toOpen(d: unknown): Invoice | null {
  if (!isObj(d) || typeof d.id !== "string" || typeof d.token !== "string" || typeof d.amount !== "number" || typeof d.desc !== "string") return null;
  return decodePay(d.id, `${d.amount.toString(36)}.${d.token}.${encodeURIComponent(d.desc)}`);
}
export const relayPay = (key: string, hash: string, via: Via = { method: "wallet" }) => relay(`pay/${key}`, { hash, ...via });
