'use client';

import { useEffect, useState } from 'react';
import { Edit2, Landmark, PiggyBank as PiggyBankIcon, Plus, Target, Trash2, TrendingUp, Wallet, X } from 'lucide-react';
import { banksApi } from '@/lib/api';
import type { Bank, BankType } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatCurrency } from '@/lib/utils';

const ICONS: Record<string, any> = { CASH: Wallet, BANK: Landmark, SAVINGS: PiggyBankIcon, INVESTMENT: TrendingUp, GOAL: Target };
const SWATCHES = ['#4F46E5', '#10B981', '#F59E0B', '#E11D48', '#2563EB', '#8B5CF6', '#F97316', '#0EA5E9'];

export default function BanksPage() {
  const [banks, setBanks] = useState<Bank[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingBank, setEditingBank] = useState<Bank | null>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState<BankType>('BANK');
  const [color, setColor] = useState(SWATCHES[0]);
  const [openingBalance, setOpeningBalance] = useState('0');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function refresh() {
    banksApi.list().then(({ data }) => setBanks(data));
  }

  useEffect(refresh, []);

  function resetForm() {
    setEditingBank(null);
    setName('');
    setType('BANK');
    setColor(SWATCHES[0]);
    setOpeningBalance('0');
    setError(null);
  }

  function startCreate() {
    resetForm();
    setShowForm((visible) => !visible);
  }

  function startEdit(bank: Bank) {
    setEditingBank(bank);
    setName(bank.name);
    setType(bank.type);
    setColor(bank.color);
    setShowForm(true);
    setError(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      if (editingBank) {
        await banksApi.update(editingBank.id, { name, type, color });
      } else {
        await banksApi.create({ name, type, color, openingBalance: Number(openingBalance) });
      }
      resetForm();
      setShowForm(false);
      refresh();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Could not save account.');
    } finally {
      setSubmitting(false);
    }
  }

  async function archive(id: string) {
    const ok = window.confirm('Remove this account from active accounts? Old transactions will stay in your history.');
    if (!ok) return;
    await banksApi.archive(id);
    refresh();
  }

  const total = banks.reduce((s, b) => s + Number(b.balance), 0);

  return (
    <div className="max-w-4xl mx-auto px-6 lg:px-10 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-semibold">Accounts</h1>
            <p className="text-sm text-muted-foreground mt-1">Total balance: {formatCurrency(total)}</p>
          </div>
        </div>
        <Button onClick={startCreate}>
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Close' : 'Add account'}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-6">
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input
                    required
                    placeholder="e.g. HDFC, Cash, Emergency Savings"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Type</Label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as BankType)}
                    className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                  >
                    <option value="BANK">Bank</option>
                    <option value="CASH">Cash</option>
                    <option value="SAVINGS">Savings</option>
                    <option value="WALLET">Wallet</option>
                    <option value="INVESTMENT">Investment</option>
                    <option value="GOAL">Goal</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>

              {editingBank ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Opening balance</Label>
                    <Input
                      type="text"
                      value={formatCurrency(Number(editingBank.openingBalance))}
                      disabled
                    />
                    <p className="text-xs text-muted-foreground">
                      Balance when this account was created.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Current balance</Label>
                    <Input
                      type="text"
                      value={formatCurrency(Number(editingBank.balance))}
                      disabled
                    />
                    <p className="text-xs text-muted-foreground">
                      Calculated from recorded account activity.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label>Opening balance</Label>
                  <Input
                    type="number"
                    value={openingBalance}
                    onChange={(e) => setOpeningBalance(e.target.value)}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label>Color</Label>
                <div className="flex gap-2">
                  {SWATCHES.map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setColor(c)}
                      className="w-8 h-8 rounded-full border-2"
                      style={{ backgroundColor: c, borderColor: color === c ? '#0F172A' : 'transparent' }}
                      aria-label={`Use ${c}`}
                    />
                  ))}
                </div>
              </div>

              {error && <p className="text-sm text-destructive bg-expense-soft rounded-lg px-3 py-2">{error}</p>}

              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? 'Saving...' : editingBank ? 'Save account' : 'Add account'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        {banks.map((bank) => {
          const Icon = ICONS[bank.type] ?? Wallet;
          return (
            <Card key={bank.id}>
              <CardContent className="p-5 flex items-center gap-4">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${bank.color}20`, color: bank.color }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate">{bank.name}</p>
                  <p className="text-lg font-display font-semibold">{formatCurrency(bank.balance)}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => startEdit(bank)}
                    className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
                    aria-label={`Edit ${bank.name}`}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => archive(bank.id)}
                    className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-muted"
                    aria-label={`Remove ${bank.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
