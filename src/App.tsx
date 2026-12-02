import { ArrowRight } from "lucide-react";
import { CONTACT, Hero } from "./Hero";
import { ConvertArt, PayoutArt, RouteArt } from "./components/art";
import { B2BFlow, BulkFlow, RemitFlow, TreasuryFlow } from "./components/flows";
import { Reveal, River, useParallax } from "./components/motion-bits";
import { motion } from "motion/react";
import { PipelineArt } from "./components/current";
import { AnyDayIcon, KycIcon, LicenseIcon, LocalCurrencyIcon, NoPrefundIcon, OneCostIcon } from "./components/icons";

const products = [
  { art: ConvertArt, title: "Convert", body: "Sell crypto assets such as USDT for rupiah at licensed exchanges, at a rate you see before you confirm." },
  { art: PayoutArt, title: "Payout", body: "Deliver rupiah or local currency to bank accounts and e-wallets, one recipient or thousands in a batch." },
  { art: RouteArt, title: "Route", body: "Arus picks the cheapest path across exchanges, assets, and corridors.", soon: true },
];

const uses = [
  { art: RemitFlow, title: "Cross-border remittance", body: "Money arrives in the recipient's local currency." },
  { art: B2BFlow, title: "B2B payments", body: "Pay suppliers and partners from your company's crypto assets." },
  { art: BulkFlow, title: "Bulk disbursement", body: "Pay many recipients at once, in one batch." },
  { art: TreasuryFlow, title: "Treasury rebalancing", body: "Top up overseas accounts hourly instead of weekly." },
];

const why = [
  { icon: NoPrefundIcon, title: "No prefunding", body: "No capital parked in the destination country waiting for transfers." },
  { icon: AnyDayIcon, title: "Minutes, any day", body: "Settlement does not wait for bank cut-off times or weekends." },
  { icon: OneCostIcon, title: "One total cost", body: "Rate and fees shown as one number before you transact." },
];

const compliance = [
  { icon: LicenseIcon, title: "Licensed exchanges", body: "Every conversion runs through a licensed exchange." },
  { icon: KycIcon, title: "KYC and KYB", body: "Every customer is verified before the first transaction." },
  { icon: LocalCurrencyIcon, title: "Local currency out", body: "Recipients receive local currency and never handle crypto." },
];

function Frame({ children, className = "", id }: { children: React.ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`border-b border-line px-[13px] md:px-[34px] ${className}`}>
      <div className="mx-auto max-w-[1280px] border-x border-line px-[21px] py-[55px] md:px-[55px] md:py-[89px]">{children}</div>
    </section>
  );
}

function Split({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-[34px] grid gap-[13px] md:mb-[55px] md:grid-cols-[1.618fr_1fr] md:items-end md:gap-[55px]">
      <h2 className="font-display text-[42px] leading-[1] tracking-[-0.05em] lg:text-[55px]">{title}</h2>
      <p className="leading-[1.618] text-mist">{sub}</p>
    </div>
  );
}

export default function App() {
  const giant = useParallax(55);
  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1348px] items-center justify-between px-[13px] md:px-[34px]">
          <a href="#" className="flex items-center gap-2 font-display text-[26px] tracking-[-0.04em] text-blue">
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true"><path d="M2 8c3.5-3.5 6.5 3.5 10 0s6.5 3.5 10 0M2 16c3.5-3.5 6.5 3.5 10 0s6.5 3.5 10 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            arus
          </a>
          <nav className="hidden gap-[34px] text-[15px] md:flex">
            <a href="#products" className="hover:text-blue">Products</a>
            <a href="#how" className="hover:text-blue">How it works</a>
            <a href="#use-cases" className="hover:text-blue">Use cases</a>
            <a href="#compliance" className="hover:text-blue">Compliance</a>
          </nav>
          <a href={CONTACT} className="rounded-md bg-blue px-[13px] py-2 text-[15px] text-white transition-colors hover:bg-blue-hi md:px-[21px]">Book a demo</a>
        </div>
      </header>

      <Hero />

      <River />

      <Frame id="products">
        <Split title="Our products" sub="One layer from crypto asset to bank account. Convert, deliver, and route money without parking capital abroad." />
        <div className="grid border border-line md:grid-cols-3">
          {products.map(({ art: Art, title, body, soon }, i) => (
            <Reveal key={title} delay={i * 0.13} className="flex flex-col border-line bg-white p-[21px] not-last:border-b md:p-[34px] md:not-last:border-r md:not-last:border-b-0">
              <div className="mb-[34px] aspect-[1.618/1]"><Art /></div>
              <h3 className="font-display text-[26px] tracking-[-0.04em]">
                {title}
                {soon && <span className="ml-3 align-middle font-mono text-[11px] tracking-[0.1em] text-mist uppercase">Coming soon</span>}
              </h3>
              <p className="mt-[13px] text-[15px] leading-[1.618] text-mist">{body}</p>
            </Reveal>
          ))}
        </div>
      </Frame>

      <Frame id="how" className="grid-bg">
        <div className="mx-auto mb-[34px] max-w-[618px] text-center md:mb-[55px]">
          <h2 className="font-display text-[42px] leading-[1] tracking-[-0.05em] lg:text-[55px]">Crypto as a transaction tool, not a payment.</h2>
          <p className="mt-[21px] leading-[1.618] text-mist">Your crypto assets never reach the recipient. They are sold at a licensed exchange, and only local currency moves on.</p>
        </div>
        <Reveal className="rounded-lg border border-line bg-white p-[13px] md:p-[34px]">
          <PipelineArt />
          <div className="mt-[13px] grid grid-cols-3 text-center font-mono text-[11px] tracking-[0.1em] text-mist uppercase md:text-xs">
            <span>Crypto assets</span>
            <span className="text-blue">Licensed exchange</span>
            <span>Local currency</span>
          </div>
        </Reveal>
      </Frame>

      <Frame id="use-cases">
        <Split title="Built for money that has to cross borders." sub="From a single transfer to high-volume flows." />
        <div className="grid gap-[13px] sm:grid-cols-2 lg:grid-cols-4">
          {uses.map(({ art: Art, title, body }, i) => (
            <Reveal key={title} delay={i * 0.08} className="flex flex-col rounded-lg border border-line bg-white p-[21px] transition-[transform,border-color] duration-300 hover:-translate-y-[8px] hover:border-blue">
              <div className="aspect-[1.618/1] text-blue"><Art /></div>
              <div className="mt-[21px] border-t border-line pt-[21px]">
                <h3 className="font-display text-[21px] tracking-[-0.03em]">{title}</h3>
                <p className="mt-2 text-sm leading-[1.618] text-mist">{body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Frame>

      <Frame>
        <div className="grid gap-[55px] md:grid-cols-3 md:gap-[34px]">
          {why.map(({ icon: Icon, title: t, body: b }, i) => (
            <Reveal key={t} delay={i * 0.13} className="border-t border-ink pt-[34px]">
              <div className="mb-[21px]"><Icon /></div>
              <h3 className="font-display text-[26px] tracking-[-0.05em] lg:text-[34px]">{t}</h3>
              <p className="mt-[13px] leading-[1.618] text-mist">{b}</p>
            </Reveal>
          ))}
        </div>
      </Frame>

      <Frame id="compliance" className="grid-bg">
        <Split title="Licensed rails, built in." sub="Compliance is part of the route, not an afterthought." />
        <div className="grid border border-line bg-white md:grid-cols-3">
          {compliance.map(({ icon: Icon, ...c }) => (
            <div key={c.title} className="border-line p-[21px] not-last:border-b md:p-[34px] md:not-last:border-r md:not-last:border-b-0">
              <div className="mb-[21px]"><Icon /></div>
              <h3 className="font-display text-[21px] tracking-[-0.03em]">{c.title}</h3>
              <p className="mt-2 text-sm leading-[1.618] text-mist">{c.body}</p>
            </div>
          ))}
        </div>
      </Frame>

      <River count={8} />

      <Frame>
        <div className="text-center">
          <h2 className="mx-auto max-w-[16ch] font-display text-[42px] leading-[1] tracking-[-0.05em] lg:text-[68px]">Arus is piloting with partners.</h2>
          <p className="mt-[21px] text-mist">Tell us your corridor and volume.</p>
          <a href={CONTACT} className="mt-[34px] inline-flex items-center gap-2 rounded-md bg-blue px-[21px] py-[13px] text-white transition-colors hover:bg-blue-hi">
            Book a demo <ArrowRight className="size-4" />
          </a>
        </div>
      </Frame>

      <footer className="bg-blue px-[13px] pt-[55px] pb-[21px] text-white md:px-[34px]">
        <div className="mx-auto max-w-[1280px]">
          <div className="flex flex-col justify-between gap-[21px] text-[15px] md:flex-row">
            <a href={CONTACT} className="hover:underline">corporate@arus.finance</a>
            <div className="flex gap-[34px] text-white/80">
              <a href="#products" className="hover:text-white">Products</a>
              <a href="#use-cases" className="hover:text-white">Use cases</a>
              <a href="#compliance" className="hover:text-white">Compliance</a>
            </div>
          </div>
          <div ref={giant.ref} className="overflow-hidden pb-[21px]"><motion.p style={{ y: giant.y }} className="mt-[34px] font-display text-[28vw] leading-[0.8] tracking-[-0.08em] md:text-[22vw]">arus</motion.p></div>
          <p className="relative mt-[34px] text-sm text-white/70">© 2026 Arus</p>
        </div>
      </footer>
    </div>
  );
}
