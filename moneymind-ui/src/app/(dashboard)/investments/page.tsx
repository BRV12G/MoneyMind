'use client';

import { useEffect, useMemo, useState } from 'react';
import type { ColDef } from 'ag-grid-community';
import { Plus, Trash2, TrendingUp, X } from 'lucide-react';
import { banksApi, investmentsApi, periodsApi } from '@/lib/api';
import type { Bank, FinancialPeriod, Investment, InvestmentType } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DataGrid } from '@/components/ui/data-grid';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatCurrency, formatDate } from '@/lib/utils';

const TYPES: InvestmentType[] = ['SIP', 'MUTUAL_FUND', 'STOCK', 'FIXED_DEPOSIT', 'RECURRING_DEPOSIT', 'GOLD', 'CRYPTO', 'OTHER'];

function label(value?: string | null) {
  return value ? value.replaceAll('_', ' ') : 'OTHER';
}

function pickDefaultPeriod(periods: FinancialPeriod[]) {
  return periods.find((period) => !period.isClosed)?.id ?? periods[0]?.id ?? '';
}

export default function InvestmentsPage() {
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [accounts, setAccounts] = useState<Bank[]>([]);
  const [periods, setPeriods] = useState<FinancialPeriod[]>([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  const fundingAccounts = useMemo(() => accounts.filter((account) => account.type !== 'INVESTMENT'), [accounts]);
  const selectedPeriod = periods.find((period) => period.id === selectedPeriodId);
  const totalTransferred = investments.reduce((sum, investment) => sum + Number(investment.amountInvested), 0);
  const totalsByType = useMemo(() => {
    const totals = new Map<InvestmentType, number>();
    investments.forEach((investment) => {
      totals.set(investment.type, (totals.get(investment.type) ?? 0) + Number(investment.amountInvested));
    });
    return Array.from(totals.entries()).map(([type, amount]) => ({ type, amount }));
  }, [investments]);

  const columns = useMemo<ColDef<Investment>[]>(
    () => [
      {
        headerName: 'Date',
        field: 'date',
        minWidth: 170,
        valueFormatter: ({ value }) => (value ? formatDate(value) : ''),
      },
      {
        headerName: 'Investment',
        field: 'name',
        minWidth: 280,
        flex: 1.5,
        cellRenderer: ({ data }: { data: Investment }) => (
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{data.name}</p>
            {data.notes && <p className="truncate text-xs text-muted-foreground">{data.notes}</p>}
          </div>
        ),
      },
      {
        headerName: 'Type',
        field: 'type',
        minWidth: 180,
        valueFormatter: ({ value }) => label(value),
      },
      {
        headerName: 'Fund from',
        minWidth: 190,
        valueGetter: ({ data }) => data?.bank?.name ?? '-',
      },
      {
        headerName: 'Amount',
        field: 'amountInvested',
        minWidth: 160,
        valueFormatter: ({ value }) => formatCurrency(Number(value ?? 0)),
        cellClass: 'font-semibold text-secondary',
      },
      {
        headerName: 'Actions',
        minWidth: 120,
        maxWidth: 140,
        sortable: false,
        filter: false,
        cellRenderer: ({ data }: { data: Investment }) => (
          <button
            type="button"
            onClick={() => remove(data)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-destructive"
            aria-label={`Delete ${data.name}`}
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
      const [periodRes, bankRes] = await Promise.all([periodsApi.list(), banksApi.list()]);
      setPeriods(periodRes.data);
      setAccounts(bankRes.data);
      setSelectedPeriodId(pickDefaultPeriod(periodRes.data));
    } finally {
      setLoading(false);
    }
  }

  async function refreshInvestments(periodId = selectedPeriodId) {
    if (!periodId) {
      setInvestments([]);
      return;
    }
    setLoading(true);
    try {
      const { data } = await investmentsApi.list(periodId);
      setInvestments(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInitial();
  }, []);

  useEffect(() => {
    if (selectedPeriodId) refreshInvestments(selectedPeriodId);
  }, [selectedPeriodId]);

  async function remove(investment: Investment) {
    const ok = window.confirm(`Delete "${investment.name}" from investment logs? The transfer transaction will stay in history.`);
    if (!ok) return;
    await investmentsApi.remove(investment.id);
    refreshInvestments();
  }

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-8 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary/15 text-secondary">
              <TrendingUp className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-display font-semibold">Investments</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {selectedPeriod
              ? `${formatDate(selectedPeriod.startDate)} to ${formatDate(selectedPeriod.endDate)}`
              : 'Select a financial period'}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            value={selectedPeriodId}
            onChange={(e) => setSelectedPeriodId(e.target.value)}
            className="h-10 min-w-64 rounded-lg border border-input bg-card px-3 text-sm"
          >
            {periods.map((period) => (
              <option key={period.id} value={period.id}>
                {period.name}{period.isClosed ? ' (Closed)' : ' (Active)'}
              </option>
            ))}
          </select>
          <Button onClick={() => setShowForm((visible) => !visible)}>
            {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showForm ? 'Close' : 'New investment'}
          </Button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Card><CardContent className="p-5">
          <p className="text-sm text-muted-foreground">Total transferred</p>
          <p className="text-2xl font-display font-semibold mt-1">{formatCurrency(totalTransferred)}</p>
        </CardContent></Card>
        <Card><CardContent className="p-5">
          <p className="text-sm text-muted-foreground">Investment entries</p>
          <p className="text-2xl font-display font-semibold mt-1">{investments.length}</p>
        </CardContent></Card>
      </div>

      {totalsByType.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {totalsByType.map((item) => (
            <Card key={item.type}>
              <CardContent className="p-5">
                <p className="text-sm text-muted-foreground">{label(item.type)}</p>
                <p className="text-xl font-display font-semibold mt-1">{formatCurrency(item.amount)}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <InvestmentForm
          fundingAccounts={fundingAccounts}
          onSaved={() => {
            setShowForm(false);
            refreshInvestments();
          }}
        />
      )}

      <Card>
        <CardContent className="p-4">
          {loading && <p className="p-2 text-sm text-muted-foreground">Loading investments...</p>}
          {!loading && periods.length === 0 && (
            <p className="p-2 text-sm text-muted-foreground">Create a financial period before adding investments.</p>
          )}
          {!loading && periods.length > 0 && investments.length === 0 && (
            <p className="p-2 text-sm text-muted-foreground">No investment transfers logged in this period.</p>
          )}
          {!loading && investments.length > 0 && (
            <DataGrid rows={investments} columns={columns} height={Math.min(680, 112 + investments.length * 72)} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function InvestmentForm({
  fundingAccounts,
  onSaved,
}: {
  fundingAccounts: Bank[];
  onSaved: () => void;
}) {
  const [name, setName] = useState('');
  const [type, setType] = useState<InvestmentType>('SIP');
  const [amountInvested, setAmountInvested] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [bankId, setBankId] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await investmentsApi.create({
        name,
        type,
        amountInvested: Number(amountInvested),
        date,
        bankId,
        notes: notes || undefined,
      });
      onSaved();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Could not save investment.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardContent className="p-5">
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input required placeholder="e.g. Nifty 50 SIP, SGB, Gold coin" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Type of investment</Label>
              <select value={type} onChange={(e) => setType(e.target.value as InvestmentType)} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm">
                {TYPES.map((item) => <option key={item} value={item}>{label(item)}</option>)}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Initial transfer amount</Label>
              <Input type="number" required min="0" step="0.01" value={amountInvested} onChange={(e) => setAmountInvested(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Date</Label>
              <Input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Fund from account</Label>
              <select required value={bankId} onChange={(e) => setBankId(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm">
                <option value="">Select account</option>
                {fundingAccounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Fund to account</Label>
              <Input value="Investments" disabled />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Notes</Label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Folio, broker, SIP details, gold details, or reminders"
              className="min-h-20 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          {error && <p className="text-sm text-destructive bg-expense-soft rounded-lg px-3 py-2">{error}</p>}

          <Button type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Save investment transfer'}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
