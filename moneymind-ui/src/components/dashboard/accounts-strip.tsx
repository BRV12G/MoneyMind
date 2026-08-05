import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Wallet, Landmark, PiggyBank as PiggyBankIcon } from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import type { Bank } from '@/types';

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  CASH: Wallet,
  BANK: Landmark,
  SAVINGS: PiggyBankIcon,
};

export function AccountsStrip({ banks }: { banks: Bank[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Accounts</CardTitle>
      </CardHeader>
      <CardContent className="grid sm:grid-cols-2 gap-3">
        {banks.map((bank) => {
          const Icon = ICONS[bank.type] ?? Wallet;
          return (
            <div
              key={bank.id}
              className="flex items-center gap-3 border border-border rounded-xl p-3"
            >
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${bank.color}20`, color: bank.color }}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{bank.name}</p>
                <p className="text-sm text-muted-foreground">{formatCurrency(bank.balance)}</p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
