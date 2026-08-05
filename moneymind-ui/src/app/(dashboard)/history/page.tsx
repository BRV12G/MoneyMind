'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { History } from 'lucide-react';
import { dashboardApi } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { cn, formatCurrency, formatDate } from '@/lib/utils';

export default function HistoryPage() {
  const [rows, setRows] = useState<any[]>([]);

  useEffect(() => {
    dashboardApi.history().then(({ data }) => setRows(data));
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-6 lg:px-10 py-8 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary">
          <History className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-semibold">Monthly history</h1>
          <p className="text-sm text-muted-foreground mt-1">Review past financial periods at a glance.</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-0 divide-y divide-border">
          {rows.length === 0 && <p className="p-6 text-sm text-muted-foreground">No periods yet.</p>}
          {rows.map((row) => (
            <Link
              key={row.periodId}
              href={`/dashboard?period=${row.periodId}`}
              className="flex items-center justify-between p-4 hover:bg-muted transition-colors"
            >
              <div>
                <p className="font-medium">{row.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(row.startDate)} – {formatDate(row.endDate)}
                </p>
              </div>
              <div className="text-right">
                <p className={cn('text-sm font-semibold', row.savings >= 0 ? 'text-income' : 'text-expense')}>
                  Savings: {formatCurrency(row.savings)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Income {formatCurrency(row.income)} · Expenses {formatCurrency(row.expenses)}
                </p>
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
