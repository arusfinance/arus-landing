import { CONTACT, Fade, Heading, Section, ThroughLine, Wordmark } from "./components/brand";
import { HandoverConsole } from "./components/console";
import { StatusBoard } from "./components/status-board";

const NOTE = "mailto:corporate@arus.finance?subject=Two-page%20note%20on%20an%20ARUS%20connection";

const points = [
  { label: "Connect once", body: "One integration, designed to reach many counterparties." },
  { label: "See every step", body: "A shared status and record for both sides." },
  { label: "Keep your own role", body: "Your licence, customers and funds stay with you." },
];

const steps = [
  { n: "01", label: "Context", body: "The trader starts a session with a reference. ARUS carries the context to the payment provider." },
  { n: "02", label: "Consent", body: "The customer gives consent at each institution. ARUS records each consent once." },
  { n: "03", label: "Status", body: "Each institution settles in its own system. ARUS shows both sides the status." },
  { n: "04", label: "Record", body: "The handover closes with one record that both sides can read." },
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

function Button({ href, children, variant = "ink" }: { href: string; children: React.ReactNode; variant?: "ink" | "ghost" | "paper" }) {
  const look = {
    ink: "bg-ink text-paper hover:bg-ink-2",
    ghost: "border border-ink/30 text-ink hover:border-ink",
    paper: "bg-paper text-ink hover:bg-sky",
  }[variant];
  return <a href={href} className={`inline-block px-5 py-3 text-[15px] font-medium transition-colors ${look}`}>{children}</a>;
}

function Card({ label, title, body, children, className = "", delay = 0 }: { label: string; title: string; body: string; children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <Fade delay={delay} className={`flex min-w-0 flex-col bg-white p-6 md:p-8 ${className}`}>
      <p className="label text-tosca-deep">{label}</p>
      <h3 className="mt-3 text-[20px] font-semibold">{title}</h3>
      <p className="mt-2 text-[15px] leading-[1.5] text-slate">{body}</p>
      <div className="mt-auto pt-6">{children}</div>
    </Fade>
  );
}

function RecordCell({ v, bad = false }: { v: string; bad?: boolean }) {
  return <span className={`block border-t border-stone py-2 ${bad ? "text-amber" : ""}`}>{v}</span>;
}

export default function App() {
  return (
    <div className="min-h-screen font-sans">
      <header className="fixed inset-x-0 top-0 z-30 border-b border-stone bg-paper/95 backdrop-blur">
        <div className="px-4 md:px-8">
          <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between">
            <a href="#" aria-label="ARUS home"><Wordmark className="h-[20px] w-auto" /></a>
            <nav className="hidden gap-8 text-[15px] md:flex">
              <a href="#services" className="hover:text-blue">Services</a>
              <a href="#how" className="hover:text-blue">How it works</a>
              <a href="#company" className="hover:text-blue">Company</a>
            </nav>
            <a href={CONTACT} className="bg-ink px-4 py-2 text-[15px] font-medium text-paper hover:bg-ink-2">Talk to us</a>
          </div>
        </div>
      </header>

      <section className="pt-16">
        <div className="px-4 md:px-8">
          <div className="mx-auto max-w-[1200px] pt-14 pb-12 md:pt-24 md:pb-16">
            <Fade>
              <h1 className="max-w-[16ch] text-[42px] leading-[1.05] font-semibold tracking-[-0.03em] text-balance md:text-[72px] md:leading-[76px]">
                Work between institutions, without a break.
              </h1>
            </Fade>
            <Fade delay={0.1}>
              <p className="mt-6 max-w-[56ch] text-[18px] leading-[1.5] text-slate md:mt-8 md:text-[20px]">
                ARUS provides technology and data processing services that keep a process continuous when it crosses from one licensed institution to another. We do not hold or move funds or assets.
              </p>
            </Fade>
            <Fade delay={0.2} className="mt-8 flex flex-wrap gap-3">
              <Button href={CONTACT}>Talk to us</Button>
              <Button href="#how" variant="ghost">See how it works</Button>
            </Fade>
          </div>
        </div>
        <HandoverConsole left="Licensed trader" right="Licensed payment provider" />
        <div className="px-4 md:px-8">
          <div className="mx-auto mt-14 grid max-w-[1200px] gap-6 border-t border-stone py-10 md:mt-20 md:grid-cols-3 md:gap-8">
            {points.map((p, i) => (
              <Fade key={p.label} delay={i * 0.1}>
                <p className="label text-ink">{p.label}</p>
                <p className="mt-2 text-[15px] leading-[1.5] text-slate">{p.body}</p>
              </Fade>
            ))}
          </div>
        </div>
      </section>

      <Section id="services" className="border-t border-stone">
        <Heading label="Services" title="Technology and data, nothing else." sub="Each institution keeps its own role. ARUS keeps the work between them continuous." />
        <div className="grid grid-cols-1 gap-px border border-stone bg-stone md:grid-cols-4">
          <Fade className="flex min-w-0 flex-col bg-ink p-6 text-paper md:col-span-2 md:row-span-2 md:p-8">
            <p className="label text-tosca">Status</p>
            <h3 className="mt-3 text-[28px] font-semibold tracking-[-0.01em]">See every step.</h3>
            <p className="mt-2 max-w-[40ch] text-[15px] leading-[1.5] text-paper/75">Both sides read the same status for every handover, as it happens.</p>
            <div className="mt-8 flex-1"><StatusBoard /></div>
            <p className="mt-4 font-mono text-[11px] text-paper/50">Illustrative data.</p>
          </Fade>
          <Card delay={0.1} label="Context" title="Carry the context." body="A session carries context from one institution to the next. It carries no funds and no credentials.">
            <pre className="overflow-hidden bg-paper p-3 font-mono text-[11px] leading-[1.6] text-ink">{`POST /sessions
{ "from": "partner_a",
  "to": "partner_b",
  "reference": "HX-204815" }`}</pre>
          </Card>
          <Card delay={0.2} label="Consent" title="Record consent." body="The customer gives consent at each institution. ARUS records it once, for both sides.">
            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              {["Partner A", "Partner B"].map((p) => (
                <div key={p} className="bg-ink p-3 text-paper">
                  <p className="text-sky">{p}</p>
                  <p className="mt-3 flex items-center gap-2"><span className="size-2 bg-sky" />Given</p>
                </div>
              ))}
            </div>
          </Card>
          <Card delay={0.3} label="Record" title="Show the record." body="Every step leaves a record both sides can read. When two records disagree, both sides see where." className="md:col-span-2">
            <div className="grid grid-cols-[auto_1fr_1fr] gap-x-6 font-mono text-[12px] tabular">
              <span className="label py-2 text-[10px] text-slate">Field</span>
              <span className="label py-2 text-[10px] text-slate">Partner A</span>
              <span className="label py-2 text-[10px] text-slate">Partner B</span>
              <RecordCell v="Reference" /><RecordCell v="HX-204813" /><RecordCell v="HX-204813" />
              <RecordCell v="Amount (IDR)" /><RecordCell v="1,250,000.00" /><RecordCell v="1,205,000.00" bad />
              <RecordCell v="Status" /><RecordCell v="Completed" /><RecordCell v="Mismatch" bad />
            </div>
          </Card>
        </div>
      </Section>

      <Section id="how" className="border-t border-stone">
        <Heading
          label="How it works"
          title="One handover, step by step."
          sub="Example: a customer sells digital assets at a licensed trader and pays from their own account at a licensed payment provider."
        />
        <div className="grid gap-px border border-stone bg-stone sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Fade key={s.n} delay={i * 0.1} className="bg-white p-6 md:p-8">
              <p className="font-mono text-[40px] leading-none text-ink tabular md:text-[56px]">{s.n}</p>
              <p className="label mt-6 text-tosca-deep">{s.label}</p>
              <p className="mt-3 text-[15px] leading-[1.5]">{s.body}</p>
            </Fade>
          ))}
        </div>
      </Section>

      <Section id="company" className="border-t border-stone">
        <Heading label="Company" title="What ARUS does, and what it does not." sub="We say what a thing does and what it does not do." />
        <div className="grid gap-px border border-stone bg-stone md:grid-cols-2">
          {([["ARUS does", does, "text-tosca-deep"], ["ARUS does not", doesNot, "text-slate"]] as const).map(([title, list, tone], i) => (
            <Fade key={title} delay={i * 0.1} className="bg-white p-6 md:p-8">
              <p className={`label ${tone}`}>{title}</p>
              <ul className="mt-4">
                {list.map((d) => <li key={d} className="border-t border-stone py-3 text-[16px] leading-[1.5]">{d}</li>)}
              </ul>
            </Fade>
          ))}
        </div>
      </Section>

      <section className="bg-ink text-paper">
        <div className="px-4 pt-20 md:px-8 md:pt-28">
          <div className="mx-auto grid max-w-[1200px] gap-10 md:grid-cols-2 md:gap-16">
            <p className="font-serif text-[28px] leading-[1.35] md:text-[40px] md:leading-[1.3]">
              A current is not the thing that moves. It is the moving.
            </p>
            <p className="font-serif text-[18px] leading-[1.6] text-paper/80 md:pt-3">
              We do not hold what passes. We do not own it. We do not decide it. We keep the line unbroken, so each institution can do its own part and the work continues.
            </p>
          </div>
        </div>
        <div className="relative h-[96px] md:h-[128px]"><ThroughLine className="top-1/2" /></div>
        <div className="px-4 pb-20 md:px-8 md:pb-28">
          <div className="mx-auto grid max-w-[1200px] gap-8 md:grid-cols-2 md:items-end md:gap-16">
            <div>
              <h2 className="text-[34px] leading-[1.1] font-semibold tracking-[-0.02em] md:text-[48px] md:leading-[52px]">Talk to us.</h2>
              <p className="mt-4 max-w-[48ch] text-[17px] leading-[1.5] text-paper/75">
                We work with licensed institutions that need to work with one another. Write to us and we will send a two-page note on how a connection would work for your institution.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-6 md:justify-end">
              <Button href={NOTE} variant="paper">Request the two-page note</Button>
              <a href={CONTACT} className="text-[15px] text-paper/80 underline-offset-4 hover:text-paper hover:underline">corporate@arus.finance</a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-paper/10 bg-ink px-4 pt-12 pb-8 text-paper md:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <Wordmark reversed className="h-[24px] w-auto self-start md:self-auto" />
            <div className="flex gap-8 text-[14px] text-paper/70">
              <a href="#services" className="hover:text-paper">Services</a>
              <a href="#how" className="hover:text-paper">How it works</a>
              <a href="#company" className="hover:text-paper">Company</a>
            </div>
          </div>
          <p className="mt-10 max-w-[72ch] text-[13px] leading-[1.5] text-paper/60">{REQUIRED}</p>
          <p className="label mt-6 text-[11px] text-paper/40">© 2026 ARUS</p>
        </div>
      </footer>
    </div>
  );
}
