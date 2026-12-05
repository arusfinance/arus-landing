export type Coin = "USDT" | "USDC" | "IDRX";
export type Status = "menunggu" | "terdeteksi" | "lunas";

export type Invoice = {
  id: string;
  amount: number;
  desc: string;
  createdAt: number;
  status: Status;
  coin: Coin;
  network: string;
  ref: number;
  lockUntil: number;
  address: string;
  txHash?: string;
  confirmations?: number;
  paidAt?: number;
  paidCrypto?: number;
};

export type State = { seq: number; invoices: Invoice[] };

export const MERCHANT = { name: "Villa Kemuning", place: "Ubud, Bali" };
export const BANK = "BCA ****1234";
export const LOCK_MS = 5 * 60 * 1000;
export const CONFIRMATIONS = 3;
export const MIN_AMOUNT = 10_000;
export const MAX_AMOUNT = 100_000_000;
const WIB = 7 * 3600 * 1000;
const DAY = 24 * 3600 * 1000;
const KEY = "arus-demo-merchant-v1";

export const COINS: Record<Coin, { ref: number; spread: number; networks: string[] }> = {
  USDT: { ref: 16_000, spread: 0.01, networks: ["Tron", "Ethereum", "BNB Chain", "Polygon"] },
  USDC: { ref: 16_000, spread: 0.01, networks: ["Ethereum", "Polygon", "Base"] },
  IDRX: { ref: 1, spread: 0.005, networks: ["Polygon", "Base", "BNB Chain"] },
};

export const payerRate = (inv: Pick<Invoice, "coin" | "ref">) => inv.ref * (1 - COINS[inv.coin].spread);
export const cryptoAmount = (inv: Pick<Invoice, "coin" | "ref" | "amount">) =>
  Math.round((inv.amount / payerRate(inv)) * 100) / 100;

const en2 = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const en0 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const en3 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 3 });
export const rp = (n: number) => "Rp" + en0.format(n);
export const rpRate = (n: number) => "Rp" + (n < 10 ? en3.format(n) : en0.format(n));
export const crypto = (n: number, c: Coin) => `${en2.format(n)} ${c}`;
export const digits = (s: string) => Number(s.replace(/[^0-9]/g, "")) || 0;
export const grouped = (n: number) => (n ? en0.format(n) : "");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const wib = (ts: number) => new Date(ts + WIB);
const pad = (n: number) => String(n).padStart(2, "0");
export const clock = (ts: number) => `${pad(wib(ts).getUTCHours())}.${pad(wib(ts).getUTCMinutes())}`;
export const dayLabel = (ts: number) => `${wib(ts).getUTCDate()} ${MONTHS[wib(ts).getUTCMonth()]}`;
export const longDay = (ts: number) => `${DAYS[wib(ts).getUTCDay()]}, ${dayLabel(ts)}`;
export const dayStart = (ts: number) => Math.floor((ts + WIB) / DAY) * DAY - WIB;
export const sameDay = (a: number, b: number) => dayStart(a) === dayStart(b);

export function batchFor(paidAt: number) {
  const d = dayStart(paidAt);
  if (paidAt <= d + 8.5 * 3600e3) return d + 9 * 3600e3;
  if (paidAt <= d + 14.5 * 3600e3) return d + 15 * 3600e3;
  return d + DAY + 9 * 3600e3;
}

export function nextBatch(now: number) {
  const d = dayStart(now);
  if (now < d + 9 * 3600e3) return d + 9 * 3600e3;
  if (now < d + 15 * 3600e3) return d + 15 * 3600e3;
  return d + DAY + 9 * 3600e3;
}

export const batchRef = (batch: number) => {
  const t = wib(batch);
  return `BIFAST-${String(t.getUTCFullYear()).slice(2)}${pad(t.getUTCMonth() + 1)}${pad(t.getUTCDate())}${pad(t.getUTCHours())}00`;
};

const hex = (n: number) => Array.from({ length: n }, () => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join("");
const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
export const fakeAddress = (network: string) =>
  network === "Tron" ? "T" + Array.from({ length: 33 }, () => B58[Math.floor(Math.random() * 58)]).join("") : "0x" + hex(40);
export const fakeHash = (network: string) => (network === "Tron" ? hex(64) : "0x" + hex(64));
export const short = (s: string, a = 8, b = 6) => (s.length > a + b + 3 ? `${s.slice(0, a)}...${s.slice(-b)}` : s);

export function driftRef(coin: Coin) {
  const base = COINS[coin].ref;
  if (coin === "IDRX") return base;
  return base + Math.round((Math.random() * 80 - 40) / 5) * 5;
}

export function newInvoice(seq: number, amount: number, desc: string, now: number): Invoice {
  return {
    id: `INV-${String(seq).padStart(4, "0")}`,
    amount,
    desc,
    createdAt: now,
    status: "menunggu",
    coin: "USDT",
    network: "Tron",
    ref: COINS.USDT.ref,
    lockUntil: now + LOCK_MS,
    address: fakeAddress("Tron"),
  };
}

function seedPaid(seq: number, amount: number, desc: string, coin: Coin, network: string, paidAt: number): Invoice {
  const inv: Invoice = {
    ...newInvoice(seq, amount, desc, paidAt - 3 * 60e3),
    coin,
    network,
    ref: COINS[coin].ref,
    address: fakeAddress(network),
  };
  return { ...inv, status: "lunas", paidAt, txHash: fakeHash(network), confirmations: CONFIRMATIONS, paidCrypto: cryptoAmount(inv) };
}

export function seed(now: number): State {
  const m = 60e3;
  const rows: [number, string, Coin, string, number][] = [
    [600_000, "Antar jemput bandara", "USDC", "Base", 22 * 60 * m],
    [4_500_000, "Sewa villa 3 malam", "USDT", "Tron", 19 * 60 * m],
    [750_000, "Kelas memasak Bali", "IDRX", "Polygon", 5 * 60 * m],
    [1_500_000, "Sewa villa 1 malam", "USDT", "Ethereum", 3 * 60 * m + 10 * m],
    [350_000, "Sarapan dan spa", "USDC", "Polygon", 100 * m],
    [2_250_000, "Sewa villa 1 malam, kamar keluarga", "USDT", "Tron", 25 * m],
  ];
  const invoices = rows.map(([a, d, c, n, ago], i) => seedPaid(i + 1, a, d, c, n, now - ago)).reverse();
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
            i.status === "terdeteksi"
              ? { ...i, status: "lunas", paidAt: i.paidAt ?? now, confirmations: CONFIRMATIONS, paidCrypto: i.paidCrypto ?? cryptoAmount(i) }
              : i,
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
  window.setTimeout(() => speak(`Pembayaran diterima, ${terbilang(amount)} rupiah`), 600);
}
