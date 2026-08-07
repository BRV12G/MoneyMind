'use client';

import { useEffect, useMemo, useState } from 'react';
import type { ColDef } from 'ag-grid-community';
import { ArrowDownRight, ArrowLeftRight, ArrowUpRight, Plus, Trash2, X } from 'lucide-react';
import { banksApi, categoriesApi, periodsApi, transactionsApi } from '@/lib/api';
import type { Bank, Category, FinancialPeriod, Transaction, TransactionType } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DataGrid } from '@/components/ui/data-grid';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn, formatCurrency, formatDate } from '@/lib/utils';
import { useLayout } from '@/components/layout/layout-provider';

const TYPE_META: Record<TransactionType, { label: string; icon: any; tone: string }> = {
  INCOME: { label: 'Income', icon: ArrowUpRight, tone: 'income' },
  EXPENSE: { label: 'Expense', icon: ArrowDownRight, tone: 'expense' },
  TRANSFER: { label: 'Transfer', icon: ArrowLeftRight, tone: 'transfer' },
};

function pickDefaultPeriod(periods: FinancialPeriod[]) {
  return periods.find((period) => !period.isClosed)?.id ?? periods[0]?.id ?? '';
}

function transactionLabel(tx: Transaction) {
  if (tx.type === 'TRANSFER') return `${tx.bankFrom?.name ?? '-'} to ${tx.bankTo?.name ?? '-'}`;
  return tx.category?.name ?? 'Uncategorized';
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [periods, setPeriods] = useState<FinancialPeriod[]>([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const { collapsed } = useLayout();

  const selectedPeriod = periods.find((period) => period.id === selectedPeriodId);

  const columns = useMemo<ColDef<Transaction>[]>(
    () => [
      {
        headerName: 'Date',
        field: 'date',
        minWidth: 140,
        valueFormatter: ({ value }) => (value ? formatDate(value) : ''),
      },
      {
        headerName: 'Details',
        minWidth: 220,
        flex: 2,
        valueGetter: ({ data }) => (data ? transactionLabel(data) : ''),
        cellRenderer: ({ data }: { data: Transaction }) => (
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                data.type === 'INCOME' && 'bg-income-soft text-income',
                data.type === 'EXPENSE' && 'bg-expense-soft text-expense',
                data.type === 'TRANSFER' && 'bg-transfer-soft text-transfer',
              )}
            >
              {(() => {
                const Icon = TYPE_META[data.type].icon;
                return <Icon className="h-4 w-4" />;
              })()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{transactionLabel(data)}</p>
              {data.description && <p className="truncate text-xs text-muted-foreground">{data.description}</p>}
            </div>
          </div>
        ),
      },
      {
        headerName: 'Amount',
        field: 'amount',
        minWidth: 130,
        valueFormatter: ({ data, value }) => {
          const prefix = data?.type === 'EXPENSE' ? '-' : data?.type === 'INCOME' ? '+' : '';
          return `${prefix}${formatCurrency(Number(value ?? 0))}`;
        },
        cellClass: ({ data }) =>
          cn(
            'font-semibold',
            data?.type === 'INCOME' && 'text-income',
            data?.type === 'EXPENSE' && 'text-expense',
            data?.type === 'TRANSFER' && 'text-transfer',
          ),
      },
      {
        headerName: 'Actions',
        minWidth: 90,
        maxWidth: 100,
        sortable: false,
        filter: false,
        cellRenderer: ({ data }: { data: Transaction }) => (
          <button
            type="button"
            onClick={() => remove(data.id)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-destructive"
            aria-label="Delete transaction"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        ),
      },
    ],
    [],
  );

  async function loadInitial() {
    setLoading(true);
    try {
      const [periodRes, catRes, bankRes] = await Promise.all([
        periodsApi.list(),
        categoriesApi.list(),
        banksApi.list(),
      ]);
      setPeriods(periodRes.data);
      setCategories(catRes.data);
      setBanks(bankRes.data);
      setSelectedPeriodId(pickDefaultPeriod(periodRes.data));
    } finally {
      setLoading(false);
    }
  }

  async function refreshTransactions(periodId = selectedPeriodId) {
    if (!periodId) {
      setTransactions([]);
      return;
    }
    setLoading(true);
    try {
      const { data } = await transactionsApi.list({ financialPeriodId: periodId });
      setTransactions(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInitial();
  }, []);

  useEffect(() => {
    if (selectedPeriodId) refreshTransactions(selectedPeriodId);
  }, [selectedPeriodId]);

  async function remove(id: string) {
    await transactionsApi.remove(id);
    refreshTransactions();
  }

  return (
    <div className="w-full max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary">
            <ArrowLeftRight className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-display font-semibold">Transactions</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {selectedPeriod
                ? `${formatDate(selectedPeriod.startDate)} to ${formatDate(selectedPeriod.endDate)}`
                : 'Select a financial period'}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            value={selectedPeriodId}
            onChange={(e) => setSelectedPeriodId(e.target.value)}
            className="h-10 w-full sm:w-auto sm:min-w-64 rounded-lg border border-input bg-card px-3 text-sm"
          >
            {periods.map((period) => (
              <option key={period.id} value={period.id}>
                {period.name}{period.isClosed ? ' (Closed)' : ' (Active)'}
              </option>
            ))}
          </select>
          <Button onClick={() => setShowForm((visible) => !visible)}   className="w-full sm:w-auto" >
            {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showForm ? 'Close' : 'Add transaction'}
          </Button>
        </div>
      </div>

      {showForm && (
        <TransactionForm
          categories={categories}
          banks={banks}
          onDone={() => {
            setShowForm(false);
            refreshTransactions();
          }}
        />
      )}

      <Card>
        <CardContent className="p-4">
          {loading && <p className="p-2 text-sm text-muted-foreground">Loading transactions...</p>}
          {!loading && periods.length === 0 && (
            <p className="p-2 text-sm text-muted-foreground">Create a financial period before adding transactions.</p>
          )}
          {!loading && periods.length > 0 && transactions.length === 0 && (
            <p className="p-2 text-sm text-muted-foreground">No transactions in this period yet.</p>
          )}
          {!loading && transactions.length > 0 && (
            <div className="overflow-x-auto">
            <DataGrid
              rows={transactions}
              columns={columns}
              height={
                collapsed
                  ? Math.min(760, 112 + transactions.length * 72)
                  : Math.min(680, 112 + transactions.length * 72)
              }
              gridOptions={{
                getRowClass: ({ data }) =>
                  data
                    ? data.type === 'INCOME'
                      ? 'money-row-income'
                      : data.type === 'EXPENSE'
                        ? 'money-row-expense'
                        : 'money-row-transfer'
                    : '',
              }}
            />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function TransactionForm({
  categories,
  banks,
  onDone,
}: {
  categories: Category[];
  banks: Bank[];
  onDone: () => void;
}) {
  const [type, setType] = useState<TransactionType>('EXPENSE');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [bankId, setBankId] = useState('');
  const [bankFromId, setBankFromId] = useState('');
  const [bankToId, setBankToId] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const relevantCategories = categories.filter((c) => c.type === type);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await transactionsApi.create({
        type,
        amount: Number(amount),
        description: description || undefined,
        date,
        ...(type === 'TRANSFER' ? { bankFromId, bankToId } : { categoryId, bankId }),
      });
      setError(null);
      onDone();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Could not save transaction.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardContent className="p-4 sm:p-6">
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {(['INCOME', 'EXPENSE', 'TRANSFER'] as TransactionType[]).map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => setType(t)}
                className={cn(
                  'flex-1 py-2 rounded-lg text-sm font-medium border transition-colors',
                  type === t ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-muted',
                )}
              >
                {TYPE_META[t].label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Amount</Label>
              <Input type="number" min="0" step="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Date</Label>
              <Input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>

          {type === 'TRANSFER' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>From account</Label>
                <select required value={bankFromId} onChange={(e) => setBankFromId(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm">
                  <option value="">Select...</option>
                  {banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label>To account</Label>
                <select required value={bankToId} onChange={(e) => setBankToId(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm">
                  <option value="">Select...</option>
                  {banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm">
                  <option value="">Select...</option>
                  {relevantCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Account</Label>
                <select required value={bankId} onChange={(e) => setBankId(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm">
                  <option value="">Select...</option>
                  {banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label>Note (optional)</Label>
            <Input placeholder="e.g. Groceries for the week" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          {error && <p className="text-sm text-destructive bg-expense-soft rounded-lg px-3 py-2">{error}</p>}

          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? 'Saving...' : 'Save transaction'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
