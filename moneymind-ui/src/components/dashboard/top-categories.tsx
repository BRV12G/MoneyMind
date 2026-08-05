import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { formatCurrency, cn } from '@/lib/utils';

interface Item {
  categoryId: string;
  name: string;
  color: string;
  amount: number;
}

export function TopCategories({ items }: { items: Item[] }) {
  const max = Math.max(...items.map((i) => i.amount), 1);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Top expense categories</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.length === 0 && (
          <p className="text-sm text-muted-foreground">No expenses logged for this period yet.</p>
        )}
        {items.map((item) => (
          <div key={item.categoryId}>
            <div className="flex items-center justify-between text-sm mb-1.5">
              <span className="font-medium">{item.name}</span>
              <span className="text-muted-foreground">{formatCurrency(item.amount)}</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${(item.amount / max) * 100}%`, backgroundColor: item.color }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
