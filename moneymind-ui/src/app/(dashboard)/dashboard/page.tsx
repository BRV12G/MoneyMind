'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LayoutDashboard } from 'lucide-react';
import { dashboardApi, periodsApi } from '@/lib/api';
import type { DashboardSummary, FinancialPeriod } from '@/types';
import { SummaryCards } from '@/components/dashboard/summary-cards';
import { TopCategories } from '@/components/dashboard/top-categories';
import { AccountsStrip } from '@/components/dashboard/accounts-strip';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';

export default function DashboardPage() {
  const [periods, setPeriods] = useState<FinancialPeriod[]>([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState<string>('');
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    periodsApi
      .list()
      .then(({ data }) => {
        setPeriods(data);
        if (data[0]) setSelectedPeriodId(data[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedPeriodId) return;
    setLoading(true);
    dashboardApi
      .summary(selectedPeriodId)
      .then(({ data }) => setSummary(data))
      .finally(() => setLoading(false));
  }, [selectedPeriodId]);

  return (
    <div className="max-w-6xl mx-auto px-6 lg:px-10 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary">
            <LayoutDashboard className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-semibold">Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {summary ? `${formatDate(summary.period.startDate)} to ${formatDate(summary.period.endDate)}` : 'Loading...'}
            </p>
          </div>
        </div>
        {periods.length > 0 && (
          <select
            value={selectedPeriodId}
            onChange={(e) => setSelectedPeriodId(e.target.value)}
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
          >
            {periods.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {!loading && periods.length === 0 && (
        <div className="h-64 flex flex-col items-center justify-center text-center gap-4 border border-border rounded-lg bg-card px-6">
          <div>
            <h2 className="text-lg font-display font-semibold">Create your first salary period</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Transactions need a financial period before they can appear on the dashboard.
            </p>
          </div>
          <Button asChild>
            <Link href="/periods">Create period</Link>
          </Button>
        </div>
      )}

      {loading && !summary && periods.length > 0 && (
        <div className="h-40 flex items-center justify-center text-muted-foreground text-sm">
          Loading your dashboard...
        </div>
      )}

      {summary && (
        <>
          <SummaryCards
            income={summary.income}
            expenses={summary.expenses}
            savings={summary.savings}
            savingsRate={summary.savingsRate}
          />

          <div className="grid lg:grid-cols-2 gap-6">
            <TopCategories items={summary.topExpenseCategories} />
            <AccountsStrip banks={summary.banks} />
          </div>
        </>
      )}
    </div>
  );
}
