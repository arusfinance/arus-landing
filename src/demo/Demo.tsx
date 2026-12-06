import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import qrcode from "qrcode-generator";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  Info,
  House,
  Landmark,
  Plus,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  WifiOff,
  Share2,
  ShieldCheck,
  TriangleAlert,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import {
  BANK,
  COINS,
  COIN_LIST,
  CONFIRMATIONS,
  CONFIRM_MS,
  LINK_TTL_MS,
  POLL_MS,
  SETTLE_MS,
  MAX_AMOUNT,
  MERCHANT,
  MIN_AMOUNT,
  addressOf,
  announce,
  baseCents,
  batchFor,
  batchRef,
  clearSaved,
  clock,
  crypto,
  dayLabel,
  digits,
  decodePay,
  driftRef,
  EXCHANGES,
  type Exchange,
  STEPS,
  networkWarning,
  soonLine,
  expiredLine,
  networkCount,
  startRefs,
  paidFrom,
  type Via,
  fakeHash,
  grouped,
  load,
  longDay,
  newInvoice,
  nextBatch,
  relayKey,
  relayLock,
  relayPay,
  relayStatus,
  stageAt,
  toPaid,
  toQuote,
  tokenAmount,
  type PaidView,
  type Quote,
  type RelayResult,
  demoRoute,
  guestUrl,
  merchantUrl,
  payerRate,
  resolvePayer,
  rp,
  rpRate,
  sameDay,
  save,
  seed,
  short,
  unlockSound,
  type Coin,
  type Invoice,
  type State,
} from "./logic";

const TOSCA = "#14B8A6";
const TOSCA_DEEP = "#0B7A70";

function readRoute(): string {
  const r = demoRoute(window.location.pathname, window.location.hash);
  if ("route" in r) return r.route;
  window.history.replaceState(null, "", r.redirect);
  return readRoute();
}

const NAV = "arus-nav";
function useRoute() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const on = () => setRoute(readRoute());
    const events = ["popstate", "hashchange", NAV];
    events.forEach((e) => window.addEventListener(e, on));
    return () => events.forEach((e) => window.removeEventListener(e, on));
  }, []);
  return route;
}

const nav = (url: string) => {
  window.history.pushState(null, "", url);
  window.dispatchEvent(new Event(NAV));
};
const go = (r: string) => nav(merchantUrl(r));

const payLink = (inv: Invoice) => `${window.location.origin}${guestUrl(inv)}`;

async function copyText(text: string, done: string, toast: (m: string) => void) {
  try {
    await navigator.clipboard.writeText(text);
    toast(done);
  } catch {
    toast(text);
  }
}

type Tone = "wait" | "ok" | "warn" | "info";
function Pill({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  const cls = {
    wait: "bg-sky/60 text-blue-hi",
    ok: "bg-[#E3F6F3] text-[#0B7A70]",
    warn: "bg-[#FFF3D6] text-[#8A5A00]",
    info: "bg-grid text-mist",
  }[tone];
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap px-2 py-[3px] font-mono text-[11px] uppercase tracking-[0.04em] ${cls}`}>{children}</span>;
}

function statusOf(inv: Invoice): { tone: Tone; label: string } {
  if (inv.status === "lunas") return { tone: "ok", label: "Lunas" };
  if (inv.status === "terdeteksi") return { tone: "info", label: "Menunggu konfirmasi" };
  return { tone: "wait", label: "Menunggu pembayaran" };
}

function Qr({ text, label = "QR tagihan" }: { text: string; label?: string }) {
  const cells = useMemo(() => {
    const q = qrcode(0, "M");
    q.addData(text);
    q.make();
    const n = q.getModuleCount();
    const d: string[] = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d.push(`M${c} ${r}h1v1h-1z`);
    return { n, path: d.join("") };
  }, [text]);
  return (
    <svg viewBox={`-2 -2 ${cells.n + 4} ${cells.n + 4}`} className="block h-full w-full" shapeRendering="crispEdges" role="img" aria-label={label} data-qr={text}>
      <rect x={-2} y={-2} width={cells.n + 4} height={cells.n + 4} fill="#fff" />
      <path d={cells.path} fill="#0A2540" />
    </svg>
  );
}

function Section({ title, right, children }: { title: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mt-[21px]">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-mist">{title}</h2>
        {right}
      </div>
      {children}
    </section>
  );
}

function Row({ k, v, mono = true }: { k: string; v: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-[7px] text-[13px]">
      <span className="text-mist">{k}</span>
      <span className={`text-right ${mono ? "font-mono" : ""}`}>{v}</span>
    </div>
  );
}

function InvoiceRow({ inv, transferred }: { inv: Invoice; transferred?: boolean }) {
  const s = statusOf(inv);
  return (
    <button onClick={() => go(`tagihan/${inv.id}`)} className="flex w-full items-center gap-3 border-b border-line bg-white px-[13px] py-[11px] text-left last:border-b-0 hover:bg-paper">
      <div className="min-w-0 flex-1">
        <div className="truncate text-[14px]">{inv.desc}</div>
        <div className="mt-[2px] font-mono text-[11px] text-mist">
          {inv.id} {clock(inv.paidAt ?? inv.createdAt)} WIB
        </div>
        {inv.status === "lunas" && (
          <div className="mt-[2px] text-[11px] text-mist" data-testid="row-via">
            {paidFrom(inv.via)}
          </div>
        )}
      </div>
      <div className="text-right">
        <div className="font-mono text-[14px]">{rp(inv.amount)}</div>
        <div className="mt-1">{transferred ? <Pill tone="ok">Ditransfer</Pill> : <Pill tone={s.tone}>{s.label}</Pill>}</div>
      </div>
    </button>
  );
}

function Home({ state, now }: { state: State; now: number }) {
  const paidToday = state.invoices.filter((i) => i.status === "lunas" && i.paidAt && sameDay(i.paidAt, now));
  const total = paidToday.reduce((a, i) => a + i.amount, 0);
  const nb = nextBatch(now);
  const pending = state.invoices.filter((i) => i.status === "lunas" && i.paidAt && batchFor(i.paidAt) === nb);
  return (
    <div className="px-[21px] pb-[34px] pt-[21px]">
      <div className="text-[13px] text-mist">Selamat datang</div>
      <h1 className="text-[26px] font-medium leading-tight tracking-[-0.02em]">{MERCHANT.name}</h1>
      <div className="text-[13px] text-mist">{MERCHANT.place}</div>

      <div className="mt-[21px] bg-ink p-[21px] text-white">
        <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-sky">Hari ini, {longDay(now)}</div>
        <div className="mt-[13px] grid grid-cols-2 gap-px bg-white/15">
          <div className="bg-ink pr-3">
            <div className="font-mono text-[28px] leading-none">{paidToday.length}</div>
            <div className="mt-1 text-[12px] text-sky">Tagihan lunas</div>
          </div>
          <div className="bg-ink pl-3">
            <div className="font-mono text-[20px] leading-[28px]">{rp(total)}</div>
            <div className="mt-1 text-[12px] text-sky">Total rupiah</div>
          </div>
        </div>
        <div className="mt-[21px] h-[3px]" style={{ background: TOSCA }} />
        <button onClick={() => go("riwayat")} className="mt-[13px] flex w-full items-center gap-3 text-left">
          <Landmark className="h-5 w-5 shrink-0 text-sky" />
          <div className="flex-1 text-[13px] leading-snug">
            Transfer berikutnya pukul <b className="font-mono font-medium">{clock(nb)} WIB</b>
            {!sameDay(nb, now) && " besok"}
            <div className="text-sky">
              {rp(pending.reduce((a, i) => a + i.amount, 0))} ke {BANK}
            </div>
          </div>
        </button>
      </div>

      <button onClick={() => go("baru")} className="mt-[13px] flex w-full items-center justify-center gap-2 bg-blue py-[15px] text-[16px] text-white hover:bg-blue-hi">
        <Plus className="h-5 w-5" /> Tagihan baru
      </button>

      <Section title="Tagihan terbaru" right={<button onClick={() => go("riwayat")} className="-my-[13px] -mr-2 px-2 py-[13px] text-[12px] text-blue">Lihat semua</button>}>
        <div className="border border-line">
          {state.invoices.slice(0, 6).map((i) => (
            <InvoiceRow key={i.id} inv={i} />
          ))}
        </div>
      </Section>
    </div>
  );
}

function NewInvoice({ onCreate }: { onCreate: (amount: number, desc: string) => void }) {
  const [amount, setAmount] = useState(0);
  const [desc, setDesc] = useState("");
  const [err, setErr] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount < MIN_AMOUNT) return setErr(`Nominal minimal ${rp(MIN_AMOUNT)}.`);
    if (amount > MAX_AMOUNT) return setErr(`Nominal maksimal ${rp(MAX_AMOUNT)} per tagihan.`);
    onCreate(amount, desc.trim() || "Pembayaran");
  };
  return (
    <form onSubmit={submit} className="px-[21px] pb-[34px] pt-[13px]">
      <TopBar title="Tagihan baru" back="" />
      <label className="mt-[21px] block font-mono text-[11px] uppercase tracking-[0.08em] text-mist" htmlFor="amount">
        Nominal (rupiah)
      </label>
      <div className="mt-2 flex items-baseline border-b-2 border-ink pb-2">
        <span className="mr-1 font-mono text-[28px] text-mist">Rp</span>
        <input
          id="amount"
          inputMode="numeric"
          autoComplete="off"
          placeholder="2,000,000"
          value={grouped(amount)}
          onChange={(e) => {
            setAmount(Math.min(digits(e.target.value), 999_999_999));
            setErr("");
          }}
          className="w-full min-w-0 bg-transparent font-mono text-[32px] outline-none placeholder:text-line"
        />
      </div>
      <div className="mt-3 flex gap-2">
        {[500_000, 2_000_000, 5_000_000].map((v) => (
          <button type="button" key={v} onClick={() => (setAmount(v), setErr(""))} className="group -my-[6px] py-[6px]">
            <span className="block border border-line bg-white px-[10px] py-[6px] font-mono text-[12px] group-hover:border-blue">{rp(v)}</span>
          </button>
        ))}
      </div>
      <label className="mt-[34px] block font-mono text-[11px] uppercase tracking-[0.08em] text-mist" htmlFor="desc">
        Keterangan
      </label>
      <input
        id="desc"
        placeholder="Sewa villa 2 malam"
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
        maxLength={60}
        className="mt-2 w-full border border-line bg-white px-3 py-[12px] text-[15px] outline-none focus:border-blue"
      />
      {err && <div className="mt-3 text-[13px] text-[#B42318]">{err}</div>}
      <p className="mt-[21px] text-[12px] leading-relaxed text-mist">
        Nilai tagihan selalu dalam rupiah. Pembayar memilih stablecoin di halaman tagihan, beserta jaringannya. Anda menerima rupiah penuh ke {BANK} kurang dari 24 jam setelah lunas.
      </p>
      <button type="submit" className="mt-[21px] w-full bg-blue py-[15px] text-[16px] text-white hover:bg-blue-hi">
        Buat tagihan
      </button>
    </form>
  );
}

function TopBar({ title, back }: { title: string; back: string }) {
  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={() => go(back)} aria-label="Kembali" className="-my-1 -ml-3 p-3">
        <ChevronLeft className="h-5 w-5" />
      </button>
      <div className="text-[15px] font-medium">{title}</div>
    </div>
  );
}

function InvoiceView({ inv, now, simulate, toast }: { inv: Invoice; now: number; simulate: (id: string) => void; toast: (m: string) => void }) {
  const s = statusOf(inv);
  const link = payLink(inv);
  const copy = () => copyText(link, "Payment link disalin", toast);
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: `Tagihan ${MERCHANT.name}`, text: `${inv.desc} ${rp(inv.amount)}`, url: link });
      else await copy();
    } catch {}
  };

  return (
    <div className="px-[21px] pb-[34px] pt-[13px]">
      <TopBar title={`Tagihan ${inv.id}`} back="" />
      <div className="mt-[13px]">
        <span data-testid="merchant-status">
          <Pill tone={s.tone}>{s.label}</Pill>
        </span>
        <div className="mt-[10px] font-mono text-[32px] leading-none tracking-[-0.02em]">{rp(inv.amount)}</div>
        <div className="mt-2 text-[14px] text-mist">{inv.desc}</div>
      </div>

      {inv.status === "lunas" && <Paid inv={inv} now={now} />}

      {inv.status === "terdeteksi" && inv.quote && (
        <div className="mt-[21px] border border-line bg-white p-[21px]" data-testid="merchant-progress">
          <div className="flex items-center gap-2 text-[15px] font-medium">
            <RefreshCw className="h-4 w-4 animate-spin text-blue" style={{ animationDuration: "1.6s" }} /> Transaksi terdeteksi on-chain
          </div>
          <p className="mt-2 text-[13px] text-mist">Menunggu konfirmasi blok dan pemeriksaan alamat pengirim.</p>
          <div className="mt-[13px] flex gap-1">
            {Array.from({ length: CONFIRMATIONS }, (_, k) => (
              <div key={k} className={`h-[6px] flex-1 ${k < (inv.confirmations ?? 0) ? "bg-blue" : "bg-grid"}`} />
            ))}
          </div>
          <div className="mt-2 font-mono text-[12px] text-mist">
            Konfirmasi {inv.confirmations ?? 0}/{CONFIRMATIONS}
          </div>
          <Row k="Diterima" v={crypto(inv.quote)} />
          <Row k="Jaringan" v={inv.quote.network} />
          <Row k="Hash" v={short(inv.txHash ?? "", 10, 8)} />
        </div>
      )}

      {inv.status === "menunggu" && (
        <>
          <div className="mx-auto mt-[21px] aspect-square w-[220px] border border-line bg-white p-2" data-testid="merchant-qr">
            <Qr text={link} label="QR link pembayaran" />
          </div>
          <div className="mt-2 text-center text-[12px] text-mist">Tamu memindai QR dengan kamera HP, lalu memilih cara bayar</div>

          <div className="mt-[13px] flex items-center gap-1 border border-line bg-white py-1 pl-3 pr-1">
            <div className="min-w-0 flex-1">
              <div className="text-[12px]">
                Link bayar <span className="font-mono" data-testid="link-id">{inv.id}</span>
              </div>
              <div className="truncate font-mono text-[11px] text-mist" data-testid="pay-link">
                {link.replace(/^https?:\/\//, "")}
              </div>
            </div>
            <button onClick={copy} aria-label="Salin link" className="flex h-11 w-11 items-center justify-center text-blue">
              <Copy className="h-4 w-4" />
            </button>
            <button onClick={share} aria-label="Bagikan link" className="flex h-11 w-11 items-center justify-center text-blue">
              <Share2 className="h-4 w-4" />
            </button>
          </div>

          <Section title="Pembayaran">
            <div className="border border-line bg-white px-[13px] py-[6px]">
              <div className="flex items-center gap-2 py-[7px] text-[13px]">
                <RefreshCw className="h-4 w-4 animate-spin text-blue" style={{ animationDuration: "2.4s" }} /> Memantau pembayaran tagihan ini
              </div>
              <Row k="Anda menerima" v={rp(inv.amount)} />
              <Row k="Token yang bisa dipilih" v={COIN_LIST.join(", ")} />
              <Row k="Jaringan yang bisa dipilih" v={[...new Set(COIN_LIST.flatMap((c) => COINS[c].networks))].join(", ")} />
              <Row k="Bisa dibayar dari" v={["Wallet", ...EXCHANGES].join(", ")} />
            </div>
          </Section>
          <p className="mt-[13px] text-[11px] leading-relaxed text-mist">
            Pembayar memilih token dan jaringan sendiri di halaman tagihan. Kurs dikunci 5 menit saat pembayar memilih. Risiko kurs selama terkunci ditanggung ARUS.
          </p>
          <button onClick={() => simulate(inv.id)} className="mx-auto mt-[21px] flex min-h-11 items-center px-3 font-mono text-[11px] text-line hover:text-mist" data-testid="simulate">
            Simulasikan pembayaran
          </button>
        </>
      )}
    </div>
  );
}

function Paid({ inv, now }: { inv: Invoice; now: number }) {
  const b = batchFor(inv.paidAt!);
  const done = now >= b;
  const q = inv.quote!;
  return (
    <div className="mt-[21px] border border-line bg-white">
      <div className="flex items-center gap-3 p-[21px]" style={{ background: "#E3F6F3" }}>
        <div className="flex h-10 w-10 items-center justify-center text-white" style={{ background: TOSCA_DEEP }}>
          <Check className="h-6 w-6" />
        </div>
        <div>
          <div className="text-[18px] font-medium" style={{ color: TOSCA_DEEP }} data-testid="paid">
            Lunas
          </div>
          <div className="text-[13px] text-mist">
            {longDay(inv.paidAt!)}, {clock(inv.paidAt!)} WIB
          </div>
          <div className="text-[13px] font-medium" data-testid="merchant-via">
            {paidFrom(inv.via)}
          </div>
        </div>
      </div>
      <div className="px-[21px] py-[8px]">
        <Row k="Diterima" v={<span data-testid="merchant-crypto">{crypto(q)}</span>} />
        <Row k="Token (dipilih pembayar)" v={<span data-testid="merchant-coin">{q.coin}</span>} />
        <Row k="Jaringan (dipilih pembayar)" v={<span data-testid="merchant-network">{q.network}</span>} />
        <Row k="Kurs pembayar" v={rpRate(payerRate(q.coin, q.ref))} />
        <Row
          k="Hash transaksi"
          v={
            <span data-testid="txhash" data-hash={inv.txHash}>
              {short(inv.txHash ?? "", 10, 8)}
            </span>
          }
        />
        <Row k="Alamat penerima ARUS" v={<span data-testid="merchant-address" data-address={addressOf(q)}>{short(addressOf(q))}</span>} />
      </div>
      <div className="border-t border-line px-[21px] py-[13px]">
        <div className="flex items-start gap-3 text-[13px]">
          <Landmark className="mt-[2px] h-4 w-4 shrink-0 text-blue" />
          {done ? (
            <span>
              Ditransfer ke rekening {BANK}, batch {clock(b)} WIB {dayLabel(b)}
              <span className="block font-mono text-[11px] text-mist">{batchRef(b)}</span>
            </span>
          ) : (
            <span>
              {rp(inv.amount)} masuk batch transfer {clock(b)} WIB{!sameDay(b, now) && " besok"} ke {BANK}
            </span>
          )}
        </div>
        <div className="mt-[10px] flex items-start gap-3 text-[13px]">
          <ShieldCheck className="mt-[2px] h-4 w-4 shrink-0" style={{ color: TOSCA_DEEP }} />
          <span>Traceability Transaksi: tercatat on-chain dan dapat ditelusuri regulator (OJK, PPATK).</span>
        </div>
      </div>
    </div>
  );
}

function History({ state, now }: { state: State; now: number }) {
  const paid = state.invoices.filter((i) => i.status === "lunas" && i.paidAt);
  const groups = new Map<number, Invoice[]>();
  paid.forEach((i) => {
    const b = batchFor(i.paidAt!);
    groups.set(b, [...(groups.get(b) ?? []), i]);
  });
  const batches = [...groups.entries()].sort((a, b) => b[0] - a[0]);
  const nb = nextBatch(now);
  const upcoming = groups.get(nb) ?? [];
  return (
    <div className="px-[21px] pb-[34px] pt-[21px]">
      <h1 className="text-[22px] font-medium tracking-[-0.02em]">Riwayat dan transfer</h1>
      <p className="mt-1 text-[13px] text-mist">Batch transfer harian pukul 09.00 dan 15.00 WIB. Rupiah diterima kurang dari 24 jam setelah lunas.</p>

      <div className="mt-[21px] bg-ink p-[21px] text-white">
        <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-sky">Transfer berikutnya</div>
        <div className="mt-2 flex items-baseline justify-between">
          <div className="font-mono text-[28px]">
            {clock(nb)} <span className="text-[14px] text-sky">WIB {sameDay(nb, now) ? "hari ini" : "besok"}</span>
          </div>
        </div>
        <div className="mt-1 text-[13px] text-sky">
          {upcoming.length} tagihan, {rp(upcoming.reduce((a, i) => a + i.amount, 0))} ke {BANK}
        </div>
      </div>

      {batches.map(([b, list]) => {
        const done = now >= b;
        return (
          <Section
            key={b}
            title={`Batch ${clock(b)} WIB, ${dayLabel(b)}`}
            right={<span className="font-mono text-[12px]">{rp(list.reduce((a, i) => a + i.amount, 0))}</span>}
          >
            <div className={`flex items-center gap-2 px-[13px] py-[9px] text-[12px] ${done ? "text-[#0B7A70]" : "text-blue-hi"}`} style={{ background: done ? "#E3F6F3" : "#E6F3FA" }}>
              {done ? <Check className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
              <span className="flex-1">{done ? `Ditransfer ke rekening ${BANK}` : `Dijadwalkan ke rekening ${BANK}`}</span>
              {done && <span className="font-mono text-[10px] text-mist">{batchRef(b)}</span>}
            </div>
            <div className="border border-t-0 border-line">
              {list.map((i) => (
                <InvoiceRow key={i.id} inv={i} transferred={done} />
              ))}
            </div>
          </Section>
        );
      })}
    </div>
  );
}

function useFastNow(on: boolean, now: number) {
  const [t, setT] = useState(Date.now());
  useEffect(() => {
    if (!on) return;
    const h = window.setInterval(() => setT(Date.now()), 250);
    return () => window.clearInterval(h);
  }, [on]);
  return on ? Math.max(t, now) : now;
}

const EXPIRE = "arus-expire";
type Phase = "checking" | "ready" | "locking" | "paying" | "error";
type Step = "token" | "network" | "pay";
type Tab = "address" | "exchange";
const WALLET: Via = { method: "wallet" };
const viaName = (v: Via) => (v.method === "pakd" ? v.exchange : "Wallet kripto");
const COIN_NAME: Record<Coin, string> = { USDC: "USD Coin", IDRX: "Rupiah stablecoin" };
const MARK: Record<string, string> = { USDC: "#2775CA", IDRX: "#0B7A70", Solana: "#7A3FE4", Base: "#0052FF" };
const BADGE_PAD = "pb-[66px] sm:pb-[13px]";

function Mark({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <div className="flex shrink-0 items-center justify-center font-mono text-[11px] text-white" style={{ background: MARK[name] ?? "#0A2540", width: size, height: size }}>
      {name.slice(0, 2).toUpperCase()}
    </div>
  );
}

function Dots({ at, expired }: { at: number; expired?: boolean }) {
  return (
    <div className="flex gap-[6px]" data-testid="payer-steps" data-step={at}>
      {STEPS.map((_, i) => (
        <div key={i} className="h-[5px] w-[22px]" style={{ background: expired ? "#F1A9A0" : i < at ? "#1E5BD8" : i === at ? "#F2C94C" : "#E3E8EF" }} />
      ))}
    </div>
  );
}

function ListRow({ onClick, disabled, title, name, sub, selected, chevron = true, testid, data }: { onClick: () => void; disabled?: boolean; title: string; name?: string; sub: string; selected?: boolean; chevron?: boolean; testid: string; data: Record<string, string> }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex min-h-[64px] w-full items-center gap-3 border-b border-line px-[13px] py-[10px] text-left last:border-b-0 disabled:opacity-50 ${selected ? "bg-sky/40" : "bg-white hover:bg-paper"}`}
      data-testid={testid}
      data-selected={selected ? "1" : undefined}
      {...Object.fromEntries(Object.entries(data).map(([k, v]) => [`data-${k}`, v]))}
    >
      <Mark name={title} />
      <div className="min-w-0 flex-1">
        <div className="text-[15px] font-medium">
          {title} {name && <span className="text-[13px] font-normal text-mist">{name}</span>}
        </div>
        <div className="text-[12px] text-mist">{sub}</div>
      </div>
      {selected ? <Check className="h-5 w-5 text-blue" /> : chevron && !disabled && <ChevronRight className="h-5 w-5 text-mist" />}
    </button>
  );
}

function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; disabled?: boolean }[]; value: T; onChange: (t: T) => void }) {
  return (
    <div className="mt-[13px] flex gap-[21px] border-b border-line" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={t.id === value}
          disabled={t.disabled}
          onClick={() => onChange(t.id)}
          className={`-mb-px min-h-11 border-b-2 text-[15px] disabled:opacity-40 ${t.id === value ? "border-[#F2C94C] font-medium text-ink" : "border-transparent text-mist"}`}
          data-testid={`tab-${t.id}`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function CopyBtn({ text, done, toast, label, testid }: { text: string; done: string; toast: (m: string) => void; label: string; testid: string }) {
  return (
    <button onClick={() => copyText(text, done, toast)} aria-label={label} className="-my-2 flex h-11 w-11 shrink-0 items-center justify-center text-blue" data-testid={testid}>
      <Copy className="h-4 w-4" />
    </button>
  );
}

function ChoiceCard({ coin, network, amount, right, onClick, disabled, testid }: { coin?: Coin | null; network?: string; amount?: string; right?: React.ReactNode; onClick: () => void; disabled?: boolean; testid: string }) {
  const inner = (
    <>
      <div className="relative h-11 w-11 shrink-0">
        {coin ? <Mark name={coin} size={40} /> : <div className="h-10 w-10 bg-white/25" />}
        {network ? (
          <div className="absolute -bottom-[3px] -right-[3px] border-2 border-blue">
            <Mark name={network} size={18} />
          </div>
        ) : null}
      </div>
      <div className="min-w-0 flex-1 text-left leading-tight">{amount ? <div className="font-mono text-[16px]">{amount}</div> : null}<div className="text-[14px]">{network ? <>di jaringan <b className="font-medium">{network}</b></> : coin ? "Pilih jaringan" : "Pilih token"}</div></div>
      {right}
    </>
  );
  return (
    <button onClick={onClick} disabled={disabled} className="flex min-h-[60px] w-full items-center gap-3 bg-blue px-[10px] py-[8px] text-white hover:bg-blue-hi disabled:bg-blue/50" data-testid={testid}>
      {inner}
    </button>
  );
}

function SummaryBar({ coin, network, right, testid }: { coin: Coin; network: string; right?: React.ReactNode; testid: string }) {
  return (
    <div className="flex min-h-[56px] w-full items-center gap-3 border border-line bg-white px-[10px] py-[6px] text-ink" data-testid={testid}>
      <div className="relative h-11 w-11 shrink-0">
        <Mark name={coin} size={40} />
        <div className="absolute -bottom-[3px] -right-[3px] border-2 border-white">
          <Mark name={network} size={18} />
        </div>
      </div>
      <div className="min-w-0 flex-1 text-[14px] leading-tight">
        <b className="font-medium">{coin}</b> di jaringan <b className="font-medium">{network}</b>
      </div>
      {right}
    </div>
  );
}

function PayerPage({ inv, local, now, toast, onPanel, onTop }: { inv?: Invoice; local: boolean; now: number; toast: (m: string) => void; onPanel: () => void; onTop: () => void }) {
  const key = inv ? relayKey(inv) : null;
  const [phase, setPhase] = useState<Phase>(key ? "checking" : "ready");
  const [paid, setPaid] = useState<PaidView | null>(null);
  const [refs, setRefs] = useState(startRefs);
  const [coin, setCoin] = useState<Coin | null>(null);
  const [network, setNetwork] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [step, setStep] = useState<Step>("token");
  const [tab, setTab] = useState<Tab>("address");
  const [exchange, setExchange] = useState<Exchange | null>(null);
  const [info, setInfo] = useState(false);
  const [learn, setLearn] = useState(false);
  const last = useRef<() => void>(() => {});
  const fast = useFastNow(!!paid, now);

  const takePaid = (r: RelayResult) => {
    const v = (r.status === 200 || r.status === 409) && toPaid(r.data, Date.now());
    if (!v) return false;
    setPaid(v);
    setPhase("ready");
    onTop();
    return true;
  };

  const check = useCallback(async () => {
    if (!key) return;
    last.current = check;
    setPhase("checking");
    try {
      const r = await relayStatus(key);
      if (r.status === 404) setPhase("ready");
      else if (!takePaid(r)) setPhase("error");
    } catch {
      setPhase("error");
    }
  }, [key]);

  useEffect(() => {
    check();
  }, [check]);

  useEffect(() => {
    const on = () => setQuote((q) => q && { ...q, lockUntil: Date.now() });
    window.addEventListener(EXPIRE, on);
    return () => window.removeEventListener(EXPIRE, on);
  }, []);

  const lock = async (c: Coin, n: string, ref = refs[c]) => {
    if (!key || !inv) return;
    last.current = () => lock(c, n, ref);
    setPhase("locking");
    try {
      const r = await relayLock(key, inv.amount, c, n, ref);
      const q = r.status === 200 && toQuote(r.data, Date.now());
      if (q) {
        setRefs((x) => ({ ...x, [c]: ref }));
        setQuote(q);
        setStep("pay");
        setExchange(null);
        setPhase("ready");
        onTop();
      } else if (!takePaid(r)) setPhase("error");
    } catch {
      setPhase("error");
    }
  };

  const pay = async (via: Via) => {
    if (!key || !quote) return;
    last.current = () => pay(via);
    unlockSound();
    setPhase("paying");
    try {
      const r = await relayPay(key, fakeHash(quote.network), via);
      if (takePaid(r)) return;
      if (r.status === 410) {
        setQuote({ ...quote, lockUntil: Date.now() });
        setPhase("ready");
        toast("Kurs kedaluwarsa. Hitung ulang kurs dulu.");
      } else setPhase("error");
    } catch {
      setPhase("error");
    }
  };

  const back = () => {
    if (step === "pay") {
      setQuote(null);
      setInfo(false);
      setStep("network");
    } else if (step === "network") setStep("token");
    else go(`tagihan/${inv?.id}`);
  };

  const head = (
    <header className="flex items-center justify-between bg-white px-[21px] py-[11px]">
      {local ? (
        <button onClick={onPanel} aria-label="ARUS" className="-mx-2 -my-[14px] px-2 py-[14px]" data-testid="logo">
          <img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="h-[16px] w-auto" />
        </button>
      ) : (
        <img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="h-[16px] w-auto" />
      )}
      {inv ? (
        <div className="text-right text-[12px] leading-tight">
          <div className="font-medium" data-testid="payer-merchant">
            {MERCHANT.name}
          </div>
          <div className="font-mono text-[10px] text-mist">{inv.id}</div>
        </div>
      ) : (
        <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-mist">Checkout pembayar</div>
      )}
    </header>
  );
  if (!inv)
    return (
      <>
        {head}
        <div className="px-[21px] pb-[34px] pt-[34px]" data-testid="payer-missing">
          <h1 className="text-[22px] font-medium">Data tagihan tidak terbaca</h1>
          <p className="mt-3 text-[14px] leading-relaxed text-mist">
            Link ini tidak membawa nominal tagihan. Minta merchant menampilkan QR tagihan lagi, lalu pindai ulang atau buka link barunya.
          </p>
        </div>
      </>
    );

  const hashRow = (h: string) => (
    <Row
      k="Hash transaksi"
      v={
        <span data-testid="payer-hash" data-hash={h}>
          {short(h, 10, 8)}
        </span>
      }
    />
  );

  const price = (
    <div className="flex items-baseline justify-between gap-3 pb-[8px] text-[13px]">
      <span className="min-w-0 truncate text-mist" data-testid="payer-desc">
        {inv.desc}
      </span>
      <span className="font-mono" data-testid="payer-amount">
        {rp(inv.amount)}
      </span>
    </div>
  );

  const topNav = (at: number, canBack: boolean, expired?: boolean) => (
    <div className="flex h-11 items-center">
      <div className="w-11">
        {canBack && (
          <button onClick={back} aria-label="Kembali" className="-ml-3 flex h-11 w-11 items-center justify-center" data-testid="payer-back">
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
      </div>
      <div className="flex flex-1 justify-center">
        <Dots at={at} expired={expired} />
      </div>
      <div className="w-11" />
    </div>
  );

  let content: React.ReactNode;
  let footer: React.ReactNode = null;
  let modal: React.ReactNode = null;
  if (paid) {
    const st = stageAt(paid.start, fast);
    const q = paid.quote;
    content = (
      <>
        {topNav(3, false)}
        {st.status === "lunas" ? (
          <div className="mt-[13px] border border-line bg-white" data-testid="payer-paid">
            <div className="flex items-center gap-3 p-[21px]" style={{ background: "#E3F6F3" }}>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center text-white" style={{ background: TOSCA_DEEP }}>
                <Check className="h-6 w-6" />
              </div>
              <div>
                <div className="text-[18px] font-medium" style={{ color: TOSCA_DEEP }}>
                  Lunas
                </div>
                <div className="text-[13px] text-mist">
                  {crypto(q)} diterima, {clock(paid.start + SETTLE_MS)} WIB
                </div>
              </div>
            </div>
            <div className="px-[21px] py-[8px]">
              <Row k="Nominal" v={<span data-testid="payer-paid-amount">{rp(inv.amount)}</span>} />
              <Row k="Dibayar" v={<span data-testid="payer-paid-crypto">{crypto(q)}</span>} />
              <Row k="Jaringan" v={q.network} />
              <Row k="Asal dana" v={<span data-testid="payer-via">{viaName(paid.via)}</span>} />
              <Row k="Alamat tujuan" v={short(addressOf(q))} />
              {hashRow(paid.hash)}
            </div>
          </div>
        ) : (
          <div className="mt-[13px] border border-line bg-white p-[21px]" data-testid="payer-progress">
            <div className="flex items-center gap-2 text-[15px] font-medium">
              <RefreshCw className="h-4 w-4 animate-spin text-blue" style={{ animationDuration: "1.6s" }} /> Transaksi terdeteksi on-chain
            </div>
            <div className="mt-[13px] flex gap-1">
              {Array.from({ length: CONFIRMATIONS }, (_, k) => (
                <div key={k} className={`h-[6px] flex-1 ${k < st.confirmations ? "bg-blue" : "bg-grid"}`} />
              ))}
            </div>
            <div className="mt-2 font-mono text-[12px] text-mist">
              Konfirmasi {st.confirmations}/{CONFIRMATIONS}
            </div>
            <Row k="Dikirim" v={crypto(q)} />
            {hashRow(paid.hash)}
          </div>
        )}
      </>
    );
  } else if (phase === "checking") {
    content = (
      <div className="mt-[21px] flex items-center gap-2 text-[14px] text-mist" data-testid="payer-checking">
        <RefreshCw className="h-4 w-4 animate-spin" /> Memeriksa status tagihan...
      </div>
    );
  } else if (phase === "error") {
    content = (
      <div className="mt-[21px] border border-[#F1C4C0] bg-[#FEF3F2] p-[13px]" data-testid="payer-offline">
        <div className="flex items-center gap-2 text-[14px] font-medium text-[#B42318]">
          <WifiOff className="h-4 w-4" /> Tidak tersambung ke server demo
        </div>
        <p className="mt-1 text-[13px] leading-snug text-[#7A271A]">Periksa sinyal, lalu coba lagi. Belum ada pembayaran yang terkirim dari layar ini kecuali status berubah jadi lunas.</p>
        <button onClick={() => last.current()} className="mt-[13px] flex w-full items-center justify-center gap-2 bg-ink py-[12px] text-[15px] text-white" data-testid="payer-retry">
          <RefreshCw className="h-4 w-4" /> Coba lagi
        </button>
      </div>
    );
  } else if (step !== "pay" || !quote) {
    const onNetwork = step === "network" && !!coin;
    const est = coin ? baseCents(inv.amount, coin, refs[coin]) : 0;
    content = (
      <>
        {topNav(onNetwork ? 1 : 0, onNetwork || local)}
        <h2 className="mt-[8px] text-[19px] font-medium">{onNetwork ? "Pilih jaringan" : "Pilih token"}</h2>
        <p className="mt-1 text-[13px] leading-snug text-mist">Pembayaran butuh dua pilihan: token kripto dan jaringan yang membawanya. Kirim token hanya di jaringan yang Anda pilih.</p>
        <div className="mt-[13px] border border-line">
          {onNetwork
            ? COINS[coin].networks.map((n) => (
                <ListRow key={n} title={n} sub={`Biaya proses 0 ${coin}`} selected={network === n} testid="pick-network" data={{ network: n }} disabled={phase === "locking"} onClick={() => setNetwork(n)} />
              ))
            : COIN_LIST.map((c) => (
                <ListRow
                  key={c}
                  title={c}
                  name={COIN_NAME[c]}
                  sub={networkCount(c)}
                  selected={coin === c}
                  chevron
                  testid="pick-coin"
                  data={{ coin: c }}
                  onClick={() => {
                    if (coin !== c) setNetwork("");
                    setCoin(c);
                    setStep("network");
                  }}
                />
              ))}
        </div>
        {onNetwork && <p className="mt-[10px] text-[12px] leading-snug text-mist">Kurs dikunci 5 menit setelah Anda menekan tombol di bawah.</p>}
      </>
    );
    const ready = onNetwork && !!network;
    footer = (
      <>
        {price}
        <ChoiceCard
          coin={coin}
          network={onNetwork ? network : undefined}
          amount={coin ? `${tokenAmount(est)} ${coin}` : undefined}
          onClick={() => coin && network && lock(coin, network)}
          disabled={!ready || phase === "locking"}
          right={ready && (phase === "locking" ? <RefreshCw className="h-5 w-5 animate-spin" /> : <ChevronRight className="h-6 w-6" />)}
          testid="pay-choice"
        />
        <div className="h-[6px]" />
      </>
    );
  } else {
    const q = quote;
    const address = addressOf(q);
    const expired = now >= q.lockUntil;
    const full = baseCents(inv.amount, q.coin, q.ref);
    const s = Math.max(0, Math.ceil((q.lockUntil - now) / 1000));
    const amountRow = (
      <span className={`font-mono text-[16px] ${expired ? "text-mist line-through" : ""}`} data-testid="payer-crypto" data-cents={q.cents}>
        {tokenAmount(q.cents)}
      </span>
    );
    let panel: React.ReactNode;
    if (expired) {
      panel = (
        <div className="mt-[13px] border border-[#E8C46A] bg-[#FFF8E6] p-[13px] text-[13px] leading-snug text-[#6B4A00]" data-testid="payer-expired">
          Belum ada pembayaran dan kurs untuk jumlah ini sudah habis. Jangan kirim {amountRow} {q.coin}, jumlah ini tidak lagi dicocokkan ke tagihan Anda. Hitung ulang kurs untuk mendapat jumlah baru.
        </div>
      );
    } else if (tab === "address") {
      panel = (
        <div data-testid="payer-manual">
          <div className="mt-[10px] grid grid-cols-[auto_1fr] items-center gap-x-[13px] gap-y-[2px] text-[13px]">
            <span className="text-right text-mist">Jumlah</span>
            <span className="flex items-center gap-1">
              {amountRow}
              <span className="font-mono text-[16px]" data-testid="payer-coin">{q.coin}</span>
              <CopyBtn text={(q.cents / 100).toFixed(2)} done="Jumlah disalin" toast={toast} label="Salin jumlah" testid="copy-amount" />
            </span>
            <span className="text-right text-mist">Jaringan</span>
            <span data-testid="payer-network">{q.network}</span>
          </div>
          <div className="mt-[13px] flex gap-[13px]">
            <div className="aspect-square w-[124px] shrink-0 border border-line bg-white p-1" data-testid="payer-qr">
              <Qr text={address} label="QR alamat wallet" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between text-[12px] text-blue">
                Kirim ke alamat ini
                <CopyBtn text={address} done="Alamat disalin" toast={toast} label="Salin alamat" testid="copy-address" />
              </div>
              <div className="break-all font-mono text-[12px] leading-snug" data-testid="payer-address">
                {address}
              </div>
              <div className="mt-[6px] bg-sky/50 px-2 py-1 text-[11px] leading-snug text-blue-hi" data-testid="payer-shared-note">
                Alamat bersama. Jumlah persis jadi penanda tagihan Anda, jangan dibulatkan.
              </div>
            </div>
          </div>
          <button onClick={() => pay(WALLET)} disabled={phase !== "ready"} className="mt-[13px] flex min-h-11 w-full items-center justify-center gap-2 border border-ink bg-white py-[10px] text-[15px] text-ink disabled:opacity-60" data-testid="pay">
            {phase === "paying" ? "Mengirim..." : "Simulasikan kiriman dari wallet"}
          </button>
          <p className="mt-[6px] text-[11px] leading-snug text-mist" data-testid="pay-note">
            Di layanan nyata, pembayar mengirim dari aplikasi wallet sendiri.
          </p>
        </div>
      );
    } else if (!exchange) {
      const ex = EXCHANGES[0];
      panel = (
        <div data-testid="pakd-tab">
          <p className="mt-[13px] text-[14px] leading-relaxed" data-testid="pakd-help">
            {ex} akan meminta Anda menyetujui penarikan <b className="font-mono font-medium">{crypto(q)}</b> jaringan <b className="font-medium">{q.network}</b> ke alamat ARUS untuk tagihan <b className="font-mono font-medium">{inv.id}</b>. Biaya penarikan {ex} ditanggung Anda, di luar jumlah ini.
          </p>
          <button onClick={() => setExchange(ex)} className="mt-[13px] flex min-h-11 w-full items-center justify-center gap-2 bg-ink py-[12px] text-[15px] text-white" data-testid="pick-exchange" data-exchange={ex}>
            Lanjut ke {ex} (simulasi) <ChevronRight className="h-5 w-5" />
          </button>
          <p className="mt-[10px] text-[12px] text-mist" data-testid="pakd-soon">
            {soonLine()}
          </p>
        </div>
      );
    } else {
      const ex = exchange;
      panel = (
        <>
          <div className="mt-[13px] border-2 border-dashed border-mist bg-white" data-testid="pakd-approval" data-exchange={ex}>
            <div className="bg-grid px-[13px] py-[8px] font-mono text-[11px] uppercase tracking-[0.08em] text-ink" data-testid="pakd-sim-title">
              Simulasi persetujuan di {ex}
            </div>
            <div className="flex gap-2 border-y border-[#E8C46A] bg-[#FFF8E6] p-[10px] text-[12px] leading-snug text-[#6B4A00]" data-testid="pakd-sim-banner">
              <TriangleAlert className="mt-[1px] h-4 w-4 shrink-0 text-[#8A5A00]" />
              <span>
                Ini bukan situs {ex}. Pada layanan nyata, Anda menyetujui di aplikasi atau situs resmi {ex} dengan login {ex} sendiri. ARUS tidak pernah menerima kredensial akun exchange Anda.
              </span>
            </div>
            <div className="p-[13px]">
              <p className="text-[14px] leading-relaxed" data-testid="pakd-statement">
                Setujui penarikan <b className="font-mono font-medium">{crypto(q)}</b> jaringan <b className="font-medium">{q.network}</b> ke alamat ARUS <span className="font-mono">{short(address)}</span> untuk tagihan{" "}
                <b className="font-mono font-medium">{inv.id}</b>.
              </p>
              <Row k={`Biaya penarikan ${ex}`} v={<span data-testid="pakd-fee">Ditanggung Anda, di luar jumlah ini</span>} mono={false} />
              <button onClick={() => pay({ method: "pakd", exchange: ex })} disabled={phase !== "ready"} className="mt-[10px] flex min-h-11 w-full items-center justify-center bg-ink py-[12px] text-[16px] text-white disabled:opacity-60" data-testid="pakd-approve">
                {phase === "paying" ? "Memproses..." : "Setujui"}
              </button>
              <button onClick={() => setExchange(null)} disabled={phase === "paying"} className="mt-2 flex min-h-11 w-full items-center justify-center border border-line bg-white text-[15px] text-ink disabled:opacity-60" data-testid="pakd-cancel">
                Batal
              </button>
            </div>
          </div>
          <details className="group mt-[13px] border border-line bg-white" data-testid="pakd-manual">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-[13px] text-[13px] text-blue [&::-webkit-details-marker]:hidden">
              Belum bisa menyetujui di {ex}? Tarik manual
              <ChevronRight className="h-4 w-4 transition-transform group-open:rotate-90" />
            </summary>
            <div className="border-t border-line px-[13px] pb-[6px] pt-[10px]">
              <p className="text-[12px] leading-snug text-mist">
                Buka akun {ex} Anda sendiri, lalu buat penarikan {q.coin} jaringan {q.network} ke alamat ini dengan jumlah persis. Biaya penarikan ditanggung Anda, jadi pastikan yang diterima tepat jumlah ini.
              </p>
              <div className="mt-[10px] text-[12px] text-mist">Jumlah diterima</div>
              <div className="flex items-center gap-1">
                <span className="min-w-0 flex-1 font-mono text-[18px]" data-testid="manual-amount">
                  {crypto(q)}
                </span>
                <CopyBtn text={(q.cents / 100).toFixed(2)} done="Jumlah disalin" toast={toast} label="Salin jumlah" testid="manual-copy-amount" />
              </div>
              <div className="mt-[6px] text-[12px] text-mist">Alamat ARUS ({q.network})</div>
              <div className="flex items-center gap-1">
                <span className="min-w-0 flex-1 break-all font-mono text-[12px] leading-snug" data-testid="manual-address">
                  {address}
                </span>
                <CopyBtn text={address} done="Alamat disalin" toast={toast} label="Salin alamat" testid="manual-copy-address" />
              </div>
            </div>
          </details>
          <p className="mt-[10px] text-[11px] leading-relaxed text-mist">ARUS tidak pernah meminta username, kata sandi, atau kode OTP akun exchange Anda.</p>
        </>
      );
    }
    const approving = !expired && tab === "exchange" && !!exchange;
    content = approving ? (
      panel
    ) : (
      <>
        {topNav(2, !expired, expired)}
        <h2 className="mt-[8px] text-[19px] font-medium">{expired ? "Kurs kedaluwarsa" : "Pembayaran"}</h2>
        {!expired && (
          <div className="mt-[8px] flex gap-2 bg-sky/50 p-[10px] text-[12px] leading-snug text-blue-hi" data-testid="payer-warning">
            <TriangleAlert className="mt-[1px] h-4 w-4 shrink-0" />
            <span>
              {networkWarning(tab, q.coin, q.network)}{" "}
              <button onClick={() => setLearn(true)} className="-my-[14px] py-[14px] underline" data-testid="learn-more">
                Pelajari
              </button>
            </span>
          </div>
        )}
        {!expired && (
          <Tabs
            tabs={[
              { id: "address", label: "Kirim ke alamat" },
              { id: "exchange", label: `Bayar lewat ${EXCHANGES[0]}` },
            ]}
            value={tab}
            onChange={setTab}
          />
        )}
        {panel}
      </>
    );
    footer = approving ? null : (
      <>
        {info && (
          <div className="pb-[6px]" data-testid="payer-breakdown">
            <Row k={`Harga Indodax per ${q.coin}`} v={rpRate(q.ref)} />
            <Row k="Spread ARUS" v={`${COINS[q.coin].spread * 100}%`} />
            <Row k="Kurs untuk pembayar" v={rpRate(payerRate(q.coin, q.ref))} />
            <Row k="Hasil konversi" v={`${tokenAmount(full)} ${q.coin}`} />
            {full !== q.cents && <Row k="Penyesuaian jumlah unik" v={<span data-testid="payer-unique">-{tokenAmount(full - q.cents)} {q.coin}</span>} />}
            <Row k="Total dikirim" v={<b className="font-medium">{crypto(q)}</b>} />
            <p className="text-[11px] leading-snug text-mist">Merchant menerima {rp(inv.amount)} penuh. Risiko kurs selama terkunci dan selisih jumlah unik ditanggung ARUS.</p>
          </div>
        )}
        {price}
        {expired ? (
          <>
            <div className="py-[6px] text-center text-[13px] text-mist" data-testid="payer-expired-at">
              {expiredLine(q.lockUntil)}
            </div>
            <button
              onClick={() => lock(q.coin, q.network, driftRef(q.coin))}
              disabled={phase === "locking"}
              className="mt-[4px] flex min-h-11 w-full items-center justify-center gap-2 bg-ink py-[12px] text-[15px] text-white disabled:opacity-60"
              data-testid="payer-recalc"
            >
              <RefreshCw className="h-4 w-4" /> {phase === "locking" ? "Menghitung..." : "Hitung ulang kurs"}
            </button>
          </>
        ) : (
          <>
            <SummaryBar
              coin={q.coin}
              network={q.network}
              testid="payer-card"
              right={
                <button onClick={() => setInfo((v) => !v)} aria-label="Rincian harga" aria-expanded={info} className="-my-2 -mr-[10px] flex h-11 w-11 items-center justify-center text-blue" data-testid="payer-info">
                  <Info className="h-5 w-5" />
                </button>
              }
            />
            <div className="mt-[6px] text-center text-[12px]" data-testid="payer-timer">
              Menunggu pembayaran{" "}
              <b className="font-mono font-medium" data-testid="countdown">
                {String(Math.floor(s / 60)).padStart(2, "0")}:{String(s % 60).padStart(2, "0")}
              </b>
            </div>
          </>
        )}
      </>
    );
    if (learn)
      modal = (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-ink/40 px-[21px]" onClick={() => setLearn(false)}>
          <div className="bg-white p-[21px]" onClick={(e) => e.stopPropagation()} data-testid="wrong-network">
            <h3 className="text-[17px] font-medium">Sebelum membayar</h3>
            <p className="mt-2 text-[13px] leading-snug">
              <b className="font-medium">Peringatan:</b> periksa token dan jaringan yang Anda pilih. Kalau tidak yakin mengirim manual, pakai <b className="font-medium">Bayar lewat {EXCHANGES[0]}</b>.
            </p>
            <p className="mt-2 text-[13px] leading-snug">Pembayaran yang salah bisa membuat dana hilang. Pemulihan tidak dijamin.</p>
            <p className="mt-2 text-[13px] leading-snug">
              <b className="font-medium">Salah token atau jaringan?</b> Dana yang dikirim lewat jaringan selain {q.network} tidak terpantau di tagihan ini. Hubungi dukungan ARUS. Sebagian aset tidak bisa dipulihkan.
            </p>
            <div className="mt-[13px] grid grid-cols-2 border-t border-line">
              <button onClick={() => setLearn(false)} className="min-h-11 text-[15px] text-blue" data-testid="learn-ok">
                Mengerti
              </button>
              <button
                onClick={() => {
                  setLearn(false);
                  setTab("exchange");
                }}
                className="min-h-11 text-[15px] text-mist"
              >
                Bayar lewat {EXCHANGES[0]}
              </button>
            </div>
          </div>
        </div>
      );
  }

  return (
    <div className="flex min-h-full flex-col">
      {head}
      <div className={`flex-1 px-[21px] pt-[6px] ${footer ? "pb-[21px]" : "pb-[90px]"}`} data-testid="payer">
        {content}
      </div>
      {footer && (
        <div className={`sticky bottom-0 z-10 border-t border-line bg-white px-[21px] pt-[10px] ${BADGE_PAD}`} data-testid="payer-footer">
          {footer}
        </div>
      )}
      {modal}
    </div>
  );
}

function PaidOverlay({ inv, onClose }: { inv: Invoice; onClose: () => void }) {
  return (
    <div className="absolute inset-0 z-40 flex animate-[demo-fade_.3s_ease] flex-col items-center justify-center px-[34px] text-center text-white" style={{ background: TOSCA_DEEP }} onClick={onClose} data-testid="paid-overlay">
      <div className="flex h-16 w-16 items-center justify-center bg-white" style={{ color: TOSCA_DEEP }}>
        <Check className="h-10 w-10" />
      </div>
      <div className="mt-[21px] text-[15px] opacity-90">Pembayaran diterima</div>
      <div className="mt-2 font-mono text-[34px] leading-none">{rp(inv.amount)}</div>
      <div className="mt-3 text-[14px] opacity-90">{inv.desc}</div>
      <div className="mt-1 font-mono text-[12px] opacity-80">
        {inv.quote && `${crypto(inv.quote)} via ${inv.quote.network}`}
      </div>
      <div className="mt-1 text-[13px] opacity-90">{paidFrom(inv.via)}</div>
      <button className="mt-[34px] border border-white/70 px-[34px] py-[10px] text-[15px]">Tutup</button>
    </div>
  );
}

function DemoSheet({ onClose, actions }: { onClose: () => void; actions: { icon: React.ElementType; label: string; run: () => void; danger?: boolean }[] }) {
  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end bg-ink/40" onClick={onClose}>
      <div className="animate-[demo-fade_.2s_ease] bg-white p-[21px] pb-[87px] sm:pb-[21px]" onClick={(e) => e.stopPropagation()} data-testid="demo-sheet">
        <div className="flex items-center justify-between">
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-mist">Panel presenter</div>
          <button onClick={onClose} aria-label="Tutup" className="-m-3 p-3">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-3 grid gap-2">
          {actions.map((a) => (
            <button
              key={a.label}
              onClick={() => {
                onClose();
                a.run();
              }}
              className={`flex items-center gap-3 border px-[13px] py-[12px] text-left text-[15px] ${a.danger ? "border-[#F1C4C0] text-[#B42318]" : "border-line hover:border-blue"}`}
            >
              <a.icon className="h-5 w-5" /> {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Demo() {
  const [state, setState] = useState<State>(() => load(Date.now()));
  const [now, setNow] = useState(Date.now());
  const [sheet, setSheet] = useState(false);
  const [overlay, setOverlay] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const route = useRoute();
  const mainRef = useRef<HTMLElement>(null);
  const timers = useRef<number[]>([]);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => save(state), [state]);
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  useEffect(() => {
    document.title = "ARUS Merchant (simulasi)";
  }, []);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  useEffect(() => {
    if (!msg) return;
    const t = window.setTimeout(() => setMsg(""), 2600);
    return () => window.clearTimeout(t);
  }, [msg]);

  const update = useCallback((id: string, patch: Partial<Invoice>) => {
    setState((s) => ({ ...s, invoices: s.invoices.map((i) => (i.id === id ? { ...i, ...patch } : i)) }));
    setNow(Date.now());
  }, []);

  const [screen, param, ...rest] = route.split("/");
  const stored = param ? state.invoices.find((i) => i.id === param) : undefined;
  const payer = screen === "customer" ? resolvePayer(stored, decodePay(param, rest.join("/"))) : undefined;
  const current = screen === "tagihan" || payer?.local ? stored : undefined;

  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [screen, param]);

  const running = useRef(new Set<string>());
  const runPayment = useCallback(
    (id: string, v: PaidView) => {
      const inv = stateRef.current.invoices.find((i) => i.id === id);
      if (!inv || inv.status !== "menunggu" || running.current.has(id)) return false;
      running.current.add(id);
      const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, Math.max(0, v.start + ms - Date.now())));
      update(id, { status: "terdeteksi", confirmations: stageAt(v.start, Date.now()).confirmations, txHash: v.hash, quote: v.quote, via: v.via });
      for (let k = 1; k <= CONFIRMATIONS; k++) at(CONFIRM_MS * k, () => update(id, { confirmations: k }));
      at(SETTLE_MS, () => {
        update(id, { status: "lunas", confirmations: CONFIRMATIONS, paidAt: v.start + SETTLE_MS });
        setOverlay(id);
        announce(inv.amount);
      });
      return true;
    },
    [update],
  );

  const simulate = useCallback(
    async (id?: string) => {
      const s = stateRef.current;
      const inv = id ? s.invoices.find((i) => i.id === id) : s.invoices.find((i) => i.status === "menunggu");
      if (!inv) return setMsg("Buat tagihan baru dulu.");
      if (inv.status !== "menunggu") return setMsg("Tagihan ini sudah dibayar.");
      unlockSound();
      go(`tagihan/${inv.id}`);
      const key = relayKey(inv);
      try {
        const l = await relayLock(key, inv.amount, "USDC", "Base", driftRef("USDC"));
        const r = l.status === 200 ? await relayPay(key, fakeHash("Base")) : l;
        const v = (r.status === 200 || r.status === 409) && toPaid(r.data, Date.now());
        if (v) return void runPayment(inv.id, v);
      } catch {}
      setMsg("Server demo tidak tersambung.");
    },
    [runPayment],
  );

  const routeRef = useRef(route);
  routeRef.current = route;
  const [relayDown, setRelayDown] = useState(false);
  useEffect(() => {
    let busy = false;
    const tick = async () => {
      if (busy) return;
      const [scr, prm] = routeRef.current.split("/");
      const t = Date.now();
      const all = stateRef.current.invoices;
      const list = (scr === "tagihan" || scr === "customer" ? all.filter((i) => i.id === prm) : scr === "" ? all.slice(0, 6) : []).filter(
        (i) => i.status === "menunggu" && t < i.createdAt + LINK_TTL_MS,
      );
      if (!list.length) return;
      busy = true;
      try {
        const ok = await Promise.all(
          list.map(async (inv) => {
            const r = await relayStatus(relayKey(inv));
            const v = r.status === 200 && toPaid(r.data, Date.now());
            if (v) runPayment(inv.id, v);
            return r.status === 200 || r.status === 404;
          }),
        );
        setRelayDown(ok.includes(false));
      } catch {
        setRelayDown(true);
      } finally {
        busy = false;
      }
    };
    const h = window.setInterval(tick, POLL_MS);
    tick();
    return () => window.clearInterval(h);
  }, [runPayment]);

  useEffect(() => {
    let done = false;
    const on = () => {
      if (done) return;
      done = true;
      unlockSound();
    };
    window.addEventListener("pointerdown", on);
    window.addEventListener("touchend", on);
    return () => {
      window.removeEventListener("pointerdown", on);
      window.removeEventListener("touchend", on);
    };
  }, []);

  const toTop = useCallback(() => mainRef.current?.scrollTo(0, 0), []);

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if ((e.key === "p" || e.key === "P") && screen !== "customer") simulate(current?.id);
      if (e.key === "d" || e.key === "D") setSheet((v) => !v);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [simulate, current?.id, screen]);

  const create = (amount: number, desc: string) => {
    const seq = state.seq + 1;
    const inv = newInvoice(seq, amount, desc, Date.now());
    setState((s) => ({ seq, invoices: [inv, ...s.invoices] }));
    go(`tagihan/${inv.id}`);
  };

  const reset = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    running.current.clear();
    clearSaved();
    setState(seed(Date.now()));
    setOverlay(null);
    go("");
    mainRef.current?.scrollTo(0, 0);
    setMsg("Demo direset.");
  };

  const actions = [
    {
      icon: Eye,
      label: "Lihat sebagai tamu",
      run: () => {
        const inv = current ?? state.invoices.find((i) => i.status === "menunggu");
        if (!inv) return setMsg("Buat tagihan baru dulu.");
        nav(guestUrl(inv));
      },
    },
    ...(payer ? [] : [{ icon: Zap, label: "Simulasikan pembayaran", run: () => simulate(current?.status === "menunggu" ? current.id : undefined) }]),
    ...(payer
      ? [{ icon: Clock, label: "Habiskan kurs terkunci sekarang", run: () => window.dispatchEvent(new Event(EXPIRE)) }]
      : []),
    {
      icon: Volume2,
      label: "Tes suara notifikasi",
      run: () => {
        unlockSound();
        announce(2_000_000);
      },
    },
    { icon: RotateCcw, label: "Reset demo", run: reset, danger: true },
  ];

  let body: React.ReactNode;
  if (screen === "baru") body = <NewInvoice onCreate={create} />;
  else if (screen === "riwayat") body = <History state={state} now={now} />;
  else if (payer)
    body = <PayerPage key={route} inv={payer.inv} local={payer.local} now={now} toast={setMsg} onPanel={() => setSheet(true)} onTop={toTop} />;
  else if (screen === "tagihan" && current) body = <InvoiceView inv={current} now={now} simulate={simulate} toast={setMsg} />;
  else body = <Home state={state} now={now} />;

  const tab = screen === "riwayat" ? "riwayat" : screen === "baru" ? "baru" : screen === "" ? "home" : "";
  const overlayInv = overlay ? state.invoices.find((i) => i.id === overlay) : undefined;

  return (
    <div className="grid-bg min-h-[100dvh] sm:flex sm:items-center sm:justify-center sm:gap-[55px] sm:p-[24px]">
      <style>{`@keyframes demo-fade{from{opacity:0}to{opacity:1}}`}</style>
      <aside className="hidden max-w-[280px] lg:block">
        <a href="/">
          <img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="h-[24px] w-auto" />
        </a>
        <h1 className="mt-[21px] text-[34px] leading-[1.05] tracking-[-0.03em]">App merchant ARUS</h1>
        <p className="mt-[13px] text-[15px] leading-relaxed text-mist">Prototype alur tagihan: merchant menagih rupiah, tamu membayar stablecoin, rupiah masuk ke rekening merchant kurang dari 24 jam.</p>
        <div className="mt-[21px] inline-block border border-[#E8C46A] bg-[#FFF8E6] px-3 py-2 text-[13px] text-[#8A5A00]">Simulasi, bukan transaksi nyata</div>
      </aside>

      <div className="relative mx-auto flex h-[100dvh] w-full sm:mx-0 sm:shrink-0 flex-col overflow-hidden bg-paper sm:h-[min(844px,calc(100dvh-48px))] sm:w-[390px] sm:rounded-[44px] sm:border-[10px] sm:border-ink sm:shadow-[0_34px_89px_-21px_rgba(10,37,64,.45)]">
        <div className="relative z-[60] bg-[#FFF3D6] py-[5px] text-center font-mono text-[10px] uppercase tracking-[0.08em] text-[#8A5A00] sm:pt-[10px]" data-testid="sim-label">
          Simulasi, bukan transaksi nyata
        </div>
        {!payer && (
        <header className="flex items-center justify-between bg-white px-[21px] py-[11px]">
          <button onClick={() => setSheet(true)} aria-label="ARUS" className="-mx-2 -my-[14px] px-2 py-[14px]" data-testid="logo">
            <img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="h-[16px] w-auto" />
          </button>
          <div className="text-right text-[12px] leading-tight">
            <div className="font-medium">{MERCHANT.name}</div>
            <div className="font-mono text-[10px] text-mist">
              {relayDown && (
                <span className="mr-1 inline-flex items-center gap-[3px] text-[#B54708]" data-testid="relay-down">
                  <WifiOff className="h-3 w-3" /> offline
                </span>
              )}
              Merchant
            </div>
          </div>
        </header>
        )}
        <div className="h-[3px] shrink-0" style={{ background: TOSCA }} />

        <main ref={mainRef} className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{body}</main>

        {!payer && (
        <nav className="grid shrink-0 grid-cols-3 border-t border-line bg-white pb-[calc(66px+env(safe-area-inset-bottom))] sm:pb-[env(safe-area-inset-bottom)]" data-testid="merchant-nav">
          {[
            { id: "home", r: "", icon: House, label: "Beranda" },
            { id: "baru", r: "baru", icon: Plus, label: "Tagihan baru" },
            { id: "riwayat", r: "riwayat", icon: ReceiptText, label: "Riwayat" },
          ].map((t) => (
            <button key={t.id} onClick={() => go(t.r)} className={`flex flex-col items-center gap-[3px] py-[9px] text-[11px] ${tab === t.id ? "text-blue" : "text-mist"}`}>
              <t.icon className="h-5 w-5" />
              {t.label}
            </button>
          ))}
        </nav>
        )}

        {msg && (
          <div className="absolute inset-x-[21px] bottom-[150px] z-50 sm:bottom-[76px] animate-[demo-fade_.2s_ease] bg-ink px-[13px] py-[10px] text-center text-[13px] text-white" data-testid="toast">
            {msg}
          </div>
        )}
        {overlayInv && !payer && <PaidOverlay inv={overlayInv} onClose={() => setOverlay(null)} />}
        {sheet && <DemoSheet onClose={() => setSheet(false)} actions={actions} />}
      </div>
    </div>
  );
}
