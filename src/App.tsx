import { ArrowRight } from "lucide-react";
import { CONTACT, Hero } from "./Hero";
import { ConvertArt, PayoutArt, RouteArt } from "./components/art";

const products = [
  { art: ConvertArt, title: "Convert", body: "Sell crypto assets such as USDT for rupiah at licensed exchanges, at a rate you see before you confirm." },
  { art: PayoutArt, title: "Payout", body: "Deliver rupiah or local currency to bank accounts and e-wallets, one recipient or thousands in a batch." },
  { art: RouteArt, title: "Route", body: "Arus picks the cheapest path across exchanges, assets, and corridors.", soon: true },
];

const uses = [
  { n: "01", title: "Cross-border remittance", body: "Money arrives in the recipient's local currency." },
  { n: "02", title: "B2B payments", body: "Pay suppliers and partners from your company's crypto assets." },
  { n: "03", title: "Bulk disbursement", body: "Pay many recipients at once, in one batch." },
  { n: "04", title: "Treasury rebalancing", body: "Top up overseas accounts hourly instead of weekly." },
];

const compliance = [
  { title: "Licensed exchanges", body: "Every conversion runs through a licensed exchange." },
  { title: "KYC and KYB", body: "Every customer is verified before the first transaction." },
  { title: "Local currency out", body: "Recipients receive local currency and never handle crypto." },
  { title: "Full traceability", body: "Every step of every transaction is recorded." },
];

function Frame({ children, className = "", id }: { children: React.ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`border-b border-line px-4 md:px-10 ${className}`}>
      <div className="mx-auto max-w-[1280px] border-x border-line px-6 py-20 md:px-12 md:py-28">{children}</div>
    </section>
  );
}

function Heading({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mx-auto mb-14 max-w-2xl text-center">
      <h2 className="font-display text-[34px] leading-[1.05] tracking-[-0.05em] md:text-[46px]">{title}</h2>
      <p className="mt-4 text-mist">{sub}</p>
    </div>
  );
}

function FlowNode({ label, sub, filled }: { label: string; sub: string; filled?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div className={`flex h-16 w-28 items-center justify-center rounded-full border border-blue font-display text-lg ${filled ? "bg-blue text-white" : "bg-paper text-blue"}`}>{label}</div>
      <p className="max-w-[16ch] text-sm text-mist">{sub}</p>
    </div>
  );
}

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-4 md:px-10">
          <a href="#" className="flex items-center gap-2 font-display text-2xl tracking-[-0.04em] text-blue">
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true"><path d="M2 8c3.5-3.5 6.5 3.5 10 0s6.5 3.5 10 0M2 16c3.5-3.5 6.5 3.5 10 0s6.5 3.5 10 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            arus
          </a>
          <nav className="hidden gap-10 text-[15px] md:flex">
            <a href="#products" className="hover:text-blue">Products</a>
            <a href="#how" className="hover:text-blue">How it works</a>
            <a href="#use-cases" className="hover:text-blue">Use cases</a>
            <a href="#compliance" className="hover:text-blue">Compliance</a>
          </nav>
          <a href={CONTACT} className="rounded-md bg-blue px-4 py-2.5 text-[15px] text-white transition-colors hover:bg-blue-hi">Book a demo</a>
        </div>
      </header>

      <Hero />

      <Frame id="products">
        <div className="mb-14 max-w-xl">
          <h2 className="font-display text-[34px] leading-[1.05] tracking-[-0.05em] md:text-[46px]">Our products</h2>
          <p className="mt-4 text-mist">One layer from crypto asset to bank account. Convert, deliver, and route money without parking capital abroad.</p>
        </div>
        <div className="grid border border-line md:grid-cols-3">
          {products.map(({ art: Art, title, body, soon }) => (
            <div key={title} className="flex flex-col border-line bg-white p-6 not-last:border-b md:not-last:border-r md:not-last:border-b-0">
              <div className="mb-8 h-40"><Art /></div>
              <h3 className="font-display text-2xl tracking-[-0.04em]">
                {title}
                {soon && <span className="ml-3 align-middle font-mono text-[11px] tracking-[0.1em] text-mist uppercase">Coming soon</span>}
              </h3>
              <p className="mt-3 text-[15px] text-mist">{body}</p>
            </div>
          ))}
        </div>
      </Frame>

      <Frame id="how" className="grid-bg">
        <Heading title="Crypto as a transaction tool, not a payment." sub="Your crypto assets never reach the recipient. They are sold at a licensed exchange, and only local currency moves on." />
        <div className="relative flex flex-col items-center gap-10 md:flex-row md:justify-between md:gap-0 md:px-10">
          <div className="absolute top-8 right-24 left-24 hidden h-px bg-blue md:block" />
          <div className="absolute top-8 bottom-24 left-1/2 w-px bg-blue md:hidden" />
          <div className="relative"><FlowNode label="USDT" sub="Crypto assets held by your business" /></div>
          <div className="relative"><FlowNode label="Exchange" sub="Sold at a licensed exchange" filled /></div>
          <div className="relative"><FlowNode label="IDR" sub="Delivered to a bank account or e-wallet" /></div>
        </div>
      </Frame>

      <Frame id="use-cases">
        <div className="mb-14 max-w-xl">
          <h2 className="font-display text-[34px] leading-[1.05] tracking-[-0.05em] md:text-[46px]">Built for money that has to cross borders.</h2>
          <p className="mt-4 text-mist">From a single transfer to high-volume flows.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {uses.map((u) => (
            <div key={u.n} className="flex min-h-64 flex-col justify-between rounded-lg bg-night p-6 text-white">
              <span className="font-mono text-xs text-[#8fa6ff]">{u.n}</span>
              <div>
                <h3 className="font-display text-xl tracking-[-0.03em]">{u.title}</h3>
                <p className="mt-2 text-sm text-white/60">{u.body}</p>
              </div>
            </div>
          ))}
        </div>
      </Frame>

      <Frame>
        <div className="grid gap-10 md:grid-cols-3">
          {[
            ["No prefunding", "No capital parked in the destination country waiting for transfers."],
            ["Minutes, any day", "Settlement does not wait for bank cut-off times or weekends."],
            ["One total cost", "Rate and fees shown as one number before you transact."],
          ].map(([t, b]) => (
            <div key={t} className="border-t border-ink pt-6">
              <h3 className="font-display text-[28px] tracking-[-0.05em]">{t}</h3>
              <p className="mt-2 text-mist">{b}</p>
            </div>
          ))}
        </div>
      </Frame>

      <Frame id="compliance" className="grid-bg">
        <Heading title="Licensed rails, built in." sub="Compliance is part of the route, not an afterthought." />
        <div className="grid border border-line bg-white sm:grid-cols-2 lg:grid-cols-4">
          {compliance.map((c) => (
            <div key={c.title} className="border-line p-6 not-last:border-b sm:nth-[odd]:border-r lg:not-last:border-r lg:not-last:border-b-0">
              <div className="mb-6 size-2 rounded-full bg-blue" />
              <h3 className="font-display text-lg tracking-[-0.03em]">{c.title}</h3>
              <p className="mt-2 text-sm text-mist">{c.body}</p>
            </div>
          ))}
        </div>
      </Frame>

      <Frame>
        <div className="text-center">
          <h2 className="mx-auto max-w-[18ch] font-display text-[38px] leading-[1.05] tracking-[-0.05em] md:text-[54px]">Arus is piloting with partners.</h2>
          <p className="mt-4 text-mist">Tell us your corridor and volume.</p>
          <a href={CONTACT} className="mt-8 inline-flex items-center gap-2 rounded-md bg-blue px-5 py-3 text-white transition-colors hover:bg-blue-hi">
            Book a demo <ArrowRight className="size-4" />
          </a>
        </div>
      </Frame>

      <footer className="bg-blue px-4 pt-14 pb-6 text-white md:px-10">
        <div className="mx-auto max-w-[1280px]">
          <div className="flex flex-col justify-between gap-6 text-[15px] md:flex-row">
            <a href={CONTACT} className="hover:underline">corporate@arus.finance</a>
            <div className="flex gap-8 text-white/80">
              <a href="#products" className="hover:text-white">Products</a>
              <a href="#use-cases" className="hover:text-white">Use cases</a>
              <a href="#compliance" className="hover:text-white">Compliance</a>
            </div>
          </div>
          <p className="mt-10 font-display text-[28vw] leading-[0.8] tracking-[-0.08em] md:text-[22vw]">arus</p>
          <p className="mt-6 text-sm text-white/70">© 2026 Arus</p>
        </div>
      </footer>
    </div>
  );
}
