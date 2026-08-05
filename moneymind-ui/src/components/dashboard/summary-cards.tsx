import { ArrowDownRight, ArrowUpRight, PiggyBank } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn, formatCurrency } from '@/lib/utils';

export function SummaryCards({
  income,
  expenses,
  savings,
  savingsRate,
}: {
  income: number;
  expenses: number;
  savings: number;
  savingsRate: number;
}) {
  return (
    <div className="grid sm:grid-cols-3 gap-4">
      <SummaryCard
        label="Income"
        amount={income}
        icon={<ArrowUpRight className="w-5 h-5" />}
        tone="income"
      />
      <SummaryCard
        label="Expenses"
        amount={expenses}
        icon={<ArrowDownRight className="w-5 h-5" />}
        tone="expense"
      />
      <SummaryCard
        label="Savings"
        amount={savings}
        sub={`${savingsRate}% of income`}
        icon={<PiggyBank className="w-5 h-5" />}
        tone="transfer"
      />
    </div>
  );
}

function SummaryCard({
  label,
  amount,
  sub,
  icon,
  tone,
}: {
  label: string;
  amount: number;
  sub?: string;
  icon: React.ReactNode;
  tone: 'income' | 'expense' | 'transfer';
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-muted-foreground">{label}</span>
          <div
            className={cn(
              'w-9 h-9 rounded-lg flex items-center justify-center',
              tone === 'income' && 'bg-income-soft text-income',
              tone === 'expense' && 'bg-expense-soft text-expense',
              tone === 'transfer' && 'bg-transfer-soft text-transfer',
            )}
          >
            {icon}
          </div>
        </div>
        <p className="text-3xl font-display font-semibold tracking-tight">{formatCurrency(amount)}</p>
        {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
      </CardContent>
    </Card>
  );
}
