import Link from 'next/link';
import { ArrowRight, Wallet, PiggyBank, TrendingUp } from 'lucide-react';

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <div className="flex items-center gap-2 mb-16">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
            <Wallet className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display font-semibold text-lg">Money Mind</span>
        </div>

        <div className="max-w-2xl">
          <span className="inline-block text-sm font-medium text-primary bg-primary-50 px-3 py-1 rounded-full mb-6">
            Built for salary cycles, not calendar months
          </span>
          <h1 className="font-display text-5xl font-semibold tracking-tight text-foreground mb-6">
            Track money the way you actually get paid.
          </h1>
          <p className="text-lg text-muted-foreground mb-10 leading-relaxed">
            Get paid on the 7th, not the 1st? Money Mind groups every rupee into
            the financial period it belongs to — so your budget, savings, and
            history always line up with your real paycheck.
          </p>
          <div className="flex gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-xl font-medium hover:bg-primary-600 transition-colors shadow-glow"
            >
              Get started free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 bg-card border border-border px-6 py-3 rounded-xl font-medium hover:bg-muted transition-colors"
            >
              Sign in
            </Link>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-6 mt-24">
          <FeatureCard
            icon={<PiggyBank className="w-5 h-5" />}
            title="Financial periods"
            desc="Every transaction is grouped with the salary cycle it belongs to — not an arbitrary calendar month."
          />
          <FeatureCard
            icon={<Wallet className="w-5 h-5" />}
            title="Multi-account tracking"
            desc="Cash, bank accounts, and savings — with clean transfers between them so balances never get confusing."
          />
          <FeatureCard
            icon={<TrendingUp className="w-5 h-5" />}
            title="Budgets & goals"
            desc="Set a limit per category and a target per goal, then watch progress update automatically."
          />
        </div>
      </div>
    </main>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-6 shadow-soft">
      <div className="w-10 h-10 rounded-lg bg-primary-50 text-primary flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="font-display font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  );
}
