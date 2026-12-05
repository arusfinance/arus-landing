import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import qrcode from "qrcode-generator";
import {
  Check,
  ChevronLeft,
  Clock,
  Copy,
  Eye,
  House,
  Landmark,
  Plus,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  WifiOff,
  Share2,
  ShieldCheck,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import {
  BANK,
  COINS,
  CONFIRMATIONS,
  CONFIRM_MS,
  LOCK_MS,
  POLL_GRACE_MS,
  POLL_MS,
  SETTLE_MS,
  MAX_AMOUNT,
  MERCHANT,
  MIN_AMOUNT,
  announce,
  batchFor,
  batchRef,
  clearSaved,
  clock,
  crypto,
  cryptoAmount,
  dayLabel,
  digits,
  addressFor,
  decodePay,
  driftRef,
  fakeHash,
  grouped,
  load,
  longDay,
  newInvoice,
  newToken,
  nextBatch,
  relayKey,
  relayPay,
  relayStatus,
  stageAt,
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

function statusOf(inv: Invoice, now: number): { tone: Tone; label: string } {
  if (inv.status === "lunas") return { tone: "ok", label: "Lunas" };
  if (inv.status === "terdeteksi") return { tone: "info", label: "Menunggu konfirmasi" };
  if (now >= inv.lockUntil) return { tone: "warn", label: "Kurs kedaluwarsa" };
  return { tone: "wait", label: "Menunggu pembayaran" };
}

function Qr({ text }: { text: string }) {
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
    <svg viewBox={`-2 -2 ${cells.n + 4} ${cells.n + 4}`} className="block h-full w-full" shapeRendering="crispEdges" role="img" aria-label="QR tagihan">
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

function InvoiceRow({ inv, now, transferred }: { inv: Invoice; now: number; transferred?: boolean }) {
  const s = statusOf(inv, now);
  return (
    <button onClick={() => go(`tagihan/${inv.id}`)} className="flex w-full items-center gap-3 border-b border-line bg-white px-[13px] py-[11px] text-left last:border-b-0 hover:bg-paper">
      <div className="min-w-0 flex-1">
        <div className="truncate text-[14px]">{inv.desc}</div>
        <div className="mt-[2px] font-mono text-[11px] text-mist">
          {inv.id} {clock(inv.paidAt ?? inv.createdAt)} WIB
        </div>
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
            <InvoiceRow key={i.id} inv={i} now={now} />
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
        Nilai tagihan selalu dalam rupiah. Pembayar memilih stablecoin di halaman tagihan. Anda menerima rupiah penuh ke {BANK} kurang dari 24 jam setelah lunas.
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

function Countdown({ ms }: { ms: number }) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const pct = Math.max(0, Math.min(100, (ms / LOCK_MS) * 100));
  return (
    <div className="border border-line bg-white p-[13px]">
      <div className="flex items-center justify-between text-[13px]">
        <span className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-blue" /> Kurs terkunci
        </span>
        <span className="font-mono text-[18px]" data-testid="countdown">
          {String(Math.floor(s / 60)).padStart(2, "0")}:{String(s % 60).padStart(2, "0")}
        </span>
      </div>
      <div className="mt-2 h-[3px] bg-grid">
        <div className="h-full bg-blue transition-[width] duration-1000 ease-linear" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function InvoiceView({
  inv,
  now,
  update,
  simulate,
  toast,
}: {
  inv: Invoice;
  now: number;
  update: (id: string, patch: Partial<Invoice>) => void;
  simulate: (id: string) => void;
  toast: (m: string) => void;
}) {
  const s = statusOf(inv, now);
  const expired = inv.status === "menunggu" && now >= inv.lockUntil;
  const amt = inv.paidCrypto ?? cryptoAmount(inv);
  const link = payLink(inv);
  const relock = (patch: Partial<Invoice>) => update(inv.id, { lockUntil: Date.now() + LOCK_MS, token: newToken(), ...patch });
  const pickCoin = (c: Coin) => {
    const network = COINS[c].networks[0];
    relock({ coin: c, network, ref: COINS[c].ref, address: addressFor(inv.id, network) });
  };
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
        <Pill tone={s.tone}>{s.label}</Pill>
        <div className="mt-[10px] font-mono text-[32px] leading-none tracking-[-0.02em]">{rp(inv.amount)}</div>
        <div className="mt-2 text-[14px] text-mist">{inv.desc}</div>
      </div>

      {inv.status === "lunas" && <Paid inv={inv} now={now} />}

      {inv.status === "terdeteksi" && (
        <div className="mt-[21px] border border-line bg-white p-[21px]">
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
          <Row k="Diterima" v={crypto(amt, inv.coin)} />
          <Row k="Hash" v={short(inv.txHash ?? "", 10, 8)} />
        </div>
      )}

      {inv.status === "menunggu" && (
        <>
          <div className={`mx-auto mt-[21px] aspect-square w-[220px] border border-line bg-white p-2 ${expired ? "opacity-25" : ""}`}>
            <Qr text={link} />
          </div>
          <div className="mt-2 text-center text-[12px] text-mist">Tamu memindai QR dengan wallet atau kamera HP</div>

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

          <Section title="Stablecoin">
            <div className="grid grid-cols-3 gap-px border border-line bg-line">
              {(Object.keys(COINS) as Coin[]).map((c) => (
                <button key={c} onClick={() => pickCoin(c)} className={`min-h-11 font-mono text-[14px] ${inv.coin === c ? "bg-ink text-white" : "bg-white hover:bg-paper"}`}>
                  {c}
                </button>
              ))}
            </div>
            <div className="mt-[1px] flex flex-wrap gap-x-2">
              {COINS[inv.coin].networks.map((n) => (
                <button key={n} onClick={() => relock({ network: n, address: addressFor(inv.id, n) })} className="py-[7px]">
                  <span className={`block border px-[10px] py-[5px] text-[12px] ${inv.network === n ? "border-blue bg-sky/40 text-blue-hi" : "border-line bg-white"}`}>{n}</span>
                </button>
              ))}
            </div>
          </Section>

          <Section title="Jumlah yang dibayar tamu">
            <div className="border border-line bg-white px-[13px] pb-[6px] pt-[13px]">
              <div className={`font-mono text-[28px] leading-none ${expired ? "text-mist line-through" : ""}`} data-testid="crypto-amount">
                {crypto(amt, inv.coin)}
              </div>
              <div className="mt-1 text-[12px] text-mist">jaringan {inv.network}</div>
              <div className="mt-2 border-t border-line">
                <Row k={`Harga Indodax per ${inv.coin}`} v={rpRate(inv.ref)} />
                <Row k="Spread ARUS" v={`${COINS[inv.coin].spread * 100}%`} />
                <Row k="Kurs untuk pembayar" v={rpRate(payerRate(inv))} />
                <Row k="Anda menerima" v={rp(inv.amount)} />
                <Row k={`Alamat tagihan (${inv.network})`} v={short(inv.address)} />
              </div>
            </div>
          </Section>

          <div className="mt-[13px]">
            {expired ? (
              <div className="border border-[#E8C46A] bg-[#FFF8E6] p-[13px]">
                <div className="text-[14px] font-medium text-[#8A5A00]">Kurs kedaluwarsa</div>
                <p className="mt-1 text-[13px] leading-snug text-[#6B4A00]">
                  Kurs terkunci sudah lewat 5 menit. Jumlah stablecoin harus dihitung ulang dengan harga Indodax terbaru sebelum tamu membayar.
                </p>
                <button onClick={() => relock({ ref: driftRef(inv.coin) })} className="mt-[13px] flex w-full items-center justify-center gap-2 bg-ink py-[12px] text-[15px] text-white">
                  <RefreshCw className="h-4 w-4" /> Hitung ulang kurs
                </button>
              </div>
            ) : (
              <Countdown ms={inv.lockUntil - now} />
            )}
          </div>
          <p className="mt-[13px] text-[11px] leading-relaxed text-mist">
            Risiko kurs selama terkunci ditanggung ARUS. Lewat 5 menit, kurs dihitung ulang atau dana dikembalikan.
          </p>
          <button onClick={() => simulate(inv.id)} className="mx-auto mt-[21px] block px-3 py-2 font-mono text-[11px] text-line hover:text-mist" data-testid="simulate">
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
        </div>
      </div>
      <div className="px-[21px] py-[8px]">
        <Row k="Diterima" v={crypto(inv.paidCrypto ?? cryptoAmount(inv), inv.coin)} />
        <Row k="Jaringan" v={inv.network} />
        <Row k="Kurs pembayar" v={rpRate(payerRate(inv))} />
        <Row k="Hash transaksi" v={<span data-testid="txhash">{short(inv.txHash ?? "", 10, 8)}</span>} />
        <Row k="Alamat tagihan" v={short(inv.address)} />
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
                <InvoiceRow key={i.id} inv={i} now={now} transferred={done} />
              ))}
            </div>
          </Section>
        );
      })}
    </div>
  );
}

type Remote = { phase: "checking" | "ready" | "paying" | "paid" | "error" | "expired"; start?: number; hash?: string };

function useRemotePay(inv: Invoice | undefined, enabled: boolean) {
  const key = enabled && inv ? relayKey(inv) : null;
  const [r, setR] = useState<Remote>({ phase: key ? "checking" : "ready" });
  const take = (res: RelayResult) => {
    if ((res.status === 200 || res.status === 409) && res.data) setR({ phase: "paid", start: Date.now() - res.data.age, hash: res.data.hash });
    else if (res.status === 404) setR({ phase: "ready" });
    else if (res.status === 410) setR({ phase: "expired" });
    else setR({ phase: "error" });
  };
  const check = useCallback(async () => {
    if (!key) return;
    setR({ phase: "checking" });
    try {
      take(await relayStatus(key));
    } catch {
      setR({ phase: "error" });
    }
  }, [key]);
  const pay = async () => {
    if (!key || !inv) return;
    setR({ phase: "paying" });
    try {
      take(await relayPay(key, inv, fakeHash(inv.network)));
    } catch {
      setR({ phase: "error" });
    }
  };
  useEffect(() => {
    check();
  }, [check]);
  return { key, r, check, pay };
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

function PayerPage({
  inv,
  local,
  now,
  toast,
  onPanel,
  onPay,
  onTop,
}: {
  inv?: Invoice;
  local: boolean;
  now: number;
  toast: (m: string) => void;
  onPanel: () => void;
  onPay: (inv: Invoice) => Promise<void>;
  onTop: () => void;
}) {
  const remote = useRemotePay(inv, !local);
  const [busy, setBusy] = useState(false);
  const paidRemote = remote.r.phase === "paid";
  const fast = useFastNow(paidRemote || inv?.status === "terdeteksi", now);
  useEffect(() => {
    if (paidRemote) onTop();
  }, [paidRemote, onTop]);

  const head = (
    <header className="flex items-center justify-between bg-white px-[21px] py-[11px]">
      {local ? (
        <button onClick={onPanel} aria-label="ARUS" className="-mx-2 -my-[14px] px-2 py-[14px]" data-testid="logo">
          <img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="h-[16px] w-auto" />
        </button>
      ) : (
        <img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="h-[16px] w-auto" />
      )}
      <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-mist">Checkout pembayar</div>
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

  const view: Invoice = paidRemote
    ? { ...inv, ...stageAt(remote.r.start!, fast), txHash: remote.r.hash, paidAt: remote.r.start! + SETTLE_MS, paidCrypto: cryptoAmount(inv) }
    : inv;
  const amt = view.paidCrypto ?? cryptoAmount(view);
  const expired = view.status === "menunggu" && (now >= view.lockUntil || remote.r.phase === "expired");
  const hashRow = (
    <Row
      k="Hash transaksi"
      v={
        <span data-testid="payer-hash" data-hash={view.txHash}>
          {short(view.txHash ?? "", 10, 8)}
        </span>
      }
    />
  );

  const payLocal = async () => {
    setBusy(true);
    try {
      await onPay(inv);
    } finally {
      setBusy(false);
    }
  };

  let action: React.ReactNode = null;
  if (local) {
    action = (
      <PayButton onClick={payLocal} disabled={busy}>
        {busy ? "Mengirim..." : "Bayar dengan wallet (simulasi)"}
      </PayButton>
    );
  } else if (remote.key) {
    const ph = remote.r.phase;
    action =
      ph === "error" ? (
        <div className="mt-[13px] border border-[#F1C4C0] bg-[#FEF3F2] p-[13px]" data-testid="payer-offline">
          <div className="flex items-center gap-2 text-[14px] font-medium text-[#B42318]">
            <WifiOff className="h-4 w-4" /> Tidak tersambung ke server demo
          </div>
          <p className="mt-1 text-[13px] leading-snug text-[#7A271A]">Periksa sinyal, lalu coba lagi. Belum ada pembayaran yang terkirim dari layar ini kecuali status berubah jadi lunas.</p>
          <button onClick={remote.check} className="mt-[13px] flex w-full items-center justify-center gap-2 bg-ink py-[12px] text-[15px] text-white" data-testid="payer-retry">
            <RefreshCw className="h-4 w-4" /> Coba lagi
          </button>
        </div>
      ) : (
        <PayButton onClick={remote.pay} disabled={ph !== "ready"}>
          {ph === "checking" ? "Memeriksa status..." : ph === "paying" ? "Mengirim..." : "Bayar dengan wallet (simulasi)"}
        </PayButton>
      );
  }

  return (
    <>
      {head}
      <div className="px-[21px] pb-[34px] pt-[21px]" data-testid="payer">
        {local && (
          <button onClick={() => go(`tagihan/${inv.id}`)} className="-my-3 -ml-3 flex items-center gap-1 py-3 pl-2 pr-3 text-[13px] text-blue" data-testid="payer-back">
            <ChevronLeft className="h-5 w-5" /> Kembali ke tagihan {inv.id}
          </button>
        )}
        <div className="mt-[13px] text-[13px] text-mist">Bayar ke</div>
        <h1 className="text-[22px] font-medium leading-tight">{MERCHANT.name}</h1>
        <div className="mt-[13px] font-mono text-[32px] leading-none tracking-[-0.02em]" data-testid="payer-amount">
          {rp(inv.amount)}
        </div>
        <div className="mt-2 text-[14px] text-mist">
          {inv.desc} <span className="font-mono text-[12px]">{inv.id}</span>
        </div>

        {view.status === "lunas" ? (
          <div className="mt-[21px] border border-line bg-white" data-testid="payer-paid">
            <div className="flex items-center gap-3 p-[21px]" style={{ background: "#E3F6F3" }}>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center text-white" style={{ background: TOSCA_DEEP }}>
                <Check className="h-6 w-6" />
              </div>
              <div>
                <div className="text-[18px] font-medium" style={{ color: TOSCA_DEEP }}>
                  Lunas
                </div>
                <div className="text-[13px] text-mist">
                  {crypto(amt, view.coin)} diterima, {clock(view.paidAt!)} WIB
                </div>
              </div>
            </div>
            <div className="px-[21px] py-[8px]">
              <Row k="Nominal" v={<span data-testid="payer-paid-amount">{rp(inv.amount)}</span>} />
              <Row k="Dibayar" v={crypto(amt, view.coin)} />
              <Row k="Jaringan" v={view.network} />
              {hashRow}
            </div>
          </div>
        ) : view.status === "terdeteksi" ? (
          <div className="mt-[21px] border border-line bg-white p-[21px]" data-testid="payer-progress">
            <div className="flex items-center gap-2 text-[15px] font-medium">
              <RefreshCw className="h-4 w-4 animate-spin text-blue" style={{ animationDuration: "1.6s" }} /> Transaksi terdeteksi on-chain
            </div>
            <div className="mt-[13px] flex gap-1">
              {Array.from({ length: CONFIRMATIONS }, (_, k) => (
                <div key={k} className={`h-[6px] flex-1 ${k < (view.confirmations ?? 0) ? "bg-blue" : "bg-grid"}`} />
              ))}
            </div>
            <div className="mt-2 font-mono text-[12px] text-mist">
              Konfirmasi {view.confirmations ?? 0}/{CONFIRMATIONS}
            </div>
            <Row k="Dikirim" v={crypto(amt, view.coin)} />
            {hashRow}
          </div>
        ) : (
          <>
            <div className={`mx-auto mt-[21px] aspect-square w-[200px] border border-line bg-white p-2 ${expired ? "opacity-25" : ""}`}>
              <Qr text={payLink(inv)} />
            </div>
            <div className="mt-[21px] border border-line bg-white px-[13px] pb-[6px] pt-[13px]">
              <div className="text-[12px] text-mist">Kirim tepat</div>
              <div className={`mt-1 font-mono text-[28px] leading-none ${expired ? "text-mist line-through" : ""}`} data-testid="payer-crypto">
                {crypto(amt, inv.coin)}
              </div>
              <div className="mt-2 border-t border-line">
                <Row k="Koin" v={inv.coin} />
                <Row k="Jaringan" v={inv.network} />
                <Row k="Kurs" v={`${rpRate(payerRate(inv))} per ${inv.coin}`} />
              </div>
              <div className="border-t border-line py-[7px]">
                <div className="text-[13px] text-mist">Alamat tujuan ({inv.network})</div>
                <div className="mt-1 flex items-center gap-1">
                  <span className="min-w-0 flex-1 break-all font-mono text-[12px] leading-snug" data-testid="payer-address">
                    {inv.address}
                  </span>
                  <button onClick={() => copyText(inv.address, "Alamat disalin", toast)} aria-label="Salin alamat" className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center text-blue">
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
            <div className="mt-[13px]">
              {expired ? (
                <div className="border border-[#E8C46A] bg-[#FFF8E6] p-[13px] text-[13px] leading-snug text-[#6B4A00]" data-testid="payer-expired">
                  <div className="text-[14px] font-medium text-[#8A5A00]">Kurs kedaluwarsa</div>
                  Jangan kirim dengan jumlah ini. Minta merchant hitung ulang kurs, lalu pindai QR barunya.
                </div>
              ) : (
                <>
                  <Countdown ms={inv.lockUntil - now} />
                  {action}
                </>
              )}
            </div>
            <p className="mt-[13px] text-[11px] leading-relaxed text-mist">
              Kirim dari wallet kripto atau akun Indodax. Merchant menerima {rp(inv.amount)} penuh. Risiko kurs selama terkunci ditanggung ARUS.
            </p>
          </>
        )}
      </div>
    </>
  );
}

function PayButton({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button onClick={onClick} disabled={disabled} className="mt-[13px] flex w-full items-center justify-center gap-2 bg-blue py-[15px] text-[16px] text-white hover:bg-blue-hi disabled:opacity-60" data-testid="pay">
      {children}
    </button>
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
        {crypto(inv.paidCrypto ?? cryptoAmount(inv), inv.coin)} via {inv.network}
      </div>
      <button className="mt-[34px] border border-white/70 px-[34px] py-[10px] text-[15px]">Tutup</button>
    </div>
  );
}

function DemoSheet({ onClose, actions }: { onClose: () => void; actions: { icon: React.ElementType; label: string; run: () => void; danger?: boolean }[] }) {
  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end bg-ink/40" onClick={onClose}>
      <div className="animate-[demo-fade_.2s_ease] bg-white p-[21px]" onClick={(e) => e.stopPropagation()} data-testid="demo-sheet">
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
    (id: string, start: number, hash: string) => {
      const inv = stateRef.current.invoices.find((i) => i.id === id);
      if (!inv || inv.status !== "menunggu" || running.current.has(id)) return false;
      running.current.add(id);
      const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, Math.max(0, start + ms - Date.now())));
      update(id, { status: "terdeteksi", confirmations: stageAt(start, Date.now()).confirmations, txHash: hash, paidCrypto: cryptoAmount(inv) });
      for (let k = 1; k <= CONFIRMATIONS; k++) at(CONFIRM_MS * k, () => update(id, { confirmations: k }));
      at(SETTLE_MS, () => {
        update(id, { status: "lunas", confirmations: CONFIRMATIONS, paidAt: Date.now() });
        setOverlay(id);
        announce(inv.amount);
      });
      return true;
    },
    [update],
  );

  const simulate = useCallback(
    (id?: string) => {
      const s = stateRef.current;
      const inv = id ? s.invoices.find((i) => i.id === id) : s.invoices.find((i) => i.status === "menunggu");
      if (!inv) return setMsg("Buat tagihan baru dulu.");
      if (inv.status !== "menunggu") return setMsg("Tagihan ini sudah dibayar.");
      if (Date.now() >= inv.lockUntil) {
        go(`tagihan/${inv.id}`);
        return setMsg("Kurs kedaluwarsa. Hitung ulang kurs dulu.");
      }
      unlockSound();
      go(`tagihan/${inv.id}`);
      const hash = fakeHash(inv.network);
      const key = relayKey(inv);
      if (key) relayPay(key, inv, hash).catch(() => {});
      runPayment(inv.id, Date.now(), hash);
    },
    [runPayment],
  );

  const payAsGuest = useCallback(
    async (inv: Invoice) => {
      if (Date.now() >= inv.lockUntil) return setMsg("Kurs kedaluwarsa. Minta merchant hitung ulang kurs.");
      unlockSound();
      const hash = fakeHash(inv.network);
      const key = relayKey(inv);
      if (key) {
        try {
          const r = await relayPay(key, inv, hash);
          if ((r.status === 200 || r.status === 409) && r.data) return void runPayment(inv.id, Date.now() - r.data.age, r.data.hash);
          if (r.status === 410) return setMsg("Kurs kedaluwarsa. Minta merchant hitung ulang kurs.");
        } catch {}
      }
      runPayment(inv.id, Date.now(), hash);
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
      const list = (scr === "tagihan" ? all.filter((i) => i.id === prm) : scr === "" ? all.slice(0, 6) : []).filter(
        (i) => i.status === "menunggu" && i.token && t < i.lockUntil + POLL_GRACE_MS,
      );
      if (!list.length) return;
      busy = true;
      try {
        const ok = await Promise.all(
          list.map(async (inv) => {
            const key = relayKey(inv)!;
            const r = await relayStatus(key);
            const cur = stateRef.current.invoices.find((i) => i.id === inv.id);
            if (r.status === 200 && r.data && cur && relayKey(cur) === key) runPayment(inv.id, Date.now() - r.data.age, r.data.hash);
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
      if (e.key === "p" || e.key === "P") simulate(current?.id);
      if (e.key === "d" || e.key === "D") setSheet((v) => !v);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [simulate, current?.id]);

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
    { icon: Zap, label: "Simulasikan pembayaran", run: () => simulate(current?.status === "menunggu" ? current.id : undefined) },
    {
      icon: Clock,
      label: "Habiskan kurs terkunci sekarang",
      run: () => {
        const inv = current?.status === "menunggu" ? current : state.invoices.find((i) => i.status === "menunggu");
        if (!inv) return setMsg("Tidak ada tagihan yang menunggu.");
        update(inv.id, { lockUntil: Date.now() });
        go(`tagihan/${inv.id}`);
      },
    },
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
    body = <PayerPage key={route} inv={payer.inv} local={payer.local} now={now} toast={setMsg} onPanel={() => setSheet(true)} onPay={payAsGuest} onTop={toTop} />;
  else if (screen === "tagihan" && current) body = <InvoiceView inv={current} now={now} update={update} simulate={simulate} toast={setMsg} />;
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
        <nav className="grid shrink-0 grid-cols-3 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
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
          <div className="absolute inset-x-[21px] bottom-[76px] z-50 animate-[demo-fade_.2s_ease] bg-ink px-[13px] py-[10px] text-center text-[13px] text-white" data-testid="toast">
            {msg}
          </div>
        )}
        {overlayInv && !payer && <PaidOverlay inv={overlayInv} onClose={() => setOverlay(null)} />}
        {sheet && <DemoSheet onClose={() => setSheet(false)} actions={actions} />}
      </div>
    </div>
  );
}
