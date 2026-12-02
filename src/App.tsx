import { CONTACT, Hero } from "./Hero";

const steps = [
  { n: "01", title: "Convert", body: "Your crypto assets, such as USDT, are sold for rupiah at a licensed exchange, at a rate you see before you confirm." },
  { n: "02", title: "Pay out", body: "Rupiah or local currency lands in the recipient's bank account or e-wallet. One recipient or thousands in a batch." },
  { n: "03", title: "Route", body: "Arus picks the cheapest path across exchanges, assets, and corridors.", soon: true },
];

const uses = [
  { title: "Cross-border remittance", body: "Money arrives in the recipient's local currency." },
  { title: "B2B payments", body: "Pay suppliers and partners from your company's crypto assets." },
  { title: "Bulk disbursement", body: "Pay many recipients at once, in one batch." },
  { title: "Treasury rebalancing", body: "Top up overseas accounts hourly instead of weekly." },
];

const why = [
  { title: "No prefunding", body: "No capital parked in the destination country waiting for transfers." },
  { title: "Minutes, any day", body: "Settlement does not wait for bank cut-off times or weekends." },
  { title: "One total cost", body: "Rate and fees shown as one number before you transact." },
];

function Label({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-xs tracking-[0.14em] text-sky uppercase">{children}</p>;
}

export default function App() {
  return (
    <div className="min-h-screen bg-ink text-paper">
      <header className="absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4">
          <a href="#" className="text-xl font-semibold tracking-tight">arus</a>
          <nav className="hidden gap-8 text-sm text-mist md:flex">
            <a href="#how" className="hover:text-paper">How it works</a>
            <a href="#use-cases" className="hover:text-paper">Use cases</a>
            <a href="#compliance" className="hover:text-paper">Compliance</a>
          </nav>
          <a href={CONTACT} className="text-sm font-medium text-paper underline decoration-line underline-offset-4 hover:decoration-paper">
            Book a demo
          </a>
        </div>
      </header>

      <Hero />

      <section id="how" className="border-t border-line px-4 py-24 md:py-32">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[1fr_2fr]">
          <div>
            <Label>How it works</Label>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">From asset to account in one flow.</h2>
          </div>
          <ol>
            {steps.map((s) => (
              <li key={s.n} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-line py-7 first:border-t-0 first:pt-0">
                <span className="font-mono text-sm text-sky">{s.n}</span>
                <div>
                  <h3 className="text-xl font-semibold">
                    {s.title}
                    {s.soon && <span className="ml-3 font-mono text-xs font-normal tracking-[0.1em] text-mist uppercase">Coming soon</span>}
                  </h3>
                  <p className="mt-2 max-w-[56ch] text-mist">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="use-cases" className="border-t border-line px-4 py-24 md:py-32">
        <div className="mx-auto max-w-6xl">
          <Label>Use cases</Label>
          <h2 className="mt-4 max-w-[20ch] text-3xl font-semibold tracking-tight md:text-4xl">Built for money that has to cross borders.</h2>
          <dl className="mt-14 grid gap-x-12 gap-y-10 sm:grid-cols-2">
            {uses.map((u) => (
              <div key={u.title} className="border-l-2 border-blue pl-5">
                <dt className="text-lg font-semibold">{u.title}</dt>
                <dd className="mt-1 text-mist">{u.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-line bg-deep px-4 py-24 md:py-32">
        <div className="mx-auto max-w-6xl">
          <Label>Why Arus</Label>
          <div className="mt-10 grid gap-12 md:grid-cols-3">
            {why.map((w) => (
              <div key={w.title}>
                <h3 className="text-2xl font-semibold tracking-tight md:text-3xl">{w.title}</h3>
                <p className="mt-3 text-mist">{w.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="compliance" className="border-t border-line px-4 py-24 md:py-32">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[1fr_2fr]">
          <div>
            <Label>Compliance</Label>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">Licensed rails only.</h2>
          </div>
          <ul className="space-y-5 text-lg text-mist">
            <li><span className="font-semibold text-paper">Licensed exchanges.</span> Every conversion runs through a licensed exchange.</li>
            <li><span className="font-semibold text-paper">KYC and KYB.</span> Every customer is verified before the first transaction.</li>
            <li><span className="font-semibold text-paper">Local currency out.</span> Recipients receive local currency and never handle crypto.</li>
          </ul>
        </div>
      </section>

      <section className="border-t border-line px-4 py-24 md:py-32">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div>
            <h2 className="max-w-[18ch] text-4xl font-semibold tracking-tight md:text-5xl">Arus is piloting with partners.</h2>
            <p className="mt-4 text-mist">Tell us your corridor and volume.</p>
          </div>
          <a href={CONTACT} className="rounded-md bg-blue px-5 py-3 font-medium text-white transition-colors hover:bg-blue-hi">
            Book a demo
          </a>
        </div>
      </section>

      <footer className="border-t border-line px-4 py-8 text-sm text-mist">
        <div className="mx-auto flex max-w-6xl justify-between">
          <span>© 2026 Arus</span>
          <a href={CONTACT} className="hover:text-paper">corporate@arus.finance</a>
        </div>
      </footer>
    </div>
  );
}
