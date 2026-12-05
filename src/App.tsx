import { ArrowRight } from "lucide-react";
import { CONTACT, Hero } from "./Hero";
import { ConvertArt, PayoutArt, RouteArt } from "./components/art";
import { B2BFlow, BulkFlow, RemitFlow, TreasuryFlow } from "./components/flows";
import { Reveal, River, useParallax } from "./components/motion-bits";
import { motion } from "motion/react";
import { PipelineArt } from "./components/current";
import { CorridorMap } from "./components/corridor-map";
import { CoinButton, Stamp, Sticker } from "./components/fun";
import { AnyDayIcon, BetweenIcon, KycIcon, LicenseIcon, NoPrefundIcon, OneCostIcon } from "./components/icons";

const products = [
  { art: ConvertArt, title: "Convert", body: "Sell crypto assets such as USDT for rupiah at licensed exchanges, at a rate you see before you confirm." },
  { art: PayoutArt, title: "Payout", body: "Licensed payment providers deliver rupiah or local currency to bank accounts and e-wallets, one recipient or thousands in a batch." },
  { art: RouteArt, title: "Route", body: "ARUS compares quotes from partner exchanges and corridors.", soon: true },
];

const uses = [
  { art: RemitFlow, title: "Cross-border transfers", body: "Money arrives in the recipient's local currency." },
  { art: B2BFlow, title: "B2B payments", body: "Pay suppliers in rupiah, funded by selling crypto at a licensed exchange." },
  { art: BulkFlow, title: "Bulk disbursement", body: "Pay many recipients at once, in one batch." },
  { art: TreasuryFlow, title: "Treasury rebalancing", body: "Top up overseas accounts when you need to, not weekly." },
];

const why = [
  { icon: NoPrefundIcon, title: "No prefunding", body: "No capital parked in the destination country waiting for transfers." },
  { icon: AnyDayIcon, title: "Minutes, any day", body: "Transfers do not wait for bank cut-off times or weekends." },
  { icon: OneCostIcon, title: "One total cost", body: "Rate and fees shown as one number before you transact." },
];

const compliance = [
  { icon: LicenseIcon, title: "Licensed exchanges", body: "Crypto is sold only at licensed exchanges." },
  { icon: KycIcon, title: "KYC and KYB", body: "Every customer is verified by our licensed partners before the first transaction." },
  { icon: BetweenIcon, title: "No funds held", body: "ARUS is the software between partners. It never holds customer funds." },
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
      <h2 className="font-display text-[42px] leading-[1] tracking-[-0.03em] lg:text-[55px]">{title}</h2>
      <p className="leading-[1.618] text-mist">{sub}</p>
    </div>
  );
}

export default function App() {
  const giant = useParallax(21);
  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1348px] items-center justify-between px-[13px] md:px-[34px]">
          <a href="#" aria-label="ARUS home"><img src="/brand/arus-wordmark-colour.svg" alt="ARUS" className="h-[20px] w-auto" /></a>
          <nav className="hidden gap-[34px] text-[15px] md:flex">
            <a href="#products" className="hover:text-blue">Products</a>
            <a href="#how" className="hover:text-blue">How it works</a>
            <a href="#use-cases" className="hover:text-blue">Use cases</a>
            <a href="#compliance" className="hover:text-blue">Compliance</a>
          </nav>
          <div className="flex items-center gap-[13px] md:gap-[21px]">
            <a href="/demo" className="text-[15px] text-blue hover:text-blue-hi">Coba demo</a>
            <a href={CONTACT} className="rounded-md bg-blue px-[13px] py-2 text-[15px] text-white transition-colors hover:bg-blue-hi md:px-[21px]">Book a demo</a>
          </div>
        </div>
      </header>

      <Hero />

      <Frame id="products">
        <Split title="Our products" sub="One integration, from crypto asset to bank account." />
        <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3">
          <Reveal className="group flex flex-col bg-white p-[21px] md:col-span-2 md:p-[34px]">
            <div className="mb-[21px] h-[144px] md:h-[233px]"><ConvertArt /></div>
            <h3 className="font-display text-[34px] tracking-[-0.025em]">{products[0].title}</h3>
            <p className="mt-[13px] max-w-[46ch] text-[15px] leading-[1.618] text-mist">{products[0].body}</p>
          </Reveal>
          <Reveal delay={0.13} className="group flex flex-col bg-blue p-[21px] text-white md:row-span-2 md:p-[34px]">
            <div className="mb-[21px] min-h-[144px] flex-1 [&_svg]:text-white"><PayoutArt /></div>
            <h3 className="font-display text-[34px] tracking-[-0.025em]">{products[1].title}</h3>
            <p className="mt-[13px] text-[15px] leading-[1.618] text-white/75">{products[1].body}</p>
          </Reveal>
          <Reveal delay={0.26} className="group relative flex flex-col items-start gap-[21px] bg-white p-[21px] md:col-span-2 md:flex-row md:items-center md:p-[34px]">
            <div className="aspect-[1.618/1] w-[200px] shrink-0"><RouteArt /></div>
            <div>
              <h3 className="font-display text-[34px] tracking-[-0.025em]">{products[2].title}</h3>
              <p className="mt-[13px] max-w-[46ch] text-[15px] leading-[1.618] text-mist">{products[2].body}</p>
            </div>
            <Sticker className="absolute top-[21px] right-[21px]">Coming soon</Sticker>
          </Reveal>
        </div>
      </Frame>

      <Frame id="how" className="grid-bg">
        <div className="mx-auto mb-[34px] max-w-[618px] text-center md:mb-[55px]">
          <h2 className="font-display text-[42px] leading-[1] tracking-[-0.03em] lg:text-[55px]">Crypto as a transaction tool, not a payment.</h2>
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

      <Frame id="map">
        <Split title="Across borders, without prefunding." sub="The same payout to the same recipient. One way needs capital waiting abroad. The other does not." />
        <CorridorMap />
      </Frame>

      <Frame id="use-cases">
        <Split title="Built for money that has to cross borders." sub="From a single transfer to high-volume flows." />
        <div className="grid grid-flow-dense gap-[13px] sm:grid-cols-2 lg:grid-cols-4">
          {uses.map(({ art: Art, title, body }, i) => {
            const big = i === 2, wide = i === 0;
            return (
              <Reveal
                key={title}
                delay={i * 0.08}
                className={`group flex flex-col rounded-lg border p-[21px] transition-[translate,border-color] duration-300 hover:-translate-y-[8px] ${big ? "order-first border-blue bg-blue text-white sm:col-span-2 lg:row-span-2 lg:p-[34px]" : "border-line bg-white hover:border-blue"} ${wide ? "lg:col-span-2" : ""}`}
              >
                <div className={big ? "min-h-[233px] flex-1 text-white" : wide ? "h-[144px] text-blue" : "aspect-[1.618/1] text-blue"}><Art /></div>
                <div className={`mt-[21px] border-t pt-[21px] ${big ? "border-white/25" : "border-line"}`}>
                  <h3 className={`font-display tracking-[-0.03em] ${big ? "text-[34px]" : "text-[21px]"}`}>{title}</h3>
                  <p className={`mt-2 text-sm leading-[1.618] ${big ? "text-white/75" : "text-mist"}`}>{body}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Frame>

      <Frame className="grid-white [&>div]:border-x-transparent">
        <div className="mb-[34px] grid gap-[13px] text-white md:mb-[55px] md:grid-cols-[1.618fr_1fr] md:items-end md:gap-[55px]">
          <h2 className="font-display text-[42px] leading-[1] tracking-[-0.03em] lg:text-[55px]">Why ARUS.</h2>
        </div>
        <div className="grid gap-[13px] md:grid-cols-3 md:gap-[21px]">
          {why.map(({ icon: Icon, title: t, body: b }, i) => (
            <Reveal key={t} delay={i * 0.13} className="flex h-full flex-col rounded-lg bg-white p-[21px] shadow-[0_21px_55px_-34px_rgba(10,37,64,0.55)] md:p-[34px]">
              <div className="mb-[21px]"><Icon /></div>
              <h3 className="font-display text-[26px] tracking-[-0.03em] lg:text-[34px]">{t}</h3>
              <p className="mt-[13px] leading-[1.618] text-mist">{b}</p>
            </Reveal>
          ))}
        </div>
      </Frame>

      <Frame id="compliance" className="grid-bg">
        <Split title="Built on licensed partners." sub="Regulated steps stay with the licensed institutions that run them." />
        <div className="relative">
        <Stamp className="absolute -top-[55px] right-[8px] z-10 md:-top-[34px] md:-right-[34px]" />
        <div className="grid border border-line bg-white md:grid-cols-3">
          {compliance.map(({ icon: Icon, ...c }) => (
            <div key={c.title} className="border-line p-[21px] not-last:border-b md:p-[34px] md:not-last:border-r md:not-last:border-b-0">
              <div className="mb-[21px]"><Icon /></div>
              <h3 className="font-display text-[21px] tracking-[-0.03em]">{c.title}</h3>
              <p className="mt-2 text-sm leading-[1.618] text-mist">{c.body}</p>
            </div>
          ))}
        </div>
        </div>
      </Frame>

      <River count={8} />

      <Frame>
        <div className="text-center">
          <h2 className="mx-auto max-w-[16ch] font-display text-[42px] leading-[1] tracking-[-0.03em] lg:text-[68px]">ARUS is piloting with partners.</h2>
          <p className="mt-[21px] text-mist">Tell us your corridor and volume.</p>
          <CoinButton href={CONTACT} className="mt-[34px]">Book a demo <ArrowRight className="size-4" /></CoinButton>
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
          <div ref={giant.ref} className="py-[13px]"><motion.img style={{ y: giant.y }} src="/brand/arus-wordmark-white.svg" alt="ARUS" className="mt-[34px] w-full" /></div>
          <p className="relative mt-[34px] max-w-[72ch] text-sm leading-[1.5] text-white/70">ARUS is not a bank, payment service provider or digital asset trader. Regulated services are provided by our licensed partners.</p>
          <p className="mt-[13px] text-sm text-white/50">© 2026 ARUS</p>
        </div>
      </footer>
    </div>
  );
}
