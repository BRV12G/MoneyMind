'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LayoutDashboard } from 'lucide-react';
import {   budgetsApi, dashboardApi, periodsApi, goalsApi } from '@/lib/api';
import type {BudgetRow, DashboardSummary, FinancialPeriod, Goal } from '@/types';
import { SummaryCards } from '@/components/dashboard/summary-cards';
import { TopCategories } from '@/components/dashboard/top-categories';
import { AccountsStrip } from '@/components/dashboard/accounts-strip';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';
import { useLayout } from '@/components/layout/layout-provider';
import { SalaryPeriodProgress } from '@/components/dashboard/salary-period-progress';

export default function DashboardPage() {
  const [periods, setPeriods] = useState<FinancialPeriod[]>([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState<string>('');
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [budgets, setBudgets] = useState<BudgetRow[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const { collapsed } = useLayout();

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
  setSummary(null);
  setBudgets([]);

  let cancelled = false;

  async function loadDashboard() {
    setLoading(true);

    try {
      const [
        summaryResponse,
        budgetsResponse,
        goalsResponse,
      ] = await Promise.all([
        dashboardApi.summary(selectedPeriodId),
        budgetsApi.list(selectedPeriodId),
        goalsApi.list(),
      ]);

      if (cancelled) return;

      setSummary(summaryResponse.data);
      setBudgets(budgetsResponse.data);
      setGoals(goalsResponse.data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  }

  loadDashboard();

  return () => {
    cancelled = true;
  };
}, [selectedPeriodId]);


const activeBudgetCount = budgets.filter(
  (budget) => budget.hasLimit,
).length;

const activeGoalCount = goals.filter(
  (goal) => !goal.isAchieved,
).length;

  return (
    <div className="w-full max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6 lg:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary">
            <LayoutDashboard className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-display font-semibold">Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {summary ? `${formatDate(summary.period.startDate)} to ${formatDate(summary.period.endDate)}` : 'Loading...'}
            </p>
          </div>
        </div>
        {periods.length > 0 && (
          <select
              value={selectedPeriodId}
              onChange={(e) => setSelectedPeriodId(e.target.value)}
              className="
                h-10
                w-full
                sm:w-auto
                rounded-lg
                border
                border-input
                bg-card
                px-3
                text-sm
              "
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
        <div
          className="
            min-h-[300px]
            flex
            flex-col
            items-center
            justify-center
            text-center
            gap-4
            border
            border-border
            rounded-lg
            bg-card
            p-6
          "
        >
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

          <SalaryPeriodProgress
            period={summary.period}
            savings={summary.savings}
            expenses={summary.expenses}
            accountsCount={summary.banks.length}
            budgetsCount={activeBudgetCount}
            goalsCount={activeGoalCount}
          />

          <div
              className={`grid gap-6 ${
                collapsed
                  ? 'grid-cols-1 2xl:grid-cols-2'
                  : 'grid-cols-1 xl:grid-cols-2'
              }`}
            >
            <TopCategories items={summary.topExpenseCategories} />
            <AccountsStrip banks={summary.banks} />
          </div>
        </>
      )}
    </div>
  );
}
