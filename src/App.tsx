import { CONTACT, Fade, Heading, Section, ThroughLine, Wordmark } from "./components/brand";

const points = [
  { title: "Connect once", body: "One integration, designed to reach many counterparties." },
  { title: "See every step", body: "A shared status and record for both sides." },
  { title: "Keep your own role", body: "Your licence, customers and funds stay with you." },
];

const rows = [
  { ref: "HX-204815", from: "Partner A", to: "Partner B", status: "Completed", time: "14:02:07" },
  { ref: "HX-204814", from: "Partner A", to: "Partner C", status: "In progress", time: "14:01:55" },
  { ref: "HX-204813", from: "Partner D", to: "Partner B", status: "Needs attention", time: "14:01:12" },
  { ref: "HX-204812", from: "Partner A", to: "Partner B", status: "Completed", time: "14:00:48" },
  { ref: "HX-204811", from: "Partner D", to: "Partner C", status: "Failed", time: "13:59:30" },
];

const statusColour: Record<string, string> = {
  Completed: "bg-moss",
  "In progress": "bg-steel",
  "Needs attention": "bg-amber",
  Failed: "bg-brick",
};

const steps = [
  { label: "01 Context", body: "The trader starts a session with a reference. ARUS carries the context to the payment provider." },
  { label: "02 Consent", body: "The customer gives consent at each institution. ARUS records each consent once." },
  { label: "03 Status", body: "Each institution settles in its own system. ARUS shows both sides the status." },
  { label: "04 Record", body: "The handover closes with one record that both sides can read." },
];

const does = [
  "Carries context, consent, status and records between licensed institutions.",
  "Gives each partner one integration to reach many counterparties.",
  "Leaves a record of every step that both sides can read.",
];

const doesNot = [
  "Hold or move funds or digital assets.",
  "Perform regulated activities. Each partner keeps its own licence.",
  "Take over a partner's customers or speak in a partner's name.",
];

const REQUIRED = "ARUS is not a bank, payment service provider or digital asset trader. Regulated services are provided by the licensed institutions named in each service.";

function Button({ href, children, ghost = false }: { href: string; children: React.ReactNode; ghost?: boolean }) {
  return (
    <a
      href={href}
      className={`inline-block px-5 py-3 text-[15px] font-medium transition-colors ${ghost ? "border border-ink/40 text-ink hover:border-ink" : "bg-ink text-paper hover:bg-ink-2"}`}
    >
      {children}
    </a>
  );
}

function Fields({ left, right, middle, className = "" }: { left: string; right: string; middle?: string; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <div className="h-full px-4 md:px-8"><div className="mx-auto grid h-full max-w-[1200px] grid-cols-[1fr_40px_1fr] md:grid-cols-[1fr_72px_1fr]">
        <Fade className="bg-ink p-4 md:p-6"><p className="label text-sky">{left}</p></Fade>
        <div className="relative">
          {middle && <p className="label absolute inset-x-0 bottom-3 text-center text-tosca-deep">{middle}</p>}
        </div>
        <Fade delay={0.15} className="bg-ink p-4 md:p-6"><p className="label text-sky">{right}</p></Fade>
      </div></div>
      <ThroughLine className="top-[60%]" delay={0.3} />
    </div>
  );
}

export default function App() {
  return (
    <div className="min-h-screen font-sans">
      <header className="fixed inset-x-0 top-0 z-30 bg-paper/95 backdrop-blur">
        <div className="px-4 md:px-8"><div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between">
          <a href="#" aria-label="ARUS home"><Wordmark className="h-[20px] w-auto" /></a>
          <nav className="hidden gap-8 text-[15px] md:flex">
            <a href="#services" className="hover:text-blue">Services</a>
            <a href="#how" className="hover:text-blue">How it works</a>
            <a href="#company" className="hover:text-blue">Company</a>
          </nav>
          <a href={CONTACT} className="bg-ink px-4 py-2 text-[15px] font-medium text-paper hover:bg-ink-2">Talk to us</a>
        </div></div>
        <div className="h-px bg-stone" />
      </header>

      <section className="relative pt-16">
        <div className="px-4 md:px-8"><div className="mx-auto max-w-[1200px] pt-16 pb-12 md:pt-24 md:pb-16">
          <Fade>
            <h1 className="max-w-[14ch] text-[42px] leading-[1.05] font-semibold tracking-[-0.03em] md:text-[70px] md:leading-[74px]">
              Work between institutions, without a break.
            </h1>
          </Fade>
          <div className="mt-8 grid gap-8 md:grid-cols-12 md:items-end">
            <Fade delay={0.1} className="md:col-span-7">
              <p className="max-w-[52ch] text-[18px] leading-[1.5] text-slate md:text-[20px]">
                ARUS provides technology and data processing services that keep a process continuous when it crosses from one licensed institution to another. We do not hold or move funds or assets.
              </p>
            </Fade>
            <Fade delay={0.2} className="flex flex-wrap gap-3 md:col-span-5 md:justify-end">
              <Button href={CONTACT}>Talk to us</Button>
              <Button href="#how" ghost>See how it works</Button>
            </Fade>
          </div>
        </div></div>
        <Fields left="Institution A" right="Institution B" middle="ARUS" className="h-[200px] md:h-[300px]" />
        <div className="mx-4 mt-4 md:mx-8"><div className="mx-auto flex max-w-[1200px] justify-between text-[14px] text-slate">
          <span>Work starts here</span>
          <span>and continues here</span>
        </div></div>
      </section>

      <Section className="bg-white">
        <div className="grid gap-8 md:grid-cols-3">
          {points.map((p, i) => (
            <Fade key={p.title} delay={i * 0.1} className="border-t-2 border-ink pt-4">
              <h3 className="text-[22px] font-semibold tracking-[-0.01em]">{p.title}</h3>
              <p className="mt-2 text-[16px] leading-[1.5] text-slate">{p.body}</p>
            </Fade>
          ))}
        </div>
      </Section>

      <Section id="services">
        <Heading label="Services" title="Technology and data, nothing else." sub="Each institution keeps its own role. ARUS keeps the work between them continuous." />
        <div className="grid grid-cols-1 gap-px border border-stone bg-stone md:grid-cols-4">
          <Fade className="flex min-w-0 flex-col bg-ink p-5 text-paper md:col-span-2 md:row-span-2 md:p-8">
            <p className="label text-tosca">Status</p>
            <h3 className="mt-3 text-[28px] font-semibold tracking-[-0.01em] md:text-[34px]">See every step.</h3>
            <p className="mt-2 max-w-[40ch] text-[16px] leading-[1.5] text-paper/80">Both sides read the same status for every handover, as it happens.</p>
            <div className="mt-6 flex-1 overflow-x-auto">
              <table className="w-full text-left font-mono text-[13px] tabular">
                <thead>
                  <tr className="label border-b border-paper/20 text-[11px] text-sky">
                    <th className="py-2 font-normal">Reference</th>
                    <th className="hidden py-2 font-normal sm:table-cell">From</th>
                    <th className="hidden py-2 font-normal sm:table-cell">To</th>
                    <th className="py-2 font-normal">Status</th>
                    <th className="py-2 text-right font-normal">Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.ref} className="border-b border-paper/10">
                      <td className="py-3">{r.ref}</td>
                      <td className="hidden py-3 text-paper/80 sm:table-cell">{r.from}</td>
                      <td className="hidden py-3 text-paper/80 sm:table-cell">{r.to}</td>
                      <td className="py-3"><span className={`mr-2 inline-block size-2 align-middle ${statusColour[r.status]}`} />{r.status}</td>
                      <td className="py-3 text-right text-paper/80">{r.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="label mt-4 text-[11px] text-paper/60">Illustrative data. Not a built product.</p>
          </Fade>
          <Fade delay={0.1} className="bg-white p-5 md:p-8">
            <p className="label text-tosca-deep">Context</p>
            <h3 className="mt-3 text-[22px] font-semibold">Carry the context.</h3>
            <p className="mt-2 text-[15px] leading-[1.5] text-slate">A session carries context from one institution to the next. It carries no funds and no credentials.</p>
          </Fade>
          <Fade delay={0.2} className="bg-white p-5 md:p-8">
            <p className="label text-tosca-deep">Consent</p>
            <h3 className="mt-3 text-[22px] font-semibold">Record consent.</h3>
            <p className="mt-2 text-[15px] leading-[1.5] text-slate">The customer gives consent at each institution. ARUS records it once, for both sides.</p>
          </Fade>
          <Fade delay={0.3} className="bg-paper-2 p-5 md:col-span-2 md:p-8">
            <p className="label text-tosca-deep">Record</p>
            <h3 className="mt-3 text-[22px] font-semibold">Show the record.</h3>
            <p className="mt-2 max-w-[52ch] text-[15px] leading-[1.5] text-slate">Every step leaves a record both sides can read. When two records disagree, both sides see where.</p>
          </Fade>
        </div>
      </Section>

      <section id="how" className="relative scroll-mt-16 bg-white">
        <div className="px-4 pt-16 md:px-8 md:pt-24"><div className="mx-auto max-w-[1200px]">
          <Heading
            label="How it works"
            title="One handover, step by step."
            sub="Example: a customer sells digital assets at a licensed trader and pays from their own account at a licensed payment provider."
          />
        </div></div>
        <Fields left="Licensed trader" right="Licensed payment provider" middle="ARUS" className="h-[160px] md:h-[220px]" />
        <div className="px-4 md:px-8"><div className="mx-auto grid max-w-[1200px] gap-8 pt-12 pb-16 sm:grid-cols-2 md:pb-24 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Fade key={s.label} delay={i * 0.1} className="border-t border-stone pt-4">
              <p className="label text-tosca-deep">{s.label}</p>
              <p className="mt-3 text-[16px] leading-[1.5]">{s.body}</p>
            </Fade>
          ))}
        </div></div>
      </section>

      <Section id="company">
        <Heading label="Company" title="What ARUS does, and what it does not." sub="We say what a thing does and what it does not do." />
        <div className="grid gap-px border border-stone bg-stone md:grid-cols-2">
          <Fade className="bg-white p-5 md:p-8">
            <p className="label text-tosca-deep">ARUS does</p>
            <ul className="mt-4 space-y-3">
              {does.map((d) => <li key={d} className="border-t border-stone pt-3 text-[16px] leading-[1.5]">{d}</li>)}
            </ul>
          </Fade>
          <Fade delay={0.1} className="bg-white p-5 md:p-8">
            <p className="label text-slate">ARUS does not</p>
            <ul className="mt-4 space-y-3">
              {doesNot.map((d) => <li key={d} className="border-t border-stone pt-3 text-[16px] leading-[1.5]">{d}</li>)}
            </ul>
          </Fade>
        </div>
      </Section>

      <section className="bg-ink text-paper">
        <div className="px-4 pt-20 md:px-8 md:pt-28"><div className="mx-auto max-w-[1200px]">
          <p className="max-w-[24ch] font-serif text-[28px] leading-[1.35] md:text-[40px] md:leading-[1.3]">
            A current is not the thing that moves. It is the moving.
          </p>
          <p className="mt-6 max-w-[56ch] font-serif text-[18px] leading-[1.5] text-paper/80">
            We do not hold what passes. We do not own it. We do not decide it. We keep the line unbroken, so each institution can do its own part and the work continues.
          </p>
        </div></div>
        <div className="relative h-[96px] md:h-[128px]"><ThroughLine className="top-1/2" /></div>
        <div className="px-4 pb-16 md:px-8 md:pb-20"><div className="mx-auto max-w-[1200px]">
          <p className="label text-sky">The line continues.</p>
        </div></div>
      </section>

      <Section className="bg-paper">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <h2 className="text-[32px] leading-[1.1] font-semibold tracking-[-0.02em] md:text-[46px] md:leading-[50px]">Talk to us.</h2>
            <p className="mt-4 max-w-[56ch] text-[17px] leading-[1.5] text-slate">
              We work with licensed institutions that need to work with one another. Write to us and we will send a two-page note on how a connection would work for your institution.
            </p>
          </div>
          <div className="md:col-span-4 md:text-right">
            <Button href={CONTACT}>corporate@arus.finance</Button>
          </div>
        </div>
      </Section>

      <footer className="bg-ink px-4 pt-14 pb-8 text-paper md:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
            <Wordmark reversed className="h-[28px] w-auto self-start" />
            <div className="flex gap-8 text-[15px] text-paper/80">
              <a href="#services" className="hover:text-paper">Services</a>
              <a href="#how" className="hover:text-paper">How it works</a>
              <a href="#company" className="hover:text-paper">Company</a>
            </div>
          </div>
          <p className="mt-12 max-w-[72ch] text-[13px] leading-[1.5] text-paper/70">{REQUIRED}</p>
          <p className="label mt-6 text-[11px] text-paper/50">© 2026 ARUS</p>
        </div>
      </footer>
    </div>
  );
}
