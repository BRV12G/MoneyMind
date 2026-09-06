'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { PiggyBank, Save, X } from 'lucide-react';
import { budgetsApi, periodsApi } from '@/lib/api';
import type { BudgetRow, FinancialPeriod } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { cn, formatCurrency, formatDate } from '@/lib/utils';

export default function BudgetsPage() {
  const [periods, setPeriods] = useState<FinancialPeriod[]>([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState('');
  const [rows, setRows] = useState<BudgetRow[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedPeriod = useMemo(
    () => periods.find((period) => period.id === selectedPeriodId),
    [periods, selectedPeriodId],
  );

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
    budgetsApi
      .list(selectedPeriodId)
      .then(({ data }) => {
        setRows(data);
        setDrafts(
          Object.fromEntries(
            data.map((row: BudgetRow) => [row.categoryId, row.limit === null ? '' : String(row.limit)]),
          ),
        );
      })
      .catch((e) => setError(e?.response?.data?.message || 'Could not load budgets.'))
      .finally(() => setLoading(false));
  }, [selectedPeriodId]);

  async function saveLimit(categoryId: string) {
    const value = drafts[categoryId]?.trim();
    await persistLimit(categoryId, value ? Number(value) : null);
  }

  async function clearLimit(categoryId: string) {
    setDrafts((current) => ({ ...current, [categoryId]: '' }));
    await persistLimit(categoryId, null);
  }

  async function persistLimit(categoryId: string, budgetLimit: number | null) {
    if (!selectedPeriodId) return;

    setSavingId(categoryId);
    setError(null);
    try {
      await budgetsApi.setLimit(categoryId, selectedPeriodId, budgetLimit);
      const { data } = await budgetsApi.list(selectedPeriodId);
      setRows(data);
      setDrafts(
        Object.fromEntries(
          data.map((row: BudgetRow) => [row.categoryId, row.limit === null ? '' : String(row.limit)]),
        ),
      );
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Could not save budget.');
    } finally {
      setSavingId(null);
    }
  }

  const budgetedRows = rows.filter((row) => row.hasLimit);
  const totalLimit = budgetedRows.reduce((sum, row) => sum + Number(row.limit ?? 0), 0);
  const totalSpent = budgetedRows.reduce((sum, row) => sum + row.spent, 0);
  const totalRemaining = totalLimit - totalSpent;
  const totalPercent = totalLimit > 0 ? Math.min(100, Math.round((totalSpent / totalLimit) * 100)) : 0;

  return (
    <div className="max-w-5xl mx-auto px-6 lg:px-10 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary">
            <PiggyBank className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-semibold">Budgets</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Set spending limits for expense categories inside a financial period.
            </p>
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

      {!loading && periods.length === 0 && (
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">
            Create a financial period before setting budgets.{' '}
            <Link href="/periods" className="text-primary font-medium hover:underline">
              Go to Periods
            </Link>
          </CardContent>
        </Card>
      )}

      {selectedPeriod && (
        <Card>
          <CardContent className="p-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="font-medium">{selectedPeriod.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(selectedPeriod.startDate)} to {formatDate(selectedPeriod.endDate)}
                </p>
              </div>
              <div className="text-sm sm:text-right">
                <p className={cn('font-semibold', totalRemaining < 0 && 'text-expense')}>
                  {formatCurrency(totalSpent)} / {formatCurrency(totalLimit)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {totalLimit > 0
                    ? totalRemaining < 0
                      ? `${formatCurrency(Math.abs(totalRemaining))} over`
                      : `${formatCurrency(totalRemaining)} remaining`
                    : 'No limits set'}
                </p>
              </div>
            </div>
            <Progress value={totalPercent} indicatorClassName={totalRemaining < 0 ? 'bg-expense' : undefined} className="mt-4" />
          </CardContent>
        </Card>
      )}

      {error && <p className="text-sm text-destructive bg-expense-soft rounded-lg px-3 py-2">{error}</p>}
      {loading && <p className="text-sm text-muted-foreground">Loading...</p>}

      {!loading && selectedPeriodId && rows.length === 0 && (
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">
            No expense categories yet. Create expense categories before setting budgets.
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {rows.map((row) => (
          <Card key={row.categoryId}>
            <CardContent className="p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: row.color }} />
                  <div className="min-w-0">
                    <p className="font-medium truncate">{row.categoryName}</p>
                    <p className="text-xs text-muted-foreground">
                      Spent {formatCurrency(row.spent)}
                      {row.hasLimit && row.remaining !== null
                        ? row.isOverBudget
                          ? `, ${formatCurrency(Math.abs(row.remaining))} over`
                          : `, ${formatCurrency(row.remaining)} remaining`
                        : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="No limit"
                    value={drafts[row.categoryId] ?? ''}
                    onChange={(e) => setDrafts((current) => ({ ...current, [row.categoryId]: e.target.value }))}
                    className="w-36"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    onClick={() => saveLimit(row.categoryId)}
                    disabled={savingId === row.categoryId}
                    aria-label={`Save ${row.categoryName} budget`}
                  >
                    <Save className="w-4 h-4" />
                  </Button>
                  {row.hasLimit && (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => clearLimit(row.categoryId)}
                      disabled={savingId === row.categoryId}
                      aria-label={`Remove ${row.categoryName} budget`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>

              {row.hasLimit ? (
                <Progress
                  value={row.percentUsed}
                  indicatorClassName={row.isOverBudget ? 'bg-expense' : undefined}
                />
              ) : (
                <div className="h-2 rounded-full bg-muted" />
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
