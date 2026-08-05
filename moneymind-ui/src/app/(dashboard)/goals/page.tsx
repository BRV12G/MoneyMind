'use client';

import { useEffect, useMemo, useState } from 'react';
import { Calendar, Edit2, Plus, Target, Trash2, X } from 'lucide-react';
import { banksApi, goalsApi } from '@/lib/api';
import type { Bank, Goal } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { formatCurrency, formatDate } from '@/lib/utils';

type ContributionDraft = {
  amount: string;
  date: string;
  bankId: string;
  fundToBankId: string;
};

function today() {
  return new Date().toISOString().slice(0, 10);
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [accounts, setAccounts] = useState<Bank[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [contributing, setContributing] = useState<string | null>(null);
  const [draft, setDraft] = useState<ContributionDraft>({ amount: '', date: today(), bankId: '', fundToBankId: '' });
  const [contributionError, setContributionError] = useState<string | null>(null);

  const activeGoals = useMemo(() => goals.filter((goal) => !goal.isAchieved), [goals]);
  const completedGoals = useMemo(() => goals.filter((goal) => goal.isAchieved), [goals]);
  const fundingAccounts = useMemo(() => accounts.filter((account) => account.type !== 'GOAL'), [accounts]);
  const goalAccounts = useMemo(() => accounts.filter((account) => account.type === 'GOAL'), [accounts]);

  function refresh() {
    goalsApi.list().then(({ data }) => setGoals(data));
    banksApi.list().then(({ data }) => setAccounts(data));
  }

  useEffect(refresh, []);

  function openCreate() {
    setEditingGoal(null);
    setShowForm((visible) => !visible);
  }

  function openEdit(goal: Goal) {
    setEditingGoal(goal);
    setShowForm(true);
  }

  function closeForm() {
    setEditingGoal(null);
    setShowForm(false);
  }

  function startContribute(id: string | null) {
    setContributing(id);
    setContributionError(null);
    setDraft({ amount: '', date: today(), bankId: '', fundToBankId: '' });
  }

  async function contribute(id: string) {
    if (!draft.amount || !draft.bankId) return;
    setContributionError(null);
    try {
      await goalsApi.contribute(id, {
        amount: Number(draft.amount),
        date: draft.date,
        bankId: draft.bankId,
        fundToBankId: draft.fundToBankId || undefined,
      });
      startContribute(null);
      refresh();
    } catch (e: any) {
      setContributionError(e?.response?.data?.message || 'Could not add funds.');
    }
  }

  async function remove(goal: Goal) {
    const ok = window.confirm(`Delete "${goal.name}"? This cannot be undone.`);
    if (!ok) return;
    await goalsApi.remove(goal.id);
    refresh();
  }

  return (
    <div className="max-w-4xl mx-auto px-6 lg:px-10 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary">
            <Target className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-semibold">Goals</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Goal funding is recorded as transfers into a goal account.
            </p>
          </div>
        </div>
        <Button onClick={openCreate}>
          {showForm && !editingGoal ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm && !editingGoal ? 'Close' : 'New goal'}
        </Button>
      </div>

      {showForm && (
        <GoalForm
          goal={editingGoal}
          onCancel={closeForm}
          onSaved={() => {
            closeForm();
            refresh();
          }}
        />
      )}

      <GoalSection
        title="Active goals"
        goals={activeGoals}
        contributing={contributing}
        draft={draft}
        contributionError={contributionError}
        fundingAccounts={fundingAccounts}
        goalAccounts={goalAccounts}
        onDraftChange={(patch) => setDraft((current) => ({ ...current, ...patch }))}
        onStartContribute={startContribute}
        onContribute={contribute}
        onEdit={openEdit}
        onRemove={remove}
      />

      <GoalSection
        title="Completed goals"
        goals={completedGoals}
        contributing={contributing}
        draft={draft}
        contributionError={contributionError}
        fundingAccounts={fundingAccounts}
        goalAccounts={goalAccounts}
        onDraftChange={(patch) => setDraft((current) => ({ ...current, ...patch }))}
        onStartContribute={startContribute}
        onContribute={contribute}
        onEdit={openEdit}
        onRemove={remove}
        emptyText="No completed goals yet."
      />
    </div>
  );
}

function GoalSection({
  title,
  goals,
  contributing,
  draft,
  contributionError,
  fundingAccounts,
  goalAccounts,
  onDraftChange,
  onStartContribute,
  onContribute,
  onEdit,
  onRemove,
  emptyText = 'No active goals yet.',
}: {
  title: string;
  goals: Goal[];
  contributing: string | null;
  draft: ContributionDraft;
  contributionError: string | null;
  fundingAccounts: Bank[];
  goalAccounts: Bank[];
  onDraftChange: (patch: Partial<ContributionDraft>) => void;
  onStartContribute: (id: string | null) => void;
  onContribute: (id: string) => void;
  onEdit: (goal: Goal) => void;
  onRemove: (goal: Goal) => void;
  emptyText?: string;
}) {
  return (
    <section className="space-y-4">
      <h2 className="font-display font-semibold">{title}</h2>
      {goals.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">{emptyText}</CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              contributing={contributing}
              draft={draft}
              contributionError={contributionError}
              fundingAccounts={fundingAccounts}
              goalAccounts={goalAccounts}
              onDraftChange={onDraftChange}
              onStartContribute={onStartContribute}
              onContribute={onContribute}
              onEdit={onEdit}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function GoalCard({
  goal,
  contributing,
  draft,
  contributionError,
  fundingAccounts,
  goalAccounts,
  onDraftChange,
  onStartContribute,
  onContribute,
  onEdit,
  onRemove,
}: {
  goal: Goal;
  contributing: string | null;
  draft: ContributionDraft;
  contributionError: string | null;
  fundingAccounts: Bank[];
  goalAccounts: Bank[];
  onDraftChange: (patch: Partial<ContributionDraft>) => void;
  onStartContribute: (id: string | null) => void;
  onContribute: (id: string) => void;
  onEdit: (goal: Goal) => void;
  onRemove: (goal: Goal) => void;
}) {
  const pct = Math.min(100, Math.round((Number(goal.currentAmount) / Number(goal.targetAmount)) * 100));
  const isContributing = contributing === goal.id;

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start gap-3 mb-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${goal.color}20`, color: goal.color }}
          >
            <Target className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium truncate">{goal.name}</p>
            <p className="text-xs text-muted-foreground">
              {formatCurrency(goal.currentAmount)} of {formatCurrency(goal.targetAmount)}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => onEdit(goal)} className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted" aria-label={`Edit ${goal.name}`}>
              <Edit2 className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => onRemove(goal)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-muted" aria-label={`Delete ${goal.name}`}>
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <Progress value={pct} indicatorClassName="bg-secondary" />

        {(goal.targetDate || goal.notes) && (
          <div className="mt-3 space-y-2">
            {goal.targetDate && (
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Target date: {formatDate(goal.targetDate)}
              </p>
            )}
            {goal.notes && <p className="text-xs text-muted-foreground">{goal.notes}</p>}
          </div>
        )}

        {isContributing ? (
          <div className="mt-4 space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <Input type="number" placeholder="Amount" value={draft.amount} onChange={(e) => onDraftChange({ amount: e.target.value })} autoFocus />
              <Input type="date" value={draft.date} onChange={(e) => onDraftChange({ date: e.target.value })} />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <select required value={draft.bankId} onChange={(e) => onDraftChange({ bankId: e.target.value })} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm">
                <option value="">Fund from account</option>
                {fundingAccounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
              </select>
              <select value={draft.fundToBankId} onChange={(e) => onDraftChange({ fundToBankId: e.target.value })} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm">
                <option value="">Goals</option>
                {goalAccounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
              </select>
            </div>
            {contributionError && <p className="text-sm text-destructive bg-expense-soft rounded-lg px-3 py-2">{contributionError}</p>}
            <div className="flex gap-2">
              <Button size="sm" onClick={() => onContribute(goal.id)}>Add funds</Button>
              <Button size="sm" variant="outline" onClick={() => onStartContribute(null)}>Cancel</Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between mt-3">
            <span className="text-xs font-medium text-muted-foreground">{pct}%</span>
            <Button size="sm" variant="outline" onClick={() => onStartContribute(goal.id)}>
              Add funds
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function GoalForm({
  goal,
  onSaved,
  onCancel,
}: {
  goal: Goal | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(goal?.name ?? '');
  const [targetAmount, setTargetAmount] = useState(goal ? String(goal.targetAmount) : '');
  const [targetDate, setTargetDate] = useState(goal?.targetDate ? goal.targetDate.slice(0, 10) : '');
  const [notes, setNotes] = useState(goal?.notes ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        name,
        targetAmount: Number(targetAmount),
        targetDate: targetDate || undefined,
        notes: notes || undefined,
      };

      if (goal) await goalsApi.update(goal.id, payload);
      else await goalsApi.create(payload);

      onSaved();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Could not save goal.');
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
              <Label>Goal name</Label>
              <Input required placeholder="Emergency Fund" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Target amount</Label>
              <Input type="number" required value={targetAmount} onChange={(e) => setTargetAmount(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Target date</Label>
            <Input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>Notes</Label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Why this goal matters, rules for contributing, or anything you want to remember"
              className="min-h-24 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          {error && <p className="text-sm text-destructive bg-expense-soft rounded-lg px-3 py-2">{error}</p>}

          <div className="flex gap-2">
            <Button type="submit" disabled={submitting}>{submitting ? 'Saving...' : goal ? 'Save goal' : 'Create goal'}</Button>
            {goal && <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
