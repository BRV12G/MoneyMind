import Link from "next/link";
import {
  ArrowRight,
  Wallet,
  PiggyBank,
  TrendingUp,
  CalendarRange,
  Landmark,
  Target,
  CheckCircle2,
} from "lucide-react";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">

      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <Wallet className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-semibold text-lg">
              Money Mind
            </span>
          </div>

          <nav className="flex items-center gap-6">
            <Link
              href="#how-it-works"
              className="hidden sm:inline text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              How it works
            </Link>
            <Link
              href="#features"
              className="hidden sm:inline text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              Features
            </Link>
            <Link
              href="/login"
              className="text-sm font-medium hover:text-primary transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground font-medium shadow-glow hover:bg-primary-600 transition-colors"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-12 pb-1 lg:pt-16 lg:pb-2">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-12 items-center">

            {/* Left */}
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-primary-50 text-primary px-3.5 py-1.5 text-sm font-medium mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Built for salary cycles, not calendar months
              </span>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold tracking-tight leading-[1.05] max-w-xl">
                Your money moves on{" "}
                <span className="italic font-medium text-primary">your</span>{" "}
                schedule.
              </h1>

              <p className="mt-4 text-lg text-muted-foreground leading-relaxed max-w-md">
                Most budgeting apps reset on the 1st, whether or not that&apos;s
                when you get paid. Money Mind starts every cycle on your
                actual payday, so what you see always matches what&apos;s
                really left before the next one lands.
              </p>

              <div className="mt-7 flex flex-col sm:flex-row gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-primary-foreground font-medium shadow-glow hover:bg-primary-600 transition-colors"
                >
                  Get Started Free
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-xl border border-border bg-card px-6 py-3 font-medium hover:bg-muted transition-colors"
                >
                  Sign In
                </Link>
              </div>

              <div className="mt-7 pt-5 border-t border-border flex flex-wrap gap-6">
                <ProofStat value="Day 1–30" label="or however long your cycle runs" />
                <ProofStat value="Unlimited" label="accounts, budgets & goals" />
                <ProofStat value="₹0" label="to start tracking today" />
              </div>
            </div>

            {/* Right: signature visual */}
            <PaydayRing />

          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <div className="max-w-xl mb-10">
            <p className="font-display text-sm font-semibold text-primary uppercase tracking-wider mb-3">
              How a cycle works
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
              One cycle, start to finish — on your terms.
            </h2>
            <p className="mt-4 text-muted-foreground text-base leading-relaxed">
              Tell Money Mind when you get paid once. From there, every
              period, every budget, and every goal lines up with that date
              automatically.
            </p>
          </div>

          <div className="relative grid md:grid-cols-3 gap-10 md:gap-8">
            <div className="hidden md:block absolute top-[27px] left-0 right-0 h-px border-t border-dashed border-border" />

            <Step
              icon={<CalendarRange className="w-5 h-5" />}
              tag="Step 01 — Set your date"
              title="Mark your payday"
              desc="Enter the day your salary actually lands. Money Mind opens a new financial period from that date instead of the 1st."
            />
            <Step
              icon={<Landmark className="w-5 h-5" />}
              tag="Step 02 — Track as you go"
              title="Log accounts & spending"
              desc="Connect every bank account, wallet, and cash pile you use. Every rupee lands inside the right cycle automatically."
            />
            <Step
              icon={<Target className="w-5 h-5" />}
              tag="Step 03 — Watch it grow"
              title="Hit your goals on schedule"
              desc="See exactly how much is left before your next payday, and how close your savings goals are to done."
            />
          </div>
        </div>
      </section>

      {/* Features - bento */}
      <section id="features" className="pb-16 lg:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <div className="max-w-xl mb-10">
            <p className="font-display text-sm font-semibold text-primary uppercase tracking-wider mb-3">
              Why Money Mind
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
              Designed around how people actually get paid.
            </h2>
          </div>

          <div className="grid lg:grid-cols-2 gap-5">

            {/* Tall feature card */}
            <div className="lg:row-span-2 rounded-2xl border border-border bg-card p-6 shadow-soft">
              <p className="text-xs font-bold text-primary uppercase tracking-wider mb-3">
                Financial Periods
              </p>
              <h3 className="font-display text-xl font-semibold mb-3">
                Cycles that start on payday, not the 1st
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-md">
                Skip the mismatch between the calendar month and your real
                income calendar. Every budget, chart, and report is scoped
                to your cycle, so &quot;this month&quot; always means what
                you think it means.
              </p>

              <div className="mt-5 rounded-xl bg-muted p-5 space-y-3">
                <TimelineRow label="Income" value="₹37,000" percent={100} tone="income" />
                <TimelineRow label="Expenses" value="₹12,400" percent={34} tone="muted" />
                <TimelineRow label="Savings" value="₹24,600" percent={66} tone="primary" />
              </div>
            </div>

            <FeatureCard
              icon={<Wallet className="w-5 h-5" />}
              eyebrow="Multiple Accounts"
              title="Every account, one picture"
              desc="Bank accounts, cash, savings, and transfers between them all show up in one place, so nothing slips through the gaps between apps."
            />

            <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
              <div className="w-10 h-10 rounded-lg bg-primary-50 text-primary flex items-center justify-center mb-4">
                <TrendingUp className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-primary uppercase tracking-wider mb-2">
                Goals & Growth
              </p>
              <h3 className="font-display text-lg font-semibold mb-2">
                Save for what&apos;s next
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Build an emergency fund or save toward a purchase with a
                goal that tracks itself against every cycle automatically.
              </p>

              <div className="mt-6 flex items-center gap-4 rounded-xl bg-muted px-5 py-4">
                <PiggyBank className="w-5 h-5 text-primary flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground mb-2">Emergency fund</p>
                  <div className="h-2 rounded-full bg-border overflow-hidden">
                    <div className="h-full w-2/3 rounded-full bg-primary" />
                  </div>
                </div>
                <span className="font-semibold text-primary text-sm">66%</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="pb-16 lg:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-[2rem] bg-primary px-8 py-12 sm:px-14 sm:py-14 text-center">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-primary-foreground max-w-xl mx-auto">
              Start your first salary cycle today
            </h2>
            <p className="mt-4 text-primary-foreground/80 text-base max-w-md mx-auto">
              Free to set up, ready before your next payday. No calendar-month
              guesswork required.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-foreground px-6 py-3 text-primary font-medium hover:opacity-90 transition-opacity"
              >
                Get Started Free
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-xl border border-primary-foreground/30 px-6 py-3 font-medium text-primary-foreground hover:bg-primary-foreground/10 transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © 2026 Money Mind. Built around your payday.
          </p>
          <div className="flex gap-6">
            <Link href="#how-it-works" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              How it works
            </Link>
            <Link href="#features" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Features
            </Link>
            <Link href="/login" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </footer>

    </main>
  );
}

/* ---------------- Signature visual: Payday Ring ---------------- */

function PaydayRing() {
  // circle r=104 -> circumference ≈ 653.45
  const circumference = 653.45;
  const savingsPct = 0.66;
  const expensesPct = 0.34;

  return (
    <div className="rounded-3xl border border-border bg-card p-7 shadow-soft">

      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="font-display font-semibold text-base">
            August Salary Period
          </h3>
          <p className="text-sm text-muted-foreground mt-0.5">
            7 Aug - 6 Sep
          </p>
        </div>
        <div className="rounded-full bg-income-soft text-income px-3 py-1 text-xs font-semibold">
          Active
        </div>
      </div>

      <div className="relative flex items-center justify-center my-5">
        <svg width="240" height="240" viewBox="0 0 260 260">
          <circle
            cx="130" cy="130" r="104"
            className="fill-none stroke-muted"
            strokeWidth="20"
          />
          {/* Expenses arc */}
          <circle
            cx="130" cy="130" r="104"
            className="fill-none stroke-muted-foreground/40"
            strokeWidth="20"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - expensesPct)}
            strokeLinecap="round"
            transform="rotate(-90 130 130)"
          />
          {/* Savings arc */}
          <circle
            cx="130" cy="130" r="104"
            className="fill-none stroke-primary"
            strokeWidth="20"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - savingsPct)}
            strokeLinecap="round"
            transform={`rotate(${-90 + expensesPct * 360} 130 130)`}
          />
          {/* Payday marker */}
          <circle cx="130" cy="26" r="6" className="fill-primary stroke-card" strokeWidth="2" />
        </svg>

        <div className="absolute text-center">
          <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
            Day 18 of 31
          </p>
          <p className="font-display font-semibold text-2xl mt-1">₹24,600</p>
          <p className="text-xs text-muted-foreground mt-0.5">saved so far</p>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-5 text-xs text-muted-foreground">
        <LegendItem colorClass="bg-primary" label="Savings · ₹24,600" />
        <LegendItem colorClass="bg-muted-foreground/40" label="Expenses · ₹12,400" />
        <LegendItem colorClass="bg-primary" label="Payday marker" />
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        <MiniCard label="Accounts" value="4" />
        <MiniCard label="Budgets" value="8" />
        <MiniCard label="Goals" value="3" />
      </div>

    </div>
  );
}

/* ---------------- Small building blocks ---------------- */

function ProofStat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-semibold text-primary text-lg">{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}

function Step({
  icon,
  tag,
  title,
  desc,
}: {
  icon: React.ReactNode;
  tag: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="relative">
      <div className="relative z-10 w-[54px] h-[54px] rounded-2xl bg-card border border-border shadow-soft flex items-center justify-center text-primary mb-6">
        {icon}
      </div>
      <p className="text-xs text-muted-foreground mb-2">{tag}</p>
      <h3 className="font-display text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
    </div>
  );
}

function FeatureCard({
  icon,
  eyebrow,
  title,
  desc,
}: {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
      <div className="w-10 h-10 rounded-lg bg-primary-50 text-primary flex items-center justify-center mb-4">
        {icon}
      </div>
      <p className="text-xs font-bold text-primary uppercase tracking-wider mb-2">
        {eyebrow}
      </p>
      <h3 className="font-display text-lg font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
    </div>
  );
}

function TimelineRow({
  label,
  value,
  percent,
  tone,
}: {
  label: string;
  value: string;
  percent: number;
  tone: "income" | "muted" | "primary";
}) {
  const dot =
    tone === "income" ? "bg-income" : tone === "primary" ? "bg-primary" : "bg-muted-foreground/40";
  const fill =
    tone === "income" ? "bg-income" : tone === "primary" ? "bg-primary" : "bg-muted-foreground/40";

  return (
    <div className="flex items-center gap-3">
      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${dot}`} />
      <span className="text-xs text-muted-foreground w-16 flex-shrink-0">{label}</span>
      <div className="flex-1 h-2 rounded-full bg-border overflow-hidden">
        <div className={`h-full rounded-full ${fill}`} style={{ width: `${percent}%` }} />
      </div>
      <span className="font-semibold text-xs w-16 text-right flex-shrink-0">{value}</span>
    </div>
  );
}

function LegendItem({ colorClass, label }: { colorClass: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={`w-2.5 h-2.5 rounded-sm ${colorClass}`} />
      {label}
    </div>
  );
}

function MiniCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-muted p-3 text-center">
      <p className="text-xl font-semibold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
