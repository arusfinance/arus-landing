import { useEffect, useMemo, useState } from "react";
import qrcode from "qrcode-generator";
import {
  Armchair,
  ArrowRight,
  Bell,
  Building2,
  Check,
  CircleCheck,
  Clock,
  Coffee,
  Copy,
  CreditCard,
  Frame,
  Lamp,
  LayoutDashboard,
  Landmark,
  LibraryBig,
  LoaderCircle,
  Lock,
  Package,
  ReceiptText,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Sofa,
  Store,
  Truck,
  User,
  Wallet,
  Webhook,
} from "lucide-react";
import { clock, fakeHash, longDay, rp, short, tokenAmount } from "../demo/logic";
import {
  BUYER,
  COIN2,
  LOCK2_MS,
  METHOD_FROM,
  METHOD_LABEL,
  NETWORKS2,
  ORDER_ID,
  PRODUCTS,
  SEED_LAST_VW,
  SITES,
  STORE,
  VW_NOTE,
  allocateWallet,
  cartItems,
  cartTotal,
  chainStage,
  countdown,
  dashboardRows,
  effectiveCart,
  firstStepOf,
  journey,
  orderQuote,
  parseStep,
  rupiahLine,
  siteOf,
  stepHash,
  tiles,
  toggleCart,
  vwLabel,
  vwName,
  walletAddress,
  type Network2,
  type Settled,
  type Step2,
  type Via,
} from "./logic2";

const TOSCA = "#14B8A6";
const SERIF = { fontFamily: "Georgia, 'Times New Roman', serif" };
const LOGOS: Record<string, string> = { USDT: "/logos/usdt.svg", Solana: "/logos/solana.svg", Base: "/logos/base.svg" };
const ICONS: Record<string, typeof Armchair> = { "kursi-santai": Armchair, "meja-kopi": Coffee, "rak-buku": LibraryBig, "bangku-teras": Sofa, nakas: Lamp, cermin: Frame };
const STEP_LABEL: Record<Step2, string> = {
  toko: "Katalog produk",
  checkout: "Checkout",
  arus: "Checkout ARUS: pilih metode transaksi",
  login: "Akun PAKD: masuk",
  pakd: "Akun PAKD: konfirmasi transaksi",
  wallet: "Wallet non-kustodian: kirim",
  onchain: "Status transaksi",
  selesai: "Pesanan diproses",
  dashboard: "Dashboard merchant",
};
const BALANCE_CENTS = 125_000;
const DEMO_PIN = "246810";
const VW = allocateWallet(SEED_LAST_VW)!;

const go = (s: Step2) => {
  window.location.hash = stepHash(s);
};

function addressBar(step: Step2) {
  if (step === "toko") return "rumahjati.contoh";
  if (step === "checkout") return "rumahjati.contoh/checkout";
  if (step === "selesai") return `rumahjati.contoh/pesanan/${ORDER_ID}`;
  if (step === "arus") return `checkout.arus.finance/${ORDER_ID}`;
  if (step === "wallet") return `checkout.arus.finance/${ORDER_ID}/wallet`;
  if (step === "onchain") return `checkout.arus.finance/${ORDER_ID}/status`;
  if (step === "login") return "pakd.contoh/masuk";
  if (step === "pakd") return "pakd.contoh/konfirmasi";
  return "merchant.arus.finance";
}

function useStep() {
  const [step, setStep] = useState<Step2>(() => parseStep(window.location.hash));
  useEffect(() => {
    const on = () => setStep(parseStep(window.location.hash));
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return step;
}

export default function Demo2() {
  const step = useStep();
  const [cart, setCart] = useState<string[]>([]);
  const [method, setMethod] = useState(false);
  const [via, setVia] = useState<Via | null>(null);
  const [network, setNetwork] = useState<Network2>("Solana");
  const [lockUntil, setLockUntil] = useState<number | null>(null);
  const [pin, setPin] = useState("");
  const [sentAt, setSentAt] = useState<number | null>(null);
  const [hash, setHash] = useState("");
  const [settled, setSettled] = useState<Settled | null>(null);
  const [now, setNow] = useState(Date.now());

  const order = effectiveCart(cart);
  const amount = cartTotal(order);
  const quote = useMemo(() => orderQuote(amount), [amount]);
  const itemName = cartItems(order)
    .map((p) => p.name)
    .join(", ");
  const site = siteOf(step);
  const left = lockUntil === null ? LOCK2_MS : lockUntil - now;
  const relock = () => setLockUntil(Date.now() + LOCK2_MS);
  const usedVia: Via = via ?? (step === "wallet" ? "wallet" : "pakd");

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(t);
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = site === "toko" ? STORE.name : site === "arus" ? "Checkout ARUS" : step === "wallet" ? "Checkout ARUS" : site === "metode" ? "Akun PAKD" : "ARUS Merchant";
  }, [step, site]);
  useEffect(() => {
    if ((step === "arus" || step === "pakd" || step === "wallet") && lockUntil === null) relock();
    if (step === "onchain" && sentAt === null) {
      setSentAt(Date.now());
      setHash(fakeHash(network));
    }
  }, [step]);

  const stage = sentAt === null ? null : chainStage(now - sentAt);
  useEffect(() => {
    if (!stage || sentAt === null) return;
    if (stage.webhook && !settled) setSettled({ amount, network, at: Date.now(), vw: VW, via: usedVia, item: itemName });
    if (stage.back && step === "onchain") go("selesai");
  }, [stage?.webhook, stage?.back]);

  const reset = () => {
    setCart([]);
    setMethod(false);
    setVia(null);
    setNetwork("Solana");
    setLockUntil(null);
    setPin("");
    setSentAt(null);
    setHash("");
    setSettled(null);
    go("toko");
  };
  const send = () => {
    setSentAt(Date.now());
    setHash(fakeHash(network));
    go("onchain");
  };

  let body: React.ReactNode;
  if (step === "toko") body = <Catalog cart={cart} onToggle={(id) => setCart((c) => toggleCart(c, id))} onCheckout={() => go("checkout")} />;
  else if (step === "checkout") body = <Checkout order={order} method={method} onMethod={() => setMethod(true)} onNext={() => go("arus")} />;
  else if (step === "arus")
    body = (
      <ArusCheckout
        quote={quote}
        items={itemName}
        network={network}
        onNetwork={setNetwork}
        left={left}
        onRelock={relock}
        via={via}
        onVia={setVia}
        onNext={() => via && go(firstStepOf(via))}
      />
    );
  else if (step === "login") body = <PakdLogin />;
  else if (step === "pakd") body = <PakdConfirm quote={quote} network={network} left={left} onRelock={relock} pin={pin} onPin={() => setPin(DEMO_PIN)} onConfirm={send} />;
  else if (step === "wallet") body = <WalletSend quote={quote} network={network} left={left} onRelock={relock} onConfirm={send} />;
  else if (step === "onchain") body = <OnChain quote={quote} network={network} hash={hash} stage={stage} via={usedVia} />;
  else if (step === "selesai") body = <Done order={order} amount={amount} via={usedVia} />;
  else body = <Dashboard now={now} settled={settled} />;

  return (
    <div className="min-h-[100dvh] bg-[#e9eef2]" data-testid="demo2">
      <PresenterBar step={step} onReset={reset} />
      <div className="mx-auto max-w-[1360px] px-[24px] pb-[40px] pt-[18px]">
        <div className="overflow-hidden rounded-[12px] border border-[#cfd8e0] bg-white shadow-[0_21px_55px_-21px_rgba(10,37,64,.28)]">
          <BrowserChrome address={addressBar(step)} />
          <div className="min-h-[760px]" data-testid={`screen-${step}`}>
            {body}
          </div>
        </div>
      </div>
    </div>
  );
}

function PresenterBar({ step, onReset }: { step: Step2; onReset: () => void }) {
  const site = siteOf(step);
  return (
    <div className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="mx-auto flex max-w-[1360px] items-center gap-[24px] px-[24px] py-[10px]">
        <div className="flex shrink-0 items-center gap-[10px]">
          <img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="h-[16px] w-auto" />
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-mist">Demo checkout online</span>
        </div>
        <nav className="flex flex-1 items-center justify-center gap-[6px]" data-testid="stepper">
          {SITES.map((s, i) => {
            const active = s.id === site;
            return (
              <div key={s.id} className="flex items-center gap-[6px]">
                {i > 0 && <ArrowRight className="h-4 w-4 text-[#9fb2c2]" />}
                <button
                  onClick={() => go(s.first)}
                  className={`flex items-center gap-[8px] whitespace-nowrap rounded-full border px-[14px] py-[6px] text-[13px] ${active ? "border-blue bg-blue text-white" : "border-line text-ink hover:border-blue"}`}
                  data-testid={`site-${s.id}`}
                >
                  <span className={`flex h-[18px] w-[18px] items-center justify-center rounded-full font-mono text-[11px] ${active ? "bg-white text-blue" : "bg-paper text-mist"}`}>{i + 1}</span>
                  {s.label}
                </button>
              </div>
            );
          })}
        </nav>
        <div className="flex shrink-0 items-center gap-[14px]">
          <span className="text-[12px] text-mist" data-testid="step-label">
            {STEP_LABEL[step]}
          </span>
          <button onClick={onReset} className="flex items-center gap-[6px] border border-line px-[12px] py-[6px] text-[13px] hover:border-blue" data-testid="reset">
            <RotateCcw className="h-4 w-4" /> Ulang demo
          </button>
        </div>
      </div>
    </div>
  );
}

function BrowserChrome({ address }: { address: string }) {
  return (
    <div className="flex items-center gap-[14px] border-b border-[#dfe5ea] bg-[#f4f6f8] px-[16px] py-[9px]">
      <div className="flex gap-[6px]">
        {["#f1a39b", "#f3d08a", "#9fd6a4"].map((c) => (
          <span key={c} className="h-[10px] w-[10px] rounded-full" style={{ background: c }} />
        ))}
      </div>
      <div className="flex flex-1 items-center gap-[8px] rounded-full bg-white px-[14px] py-[5px] font-mono text-[12px] text-mist">
        <Lock className="h-3 w-3" /> {address}
      </div>
    </div>
  );
}

function StoreHeader({ count }: { count: number }) {
  return (
    <header className="border-b border-[#eadfce] bg-[#fffdf9]">
      <div className="flex items-center gap-[34px] px-[40px] py-[18px]">
        <div>
          <div className="text-[24px] leading-none text-[#3b2a1c]" style={SERIF}>
            {STORE.name}
          </div>
          <div className="mt-[4px] text-[11px] uppercase tracking-[0.14em] text-[#9a8169]">{STORE.tagline}</div>
        </div>
        <nav className="flex gap-[22px] text-[14px] text-[#5b4636]">
          {["Ruang tamu", "Kamar tidur", "Teras", "Dekorasi"].map((n) => (
            <span key={n}>{n}</span>
          ))}
        </nav>
        <div className="ml-auto flex w-[300px] items-center gap-[8px] rounded-full border border-[#eadfce] bg-white px-[14px] py-[8px] text-[13px] text-[#a8927c]">
          <Search className="h-4 w-4" /> Cari furnitur
        </div>
        <div className="flex items-center gap-[18px] text-[#3b2a1c]">
          <User className="h-5 w-5" />
          <div className="relative">
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && <span className="absolute -right-[9px] -top-[8px] flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#8a5a2b] px-[4px] text-[10px] text-white">{count}</span>}
          </div>
        </div>
      </div>
    </header>
  );
}

function ProductArt({ id, tone, size = "lg" }: { id: string; tone: string; size?: "lg" | "sm" }) {
  const Icon = ICONS[id] ?? Armchair;
  return (
    <div
      className={`flex items-center justify-center ${size === "lg" ? "aspect-[16/9] rounded-[6px]" : "h-[64px] w-[64px] shrink-0 rounded-[6px]"}`}
      style={{ background: `linear-gradient(150deg, #f6efe4 0%, ${tone}55 100%)` }}
    >
      <Icon className={size === "lg" ? "h-[60px] w-[60px]" : "h-[28px] w-[28px]"} strokeWidth={1.1} style={{ color: tone }} />
    </div>
  );
}

function Catalog({ cart, onToggle, onCheckout }: { cart: string[]; onToggle: (id: string) => void; onCheckout: () => void }) {
  const items = cartItems(cart);
  return (
    <div className="min-h-[760px] bg-[#faf6ef]">
      <StoreHeader count={cart.length} />
      <div className="grid grid-cols-[1fr_340px] gap-[32px] px-[40px] py-[28px]">
        <div>
          <div className="text-[12px] uppercase tracking-[0.14em] text-[#9a8169]">Koleksi pilihan</div>
          <h1 className="mt-[6px] text-[30px] text-[#3b2a1c]" style={SERIF}>
            Jati Jepara, dibuat untuk dipakai lama
          </h1>
          <div className="mt-[22px] grid grid-cols-3 gap-[20px]">
            {PRODUCTS.map((p) => {
              const inCart = cart.includes(p.id);
              return (
                <div key={p.id} className="rounded-[8px] border border-[#eadfce] bg-white p-[12px]">
                  <ProductArt id={p.id} tone={p.tone} />
                  <div className="mt-[12px] text-[15px] text-[#3b2a1c]">{p.name}</div>
                  <div className="text-[12px] text-[#9a8169]">{p.detail}</div>
                  <div className="mt-[10px] flex items-center justify-between">
                    <div className="text-[16px] font-medium text-[#3b2a1c]">{rp(p.price)}</div>
                    <button
                      onClick={() => onToggle(p.id)}
                      className={`rounded-full px-[14px] py-[6px] text-[12px] ${inCart ? "bg-[#efe4d3] text-[#6b4a2b]" : "bg-[#8a5a2b] text-white hover:bg-[#744a22]"}`}
                      data-testid={`add-${p.id}`}
                    >
                      {inCart ? "Di keranjang" : "Tambah"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <aside className="self-start rounded-[8px] border border-[#eadfce] bg-white p-[20px]" data-testid="cart">
          <div className="flex items-center gap-[8px] text-[16px] text-[#3b2a1c]" style={SERIF}>
            <ShoppingCart className="h-4 w-4" /> Keranjang
          </div>
          {items.length === 0 ? (
            <p className="mt-[14px] text-[13px] text-[#9a8169]">Keranjang masih kosong. Pilih produk di sebelah kiri.</p>
          ) : (
            <div className="mt-[14px] grid gap-[12px]">
              {items.map((p) => (
                <div key={p.id} className="flex items-center gap-[12px]">
                  <ProductArt id={p.id} tone={p.tone} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] text-[#3b2a1c]">{p.name}</div>
                    <div className="text-[12px] text-[#9a8169]">1 x {rp(p.price)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="mt-[18px] grid gap-[6px] border-t border-[#f0e7da] pt-[14px] text-[13px] text-[#5b4636]">
            <Line label="Subtotal" value={rp(cartTotal(cart))} />
            <Line label="Ongkos kirim" value="Gratis" />
            <div className="mt-[4px] flex justify-between text-[16px] font-medium text-[#3b2a1c]">
              <span>Total</span>
              <span data-testid="cart-total">{rp(cartTotal(cart))}</span>
            </div>
          </div>
          <button
            onClick={onCheckout}
            disabled={!items.length}
            className="mt-[18px] w-full rounded-full bg-[#3b2a1c] py-[12px] text-[14px] text-white disabled:opacity-35"
            data-testid="to-checkout"
          >
            Checkout
          </button>
          <div className="mt-[12px] flex items-center gap-[6px] text-[12px] text-[#9a8169]">
            <Truck className="h-4 w-4" /> Gratis ongkir ke seluruh Jawa
          </div>
        </aside>
      </div>
    </div>
  );
}

function Line({ label, value, strong }: { label: string; value: React.ReactNode; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-[16px] ${strong ? "font-medium" : ""}`}>
      <span>{label}</span>
      <span className="text-right">{value}</span>
    </div>
  );
}

function Field({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <label className={`block ${wide ? "col-span-2" : ""}`}>
      <span className="text-[12px] text-[#9a8169]">{label}</span>
      <input readOnly value={value} className="mt-[4px] w-full rounded-[6px] border border-[#eadfce] bg-[#fffdf9] px-[12px] py-[8px] text-[14px] text-[#3b2a1c] outline-none" />
    </label>
  );
}

const METHODS = [
  { id: "va", icon: Building2, label: "Transfer virtual account", note: "Tidak tersedia saat ini" },
  { id: "card", icon: CreditCard, label: "Kartu kredit", note: "Tidak tersedia saat ini" },
  { id: "retail", icon: Store, label: "Gerai retail", note: "Tidak tersedia saat ini" },
];

function Checkout({ order, method, onMethod, onNext }: { order: string[]; method: boolean; onMethod: () => void; onNext: () => void }) {
  const items = cartItems(order);
  const total = cartTotal(order);
  return (
    <div className="min-h-[760px] bg-[#faf6ef]">
      <StoreHeader count={order.length} />
      <div className="grid grid-cols-[1fr_380px] gap-[32px] px-[40px] py-[28px]">
        <div className="grid gap-[16px]">
          <h1 className="text-[28px] leading-none text-[#3b2a1c]" style={SERIF}>
            Checkout
          </h1>
          <section className="rounded-[8px] border border-[#eadfce] bg-white p-[20px]">
            <div className="text-[15px] font-medium text-[#3b2a1c]">Data penerima dan alamat pengiriman</div>
            <div className="mt-[12px] grid grid-cols-3 gap-[12px]">
              <Field label="Nama penerima" value={BUYER.name} />
              <Field label="Nomor HP" value={BUYER.phone} />
              <Field label="Email" value={BUYER.email} />
              <Field label="Alamat" value={BUYER.address} wide />
              <Field label="Pengiriman" value="Kargo furnitur, 3-5 hari" />
            </div>
          </section>
          <section className="rounded-[8px] border border-[#eadfce] bg-white p-[20px]" data-testid="methods">
            <div className="text-[15px] font-medium text-[#3b2a1c]">Metode transaksi</div>
            <div className="mt-[12px] grid gap-[8px]">
              {METHODS.map((m) => (
                <div key={m.id} className="flex cursor-not-allowed items-center gap-[14px] rounded-[8px] border border-[#efe8dd] bg-[#faf8f5] px-[16px] py-[10px] opacity-50">
                  <span className="h-[16px] w-[16px] rounded-full border border-[#cdbfae]" />
                  <m.icon className="h-5 w-5 text-[#9a8169]" />
                  <span className="text-[14px] text-[#5b4636]">{m.label}</span>
                  <span className="ml-auto text-[12px] text-[#9a8169]">{m.note}</span>
                </div>
              ))}
              <button
                onClick={onMethod}
                className={`flex items-center gap-[14px] rounded-[8px] border px-[16px] py-[13px] text-left ${method ? "border-blue bg-[#f2f8fc] ring-1 ring-blue" : "border-[#d9cbb8] bg-white hover:border-blue"}`}
                data-testid="method-arus"
              >
                <span className={`flex h-[16px] w-[16px] items-center justify-center rounded-full border ${method ? "border-blue" : "border-[#cdbfae]"}`}>
                  {method && <span className="h-[8px] w-[8px] rounded-full bg-blue" />}
                </span>
                <Wallet className="h-5 w-5 text-blue" />
                <span>
                  <span className="block text-[14px] font-medium text-ink">Aset kripto (ARUS)</span>
                  <span className="block text-[12px] text-mist">Stablecoin dari akun PAKD atau wallet non-kustodian. {STORE.name} menerima rupiah.</span>
                </span>
                <span className="ml-auto flex items-center gap-[4px]">
                  <img src={LOGOS.USDT} alt="USDT" className="h-[20px] w-[20px]" />
                  <img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="ml-[6px] h-[12px] w-auto" />
                </span>
              </button>
            </div>
          </section>
        </div>
        <aside className="self-start rounded-[8px] border border-[#eadfce] bg-white p-[20px]">
          <div className="text-[16px] text-[#3b2a1c]" style={SERIF}>
            Ringkasan pesanan
          </div>
          <div className="mt-[14px] grid gap-[12px]">
            {items.map((p) => (
              <div key={p.id} className="flex items-center gap-[12px]">
                <ProductArt id={p.id} tone={p.tone} size="sm" />
                <div className="flex-1 text-[14px] text-[#3b2a1c]">{p.name}</div>
                <div className="text-[14px] text-[#3b2a1c]">{rp(p.price)}</div>
              </div>
            ))}
          </div>
          <div className="mt-[18px] grid gap-[6px] border-t border-[#f0e7da] pt-[14px] text-[13px] text-[#5b4636]">
            <Line label="Nomor pesanan" value={ORDER_ID} />
            <Line label="Subtotal" value={rp(total)} />
            <Line label="Ongkos kirim" value="Gratis" />
            <div className="mt-[4px] flex justify-between text-[18px] font-medium text-[#3b2a1c]">
              <span>Total</span>
              <span data-testid="checkout-total">{rp(total)}</span>
            </div>
          </div>
          <button onClick={onNext} disabled={!method} className="mt-[18px] w-full rounded-full bg-[#3b2a1c] py-[12px] text-[14px] text-white disabled:opacity-35" data-testid="checkout-next">
            Lanjutkan
          </button>
          <p className="mt-[10px] text-[12px] text-[#9a8169]">{method ? "Toko mengirim order ke ARUS lewat API." : "Pilih metode transaksi untuk melanjutkan."}</p>
        </aside>
      </div>
    </div>
  );
}

type Q = ReturnType<typeof orderQuote>;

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
    <svg viewBox={`-2 -2 ${cells.n + 4} ${cells.n + 4}`} className="block h-full w-full" shapeRendering="crispEdges" role="img" aria-label="QR alamat virtual wallet on-chain" data-qr={text}>
      <rect x={-2} y={-2} width={cells.n + 4} height={cells.n + 4} fill="#fff" />
      <path d={cells.path} fill="#0A2540" />
    </svg>
  );
}

function LockBadge({ left, dark }: { left: number; dark?: boolean }) {
  const expired = left <= 0;
  const style = dark ? { background: expired ? "#4a1f2a" : "#0f3a3f", color: expired ? "#f0727a" : TEAL } : { background: expired ? "#fdecec" : "#effaf8", color: expired ? "#b42318" : "#0B7A70" };
  return (
    <span className="flex items-center gap-[6px] whitespace-nowrap rounded-full px-[12px] py-[5px] font-mono text-[12px]" style={style} data-testid="lock">
      <Clock className="h-3.5 w-3.5" /> {expired ? "Kurs habis" : `Kurs terkunci ${countdown(left)}`}
    </span>
  );
}

function VwBox({ network, compact }: { network: string; compact?: boolean }) {
  const address = walletAddress(VW, network);
  return (
    <div className="border border-[#a7e3da] bg-[#effaf8] px-[14px] py-[12px]" data-testid="vw">
      <div className="flex items-center justify-between gap-[12px]">
        <div className="text-[14px] font-medium">{vwLabel(VW)}</div>
        <span className="font-mono text-[12px] text-mist">{short(address, 6, 6)}</span>
      </div>
      <div className="mt-[2px] text-[12px] text-mist">{VW_NOTE}</div>
      {!compact && <div className="mt-[6px] text-[12px] text-mist">Dialokasikan khusus untuk transaksi ini selama kurs terkunci.</div>}
    </div>
  );
}

function ArusCheckout(p: { quote: Q; items: string; network: Network2; onNetwork: (n: Network2) => void; left: number; onRelock: () => void; via: Via | null; onVia: (v: Via) => void; onNext: () => void }) {
  const { quote, network, left, via } = p;
  const expired = left <= 0;
  const options: { id: Via; icon: typeof Wallet; title: string; note: string }[] = [
    { id: "pakd", icon: Landmark, title: METHOD_LABEL.pakd, note: "Masuk ke akun Anda di PAKD berizin OJK, periksa rincian, lalu konfirmasi dengan PIN. PAKD mengirim USDT on-chain." },
    { id: "wallet", icon: Wallet, title: METHOD_LABEL.wallet, note: "Kirim USDT dari wallet milik Anda sendiri ke alamat virtual wallet on-chain. Alamat dapat disalin atau dipindai lewat QR." },
  ];
  return (
    <div className="grid-bg min-h-[760px] bg-paper px-[40px] py-[32px]">
      <div className="mx-auto grid max-w-[1120px] grid-cols-[1fr_440px] gap-[24px]">
        <section className="border border-line bg-white" data-testid="arus-detail">
          <div className="h-[3px]" style={{ background: TOSCA }} />
          <div className="p-[28px]">
            <div className="flex items-center justify-between">
              <img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="h-[18px] w-auto" />
              <LockBadge left={left} />
            </div>
            <h1 className="mt-[20px] text-[26px] leading-tight tracking-[-0.02em]">Transaksi dengan aset kripto</h1>
            <div className="mt-[8px] flex items-center gap-[8px] text-[13px] text-mist">
              <Webhook className="h-4 w-4 text-blue" /> Order diterima dari {STORE.name} lewat API
            </div>
            <div className="mt-[18px] grid gap-[9px] border-y border-line py-[16px] text-[14px]">
              <Line label="Merchant" value={STORE.name} />
              <Line label="Nomor pesanan" value={<span className="font-mono">{ORDER_ID}</span>} />
              <Line label="Pesanan" value={p.items} />
              <Line label="Nilai transaksi" value={quote.nominalText} />
              <Line label="Fee platform" value={quote.feeText} />
              <Line label="Total" value={quote.totalText} strong />
              <Line label="Kurs" value={`1 ${COIN2} = ${quote.rateText}`} />
              <div className="-mt-[6px] text-right text-[12px] text-mist">harga PAKD {quote.refText}, spread 1%</div>
              <div className="flex items-center justify-between gap-[16px]">
                <span>Jaringan</span>
                <div className="flex gap-[6px]" data-testid="networks">
                  {NETWORKS2.map((n) => (
                    <button
                      key={n}
                      onClick={() => p.onNetwork(n)}
                      className={`flex items-center gap-[6px] border px-[12px] py-[5px] text-[13px] ${n === network ? "border-blue bg-[#f2f8fc]" : "border-line text-mist hover:border-blue"}`}
                      data-testid={`net-${n}`}
                    >
                      <img src={LOGOS[n]} alt="" className="h-[14px] w-[14px]" /> {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-[16px] flex items-end justify-between">
              <div>
                <div className="text-[12px] text-mist">Jumlah dikirim</div>
                <div className="mt-[2px] flex items-center gap-[10px] text-[30px] font-medium tracking-[-0.02em]" data-testid="usdt-amount">
                  <img src={LOGOS.USDT} alt="" className="h-[26px] w-[26px]" /> {quote.amountText} {COIN2}
                </div>
              </div>
              <div className="text-right text-[12px] text-mist">
                {quote.totalText} / {quote.rateText}
                <br />
                {STORE.name} menerima {quote.nominalText}
              </div>
            </div>
            <div className="mt-[16px]">
              <VwBox network={network} />
            </div>
          </div>
        </section>
        <aside className="self-start border border-line bg-white p-[24px]" data-testid="via">
          <div className="text-[18px] font-medium">Pilih metode transaksi</div>
          <div className="mt-[4px] text-[13px] text-mist">Dua metode setara. Pilih yang paling nyaman.</div>
          <div className="mt-[16px] grid gap-[10px]">
            {options.map((o) => {
              const on = via === o.id;
              return (
                <button
                  key={o.id}
                  onClick={() => p.onVia(o.id)}
                  className={`flex gap-[14px] border px-[16px] py-[14px] text-left ${on ? "border-blue bg-[#f2f8fc] ring-1 ring-blue" : "border-line hover:border-blue"}`}
                  data-testid={`via-${o.id}`}
                >
                  <span className={`mt-[2px] flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full border ${on ? "border-blue" : "border-[#b9c6d2]"}`}>
                    {on && <span className="h-[8px] w-[8px] rounded-full bg-blue" />}
                  </span>
                  <o.icon className="h-5 w-5 shrink-0 text-blue" />
                  <span>
                    <span className="block text-[15px] font-medium">{o.title}</span>
                    <span className="mt-[2px] block text-[12px] leading-relaxed text-mist">{o.note}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {expired ? (
            <button onClick={p.onRelock} className="mt-[18px] w-full border border-blue py-[13px] text-[15px] text-blue" data-testid="relock">
              Perbarui kurs
            </button>
          ) : (
            <button onClick={p.onNext} disabled={!via} className="mt-[18px] flex w-full items-center justify-center gap-[8px] bg-blue py-[13px] text-[15px] text-white hover:bg-blue-hi disabled:opacity-35" data-testid="via-next">
              Lanjutkan <ArrowRight className="h-4 w-4" />
            </button>
          )}
          <p className="mt-[12px] text-[12px] leading-relaxed text-mist">Kurs dikunci selama periode transaksi. Risiko perubahan kurs selama itu ditanggung ARUS, bukan merchant maupun pengguna.</p>
        </aside>
      </div>
    </div>
  );
}

const NAVY = "#0f1d3a";
const NAVY_2 = "#16284b";
const NAVY_3 = "#1d335c";
const TEAL = "#22c3b0";

function PakdHeader({ user }: { user?: boolean }) {
  return (
    <header style={{ background: NAVY }} className="text-white">
      <div className="flex items-center gap-[30px] px-[32px] py-[14px]">
        <div className="flex items-center gap-[10px]">
          <span className="flex h-[30px] w-[30px] items-center justify-center rounded-[6px]" style={{ background: TEAL, color: NAVY }}>
            <Landmark className="h-4 w-4" />
          </span>
          <div className="leading-tight">
            <div className="text-[15px] font-medium">Akun PAKD</div>
            <div className="text-[10px] uppercase tracking-[0.12em] text-[#8ea3c7]">PAKD berizin OJK</div>
          </div>
        </div>
        <nav className="flex gap-[22px] text-[14px] text-[#b8c6de]">
          {["Beranda", "Pasar", "Trading", "Aset", "Riwayat"].map((n) => (
            <span key={n} className={n === "Aset" && user ? "text-white" : ""}>
              {n}
            </span>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-[16px] text-[13px] text-[#b8c6de]">
          {user ? (
            <>
              <Bell className="h-4 w-4" />
              <span className="flex items-center gap-[8px] rounded-full px-[12px] py-[5px]" style={{ background: NAVY_3 }}>
                <User className="h-4 w-4" /> Sari W.
              </span>
            </>
          ) : (
            <>
              <span>Masuk</span>
              <span className="rounded-[4px] px-[12px] py-[5px] text-white" style={{ background: "#2e7cf6" }}>
                Daftar
              </span>
            </>
          )}
        </div>
      </div>
      <div className="flex gap-[28px] border-t px-[32px] py-[7px] font-mono text-[11px] text-[#8ea3c7]" style={{ borderColor: NAVY_3 }}>
        <span>
          USDT/IDR <span className="text-white">16,000</span> <span style={{ color: TEAL }}>+0.12%</span>
        </span>
        <span>
          USDC/IDR <span className="text-white">16,005</span> <span style={{ color: TEAL }}>+0.08%</span>
        </span>
        <span>
          BTC/IDR <span className="text-white">1,612,450,000</span> <span className="text-[#f0727a]">-0.41%</span>
        </span>
        <span>
          SOL/IDR <span className="text-white">2,915,300</span> <span style={{ color: TEAL }}>+1.05%</span>
        </span>
      </div>
    </header>
  );
}

function PakdInput({ label, value }: { label: string; value: string }) {
  return (
    <label className="block">
      <span className="text-[12px] text-[#8ea3c7]">{label}</span>
      <input readOnly value={value} className="mt-[6px] w-full rounded-[6px] border px-[12px] py-[10px] text-[14px] text-white outline-none" style={{ background: NAVY, borderColor: NAVY_3 }} />
    </label>
  );
}

function PakdLogin() {
  return (
    <div className="min-h-[760px]" style={{ background: NAVY_2 }}>
      <PakdHeader />
      <div className="grid grid-cols-[1fr_420px] items-center gap-[60px] px-[80px] py-[70px] text-white">
        <div>
          <div className="text-[12px] uppercase tracking-[0.12em]" style={{ color: TEAL }}>
            Permintaan transaksi dari ARUS
          </div>
          <h1 className="mt-[12px] text-[34px] leading-tight tracking-[-0.02em]">Masuk untuk mengonfirmasi transaksi Anda</h1>
          <p className="mt-[14px] max-w-[460px] text-[15px] leading-relaxed text-[#b8c6de]">
            {STORE.name} meminta transaksi {ORDER_ID} lewat ARUS. Setelah masuk, periksa nominal, kurs, dan tujuan, lalu konfirmasi dengan PIN.
          </p>
          <div className="mt-[24px] flex items-center gap-[10px] text-[13px] text-[#b8c6de]">
            <ShieldCheck className="h-5 w-5" style={{ color: TEAL }} /> PAKD berizin dan diawasi OJK
          </div>
        </div>
        <div className="rounded-[10px] border p-[28px]" style={{ background: NAVY, borderColor: NAVY_3 }}>
          <div className="text-[20px] font-medium">Masuk ke akun</div>
          <div className="mt-[20px] grid gap-[16px]">
            <PakdInput label="Email" value={BUYER.email} />
            <PakdInput label="Kata sandi" value="************" />
          </div>
          <button onClick={() => go("pakd")} className="mt-[22px] w-full rounded-[6px] py-[12px] text-[15px] font-medium" style={{ background: TEAL, color: NAVY }} data-testid="pakd-login">
            Masuk
          </button>
          <div className="mt-[12px] text-center text-[12px] text-[#8ea3c7]">Lupa kata sandi?</div>
        </div>
      </div>
    </div>
  );
}

function PakdRow({ label, value, mono }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-[16px] border-b py-[11px] text-[14px]" style={{ borderColor: NAVY_3 }}>
      <span className="text-[#8ea3c7]">{label}</span>
      <span className={`text-right text-white ${mono ? "font-mono text-[13px]" : ""}`}>{value}</span>
    </div>
  );
}

function PakdConfirm(p: { quote: Q; network: Network2; left: number; onRelock: () => void; pin: string; onPin: () => void; onConfirm: () => void }) {
  const { quote, network, left, pin } = p;
  const expired = left <= 0;
  return (
    <div className="min-h-[760px]" style={{ background: NAVY_2 }}>
      <PakdHeader user />
      <div className="px-[32px] py-[24px] text-white">
        <div className="text-[12px] text-[#8ea3c7]">Aset / Konfirmasi transaksi</div>
        <h1 className="mt-[6px] text-[24px] font-medium">Konfirmasi transaksi</h1>
        <div className="mt-[18px] grid grid-cols-[1fr_400px] gap-[24px]">
          <section className="rounded-[10px] border p-[24px]" style={{ background: NAVY, borderColor: NAVY_3 }} data-testid="pakd-detail">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[10px] text-[15px] font-medium">
                <img src="/brand/arus-wordmark-white.svg" alt="ARUS" className="h-[12px] w-auto" /> Permintaan transaksi
              </div>
              <LockBadge left={left} dark />
            </div>
            <div className="mt-[10px]">
              <PakdRow label="Merchant" value={STORE.name} />
              <PakdRow label="Nomor pesanan" value={ORDER_ID} mono />
              <PakdRow label="Nilai transaksi" value={quote.nominalText} />
              <PakdRow label="Fee platform" value={quote.feeText} />
              <PakdRow label="Total" value={quote.totalText} />
              <PakdRow label="Kurs" value={`1 ${COIN2} = ${quote.rateText}`} />
              <PakdRow
                label="Jaringan"
                value={
                  <span className="flex items-center gap-[6px]">
                    <img src={LOGOS[network]} alt="" className="h-[14px] w-[14px]" /> {network}
                  </span>
                }
              />
              <PakdRow
                label="Tujuan"
                value={
                  <span className="block">
                    <span className="flex items-center justify-end gap-[8px]">
                      <span className="rounded-[4px] px-[8px] py-[2px] text-[12px]" style={{ background: NAVY_3 }}>
                        {vwLabel(VW)}
                      </span>
                      <span className="font-mono text-[13px]">{short(walletAddress(VW, network), 6, 6)}</span>
                    </span>
                    <span className="mt-[2px] block text-[11px] text-[#8ea3c7]">{VW_NOTE}</span>
                  </span>
                }
              />
            </div>
            <div className="mt-[18px] flex items-end justify-between rounded-[8px] px-[18px] py-[16px]" style={{ background: NAVY_2 }}>
              <div>
                <div className="text-[12px] text-[#8ea3c7]">Jumlah dikirim</div>
                <div className="mt-[4px] flex items-center gap-[10px] text-[32px] font-medium tracking-[-0.02em]" data-testid="pakd-amount">
                  <img src={LOGOS.USDT} alt="" className="h-[28px] w-[28px]" /> {quote.amountText} {COIN2}
                </div>
              </div>
              <div className="text-right text-[12px] text-[#8ea3c7]">
                dari saldo {COIN2} Anda
                <br />
                on-chain di jaringan {network}
              </div>
            </div>
          </section>
          <aside className="grid content-start gap-[18px]">
            <div className="rounded-[10px] border p-[20px]" style={{ background: NAVY, borderColor: NAVY_3 }}>
              <div className="text-[12px] text-[#8ea3c7]">Saldo {COIN2}</div>
              <div className="mt-[4px] text-[22px] font-medium">{tokenAmount(BALANCE_CENTS)}</div>
              <div className="mt-[8px] text-[12px] text-[#8ea3c7]">
                Sisa setelah transaksi <span className="text-white">{tokenAmount(BALANCE_CENTS - quote.cents)}</span>
              </div>
            </div>
            <div className="rounded-[10px] border p-[20px]" style={{ background: NAVY, borderColor: NAVY_3 }}>
              <div className="text-[14px] font-medium">PIN transaksi</div>
              <button onClick={p.onPin} className="mt-[12px] flex gap-[8px]" data-testid="pin" aria-label="Isi PIN">
                {Array.from({ length: 6 }, (_, i) => (
                  <span
                    key={i}
                    className="flex h-[46px] w-[46px] items-center justify-center rounded-[6px] border text-[20px]"
                    style={{ background: NAVY_2, borderColor: pin.length > i ? TEAL : NAVY_3 }}
                  >
                    {pin.length > i ? <span className="h-[10px] w-[10px] rounded-full bg-white" /> : ""}
                  </span>
                ))}
              </button>
              <div className="mt-[8px] text-[12px] text-[#8ea3c7]">{pin ? "PIN terisi" : "Klik kotak untuk mengisi PIN demo"}</div>
              {expired ? (
                <button onClick={p.onRelock} className="mt-[16px] w-full rounded-[6px] border py-[12px] text-[15px]" style={{ borderColor: TEAL, color: TEAL }} data-testid="relock">
                  Perbarui kurs
                </button>
              ) : (
                <button
                  onClick={p.onConfirm}
                  disabled={pin.length < 6}
                  className="mt-[16px] w-full rounded-[6px] py-[12px] text-[15px] font-medium disabled:opacity-35"
                  style={{ background: TEAL, color: NAVY }}
                  data-testid="confirm"
                >
                  Konfirmasi transaksi
                </button>
              )}
              <p className="mt-[12px] text-[12px] leading-relaxed text-[#8ea3c7]">
                PAKD mengirim {COIN2} on-chain ke {vwName(VW)} milik ARUS. {STORE.name} menerima rupiah.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function WalletSend(p: { quote: Q; network: Network2; left: number; onRelock: () => void; onConfirm: () => void }) {
  const { quote, network, left } = p;
  const expired = left <= 0;
  const address = walletAddress(VW, network);
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(address).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className="grid-bg min-h-[760px] bg-paper px-[40px] py-[32px]">
      <div className="mx-auto grid max-w-[1120px] grid-cols-[1fr_400px] gap-[24px]">
        <section className="border border-line bg-white" data-testid="wallet-detail">
          <div className="h-[3px]" style={{ background: TOSCA }} />
          <div className="p-[28px]">
            <div className="flex items-center justify-between">
              <img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="h-[18px] w-auto" />
              <LockBadge left={left} />
            </div>
            <h1 className="mt-[20px] text-[26px] leading-tight tracking-[-0.02em]">Kirim dari wallet non-kustodian</h1>
            <p className="mt-[6px] text-[14px] text-mist">
              Kirim tepat {quote.amountText} {COIN2} di jaringan {network} ke alamat di bawah.
            </p>
            <div className="mt-[18px] grid grid-cols-[1fr_168px] gap-[20px]">
              <div className="grid content-start gap-[12px]">
                <VwBox network={network} compact />
                <div>
                  <div className="text-[12px] text-mist">Alamat tujuan</div>
                  <div className="mt-[4px] flex items-center gap-[10px] border border-line bg-paper px-[12px] py-[10px]">
                    <span className="min-w-0 flex-1 break-all font-mono text-[13px]" data-testid="vw-address">
                      {address}
                    </span>
                    <button onClick={copy} className="flex shrink-0 items-center gap-[6px] text-[12px] text-blue" data-testid="copy-address">
                      <Copy className="h-4 w-4" /> {copied ? "Disalin" : "Salin"}
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-[10px] text-[14px]">
                  <div className="border border-line px-[12px] py-[10px]">
                    <div className="text-[12px] text-mist">Jumlah</div>
                    <div className="mt-[2px] font-medium">
                      {quote.amountText} {COIN2}
                    </div>
                  </div>
                  <div className="border border-line px-[12px] py-[10px]">
                    <div className="text-[12px] text-mist">Jaringan</div>
                    <div className="mt-[2px] flex items-center gap-[6px] font-medium">
                      <img src={LOGOS[network]} alt="" className="h-[14px] w-[14px]" /> {network}
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <div className="h-[168px] w-[168px] border border-line p-[6px]">
                  <Qr text={address} />
                </div>
                <div className="mt-[6px] text-[11px] leading-snug text-mist">QR berisi alamat yang sama, salah satu cara mengisi alamat di wallet.</div>
              </div>
            </div>
            <p className="mt-[16px] text-[12px] leading-relaxed text-mist">
              Kirim hanya {COIN2} di jaringan {network}. Total {quote.totalText} termasuk fee platform {quote.feeText}. {STORE.name} menerima {quote.nominalText}.
            </p>
          </div>
        </section>
        <aside className="self-start rounded-[14px] border border-[#d6dde4] bg-[#fbfcfd] p-[20px] shadow-[0_12px_30px_-18px_rgba(10,37,64,.35)]" data-testid="user-wallet">
          <div className="flex items-center gap-[10px]">
            <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#0A2540] text-white">
              <Wallet className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <div className="text-[14px] font-medium">Wallet milik pengguna</div>
              <div className="text-[11px] text-mist">non-kustodian, kunci dipegang pengguna</div>
            </div>
          </div>
          <div className="mt-[18px] text-[12px] text-mist">Kirim {COIN2}</div>
          <div className="mt-[8px] grid gap-[8px] text-[13px]">
            <Line label="Ke" value={<span className="font-mono">{short(address, 6, 6)}</span>} />
            <Line label="Jumlah" value={`${quote.amountText} ${COIN2}`} />
            <Line label="Jaringan" value={network} />
            <Line label="Saldo" value={`${tokenAmount(BALANCE_CENTS)} ${COIN2}`} />
          </div>
          {expired ? (
            <button onClick={p.onRelock} className="mt-[18px] w-full rounded-full border border-blue py-[12px] text-[14px] text-blue" data-testid="relock">
              Perbarui kurs
            </button>
          ) : (
            <button onClick={p.onConfirm} className="mt-[18px] w-full rounded-full bg-[#0A2540] py-[12px] text-[14px] text-white" data-testid="wallet-confirm">
              Konfirmasi transaksi
            </button>
          )}
          <div className="mt-[10px] text-center text-[11px] text-mist">Tampilan wallet contoh, tanpa merek</div>
        </aside>
      </div>
    </div>
  );
}

function OnChain({ quote, network, hash, stage, via }: { quote: Q; network: string; hash: string; stage: ReturnType<typeof chainStage> | null; via: Via }) {
  const rows = [
    {
      label: stage?.received ? `${quote.amountText} ${COIN2} masuk ke ${vwName(VW)}` : `Menunggu aset masuk ke ${vwName(VW)}`,
      sub: `Dari ${METHOD_FROM[via]}, jaringan ${network}${hash ? `, hash ${short(hash, 10, 8)}` : ""}`,
      done: !!stage?.received,
      active: !stage?.received,
    },
    { label: stage?.final ? "Konfirmasi final jaringan" : "Menunggu konfirmasi final jaringan", sub: "Tercatat on-chain, dapat ditelusuri OJK dan PPATK", done: !!stage?.final, active: !!stage?.received && !stage?.final },
    { label: `Webhook ke ${STORE.name}: transaksi berhasil`, sub: "Pesanan diteruskan ke toko", done: !!stage?.webhook, active: !!stage?.final && !stage?.webhook },
    { label: `Kembali ke ${STORE.name}`, sub: "", done: !!stage?.back, active: !!stage?.webhook && !stage?.back },
  ];
  return (
    <div className="grid-bg flex min-h-[760px] justify-center bg-paper px-[32px] py-[56px]">
      <div className="w-[640px] self-start border border-line bg-white" data-testid="chain">
        <div className="h-[3px]" style={{ background: TOSCA }} />
        <div className="p-[28px]">
          <img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="h-[16px] w-auto" />
          <div className="mt-[18px] text-[12px] text-mist">Nomor pesanan {ORDER_ID}</div>
          <h1 className="mt-[4px] text-[24px] font-medium tracking-[-0.02em]">{stage?.webhook ? "Transaksi berhasil" : "Transaksi sedang diproses"}</h1>
          <div className="mt-[24px] grid gap-[4px]">
            {rows.map((r, i) => (
              <div key={i} className="flex gap-[14px]">
                <div className="flex flex-col items-center">
                  <span
                    className="flex h-[28px] w-[28px] items-center justify-center rounded-full border"
                    style={r.done ? { background: TOSCA, borderColor: TOSCA, color: "white" } : { borderColor: r.active ? TOSCA : "#d6dde4", color: TOSCA }}
                  >
                    {r.done ? <Check className="h-4 w-4" /> : r.active ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
                  </span>
                  {i < rows.length - 1 && <span className="my-[4px] w-px flex-1 bg-line" style={{ minHeight: 26 }} />}
                </div>
                <div className="pb-[16px]">
                  <div className={`text-[15px] ${r.done || r.active ? "text-ink" : "text-mist"}`}>{r.label}</div>
                  {r.sub && <div className="mt-[2px] font-mono text-[12px] text-mist">{r.sub}</div>}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-[4px] border-t border-line pt-[12px] text-[12px] text-mist">
            {vwLabel(VW)}: {VW_NOTE}.
          </div>
        </div>
      </div>
    </div>
  );
}

function Done({ order, amount, via }: { order: string[]; amount: number; via: Via }) {
  const items = cartItems(order);
  return (
    <div className="min-h-[760px] bg-[#faf6ef]">
      <StoreHeader count={0} />
      <div className="flex justify-center px-[40px] py-[48px]">
        <div className="w-[640px] rounded-[8px] border border-[#eadfce] bg-white p-[32px]" data-testid="done">
          <div className="flex items-center gap-[14px]">
            <span className="flex h-[48px] w-[48px] items-center justify-center rounded-full bg-[#e7f4ea] text-[#2f7a45]">
              <CircleCheck className="h-7 w-7" />
            </span>
            <div>
              <h1 className="text-[26px] text-[#3b2a1c]" style={SERIF}>
                Transaksi berhasil, pesanan diproses
              </h1>
              <div className="text-[13px] text-[#9a8169]">Terima kasih, {BUYER.name}. Konfirmasi dikirim ke {BUYER.email}.</div>
            </div>
          </div>
          <div className="mt-[24px] grid gap-[8px] rounded-[8px] bg-[#faf6ef] p-[18px] text-[14px] text-[#5b4636]">
            <Line label="Nomor pesanan" value={ORDER_ID} />
            {items.map((p) => (
              <Line key={p.id} label={p.name} value={rp(p.price)} />
            ))}
            <Line label="Metode" value={`Aset kripto lewat ARUS (${METHOD_FROM[via]})`} />
            <div className="mt-[4px] flex justify-between border-t border-[#eadfce] pt-[10px] text-[18px] font-medium text-[#3b2a1c]">
              <span>Total</span>
              <span>{rp(amount)}</span>
            </div>
          </div>
          <div className="mt-[20px] grid grid-cols-3 gap-[10px] text-center text-[12px] text-[#5b4636]">
            {[
              { icon: CircleCheck, label: "Transaksi diterima", on: true },
              { icon: Package, label: "Dikemas", on: false },
              { icon: Truck, label: "Dikirim 3 sampai 5 hari", on: false },
            ].map((s) => (
              <div key={s.label} className={`rounded-[8px] border px-[10px] py-[12px] ${s.on ? "border-[#cfe5d4] bg-[#f3faf4]" : "border-[#eadfce]"}`}>
                <s.icon className={`mx-auto h-5 w-5 ${s.on ? "text-[#2f7a45]" : "text-[#b9a690]"}`} />
                <div className="mt-[6px]">{s.label}</div>
              </div>
            ))}
          </div>
          <button onClick={() => go("toko")} className="mt-[24px] rounded-full bg-[#3b2a1c] px-[22px] py-[11px] text-[14px] text-white">
            Lanjut belanja
          </button>
        </div>
      </div>
    </div>
  );
}

const MENU2 = [
  { icon: LayoutDashboard, label: "Ringkasan" },
  { icon: ReceiptText, label: "Transaksi" },
  { icon: Landmark, label: "Rekening IDR merchant" },
  { icon: Settings, label: "Pengaturan" },
];

function Dashboard({ now, settled }: { now: number; settled: Settled | null }) {
  const rows = dashboardRows(now, settled);
  const t = tiles(rows);
  const steps = settled ? journey(settled.amount, settled.vw, settled.via) : [];
  return (
    <div className="flex min-h-[760px] bg-paper">
      <aside className="w-[208px] shrink-0 border-r border-line bg-white">
        <div className="px-[20px] pb-[14px] pt-[20px]">
          <img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="h-[18px] w-auto" />
          <div className="mt-[20px] text-[15px] font-medium">{STORE.name}</div>
          <div className="text-[12px] text-mist">{STORE.city}</div>
        </div>
        <div className="h-[3px]" style={{ background: TOSCA }} />
        <nav className="mt-[12px] grid gap-[2px] px-[10px]">
          {MENU2.map((m, i) => (
            <div key={m.label} className={`flex items-center gap-[12px] px-[11px] py-[10px] text-[14px] ${i === 0 ? "bg-sky/50 font-medium text-ink" : "text-mist"}`}>
              <m.icon className="h-[18px] w-[18px] shrink-0" /> {m.label}
            </div>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1 px-[28px] py-[30px]" data-testid="dashboard2">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-[26px] tracking-[-0.02em]">Ringkasan hari ini</h1>
            <div className="text-[13px] text-mist">{longDay(now)}</div>
          </div>
          <div className="text-[12px] text-mist">Merchant menerima rupiah, tidak menyimpan aset kripto</div>
        </div>
        {settled && (
          <div className="mt-[20px] flex items-center gap-[12px] border border-[#a7e3da] bg-[#effaf8] px-[18px] py-[14px]" data-testid="rupiah-line">
            <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full text-white" style={{ background: TOSCA }}>
              <Check className="h-4 w-4" />
            </span>
            <div>
              <div className="text-[15px] font-medium">{rupiahLine(settled.amount, settled.at)}</div>
              <div className="text-[12px] text-mist">
                Pesanan {ORDER_ID} dari {BUYER.name}, {settled.network}
              </div>
            </div>
          </div>
        )}
        <div className="mt-[20px] grid grid-cols-3 gap-[16px]">
          {t.map((x) => (
            <div key={x.label} className="border border-line bg-white px-[20px] py-[18px]">
              <div className="text-[28px] font-medium tracking-[-0.02em]">{x.value}</div>
              <div className="mt-[2px] text-[13px] text-mist">{x.label}</div>
            </div>
          ))}
        </div>
        {settled && (
          <div className="mt-[24px] border border-line bg-white" data-testid="journey">
            <div className="flex items-center justify-between border-b border-line px-[20px] py-[14px]">
              <div className="text-[15px] font-medium">Perjalanan transaksi {ORDER_ID}</div>
              <div className="text-[12px] text-mist">
                {vwLabel(settled.vw)}: {VW_NOTE}
              </div>
            </div>
            <div className="grid grid-cols-6">
              {steps.map((s, i) => (
                <div key={s.label} className={`px-[16px] py-[14px] ${i ? "border-l border-line" : ""} ${i === 3 ? "bg-[#effaf8]" : ""}`}>
                  <div className="flex items-center gap-[8px]">
                    <span className="flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-full font-mono text-[11px] text-white" style={{ background: TOSCA }}>
                      {i + 1}
                    </span>
                    <Check className="h-3.5 w-3.5 text-[#0B7A70]" />
                  </div>
                  <div className="mt-[8px] text-[13px] font-medium leading-snug">{s.label}</div>
                  <div className="mt-[4px] text-[11px] leading-snug text-mist">{s.sub}</div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="mt-[24px] border border-line bg-white">
          <div className="border-b border-line px-[20px] py-[14px] text-[15px] font-medium">Transaksi pesanan</div>
          <table className="w-full text-left text-[14px] [&_td:first-child]:pl-[20px] [&_th:first-child]:pl-[20px] [&_td:last-child]:pr-[20px] [&_th:last-child]:pr-[20px]">
            <thead className="text-[12px] text-mist">
              <tr className="border-b border-line">
                {["Pesanan", "Pengguna", "Virtual wallet on-chain", "Aset diterima ARUS", "Rupiah ke merchant", "Waktu", "Status"].map((h) => (
                  <th key={h} className="whitespace-nowrap px-[10px] py-[10px] font-normal">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={`border-b border-line last:border-0 ${settled && r.id === ORDER_ID ? "bg-[#f2f8fc]" : ""}`}>
                  <td className="whitespace-nowrap px-[10px] py-[12px] font-mono text-[13px]">{r.id}</td>
                  <td className="whitespace-nowrap px-[10px] py-[12px]">
                    {r.buyer}
                    <div className="text-[12px] text-mist">{r.item}</div>
                  </td>
                  <td className="whitespace-nowrap px-[10px] py-[12px] font-mono text-[13px]">#{r.vw}</td>
                  <td className="whitespace-nowrap px-[10px] py-[12px] font-mono text-[13px]">
                    {r.amountText} <span className="text-mist">{r.network}</span>
                  </td>
                  <td className="whitespace-nowrap px-[10px] py-[12px] font-medium">{rp(r.amount)}</td>
                  <td className="whitespace-nowrap px-[10px] py-[12px] text-mist">{clock(r.at)} WIB</td>
                  <td className="whitespace-nowrap px-[10px] py-[12px]">
                    <span className="inline-flex items-center gap-[6px] rounded-full border border-[#a7e3da] bg-white px-[10px] py-[3px] text-[12px] text-[#0B7A70]">
                      <Check className="h-3 w-3" /> {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
