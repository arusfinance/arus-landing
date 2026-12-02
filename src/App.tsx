import { motion } from "motion/react";
import { ArrowRight, ArrowRightLeft, Building2, Clock, Landmark, Layers, Receipt, Route, Send, ShieldCheck, Users, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { CONTACT, Hero } from "./Hero";

const GRADIENT = "bg-gradient-to-br from-[#FA93FA] via-[#C967E8] to-[#983AD6]";

const products: { icon: LucideIcon; title: string; body: string; soon?: boolean }[] = [
  { icon: ArrowRightLeft, title: "Convert", body: "Turn crypto assets such as USDT into rupiah at licensed exchanges, at transparent rates." },
  { icon: Send, title: "Payout", body: "Deliver to bank accounts and e-wallets, one recipient or thousands at once." },
  { icon: Route, title: "Route", body: "Arus picks the cheapest path for every transaction, across exchanges, assets, and corridors.", soon: true },
];

const uses: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Send, title: "Cross-border remittance", body: "Money arrives in the recipient's local currency." },
  { icon: Building2, title: "B2B payments", body: "Pay suppliers and partners from your company's crypto assets." },
  { icon: Users, title: "Bulk disbursement", body: "Pay many recipients at once, in one batch." },
  { icon: Landmark, title: "Treasury rebalancing", body: "Top up overseas accounts hourly, not weekly." },
];

const why: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Wallet, title: "No prefunding", body: "No capital parked in the destination country." },
  { icon: Clock, title: "Fast", body: "Settles in minutes, any time, not on bank schedules." },
  { icon: Receipt, title: "Clear fees", body: "Total cost shown upfront, before you transact." },
];

const rails: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Layers, title: "Licensed exchanges", body: "Every conversion runs through licensed exchanges." },
  { icon: ShieldCheck, title: "KYC and KYB", body: "Every customer is verified before transacting." },
  { icon: Wallet, title: "Local currency only", body: "Recipients receive local currency. They never touch crypto." },
];

const inView = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6, ease: [0.2, 0.7, 0.2, 1] as const },
};

function Heading({ eyebrow, title, sub }: { eyebrow: string; title: string; sub: string }) {
  return (
    <motion.div {...inView} className="mx-auto mb-14 max-w-2xl text-center">
      <p className="mb-4 text-sm font-medium tracking-wide text-[#C967E8]">{eyebrow}</p>
      <h2 className="bg-gradient-to-br from-white to-white/60 bg-clip-text text-4xl font-semibold tracking-tight text-transparent md:text-5xl">{title}</h2>
      <p className="mt-4 text-white/60 md:text-lg">{sub}</p>
    </motion.div>
  );
}

function Card({ icon: Icon, title, body, soon, i }: { icon: LucideIcon; title: string; body: string; soon?: boolean; i: number }) {
  return (
    <motion.div
      {...inView}
      transition={{ ...inView.transition, delay: i * 0.08 }}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[rgba(28,27,36,0.35)] p-7 backdrop-blur-md transition-colors hover:border-[#C967E8]/40"
    >
      <div className="pointer-events-none absolute -top-24 -right-24 size-48 rounded-full bg-[#C967E8]/10 blur-3xl transition-opacity group-hover:opacity-100 md:opacity-0" />
      <div className={`mb-6 flex size-11 items-center justify-center rounded-xl ${GRADIENT} shadow-[0_0_20px_rgba(201,103,232,0.35)]`}>
        <Icon className="size-5 text-white" />
      </div>
      <h3 className="mb-2 flex items-center gap-2 text-lg font-semibold">
        {title}
        {soon && <span className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-medium text-white/60">Coming soon</span>}
      </h3>
      <p className="text-white/60">{body}</p>
    </motion.div>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-[#010101] font-sans">
      <header className="fixed inset-x-0 top-0 z-50 px-4">
        <div className="mx-auto mt-4 flex max-w-6xl items-center justify-between rounded-full border border-white/10 bg-[rgba(28,27,36,0.35)] py-2 pr-2 pl-5 backdrop-blur-xl">
          <a href="#" className="flex items-center gap-2 text-lg font-semibold">
            <span className={`size-6 rounded-md ${GRADIENT}`} />
            Arus
          </a>
          <nav className="hidden gap-8 text-sm text-white/70 md:flex">
            <a href="#products" className="hover:text-white">Products</a>
            <a href="#use-cases" className="hover:text-white">Use cases</a>
            <a href="#why" className="hover:text-white">Why Arus</a>
          </nav>
          <a href={CONTACT} className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black">Book a demo</a>
        </div>
      </header>

      <Hero />

      <section id="products" className="px-4 py-28">
        <div className="mx-auto max-w-6xl">
          <Heading eyebrow="Products" title="One layer, from asset to account." sub="Convert, deliver, and route money without parking capital abroad." />
          <div className="grid gap-5 md:grid-cols-3">
            {products.map((p, i) => <Card key={p.title} {...p} i={i} />)}
          </div>
        </div>
      </section>

      <section id="use-cases" className="px-4 py-28">
        <div className="mx-auto max-w-6xl">
          <Heading eyebrow="Use cases" title="Built for money that moves." sub="From a single transfer to high-volume flows." />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {uses.map((u, i) => <Card key={u.title} {...u} i={i} />)}
          </div>
        </div>
      </section>

      <section id="why" className="px-4 py-28">
        <div className="mx-auto max-w-6xl">
          <Heading eyebrow="Why Arus" title="Crypto as a transaction tool." sub="The value of crypto rails, without the complexity." />
          <div className="grid gap-5 md:grid-cols-3">
            {why.map((w, i) => <Card key={w.title} {...w} i={i} />)}
          </div>
        </div>
      </section>

      <section className="px-4 py-28">
        <div className="mx-auto max-w-6xl">
          <Heading eyebrow="Compliance" title="Built on licensed rails." sub="Compliance is part of the route, not an afterthought." />
          <div className="grid gap-5 md:grid-cols-3">
            {rails.map((r, i) => <Card key={r.title} {...r} i={i} />)}
          </div>
        </div>
      </section>

      <section className="px-4 pt-16 pb-28">
        <motion.div
          {...inView}
          className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-[rgba(28,27,36,0.35)] px-6 py-20 text-center backdrop-blur-md"
        >
          <div className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[600px] -translate-x-1/2 rounded-full bg-[#983AD6]/30 blur-3xl" />
          <h2 className="relative bg-gradient-to-br from-white via-white to-[#C967E8] bg-clip-text text-4xl font-semibold tracking-tight text-transparent md:text-6xl">See Arus in motion.</h2>
          <p className="relative mt-4 text-white/70 md:text-lg">Arus is being piloted with partners.</p>
          <div className="relative mt-10 inline-block rounded-full border border-white/10 bg-white/5 p-1.5 backdrop-blur-md">
            <a href={CONTACT} className="group inline-flex items-center gap-3 rounded-full bg-white py-2 pr-2 pl-6 font-medium text-black">
              Book a demo
              <span className={`flex size-9 items-center justify-center rounded-full ${GRADIENT}`}>
                <ArrowRight className="size-4 text-white transition-transform group-hover:translate-x-0.5" />
              </span>
            </a>
          </div>
        </motion.div>
      </section>

      <footer className="border-t border-white/5 px-4 py-8 text-sm text-white/50">
        <div className="mx-auto flex max-w-6xl justify-between">
          <span>© 2026 Arus</span>
          <span>arus.finance</span>
        </div>
      </footer>
    </div>
  );
}
