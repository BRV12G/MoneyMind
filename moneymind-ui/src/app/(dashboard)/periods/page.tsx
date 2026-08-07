'use client';

import { useEffect, useMemo, useState } from 'react';
import { CalendarRange, Edit2, Plus, X } from 'lucide-react';
import type { ColDef } from 'ag-grid-community';
import { periodsApi } from '@/lib/api';
import type { FinancialPeriod } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DataGrid } from '@/components/ui/data-grid';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatDate } from '@/lib/utils';
import { useLayout } from '@/components/layout/layout-provider';

function toInputDate(date: Date | string) {
  return new Date(date).toISOString().slice(0, 10);
}

function defaultEndDate(startDate: string) {
  const date = new Date(startDate);
  date.setMonth(date.getMonth() + 1);
  date.setDate(date.getDate() - 1);
  return toInputDate(date);
}

function defaultPeriodName(startDate: string) {
  const date = new Date(startDate);
  date.setMonth(date.getMonth() + 1);
  return `${date.toLocaleString('en-US', { month: 'short' })} ${date.getFullYear()} Salary`;
}

export default function PeriodsPage() {
  const [periods, setPeriods] = useState<FinancialPeriod[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(true);
  const [editingPeriod, setEditingPeriod] = useState<FinancialPeriod | null>(null);
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState(toInputDate(new Date()));
  const [endDate, setEndDate] = useState(defaultEndDate(toInputDate(new Date())));
  const [closePrevious, setClosePrevious] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { collapsed } = useLayout();

  const sortedPeriods = useMemo(
    () => [...periods].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()),
    [periods],
  );

  const columns = useMemo<ColDef<FinancialPeriod>[]>(
    () => [
      {
        headerName: 'Period name',
        field: 'name',
        minWidth: 220,
        flex: 1.5,
      },
      {
        headerName: 'Start date',
        field: 'startDate',
        minWidth: 140,
        valueFormatter: ({ value }) => (value ? formatDate(value) : ''),
      },
      {
        headerName: 'End date',
        field: 'endDate',
        minWidth: 140,
        valueFormatter: ({ value }) => (value ? formatDate(value) : ''),
      },
      {
        headerName: 'Status',
        field: 'isClosed',
        minWidth: 160,
        maxWidth: 180,
        cellRenderer: ({ value }: { value: boolean }) => (
          <span className={value ? 'inline-flex min-w-24 justify-center text-sm text-muted-foreground border border-border rounded-full px-5 py-1.5' : 'inline-flex min-w-24 justify-center text-sm text-income border border-income/20 bg-income-soft rounded-full px-5 py-1.5'}>
            {value ? 'Closed' : 'Active'}
          </span>
        ),
      },
      {
        headerName: 'Actions',
        minWidth: 120,
        maxWidth: 140,
        sortable: false,
        filter: false,
        cellRenderer: ({ data }: { data: FinancialPeriod }) => (
          <button
            type="button"
            onClick={() => startEdit(data)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-primary hover:bg-primary-50"
            aria-label={`Edit ${data.name}`}
          >
            <Edit2 className="w-4 h-4" />
          </button>
        ),
      },
    ],
    [],
  );

  async function refresh() {
    setLoading(true);
    try {
      const { data } = await periodsApi.list();
      setPeriods(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    if (editingPeriod) return;
    setEndDate(defaultEndDate(startDate));
    setName(defaultPeriodName(startDate));
  }, [startDate, editingPeriod]);

  function resetCreateForm() {
    const today = toInputDate(new Date());
    setEditingPeriod(null);
    setStartDate(today);
    setEndDate(defaultEndDate(today));
    setName(defaultPeriodName(today));
    setClosePrevious(true);
    setError(null);
  }

  function startCreate() {
    resetCreateForm();
    setShowForm((visible) => !visible || Boolean(editingPeriod));
  }

  function startEdit(period: FinancialPeriod) {
    setEditingPeriod(period);
    setName(period.name);
    setStartDate(toInputDate(period.startDate));
    setEndDate(toInputDate(period.endDate));
    setShowForm(true);
    setError(null);
  }

  function closeForm() {
    resetCreateForm();
    setShowForm(false);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      if (editingPeriod) {
        await periodsApi.update(editingPeriod.id, { name, startDate, endDate });
      } else {
        await periodsApi.create({ name, startDate, endDate, closePrevious });
      }
      await refresh();
      if (editingPeriod) closeForm();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Could not save financial period.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary-50 text-primary flex items-center justify-center">
            <CalendarRange className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-display font-semibold">Financial Periods</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Create one salary cycle for each month based on when your salary actually arrives.
            </p>
          </div>
        </div>
        <Button onClick={showForm ? closeForm : startCreate} className="w-full sm:w-auto">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Close' : 'New period'}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-6">
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Period name</Label>
                  <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End date</Label>
                  <Input id="endDate" type="date" required value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
              </div>

              {!editingPeriod && (
              <label className="flex items-start gap-2 text-sm text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={closePrevious}
                    onChange={(e) => setClosePrevious(e.target.checked)}
                    className="h-4 w-4 rounded border-border"
                  />
                  Close the previous overlapping period one day before this starts
                </label>
              )}

              {error && <p className="text-sm text-destructive bg-expense-soft rounded-lg px-3 py-2">{error}</p>}

              <div className="flex flex-col sm:flex-row gap-2">
                <Button type="submit" className="w-full sm:w-auto" disabled={submitting}>
                  {editingPeriod ? <Edit2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  {submitting ? 'Saving...' : editingPeriod ? 'Save period' : 'Create period'}
                </Button>
                {editingPeriod && (
                  <Button type="button" variant="outline"  className="w-full sm:w-auto" onClick={closeForm}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-4">
          {loading && <p className="p-2 text-sm text-muted-foreground">Loading periods...</p>}
          {!loading && sortedPeriods.length === 0 && (
            <p className="p-2 text-sm text-muted-foreground">
              No financial periods yet. Create your current salary cycle above before adding transactions.
            </p>
          )}
          {!loading && sortedPeriods.length > 0 && (
            <div className="overflow-x-auto">
              <DataGrid
                rows={sortedPeriods}
                columns={columns}
                height={
                  collapsed
                    ? Math.min(700, 112 + sortedPeriods.length * 72)
                    : Math.min(620, 112 + sortedPeriods.length * 72)
                }
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
