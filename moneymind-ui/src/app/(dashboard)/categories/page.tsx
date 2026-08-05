'use client';

import { useEffect, useState } from 'react';
import { Edit2, Plus, Tag, Trash2, X } from 'lucide-react';
import { categoriesApi } from '@/lib/api';
import type { Category, CategoryType } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatCurrency } from '@/lib/utils';

const SWATCHES = ['#22C55E', '#EF4444', '#F97316', '#3B82F6', '#EC4899', '#8B5CF6', '#EAB308', '#06B6D4'];

export default function CategoriesPage() {
  const [income, setIncome] = useState<Category[]>([]);
  const [expense, setExpense] = useState<Category[]>([]);
  const [activeForm, setActiveForm] = useState<{ type: CategoryType; category?: Category } | null>(null);

  function refresh() {
    categoriesApi.list('INCOME').then(({ data }) => setIncome(data));
    categoriesApi.list('EXPENSE').then(({ data }) => setExpense(data));
  }

  useEffect(refresh, []);

  function closeForm() {
    setActiveForm(null);
  }

  function afterSaved() {
    closeForm();
    refresh();
  }

  async function archive(category: Category) {
    const ok = window.confirm(`Remove "${category.name}" from active categories? Old transactions will stay in your history.`);
    if (!ok) return;
    await categoriesApi.archive(category.id);
    refresh();
  }

  return (
    <div className="max-w-5xl mx-auto px-6 lg:px-10 py-8 space-y-8">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary">
          <Tag className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-semibold">Categories</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Organize income sources and expense buckets for transactions and budgets.
          </p>
        </div>
      </div>

      <CategoryGroup
        title="Income sources"
        items={income}
        activeForm={activeForm}
        onAddClick={() => setActiveForm(activeForm?.type === 'INCOME' && !activeForm.category ? null : { type: 'INCOME' })}
        onEdit={(category) => setActiveForm({ type: 'INCOME', category })}
        onArchive={archive}
        onSaved={afterSaved}
        onCancel={closeForm}
        type="INCOME"
      />

      <CategoryGroup
        title="Expense categories"
        items={expense}
        activeForm={activeForm}
        onAddClick={() => setActiveForm(activeForm?.type === 'EXPENSE' && !activeForm.category ? null : { type: 'EXPENSE' })}
        onEdit={(category) => setActiveForm({ type: 'EXPENSE', category })}
        onArchive={archive}
        onSaved={afterSaved}
        onCancel={closeForm}
        type="EXPENSE"
      />
    </div>
  );
}

function CategoryGroup({
  title,
  items,
  activeForm,
  onAddClick,
  onEdit,
  onArchive,
  onSaved,
  onCancel,
  type,
}: {
  title: string;
  items: Category[];
  activeForm: { type: CategoryType; category?: Category } | null;
  onAddClick: () => void;
  onEdit: (category: Category) => void;
  onArchive: (category: Category) => void;
  onSaved: () => void;
  onCancel: () => void;
  type: CategoryType;
}) {
  const showingForm = activeForm?.type === type;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-semibold">{title}</h2>
          <p className="text-xs text-muted-foreground mt-1">{items.length} active</p>
        </div>
        <Button size="sm" variant="outline" onClick={onAddClick}>
          {showingForm && !activeForm?.category ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showingForm && !activeForm?.category ? 'Close' : 'New'}
        </Button>
      </div>

      {showingForm && (
        <CategoryForm
          type={type}
          category={activeForm.category}
          onSaved={onSaved}
          onCancel={onCancel}
        />
      )}

      <Card>
        <CardContent className="p-0 divide-y divide-border">
          {items.length === 0 && <p className="p-6 text-sm text-muted-foreground">No categories yet.</p>}
          {items.map((category) => (
            <div key={category.id} className="flex items-center gap-4 p-4">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${category.color}18` }}
              >
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: category.color }} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{category.name}</p>
                <p className="text-xs text-muted-foreground">
                  {type === 'EXPENSE'
                    ? category.budgetLimit
                      ? `Budget limit ${formatCurrency(category.budgetLimit)}`
                      : 'No budget limit'
                    : 'Income category'}
                </p>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onEdit(category)}
                  className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
                  aria-label={`Edit ${category.name}`}
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onArchive(category)}
                  className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-muted"
                  aria-label={`Remove ${category.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </section>
  );
}

function CategoryForm({
  type,
  category,
  onSaved,
  onCancel,
}: {
  type: CategoryType;
  category?: Category;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(category?.name ?? '');
  const [color, setColor] = useState(category?.color ?? SWATCHES[0]);
  const [budgetLimit, setBudgetLimit] = useState(category?.budgetLimit ? String(category.budgetLimit) : '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        name,
        color,
        budgetLimit: type === 'EXPENSE' && budgetLimit ? Number(budgetLimit) : undefined,
      };

      if (category) await categoriesApi.update(category.id, payload);
      else await categoriesApi.create({ ...payload, type });

      onSaved();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Could not save category.');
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
              <Input required placeholder="e.g. Groceries" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            {type === 'EXPENSE' && (
              <div className="space-y-2">
                <Label>Budget limit</Label>
                <Input
                  type="number"
                  placeholder="Optional"
                  value={budgetLimit}
                  onChange={(e) => setBudgetLimit(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {SWATCHES.map((swatch) => (
                <button
                  type="button"
                  key={swatch}
                  onClick={() => setColor(swatch)}
                  className="w-7 h-7 rounded-full border-2"
                  style={{ backgroundColor: swatch, borderColor: color === swatch ? '#0F172A' : 'transparent' }}
                  aria-label={`Use ${swatch}`}
                />
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-destructive bg-expense-soft rounded-lg px-3 py-2">{error}</p>}

          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={submitting}>
              {submitting ? 'Saving...' : category ? 'Save category' : 'Create category'}
            </Button>
            {category && (
              <Button type="button" size="sm" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
