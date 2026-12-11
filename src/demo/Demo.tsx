import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import qrcode from "qrcode-generator";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Eye,
  FileText,
  House,
  Info,
  Landmark,
  LayoutDashboard,
  Plus,
  QrCode,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  ScanLine,
  Share2,
  ShieldCheck,
  Smartphone,
  TriangleAlert,
  Volume2,
  WifiOff,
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
  announce,
  baseCents,
  INSTANT_LINE,
  transferLine,
  transferRef,
  clearSaved,
  clock,
  crypto,
  dayLabel,
  dayStart,
  digits,
  decodePay,
  driftRef,
  feeOf,
  quoteBreakdown,
  invoiceAddress,
  payRequest,
  parseScan,
  pakdUrl,
  relayOpen,
  relayLatest,
  toOpen,
  STEPS,
  networkWarning,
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
  LOGO,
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
  if (inv.status === "terdeteksi") return { tone: "info", label: "Terdeteksi on-chain" };
  return { tone: "wait", label: "Menunggu transaksi" };
}

const clockS = (ts: number) => `${clock(ts)}.${String(new Date(ts).getUTCSeconds()).padStart(2, "0")}`;
const isOpen = (i: Invoice, now: number) => i.status === "menunggu" && now < i.createdAt + LINK_TTL_MS;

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

export type StepItem = { label: string; sub: string; at: number; ref?: string; testid: string };
function StatusSteps({ steps, now }: { steps: StepItem[]; now: number }) {
  return (
    <ol className="grid gap-[2px]" data-testid="status-steps">
      {steps.map((s) => {
        const done = now >= s.at;
        return (
          <li key={s.label} className="flex gap-3 bg-white px-[13px] py-[10px]" data-testid={s.testid} data-done={done ? "1" : "0"}>
            <div className={`mt-[1px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${done ? "text-white" : "border border-line text-mist"}`} style={done ? { background: TOSCA_DEEP } : undefined}>
              {done ? <Check className="h-3 w-3" /> : <RefreshCw className="h-3 w-3 animate-spin" style={{ animationDuration: "1.6s" }} />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2 text-[13px]">
                <span className="font-medium">{s.label}</span>
                <span className="shrink-0 font-mono text-[11px] text-mist">{done ? `${clockS(s.at)} WIB` : "menunggu"}</span>
              </div>
              <div className="text-[12px] leading-snug text-mist">{s.sub}</div>
              {s.ref && done && <div className="mt-[2px] break-all font-mono text-[11px] text-ink">{s.ref}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function settleSteps(inv: Pick<Invoice, "id" | "amount">, start: number, hash: string, via: Via): StepItem[] {
  const paidAt = start + SETTLE_MS;
  const first: StepItem[] =
    via.method === "pakd"
      ? [
          { label: "Disetujui", sub: "PIN di app PAKD, kurs terkunci", at: start, ref: `PAKD-${inv.id.slice(4)}-${hash.slice(-6).toUpperCase()}`, testid: "step-approved" },
          { label: "Terkirim on-chain", sub: "PAKD mengirim ke wallet ARUS", at: start, ref: short(hash, 10, 8), testid: "step-onchain" },
        ]
      : [{ label: "Terkirim on-chain", sub: "Dari wallet pembayar ke wallet ARUS", at: start, ref: short(hash, 10, 8), testid: "step-onchain" }];
  return [
    ...first,
    { label: "Merchant diberi tahu", sub: `${MERCHANT.name}: notif suara, tagihan lunas`, at: paidAt, ref: inv.id, testid: "step-merchant" },
    { label: "Rupiah ke subaccount merchant", sub: `${rp(inv.amount)} ke ${BANK}`, at: paidAt, ref: transferRef({ id: inv.id, paidAt }), testid: "step-rupiah" },
  ];
}

function Card({ children, className = "", testid }: { children: React.ReactNode; className?: string; testid?: string }) {
  return (
    <div className={`border border-line bg-white ${className}`} data-testid={testid}>
      {children}
    </div>
  );
}

function PageHead({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[24px] font-medium leading-tight tracking-[-0.02em] lg:text-[28px]">{title}</h1>
        {sub && <p className="mt-1 text-[13px] text-mist">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

function Kpi({ value, label, testid, accent }: { value: string; label: string; testid: string; accent?: boolean }) {
  return (
    <div className={`p-[21px] ${accent ? "bg-ink text-white" : "border border-line bg-white"}`}>
      <div className={`font-mono text-[11px] uppercase tracking-[0.08em] ${accent ? "text-sky" : "text-mist"}`}>{label}</div>
      <div className="mt-[10px] font-mono text-[26px] leading-none lg:text-[30px]" data-testid={testid}>
        {value}
      </div>
    </div>
  );
}

function InvoiceRow({ inv }: { inv: Invoice }) {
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
        <div className="mt-1">
          <Pill tone={s.tone}>{s.label}</Pill>
        </div>
      </div>
    </button>
  );
}

const TH = "px-[13px] py-[10px] text-left font-mono text-[11px] font-normal uppercase tracking-[0.06em] text-mist";
const TD = "px-[13px] py-[11px] align-top";

function InvoiceTable({ list, testid }: { list: Invoice[]; testid: string }) {
  if (!list.length) return <Card className="p-[21px] text-[13px] text-mist">Belum ada tagihan.</Card>;
  return (
    <>
      <Card className="hidden lg:block">
        <table className="w-full text-[13px]" data-testid={testid}>
          <thead className="border-b border-line bg-paper">
            <tr>
              <th className={TH}>Tagihan</th>
              <th className={TH}>Keterangan</th>
              <th className={`${TH} text-right`}>Nominal</th>
              <th className={TH}>Waktu</th>
              <th className={TH}>Sumber transaksi</th>
              <th className={TH}>Status</th>
            </tr>
          </thead>
          <tbody>
            {list.map((i) => {
              const s = statusOf(i);
              return (
                <tr key={i.id} onClick={() => go(`tagihan/${i.id}`)} className="cursor-pointer border-b border-line last:border-b-0 hover:bg-paper" data-testid="invoice-row" data-id={i.id} data-status={i.status}>
                  <td className={`${TD} font-mono`}>{i.id}</td>
                  <td className={TD}>{i.desc}</td>
                  <td className={`${TD} text-right font-mono`}>{rp(i.amount)}</td>
                  <td className={`${TD} font-mono text-mist`}>
                    {dayLabel(i.paidAt ?? i.createdAt)}, {clock(i.paidAt ?? i.createdAt)}
                  </td>
                  <td className={`${TD} text-mist`}>{i.status === "lunas" ? (i.via?.method === "pakd" ? `App PAKD (${i.via.exchange})` : "Wallet") : "-"}</td>
                  <td className={TD}>
                    <Pill tone={s.tone}>{s.label}</Pill>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
      <div className="border border-line lg:hidden">
        {list.map((i) => (
          <InvoiceRow key={i.id} inv={i} />
        ))}
      </div>
    </>
  );
}

function Overview({ state, now }: { state: State; now: number }) {
  const paidToday = state.invoices.filter((i) => i.status === "lunas" && i.paidAt && sameDay(i.paidAt, now));
  const total = paidToday.reduce((a, i) => a + i.amount, 0);
  const pending = state.invoices.filter((i) => isOpen(i, now) || i.status === "terdeteksi");
  return (
    <div data-testid="overview">
      <PageHead
        title="Ringkasan"
        sub={`Hari ini, ${longDay(now)}`}
        right={
          <button onClick={() => go("baru")} className="flex items-center gap-2 bg-blue px-[18px] py-[11px] text-[15px] text-white hover:bg-blue-hi" data-testid="cta-new">
            <Plus className="h-4 w-4" /> Buat tagihan
          </button>
        }
      />
      <div className="mt-[21px] grid gap-[13px] sm:grid-cols-3">
        <Kpi accent label="Rupiah diterima hari ini" value={rp(total)} testid="kpi-total" />
        <Kpi label="Tagihan lunas hari ini" value={String(paidToday.length)} testid="kpi-paid" />
        <Kpi label="Menunggu transaksi" value={String(pending.length)} testid="kpi-pending" />
      </div>
      <button onClick={() => go("settlement")} className="mt-[13px] flex w-full items-center gap-3 border border-line bg-white p-[13px] text-left hover:border-blue">
        <Landmark className="h-5 w-5 shrink-0 text-blue" />
        <div className="flex-1 text-[13px] leading-snug">
          {rp(total)} sudah masuk ke subaccount {BANK}
          <div className="text-mist">Rupiah masuk secara instan tiap tagihan lunas, per tagihan dengan referensi sendiri.</div>
        </div>
        <ChevronRight className="h-5 w-5 text-mist" />
      </button>
      <Section title="Tagihan terbaru" right={<button onClick={() => go("tagihan")} className="-my-[13px] -mr-2 px-2 py-[13px] text-[12px] text-blue">Lihat semua</button>}>
        <InvoiceTable list={state.invoices.slice(0, 6)} testid="recent-table" />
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
    onCreate(amount, desc.trim() || "Tagihan");
  };
  const ex = quoteBreakdown(amount >= MIN_AMOUNT ? amount : 2_000_000, "USDT", COINS.USDT.ref);
  return (
    <div>
      <PageHead title="Buat tagihan" sub="Nominal selalu dalam rupiah. QR muncul di layar untuk kasir, link tagihan untuk transaksi online." />
      <div className="mt-[21px] grid gap-[21px] lg:grid-cols-[minmax(0,520px)_minmax(0,360px)]">
        <form onSubmit={submit} className="border border-line bg-white p-[21px]" data-testid="new-form">
          <label className="block font-mono text-[11px] uppercase tracking-[0.08em] text-mist" htmlFor="amount">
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
          <div className="mt-3 flex flex-wrap gap-2">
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
            placeholder="Sewa villa 1 malam"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            maxLength={60}
            className="mt-2 w-full border border-line bg-white px-3 py-[12px] text-[15px] outline-none focus:border-blue"
          />
          {err && <div className="mt-3 text-[13px] text-[#B42318]">{err}</div>}
          <button type="submit" className="mt-[21px] w-full bg-blue py-[15px] text-[16px] text-white hover:bg-blue-hi" data-testid="create">
            Buat tagihan
          </button>
        </form>
        <div className="border border-line bg-white p-[21px] text-[13px]" data-testid="fee-preview">
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-mist">Yang dilihat pembayar (contoh USDT)</div>
          <Row k="Tagihan" v={rp(ex.bill)} />
          <Row k="Fee platform 0.1%" v={rp(ex.fee)} />
          <Row k="Harga Indodax" v={rpRate(COINS.USDT.ref)} />
          <Row k="Kurs pembayar (spread 1%)" v={rpRate(ex.rate)} />
          <Row k="Pembayar kirim" v={<b className="font-medium">{tokenAmount(ex.cents)} USDT</b>} />
          <div className="mt-2 border-t border-line pt-2">
            <Row k="Anda terima" v={<b className="font-medium">{rp(ex.bill)}</b>} />
          </div>
          <p className="mt-2 text-[12px] leading-relaxed text-mist">Fee dibayar pembayar. Kurs dikunci 5 menit, risiko kurs selama terkunci ditanggung ARUS. Rupiah masuk ke subaccount {BANK} secara instan setelah lunas.</p>
        </div>
      </div>
    </div>
  );
}

function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <button type="button" onClick={() => go(to)} className="-ml-2 mb-2 flex items-center gap-1 px-2 py-2 text-[13px] text-blue">
      <ChevronLeft className="h-4 w-4" /> {label}
    </button>
  );
}

function InvoiceView({ inv, now, simulate, toast }: { inv: Invoice; now: number; simulate: (id: string) => void; toast: (m: string) => void }) {
  const s = statusOf(inv);
  const link = payLink(inv);
  const copy = () => copyText(link, "Link tagihan disalin", toast);
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: `Tagihan ${MERCHANT.name}`, text: `${inv.desc} ${rp(inv.amount)}`, url: link });
      else await copy();
    } catch {}
  };
  useEffect(() => {
    if (inv.status === "menunggu") relayOpen(inv).catch(() => {});
  }, [inv.id, inv.status]);

  const head = (
    <div>
      <span data-testid="merchant-status">
        <Pill tone={s.tone}>{s.label}</Pill>
      </span>
      <div className="mt-[10px] font-mono text-[34px] leading-none tracking-[-0.02em] lg:text-[44px]" data-testid="invoice-amount">
        {rp(inv.amount)}
      </div>
      <div className="mt-2 text-[14px] text-mist">
        {inv.desc} <span className="font-mono text-[12px]">{inv.id}</span>
      </div>
    </div>
  );

  return (
    <div>
      <BackLink to="tagihan" label="Semua tagihan" />
      {inv.status === "menunggu" ? (
        <div className="grid gap-[21px] lg:grid-cols-[auto_minmax(0,1fr)] lg:items-start">
          <div className="border border-line bg-white p-[21px] text-center">
            <div className="mx-auto aspect-square w-[240px] lg:w-[400px]" data-testid="merchant-qr">
              <Qr text={link} label="QR tagihan" />
            </div>
            <div className="mt-[10px] flex items-center justify-center gap-2 text-[12px] text-mist">
              <img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="h-[11px] w-auto" /> QR tagihan ARUS, bukan QRIS
            </div>
          </div>
          <div className="min-w-0">
            {head}
            <div className="mt-[21px] flex items-center gap-1 border border-line bg-white py-1 pl-3 pr-1">
              <div className="min-w-0 flex-1">
                <div className="text-[12px]">
                  Link tagihan <span className="font-mono" data-testid="link-id">{inv.id}</span> untuk transaksi online
                </div>
                <div className="truncate font-mono text-[11px] text-mist" data-testid="pay-link" title={link}>
                  {link.replace(/^https?:\/\//, "")}
                </div>
              </div>
              <button onClick={copy} aria-label="Salin link" className="flex h-11 w-11 items-center justify-center text-blue" data-testid="copy-link">
                <Copy className="h-4 w-4" />
              </button>
              <button onClick={share} aria-label="Bagikan link" className="flex h-11 w-11 items-center justify-center text-blue">
                <Share2 className="h-4 w-4" />
              </button>
            </div>
            <Card className="mt-[13px] px-[13px] py-[6px]">
              <div className="flex items-center gap-2 py-[7px] text-[13px]">
                <RefreshCw className="h-4 w-4 animate-spin text-blue" style={{ animationDuration: "2.4s" }} /> Memantau transaksi untuk tagihan ini
              </div>
              <Row k="Anda menerima" v={rp(inv.amount)} />
              <Row k="Fee platform 0.1% (dibayar pembayar)" v={rp(feeOf(inv.amount))} />
              <Row k="Stablecoin" v={COIN_LIST.join(", ")} />
              <Row k="Jaringan" v={[...new Set(COIN_LIST.flatMap((c) => COINS[c].networks))].join(", ")} />
              <Row k="Lewat" v="Wallet kripto, app PAKD" mono={false} />
            </Card>
            <p className="mt-[13px] text-[12px] leading-relaxed text-mist">
              Pembayar memindai QR dengan kamera HP atau dari dalam app PAKD (contoh: Indodax). Kurs dikunci 5 menit. Rupiah masuk ke subaccount {BANK} secara instan setelah lunas.
            </p>
            <div className="mt-[13px] flex flex-wrap gap-x-[21px] gap-y-1 text-[12px]">
              <a href={guestUrl(inv)} target="_blank" rel="noreferrer" className="text-blue underline" data-testid="open-checkout">
                Buka checkout pembayar
              </a>
              <a href={pakdUrl()} target="_blank" rel="noreferrer" className="text-blue underline" data-testid="open-pakd">
                Buka app PAKD contoh
              </a>
              <button onClick={() => simulate(inv.id)} className="font-mono text-[11px] text-line hover:text-mist" data-testid="simulate">
                Simulasikan transaksi
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-[21px] lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start">
          <div className="min-w-0">
            {head}
            {inv.status === "lunas" && <Paid inv={inv} />}
            {inv.status === "terdeteksi" && inv.quote && (
              <Card className="mt-[21px] p-[21px]" testid="merchant-progress">
                <div className="flex items-center gap-2 text-[15px] font-medium">
                  <RefreshCw className="h-4 w-4 animate-spin text-blue" style={{ animationDuration: "1.6s" }} /> Transaksi terdeteksi on-chain
                </div>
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
              </Card>
            )}
          </div>
          {inv.status === "lunas" && inv.paidAt && inv.txHash && (
            <div>
              <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.08em] text-mist">Status</div>
              <div className="border border-line bg-line">
                <StatusSteps steps={settleSteps(inv, inv.paidAt - SETTLE_MS, inv.txHash, inv.via ?? WALLET)} now={now} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Paid({ inv }: { inv: Invoice }) {
  const q = inv.quote!;
  const address = invoiceAddress(relayKey(inv), q.network);
  return (
    <Card className="mt-[21px]">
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
      <div className="border-b border-line px-[21px] py-[13px]">
        <div className="flex items-start gap-3 text-[13px]">
          <Landmark className="mt-[2px] h-4 w-4 shrink-0 text-blue" />
          <span data-testid="merchant-transfer">
            {rp(inv.amount)} {transferLine(inv.paidAt!).replace(/^M/, "m")}
            <span className="block font-mono text-[11px] text-mist">{transferRef(inv)}</span>
          </span>
        </div>
      </div>
      <div className="px-[21px] py-[8px]">
        <Row k="Diterima ARUS" v={<span data-testid="merchant-crypto">{crypto(q)}</span>} />
        <Row k="Jaringan" v={<span data-testid="merchant-network">{q.network}</span>} />
        <Row k="Kurs pembayar" v={rpRate(payerRate(q.coin, q.ref))} />
        <Row
          k="Hash transaksi"
          v={
            <span data-testid="txhash" data-hash={inv.txHash}>
              {short(inv.txHash ?? "", 10, 8)}
            </span>
          }
        />
        <Row k="Alamat ARUS tagihan ini" v={<span data-testid="merchant-address" data-address={address}>{short(address)}</span>} />
      </div>
      <div className="flex items-start gap-3 border-t border-line px-[21px] py-[13px] text-[13px]">
        <ShieldCheck className="mt-[2px] h-4 w-4 shrink-0" style={{ color: TOSCA_DEEP }} />
        <span>Traceability Transaksi: tercatat on-chain dan dapat ditelusuri regulator (OJK, PPATK).</span>
      </div>
    </Card>
  );
}

function Invoices({ state }: { state: State }) {
  return (
    <div>
      <PageHead title="Tagihan" sub={`${state.invoices.length} tagihan`} right={<button onClick={() => go("baru")} className="flex items-center gap-2 bg-blue px-[18px] py-[11px] text-[15px] text-white hover:bg-blue-hi"><Plus className="h-4 w-4" /> Buat tagihan</button>} />
      <div className="mt-[21px]">
        <InvoiceTable list={state.invoices} testid="invoice-table" />
      </div>
    </div>
  );
}

function Settlement({ state, now }: { state: State; now: number }) {
  const paid = state.invoices.filter((i) => i.status === "lunas" && i.paidAt);
  const today = paid.filter((i) => sameDay(i.paidAt!, now)).reduce((a, i) => a + i.amount, 0);
  return (
    <div>
      <PageHead title="Settlement" sub={INSTANT_LINE} />
      <div className="mt-[21px] grid gap-[13px] sm:grid-cols-2">
        <Kpi accent label="Masuk hari ini" value={rp(today)} testid="settle-today" />
        <div className="border border-line bg-white p-[21px]">
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-mist">Subaccount merchant</div>
          <div className="mt-[10px] text-[18px]">{BANK}</div>
          <div className="mt-1 text-[12px] text-mist">Atas nama {MERCHANT.name}. Dana dari penjualan stablecoin oleh ARUS di PAKD.</div>
        </div>
      </div>
      <Section title="Per tagihan">
        <Card className="hidden lg:block">
          <table className="w-full text-[13px]" data-testid="settlement-table">
            <thead className="border-b border-line bg-paper">
              <tr>
                <th className={TH}>Waktu masuk</th>
                <th className={TH}>Tagihan</th>
                <th className={TH}>Keterangan</th>
                <th className={`${TH} text-right`}>Rupiah masuk</th>
                <th className={TH}>Referensi</th>
                <th className={TH}>Status</th>
              </tr>
            </thead>
            <tbody>
              {paid.map((i) => (
                <tr key={i.id} className="border-b border-line last:border-b-0" data-testid="settlement-row" data-id={i.id}>
                  <td className={`${TD} font-mono text-mist`}>
                    {dayLabel(i.paidAt!)}, {clock(i.paidAt!)}
                  </td>
                  <td className={`${TD} font-mono`}>{i.id}</td>
                  <td className={TD}>{i.desc}</td>
                  <td className={`${TD} text-right font-mono`}>{rp(i.amount)}</td>
                  <td className={`${TD} font-mono text-[12px]`}>{transferRef(i)}</td>
                  <td className={TD}>
                    <Pill tone="ok">Masuk</Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <div className="border border-line lg:hidden">
          {paid.map((i) => (
            <div key={i.id} className="flex items-start gap-3 border-b border-line bg-white px-[13px] py-[11px] last:border-b-0" data-testid="settlement-row-m">
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px]">{i.desc}</div>
                <div className="mt-[2px] font-mono text-[11px] text-mist">{transferRef(i)}</div>
              </div>
              <div className="text-right">
                <div className="font-mono text-[14px]">{rp(i.amount)}</div>
                <div className="font-mono text-[11px] text-mist">
                  {dayLabel(i.paidAt!)} {clock(i.paidAt!)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

function Report({ state, toast }: { state: State; toast: (m: string) => void }) {
  const paid = state.invoices.filter((i) => i.status === "lunas" && i.paidAt);
  const days = new Map<number, Invoice[]>();
  paid.forEach((i) => days.set(dayStart(i.paidAt!), [...(days.get(dayStart(i.paidAt!)) ?? []), i]));
  const rows = [...days.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([d, list]) => ({
      d,
      n: list.length,
      total: list.reduce((a, i) => a + i.amount, 0),
      wallet: list.filter((i) => i.via?.method !== "pakd").length,
      pakd: list.filter((i) => i.via?.method === "pakd").length,
    }));
  return (
    <div>
      <PageHead
        title="Laporan"
        sub="Rekap harian tagihan lunas dan rupiah yang masuk."
        right={
          <button onClick={() => toast("Ekspor belum tersedia di simulasi.")} className="flex items-center gap-2 border border-ink bg-white px-[18px] py-[10px] text-[14px]" data-testid="export">
            <Download className="h-4 w-4" /> Ekspor CSV
          </button>
        }
      />
      <Card className="mt-[21px] overflow-x-auto">
        <table className="w-full min-w-[520px] text-[13px]" data-testid="report-table">
          <thead className="border-b border-line bg-paper">
            <tr>
              <th className={TH}>Tanggal</th>
              <th className={`${TH} text-right`}>Tagihan lunas</th>
              <th className={`${TH} text-right`}>Rupiah masuk</th>
              <th className={`${TH} text-right`}>Lewat wallet</th>
              <th className={`${TH} text-right`}>Lewat app PAKD</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.d} className="border-b border-line last:border-b-0">
                <td className={TD}>{longDay(r.d)}</td>
                <td className={`${TD} text-right font-mono`}>{r.n}</td>
                <td className={`${TD} text-right font-mono`}>{rp(r.total)}</td>
                <td className={`${TD} text-right font-mono`}>{r.wallet}</td>
                <td className={`${TD} text-right font-mono`}>{r.pakd}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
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
const WALLET: Via = { method: "wallet" };
const viaName = (v: Via) => (v.method === "pakd" ? v.exchange : "Wallet kripto");
const COIN_NAME: Record<Coin, string> = { USDT: "Tether USD", USDC: "USD Coin", IDRX: "Rupiah stablecoin" };
const NETWORK_LOGO = new Set(["Solana", "Base"]);
const BADGE_PAD = "pb-[66px] sm:pb-[13px]";

function Logo({ name, size = 36, framed }: { name: string; size?: number; framed?: boolean }) {
  if (!NETWORK_LOGO.has(name)) return <img src={LOGO[name]} alt="" aria-hidden className="shrink-0 rounded-full" style={{ width: size, height: size }} data-logo={name} />;
  return (
    <div className={`flex shrink-0 items-center justify-center rounded-full bg-white ${framed ? "border border-line" : ""}`} style={{ width: size, height: size }}>
      <img src={LOGO[name]} alt="" aria-hidden className="object-contain" style={{ width: size / 2, height: size / 2 }} data-logo={name} />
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
      <Logo name={title} framed />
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
        {coin ? <Logo name={coin} size={40} /> : <div className="h-10 w-10 rounded-full bg-white/25" />}
        {network ? (
          <div className="absolute -bottom-[3px] -right-[3px] rounded-full border-2 border-blue">
            <Logo name={network} size={18} />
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
        <Logo name={coin} size={40} />
        <div className="absolute -bottom-[3px] -right-[3px] rounded-full border-2 border-line">
          <Logo name={network} size={18} />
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
        <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-mist">Checkout tagihan</div>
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
              <Row k="Alamat tujuan" v={short(invoiceAddress(key!, q.network))} />
              {hashRow(paid.hash)}
            </div>
            <div className="border-t border-line bg-line">
              <StatusSteps steps={settleSteps(inv, paid.start, paid.hash, paid.via)} now={fast} />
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
        <p className="mt-1 text-[13px] leading-snug text-[#7A271A]">Periksa sinyal, lalu coba lagi. Belum ada transaksi yang terkirim dari layar ini kecuali status berubah jadi lunas.</p>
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
        <p className="mt-1 text-[13px] leading-snug text-mist">Transaksi butuh dua pilihan: stablecoin dan jaringan yang membawanya. Kirim hanya di jaringan yang Anda pilih.</p>
        <div className="mt-[13px] border border-line">
          {onNetwork
            ? COINS[coin].networks.map((n) => (
                <ListRow key={n} title={n} sub="Fee platform 0.1% sudah termasuk" selected={network === n} testid="pick-network" data={{ network: n }} disabled={phase === "locking"} onClick={() => setNetwork(n)} />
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
                    const only = COINS[c].networks.length === 1 ? COINS[c].networks[0] : "";
                    if (coin !== c || only) setNetwork(only);
                    setCoin(c);
                    setStep("network");
                  }}
                />
              ))}
        </div>
        {onNetwork && COINS[coin].networks.length === 1 && (
          <p className="mt-[10px] text-[12px] leading-snug text-mist" data-testid="single-network">
            {coin} hanya tersedia di jaringan {COINS[coin].networks[0]} untuk tagihan ini.
          </p>
        )}
        {onNetwork && <p className="mt-[10px] text-[12px] leading-snug text-mist">Kurs dikunci 5 menit setelah Anda menekan tombol di bawah.</p>}
      </>
    );
    const ready = onNetwork && !!network;
    footer = (
      <>
        {price}
        <div className="-mt-[6px] pb-[8px] text-right text-[12px] text-mist" data-testid="payer-fee-line">
          + fee platform 0.1% {rp(feeOf(inv.amount))}, dibayar pembayar
        </div>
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
    const address = invoiceAddress(key!, q.network);
    const request = payRequest(q, key!, inv.id);
    const bd = quoteBreakdown(inv.amount, q.coin, q.ref);
    const expired = now >= q.lockUntil;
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
          Belum ada transaksi dan kurs untuk jumlah ini sudah habis. Jangan kirim {amountRow} {q.coin}, jumlah ini tidak lagi dicocokkan ke tagihan Anda. Hitung ulang kurs untuk mendapat jumlah baru.
        </div>
      );
    } else {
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
              <Qr text={request} label="QR permintaan transaksi" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between text-[12px] text-blue">
                Kirim ke alamat ini
                <CopyBtn text={address} done="Alamat disalin" toast={toast} label="Salin alamat" testid="copy-address" />
              </div>
              <div className="break-all font-mono text-[12px] leading-snug" data-testid="payer-address">
                {address}
              </div>
              <div className="mt-[6px] bg-sky/50 px-2 py-1 text-[11px] leading-snug text-blue-hi" data-testid="payer-unique-note">
                Alamat khusus tagihan {inv.id}. QR berisi alamat, jumlah, jaringan, dan referensi tagihan.
              </div>
            </div>
          </div>
          <div className="hidden" data-testid="pay-request" data-request={request} />
          <button onClick={() => pay(WALLET)} disabled={phase !== "ready"} className="mt-[13px] flex min-h-11 w-full items-center justify-center gap-2 border border-ink bg-white py-[10px] text-[15px] text-ink disabled:opacity-60" data-testid="pay">
            {phase === "paying" ? "Mengirim..." : "Simulasikan kiriman dari wallet"}
          </button>
          <p className="mt-[6px] text-[11px] leading-snug text-mist" data-testid="pay-note">
            Di layanan nyata, pembayar mengirim dari aplikasi wallet sendiri.
          </p>
        </div>
      );
    }
    content = (
      <>
        {topNav(2, !expired, expired)}
        <h2 className="mt-[8px] text-[19px] font-medium">{expired ? "Kurs kedaluwarsa" : "Kirim dari wallet"}</h2>
        {!expired && (
          <div className="mt-[8px] flex gap-2 bg-sky/50 p-[10px] text-[12px] leading-snug text-blue-hi" data-testid="payer-warning">
            <TriangleAlert className="mt-[1px] h-4 w-4 shrink-0" />
            <span>
              {networkWarning(q.coin, q.network)}{" "}
              <button onClick={() => setLearn(true)} className="-my-[14px] py-[14px] underline" data-testid="learn-more">
                Pelajari
              </button>
            </span>
          </div>
        )}
        {panel}
      </>
    );
    footer = (
      <>
        {!expired && (
          <div className="pb-[4px]" data-testid="payer-quote">
            <Row k="Fee platform 0.1%" v={<span data-testid="payer-fee">{rp(bd.fee)}</span>} />
            <Row k={`Kurs terkunci 1 ${q.coin}`} v={<span data-testid="payer-rate">{rpRate(bd.rate)}</span>} />
            <Row k="Anda kirim" v={<b className="font-medium">{crypto(q)}</b>} />
          </div>
        )}
        {info && (
          <div className="pb-[6px]" data-testid="payer-breakdown">
            <Row k={`Harga Indodax per ${q.coin}`} v={rpRate(q.ref)} />
            <Row k="Spread ARUS" v={`${COINS[q.coin].spread * 100}%`} />
            <Row k="Tagihan + fee" v={rp(bd.total)} />
            <p className="text-[11px] leading-snug text-mist">Merchant menerima {rp(inv.amount)} penuh. Risiko kurs selama terkunci ditanggung ARUS.</p>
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
              Kurs terkunci{" "}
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
              <b className="font-medium">Peringatan:</b> periksa token dan jaringan yang Anda pilih. Wallet yang mendukung QR tagihan mengisi alamat, jumlah, dan jaringan secara otomatis.
            </p>
            <p className="mt-2 text-[13px] leading-snug">Transaksi yang salah bisa membuat dana hilang. Pemulihan tidak dijamin.</p>
            <p className="mt-2 text-[13px] leading-snug">
              <b className="font-medium">Salah token atau jaringan?</b> Dana yang dikirim lewat jaringan selain {q.network} tidak terpantau di tagihan ini. Hubungi dukungan ARUS. Sebagian aset tidak bisa dipulihkan.
            </p>
            <div className="mt-[13px] border-t border-line">
              <button onClick={() => setLearn(false)} className="min-h-11 w-full text-[15px] text-blue" data-testid="learn-ok">
                Mengerti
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

const PAKD_INK = "#1F2328";
const PAKD_GREEN = "#0E9F6E";
const PAKD_VIA: Via = { method: "pakd", exchange: "Indodax" };
type PakdStep = "home" | "scan" | "sheet" | "pin" | "sending" | "done";

function PakdApp({ now, toast }: { now: number; toast: (m: string) => void }) {
  const [step, setStep] = useState<PakdStep>("home");
  const [inv, setInv] = useState<Invoice | null>(null);
  const [latest, setLatest] = useState<Invoice | null>(null);
  const [paste, setPaste] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [paid, setPaid] = useState<PaidView | null>(null);
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [usdt, setUsdt] = useState(125_000);
  const fast = useFastNow(!!paid, now);
  const key = inv ? relayKey(inv) : "";

  useEffect(() => {
    if (step !== "scan") return;
    let on = true;
    const tick = () =>
      relayLatest()
        .then((r) => on && setLatest(r.status === 200 ? toOpen(r.data) : null))
        .catch(() => {});
    tick();
    const h = window.setInterval(tick, 2000);
    return () => {
      on = false;
      window.clearInterval(h);
    };
  }, [step]);

  const takePaid = (r: RelayResult) => {
    const v = (r.status === 200 || r.status === 409) && toPaid(r.data, Date.now());
    if (!v) return false;
    setPaid(v);
    setStep("done");
    return true;
  };

  const lock = async (target: Invoice) => {
    setBusy(true);
    try {
      const r = await relayLock(relayKey(target), target.amount, "USDT", "Solana", COINS.USDT.ref);
      const q = r.status === 200 && toQuote(r.data, Date.now());
      if (q) {
        setQuote(q);
        setStep("sheet");
      } else if (!takePaid(r)) toast("Server demo tidak tersambung.");
    } catch {
      toast("Server demo tidak tersambung.");
    } finally {
      setBusy(false);
    }
  };

  const scan = (target: Invoice | null) => {
    if (!target) return toast("Bukan QR tagihan ARUS.");
    unlockSound();
    setInv(target);
    setPin("");
    lock(target);
  };

  const send = async () => {
    if (!quote) return;
    setStep("sending");
    try {
      const [r] = await Promise.all([relayPay(key, fakeHash("Solana"), PAKD_VIA), new Promise((ok) => setTimeout(ok, 1200))]);
      if (takePaid(r)) return setUsdt((u) => u - quote.cents);
      if (r.status === 410) {
        setQuote({ ...quote, lockUntil: Date.now() });
        setStep("sheet");
        return toast("Kurs habis. Hitung ulang kurs dulu.");
      }
    } catch {}
    setStep("pin");
    toast("Server demo tidak tersambung.");
  };

  const press = (d: string) => {
    if (step !== "pin") return;
    const next = d === "del" ? pin.slice(0, -1) : (pin + d).slice(0, 6);
    setPin(next);
    if (next.length === 6) window.setTimeout(send, 250);
  };

  const reset = () => {
    setStep("home");
    setInv(null);
    setQuote(null);
    setPaid(null);
    setPin("");
  };

  const header = (
    <header className="flex items-center justify-between px-[18px] py-[12px] text-white" style={{ background: PAKD_INK }}>
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-[8px] text-[12px] font-bold" style={{ background: PAKD_GREEN }}>
          P
        </div>
        <div className="leading-tight">
          <div className="text-[15px] font-semibold tracking-[0.02em]">PAKD</div>
          <div className="text-[10px] text-white/60" data-testid="pakd-label">
            PAKD (contoh: Indodax)
          </div>
        </div>
      </div>
      <div className="rounded-full bg-white/10 px-[10px] py-[3px] text-[10px] text-white/80">Simulasi app exchange</div>
    </header>
  );

  const balance = (
    <div className="mx-[16px] mt-[16px] rounded-[16px] p-[18px] text-white" style={{ background: PAKD_INK }} data-testid="pakd-balance">
      <div className="text-[12px] text-white/60">Saldo aset</div>
      <div className="mt-1 font-mono text-[26px]">{tokenAmount(usdt)} USDT</div>
      <div className="mt-1 text-[12px] text-white/60">setara {rp(Math.round((usdt / 100) * COINS.USDT.ref))}</div>
    </div>
  );

  let body: React.ReactNode;
  if (step === "home" || step === "done" && !paid) {
    body = (
      <div data-testid="pakd-home">
        {balance}
        <div className="mx-[16px] mt-[16px] grid grid-cols-3 gap-[10px] text-center text-[12px] text-[#3F4650]">
          {["Deposit", "Tarik", "Riwayat"].map((t) => (
            <div key={t} className="rounded-[12px] bg-white py-[12px] opacity-60">
              {t}
            </div>
          ))}
        </div>
        <button onClick={() => setStep("scan")} className="mx-[16px] mt-[16px] flex w-[calc(100%-32px)] items-center gap-3 rounded-[14px] border-2 bg-white p-[14px] text-left" style={{ borderColor: PAKD_GREEN }} data-testid="pakd-pay-arus">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-paper">
            <img src="/brand/arus-wordmark-colour.svg" alt="" className="w-[30px]" />
          </div>
          <div className="flex-1">
            <div className="text-[15px] font-semibold">Bayar pakai ARUS</div>
            <div className="text-[12px] text-[#5B636E]">Pindai QR tagihan merchant, rupiah sampai ke merchant</div>
          </div>
          <ChevronRight className="h-5 w-5 text-[#5B636E]" />
        </button>
        <div className="mx-[16px] mt-[16px] rounded-[14px] bg-white p-[14px]">
          <div className="text-[12px] font-semibold text-[#3F4650]">Aset</div>
          {[
            ["USDT", tokenAmount(usdt)],
            ["USDC", "300.00"],
          ].map(([c, v]) => (
            <div key={c} className="mt-[10px] flex items-center gap-3 text-[14px]">
              <Logo name={c} size={28} />
              <span className="flex-1">{c}</span>
              <span className="font-mono">{v}</span>
            </div>
          ))}
        </div>
      </div>
    );
  } else if (step === "scan") {
    body = (
      <div className="px-[16px] pt-[12px]" data-testid="pakd-scan">
        <button onClick={reset} className="-ml-2 flex items-center gap-1 px-2 py-2 text-[13px]">
          <ChevronLeft className="h-4 w-4" /> Kembali
        </button>
        <div className="relative mt-[6px] flex aspect-square items-center justify-center overflow-hidden rounded-[16px] bg-[#111418]">
          <div className="h-[62%] w-[62%] rounded-[14px] border-[3px] border-white/80" />
          <ScanLine className="absolute h-10 w-10 text-white/40" />
          <div className="absolute inset-x-0 bottom-[14px] text-center text-[12px] text-white/70">Arahkan kamera ke QR tagihan ARUS</div>
        </div>
        <div className="mt-[14px] text-[12px] font-semibold text-[#3F4650]">Simulasi pindai</div>
        {latest ? (
          <button onClick={() => scan(latest)} disabled={busy} className="mt-[8px] flex w-full items-center gap-3 rounded-[14px] bg-white p-[14px] text-left disabled:opacity-60" data-testid="pakd-latest" data-id={latest.id}>
            <QrCode className="h-8 w-8 shrink-0" style={{ color: PAKD_INK }} />
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-semibold">Tagihan di layar kasir</div>
              <div className="truncate text-[12px] text-[#5B636E]">
                {MERCHANT.name}, {latest.desc}
              </div>
              <div className="font-mono text-[12px]">
                {rp(latest.amount)} <span className="text-[#5B636E]">{latest.id}</span>
              </div>
            </div>
            {busy ? <RefreshCw className="h-5 w-5 animate-spin" /> : <ChevronRight className="h-5 w-5 text-[#5B636E]" />}
          </button>
        ) : (
          <div className="mt-[8px] rounded-[14px] bg-white p-[14px] text-[12px] text-[#5B636E]" data-testid="pakd-no-latest">
            Belum ada tagihan terbuka. Buat tagihan di dashboard merchant, QR-nya muncul di sini.
          </div>
        )}
        <div className="mt-[10px] flex gap-2">
          <input value={paste} onChange={(e) => setPaste(e.target.value)} placeholder="atau tempel link tagihan" className="min-w-0 flex-1 rounded-[12px] border border-[#D9DCE0] bg-white px-3 py-[10px] text-[13px] outline-none" data-testid="pakd-paste" />
          <button onClick={() => scan(parseScan(paste))} disabled={busy || !paste} className="rounded-[12px] px-[14px] text-[13px] text-white disabled:opacity-50" style={{ background: PAKD_INK }} data-testid="pakd-paste-go">
            Pindai
          </button>
        </div>
      </div>
    );
  } else {
    body = <div className="opacity-40">{balance}</div>;
  }

  let sheet: React.ReactNode = null;
  if (inv && quote && (step === "sheet" || step === "pin" || step === "sending")) {
    const bd = quoteBreakdown(inv.amount, quote.coin, quote.ref);
    const expired = now >= quote.lockUntil;
    const sLeft = Math.max(0, Math.ceil((quote.lockUntil - now) / 1000));
    sheet = (
      <div className="absolute inset-0 z-30 flex flex-col justify-end bg-black/45">
        <div className="max-h-[92%] overflow-y-auto bg-white" data-testid="arus-sheet">
          <div className="flex items-center justify-between border-b border-line px-[18px] py-[12px]">
            <img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="h-[14px] w-auto" />
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-mist">SDK ARUS di app PAKD</div>
          </div>
          <div className="h-[3px]" style={{ background: TOSCA }} />
          {step === "sheet" && (
            <div className="px-[18px] pb-[18px] pt-[13px]" data-testid="arus-quote">
              <div className="border border-line p-[13px] text-center">
                <div className="text-[12px] text-mist">Anda kirim</div>
                <div className={`font-mono text-[30px] leading-tight ${expired ? "text-mist line-through" : ""}`} data-testid="sheet-crypto">
                  {crypto(quote)}
                </div>
                <div className="text-[12px] text-mist">untuk tagihan {rp(inv.amount)}</div>
              </div>
              <div className="mt-[8px]">
                <Row k="Merchant" v={<span data-testid="sheet-merchant">{MERCHANT.name}</span>} mono={false} />
                <Row k="Referensi tagihan" v={inv.id} />
                <Row k="Tagihan" v={<span data-testid="sheet-bill">{rp(bd.bill)}</span>} />
                <Row k="Fee platform 0.1%" v={<span data-testid="sheet-fee">{rp(bd.fee)}</span>} />
                <Row k={`Kurs terkunci 1 ${quote.coin}`} v={<span data-testid="sheet-rate">{rpRate(bd.rate)}</span>} />
                <Row k="Jaringan" v={<span className="inline-flex items-center gap-1" data-testid="sheet-network"><Logo name={quote.network} size={16} /> {quote.network}</span>} />
                <Row k="Ke wallet ARUS" v={short(invoiceAddress(key, quote.network))} />
                <Row k="Merchant menerima" v={rp(inv.amount)} />
              </div>
              {expired ? (
                <>
                  <div className="mt-[8px] text-center text-[13px] text-mist" data-testid="sheet-expired">
                    {expiredLine(quote.lockUntil)}
                  </div>
                  <button onClick={() => lock(inv)} disabled={busy} className="mt-[8px] flex min-h-11 w-full items-center justify-center gap-2 bg-ink py-[12px] text-[15px] text-white disabled:opacity-60">
                    <RefreshCw className="h-4 w-4" /> Hitung ulang kurs
                  </button>
                </>
              ) : (
                <>
                  <div className="mt-[8px] text-center text-[12px]" data-testid="sheet-timer">
                    Kurs terkunci <b className="font-mono font-medium">{String(Math.floor(sLeft / 60)).padStart(2, "0")}:{String(sLeft % 60).padStart(2, "0")}</b>
                  </div>
                  <button onClick={() => setStep("pin")} className="mt-[8px] flex min-h-11 w-full items-center justify-center bg-ink py-[13px] text-[16px] text-white" data-testid="sheet-confirm">
                    Konfirmasi dan bayar
                  </button>
                </>
              )}
              <button onClick={reset} className="mt-[6px] min-h-11 w-full text-[13px] text-mist">
                Batal, kembali ke PAKD
              </button>
            </div>
          )}
          {step === "pin" && (
            <div className="px-[18px] pb-[18px] pt-[13px]" data-testid="pakd-pin">
              <div className="text-center text-[15px] font-medium">Masukkan PIN PAKD</div>
              <div className="mt-1 text-center text-[12px] text-mist">
                Setujui {crypto(quote)} untuk {inv.id}
              </div>
              <div className="mt-[13px] flex justify-center gap-[10px]">
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className="h-[12px] w-[12px] rounded-full border border-ink" style={{ background: i < pin.length ? PAKD_INK : "transparent" }} />
                ))}
              </div>
              <div className="mt-[13px] grid grid-cols-3 gap-[6px]">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].map((d) =>
                  d ? (
                    <button key={d} onClick={() => press(d)} className="h-[48px] rounded-[10px] bg-[#F1F2F4] text-[18px]" data-testid={`pin-${d}`}>
                      {d === "del" ? "Hapus" : d}
                    </button>
                  ) : (
                    <div key="x" />
                  ),
                )}
              </div>
              <p className="mt-[10px] text-center text-[11px] leading-snug text-mist">PIN diperiksa oleh PAKD. ARUS tidak pernah menerima PIN, kata sandi, atau OTP Anda.</p>
            </div>
          )}
          {step === "sending" && (
            <div className="px-[18px] py-[34px] text-center" data-testid="pakd-sending">
              <RefreshCw className="mx-auto h-7 w-7 animate-spin text-blue" />
              <div className="mt-[13px] text-[15px] font-medium">Mengirim on-chain ke wallet ARUS</div>
              <div className="mt-1 text-[12px] text-mist">
                {crypto(quote)} di jaringan {quote.network}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (step === "done" && paid && inv) {
    const allDone = fast >= paid.start + SETTLE_MS;
    body = (
      <div className="px-[16px] pb-[24px] pt-[14px]" data-testid="pakd-done">
        <div className="bg-white">
          <div className="flex items-center justify-between border-b border-line px-[16px] py-[10px]">
            <img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="h-[13px] w-auto" />
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-mist">Status transaksi</span>
          </div>
          <div className="p-[16px]">
            <span className={`inline-block px-2 py-[2px] font-mono text-[11px] uppercase ${allDone ? "bg-[#E3F6F3] text-[#0B7A70]" : "bg-sky/60 text-blue-hi"}`} data-testid="pakd-done-pill">
              {allDone ? "Selesai" : "Diproses"}
            </span>
            <div className="mt-[8px] text-[19px] font-medium leading-snug">{allDone ? "Tagihan lunas. Merchant sudah diberi tahu." : "Transaksi terkirim, menunggu konfirmasi."}</div>
            <Row k="Merchant" v={MERCHANT.name} mono={false} />
            <Row k="Tagihan" v={`${rp(inv.amount)} (${inv.id})`} />
            <Row k="Dikirim dari PAKD" v={crypto(paid.quote)} />
          </div>
        </div>
        <div className="mt-[2px] bg-line">
          <StatusSteps steps={settleSteps(inv, paid.start, paid.hash, PAKD_VIA)} now={fast} />
        </div>
        <button onClick={reset} className="mt-[16px] w-full rounded-[12px] py-[13px] text-[15px] text-white" style={{ background: PAKD_INK }} data-testid="pakd-back-home">
          Kembali ke beranda PAKD
        </button>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-full flex-col bg-[#F4F5F7]" data-testid="pakd">
      {header}
      <div className="flex-1 pb-[90px] sm:pb-[16px]">{body}</div>
      {sheet}
    </div>
  );
}

function PaidOverlay({ inv, onClose }: { inv: Invoice; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 flex animate-[demo-fade_.3s_ease] flex-col items-center justify-center px-[34px] text-center text-white" style={{ background: TOSCA_DEEP }} onClick={onClose} data-testid="paid-overlay">
      <div className="flex h-16 w-16 items-center justify-center bg-white lg:h-20 lg:w-20" style={{ color: TOSCA_DEEP }}>
        <Check className="h-10 w-10 lg:h-12 lg:w-12" />
      </div>
      <div className="mt-[21px] text-[15px] opacity-90 lg:text-[18px]">Tagihan lunas</div>
      <div className="mt-2 font-mono text-[34px] leading-none lg:text-[56px]">{rp(inv.amount)}</div>
      <div className="mt-3 text-[14px] opacity-90 lg:text-[16px]">
        {inv.desc} <span className="font-mono">{inv.id}</span>
      </div>
      <div className="mt-1 font-mono text-[12px] opacity-80">{inv.quote && `${crypto(inv.quote)} via ${inv.quote.network}`}</div>
      <div className="mt-1 text-[13px] opacity-90">{paidFrom(inv.via)}</div>
      <div className="mt-1 text-[13px] opacity-90">Rupiah masuk ke subaccount {BANK}</div>
      <button className="mt-[34px] border border-white/70 px-[34px] py-[10px] text-[15px]">Tutup</button>
    </div>
  );
}

function DemoSheet({ onClose, actions, fixed }: { onClose: () => void; actions: { icon: React.ElementType; label: string; run: () => void; danger?: boolean }[]; fixed?: boolean }) {
  return (
    <div className={`${fixed ? "fixed lg:items-center" : "absolute"} inset-0 z-50 flex flex-col justify-end bg-ink/40`} onClick={onClose}>
      <div className={`animate-[demo-fade_.2s_ease] bg-white p-[21px] pb-[87px] sm:pb-[21px] ${fixed ? "lg:w-[420px]" : ""}`} onClick={(e) => e.stopPropagation()} data-testid="demo-sheet">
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

const MENU = [
  { id: "", icon: LayoutDashboard, label: "Ringkasan", short: "Ringkasan" },
  { id: "baru", icon: Plus, label: "Buat tagihan", short: "Buat" },
  { id: "tagihan", icon: ReceiptText, label: "Tagihan", short: "Tagihan" },
  { id: "settlement", icon: Landmark, label: "Settlement", short: "Settlement" },
  { id: "laporan", icon: FileText, label: "Laporan", short: "Laporan" },
];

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

  const [screen0, param, ...rest] = route.split("/");
  const screen = screen0 === "riwayat" ? "settlement" : screen0;
  const stored = param ? state.invoices.find((i) => i.id === param) : undefined;
  const payer = screen === "customer" ? resolvePayer(stored, decodePay(param, rest.join("/"))) : undefined;
  const pakd = screen === "pakd";
  const current = screen === "tagihan" || payer?.local ? stored : undefined;

  useEffect(() => {
    document.title = pakd ? "PAKD (simulasi)" : payer ? "Checkout ARUS (simulasi)" : "ARUS Merchant (simulasi)";
  }, [pakd, !!payer]);

  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
    window.scrollTo(0, 0);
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
      if (inv.status !== "menunggu") return setMsg("Tagihan ini sudah lunas.");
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
      if (scr === "pakd") return;
      const t = Date.now();
      const all = stateRef.current.invoices;
      const list = (scr === "customer" ? all.filter((i) => i.id === prm) : all).filter((i) => isOpen(i, t)).slice(0, 6);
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
      if ((e.key === "p" || e.key === "P") && !payer && !pakd) simulate(current?.id);
      if (e.key === "d" || e.key === "D") setSheet((v) => !v);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [simulate, current?.id, !!payer, pakd]);

  const create = (amount: number, desc: string) => {
    const seq = state.seq + 1;
    const inv = newInvoice(seq, amount, desc, Date.now());
    setState((s) => ({ seq, invoices: [inv, ...s.invoices] }));
    relayOpen(inv).catch(() => {});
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
      label: "Lihat sebagai pembayar",
      run: () => {
        const inv = current ?? state.invoices.find((i) => i.status === "menunggu");
        if (!inv) return setMsg("Buat tagihan baru dulu.");
        nav(guestUrl(inv));
      },
    },
    { icon: Smartphone, label: "Buka app PAKD contoh", run: () => nav(pakdUrl()) },
    ...(payer || pakd ? [] : [{ icon: Zap, label: "Simulasikan transaksi", run: () => simulate(current?.status === "menunggu" ? current.id : undefined) }]),
    ...(payer ? [{ icon: Clock, label: "Habiskan kurs terkunci sekarang", run: () => window.dispatchEvent(new Event(EXPIRE)) }] : []),
    ...(payer || pakd ? [{ icon: House, label: "Kembali ke dashboard merchant", run: () => go("") }] : []),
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

  const toast = msg && (
    <div className="fixed inset-x-[21px] bottom-[150px] z-50 mx-auto max-w-[360px] animate-[demo-fade_.2s_ease] bg-ink px-[13px] py-[10px] text-center text-[13px] text-white sm:bottom-[76px]" data-testid="toast">
      {msg}
    </div>
  );

  if (payer || pakd) {
    return (
      <div className="grid-bg min-h-[100dvh] sm:flex sm:items-center sm:justify-center sm:gap-[55px] sm:p-[24px]">
        <style>{`@keyframes demo-fade{from{opacity:0}to{opacity:1}}`}</style>
        <aside className="hidden max-w-[300px] lg:block">
          <a href="/">
            <img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="h-[24px] w-auto" />
          </a>
          <h1 className="mt-[21px] text-[34px] leading-[1.05] tracking-[-0.03em]">{pakd ? "Bayar pakai ARUS dari app PAKD" : "Checkout ARUS dari wallet"}</h1>
          <p className="mt-[13px] text-[15px] leading-relaxed text-mist">
            {pakd
              ? "SDK ARUS di dalam app exchange berizin (PAKD). Pembayar memindai QR tagihan, menyetujui dengan PIN, lalu PAKD mengirim stablecoin on-chain ke wallet ARUS. Merchant menerima rupiah."
              : "Pembayar memindai QR tagihan, memilih stablecoin dan jaringan, lalu mengirim dari wallet sendiri. Kurs dikunci 5 menit. Merchant menerima rupiah."}
          </p>
          <div className="mt-[21px] inline-block border border-[#E8C46A] bg-[#FFF8E6] px-3 py-2 text-[13px] text-[#8A5A00]">Simulasi, bukan transaksi nyata</div>
        </aside>
        <div className="relative mx-auto flex h-[100dvh] w-full flex-col overflow-hidden bg-paper sm:mx-0 sm:h-[min(844px,calc(100dvh-48px))] sm:w-[390px] sm:shrink-0 sm:rounded-[44px] sm:border-[10px] sm:border-ink sm:shadow-[0_34px_89px_-21px_rgba(10,37,64,.45)]">
          {!pakd && <div className="h-[3px] shrink-0" style={{ background: TOSCA }} />}
          <main ref={mainRef} className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {pakd ? (
              <PakdApp now={now} toast={setMsg} />
            ) : (
              <PayerPage key={route} inv={payer!.inv} local={payer!.local} now={now} toast={setMsg} onPanel={() => setSheet(true)} onTop={toTop} />
            )}
          </main>
          {sheet && <DemoSheet onClose={() => setSheet(false)} actions={actions} />}
        </div>
        {toast}
      </div>
    );
  }

  let body: React.ReactNode;
  if (screen === "baru") body = <NewInvoice onCreate={create} />;
  else if (screen === "tagihan" && current) body = <InvoiceView inv={current} now={now} simulate={simulate} toast={setMsg} />;
  else if (screen === "tagihan") body = <Invoices state={state} />;
  else if (screen === "settlement") body = <Settlement state={state} now={now} />;
  else if (screen === "laporan") body = <Report state={state} toast={setMsg} />;
  else body = <Overview state={state} now={now} />;

  const active = MENU.some((m) => m.id === screen) ? screen : "";
  const overlayInv = overlay ? state.invoices.find((i) => i.id === overlay) : undefined;
  const offline = relayDown && (
    <span className="inline-flex items-center gap-[3px] font-mono text-[10px] text-[#B54708]" data-testid="relay-down">
      <WifiOff className="h-3 w-3" /> offline
    </span>
  );

  return (
    <div className="min-h-[100dvh] bg-paper lg:flex" data-testid="dashboard">
      <style>{`@keyframes demo-fade{from{opacity:0}to{opacity:1}}`}</style>
      <aside className="sticky top-0 hidden h-[100dvh] w-[248px] shrink-0 flex-col border-r border-line bg-white lg:flex" data-testid="sidebar">
        <div className="px-[21px] pb-[13px] pt-[21px]">
          <button onClick={() => setSheet(true)} aria-label="ARUS" className="-mx-1 px-1 py-1" data-testid="logo">
            <img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="h-[18px] w-auto" />
          </button>
          <div className="mt-[21px] text-[15px] font-medium">{MERCHANT.name}</div>
          <div className="text-[12px] text-mist">{MERCHANT.place}</div>
        </div>
        <div className="h-[3px]" style={{ background: TOSCA }} />
        <nav className="mt-[13px] grid gap-[2px] px-[10px]">
          {MENU.map((m) => (
            <button
              key={m.id}
              onClick={() => go(m.id)}
              className={`flex items-center gap-3 px-[11px] py-[10px] text-left text-[14px] ${active === m.id ? "bg-sky/50 font-medium text-ink" : "text-mist hover:bg-paper hover:text-ink"}`}
              data-testid={`nav-${m.id || "home"}`}
            >
              <m.icon className="h-[18px] w-[18px]" /> {m.label}
            </button>
          ))}
        </nav>
        <div className="mt-auto px-[21px] pb-[21px] text-[12px] text-mist">
          {offline}
          <div className="mt-2 border border-[#E8C46A] bg-[#FFF8E6] px-2 py-[6px] text-[#8A5A00]">Simulasi, bukan transaksi nyata</div>
          <a href="/" className="mt-2 block text-blue">
            arus.finance
          </a>
        </div>
      </aside>

      <div className="flex min-h-[100dvh] min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-white px-[21px] py-[11px] lg:hidden">
          <button onClick={() => setSheet(true)} aria-label="ARUS" className="-mx-2 -my-[14px] px-2 py-[14px]" data-testid="logo-m">
            <img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="h-[16px] w-auto" />
          </button>
          <div className="text-right text-[12px] leading-tight">
            <div className="font-medium">{MERCHANT.name}</div>
            <div className="font-mono text-[10px] text-mist">{offline} Merchant</div>
          </div>
        </header>
        <main ref={mainRef} className="mx-auto w-full max-w-[1180px] flex-1 px-[21px] pb-[150px] pt-[21px] lg:px-[40px] lg:pb-[40px] lg:pt-[34px]">
          {body}
        </main>
        <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-white pb-[calc(66px+env(safe-area-inset-bottom))] sm:pb-[env(safe-area-inset-bottom)] lg:hidden" data-testid="merchant-nav">
          {MENU.map((m) => (
            <button key={m.id} onClick={() => go(m.id)} className={`flex flex-col items-center gap-[3px] py-[9px] text-[10px] ${active === m.id ? "text-blue" : "text-mist"}`}>
              <m.icon className="h-5 w-5" />
              {m.short}
            </button>
          ))}
        </nav>
      </div>

      {toast}
      {overlayInv && <PaidOverlay inv={overlayInv} onClose={() => setOverlay(null)} />}
      {sheet && <DemoSheet fixed onClose={() => setSheet(false)} actions={actions} />}
    </div>
  );
}
