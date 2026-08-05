'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { analyticsApi, periodsApi } from '@/lib/api';
import type { FinancialPeriod } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';

type DeepSummary = {
  period: FinancialPeriod;
  totals: {
    income: number;
    expenses: number;
    investments: number;
    goals: number;
    savingsAfterAllocations: number;
    internalTransfers: number;
  };
  categoryBreakdown: { name: string; color: string; amount: number }[];
  incomeBreakdown: { name: string; color: string; amount: number }[];
  accountOutflow: { name: string; type: string; amount: number }[];
  accountInflow: { name: string; type: string; amount: number }[];
  investmentBreakdown: { investmentType: string; amount: number }[];
  goalContributions: { goalName: string; amount: number }[];
  dailyCashflow: { date: string; income: number; expenses: number; investments: number; goals: number; net: number }[];
};

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#E11D48', '#2563EB', '#8B5CF6', '#F97316', '#0EA5E9'];

function label(value?: string | null) {
  return value ? value.replaceAll('_', ' ') : 'Other';
}

function moneyTick(value: number) {
  return `₹${Math.round(value / 1000)}k`;
}

export default function AnalyticsPage() {
  const [periods, setPeriods] = useState<FinancialPeriod[]>([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState('');
  const [summary, setSummary] = useState<DeepSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
    setError(null);
    analyticsApi
      .deepSummary(selectedPeriodId)
      .then(({ data }) => setSummary(data))
      .catch((e) => {
        setSummary(null);
        setError(e?.response?.status === 404
          ? 'Analytics API is not available yet. Restart the backend server and refresh this page.'
          : e?.response?.data?.message || 'Could not load analytics.');
      })
      .finally(() => setLoading(false));
  }, [selectedPeriodId]);

  const overview = useMemo(
    () =>
      summary
        ? [
            { name: 'Income', value: summary.totals.income, color: '#10B981' },
            { name: 'Expenses', value: summary.totals.expenses, color: '#E11D48' },
            { name: 'Investments', value: summary.totals.investments, color: '#8B5CF6' },
            { name: 'Goals', value: summary.totals.goals, color: '#F59E0B' },
          ].filter((item) => item.value > 0)
        : [],
    [summary],
  );

  const allocation = useMemo(
    () =>
      summary
        ? [
            { name: 'Expenses', value: summary.totals.expenses, color: '#E11D48' },
            { name: 'Investments', value: summary.totals.investments, color: '#8B5CF6' },
            { name: 'Goals', value: summary.totals.goals, color: '#F59E0B' },
            { name: 'Cash Left', value: Math.max(0, summary.totals.savingsAfterAllocations), color: '#10B981' },
          ].filter((item) => item.value > 0)
        : [],
    [summary],
  );

  const expensePie = useMemo(
    () => summary?.categoryBreakdown.map((row, index) => ({ name: row.name, value: row.amount, color: row.color || COLORS[index % COLORS.length] })) ?? [],
    [summary],
  );

  const incomePie = useMemo(
    () => summary?.incomeBreakdown.map((row, index) => ({ name: row.name, value: row.amount, color: row.color || COLORS[index % COLORS.length] })) ?? [],
    [summary],
  );

  const investmentPie = useMemo(
    () => summary?.investmentBreakdown.map((row, index) => ({ name: label(row.investmentType), value: row.amount, color: COLORS[index % COLORS.length] })) ?? [],
    [summary],
  );

  const goalPie = useMemo(
    () => summary?.goalContributions.map((row, index) => ({ name: row.goalName, value: row.amount, color: COLORS[index % COLORS.length] })) ?? [],
    [summary],
  );

  const daily = useMemo(
    () =>
      summary?.dailyCashflow.map((row) => ({
        ...row,
        label: formatDate(row.date).slice(0, 6),
      })) ?? [],
    [summary],
  );

  const accountFlow = useMemo(() => {
    const outflow = summary?.accountOutflow.slice(0, 6) ?? [];
    const inflow = summary?.accountInflow.slice(0, 6) ?? [];
    const names = Array.from(new Set([...outflow.map((row) => row.name), ...inflow.map((row) => row.name)]));
    return names.map((name) => ({
      name,
      outflow: outflow.find((row) => row.name === name)?.amount ?? 0,
      inflow: inflow.find((row) => row.name === name)?.amount ?? 0,
    }));
  }, [summary]);

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-semibold">Analytics</h1>
            <p className="text-sm text-muted-foreground mt-1">Visual overview of your selected financial period.</p>
          </div>
        </div>
        {periods.length > 0 && (
          <select
            value={selectedPeriodId}
            onChange={(e) => setSelectedPeriodId(e.target.value)}
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
          >
            {periods.map((period) => (
              <option key={period.id} value={period.id}>
                {period.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {loading && <p className="text-sm text-muted-foreground">Loading analytics...</p>}

      {error && (
        <Card>
          <CardContent className="p-6 text-sm text-destructive">{error}</CardContent>
        </Card>
      )}

      {!loading && periods.length === 0 && (
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">
            Create a financial period and add transactions to see charts.
          </CardContent>
        </Card>
      )}

      {summary && (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard title="Income" value={summary.totals.income} />
            <StatCard title="Expenses" value={summary.totals.expenses} />
            <StatCard title="Invested" value={summary.totals.investments} />
            <StatCard title="Goals" value={summary.totals.goals} />
            <StatCard title="Cash Left" value={summary.totals.savingsAfterAllocations} />
          </div>

          <div className="grid xl:grid-cols-3 gap-6">
            <ChartCard title="Money Overview">
              <DonutChart data={overview} />
            </ChartCard>
            <ChartCard title="Where Income Went">
              <DonutChart data={allocation} />
            </ChartCard>
            <ChartCard title="Expense Categories">
              <DonutChart data={expensePie} empty="No expenses yet" />
            </ChartCard>
          </div>

          <div className="grid xl:grid-cols-2 gap-6">
            <ChartCard title="Daily Movement">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={daily}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} tickFormatter={moneyTick} />
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                    <Legend />
                    <Area type="monotone" dataKey="income" name="Income" stroke="#10B981" fill="#10B981" fillOpacity={0.3} />
                    <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#E11D48" fill="#E11D48" fillOpacity={0.25} />
                    <Area type="monotone" dataKey="investments" name="Investments" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.25} />
                    <Area type="monotone" dataKey="goals" name="Goals" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.25} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard title="Account Flow">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={accountFlow}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} tickFormatter={moneyTick} />
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                    <Legend />
                    <Bar dataKey="inflow" name="Inflow" fill="#10B981" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="outflow" name="Outflow" fill="#E11D48" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          <div className="grid xl:grid-cols-3 gap-6">
            <ChartCard title="Income Sources">
              <DonutChart data={incomePie} empty="No income yet" />
            </ChartCard>
            <ChartCard title="Investment Types">
              <DonutChart data={investmentPie} empty="No investments yet" />
            </ChartCard>
            <ChartCard title="Goal Funding">
              <DonutChart data={goalPie} empty="No goal funding yet" />
            </ChartCard>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="text-xl font-display font-semibold mt-1">{formatCurrency(value)}</p>
      </CardContent>
    </Card>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function DonutChart({ data, empty = 'No data yet' }: { data: { name: string; value: number; color: string }[]; empty?: string }) {
  if (data.length === 0) {
    return <div className="h-72 flex items-center justify-center text-sm text-muted-foreground">{empty}</div>;
  }

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={2}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value: number) => formatCurrency(value)} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
