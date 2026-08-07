'use client';

import type { FinancialPeriod } from '@/types';

interface SalaryPeriodProgressProps {
  period: FinancialPeriod;
  savings: number;
  expenses: number;
  accountsCount: number;
  budgetsCount: number;
  goalsCount: number;
}

const formatMoney = (value: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);

const formatShortDate = (date: string) =>
  new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(date));

function getDateOnly(value: string) {
  const date = new Date(value);

  return Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  );
}

function getPeriodProgress(period: FinancialPeriod) {
  const start = getDateOnly(period.startDate);
  const end = getDateOnly(period.endDate);

  const now = new Date();
  const today = Date.UTC(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );

  const DAY = 1000 * 60 * 60 * 24;

  // Inclusive period:
  // 7 Aug -> 6 Sep = 31 days
  const totalDays = Math.max(
    1,
    Math.floor((end - start) / DAY) + 1,
  );

  let currentDay = Math.floor((today - start) / DAY) + 1;

  currentDay = Math.max(0, Math.min(currentDay, totalDays));

  const percentage =
    totalDays > 0 ? (currentDay / totalDays) * 100 : 0;

  let status: 'Active' | 'Upcoming' | 'Completed';

  if (period.isClosed || today > end) {
    status = 'Completed';
  } else if (today < start) {
    status = 'Upcoming';
  } else {
    status = 'Active';
  }

  return {
    totalDays,
    currentDay,
    percentage,
    status,
  };
}

export function SalaryPeriodProgress({
  period,
  savings,
  expenses,
  accountsCount,
  budgetsCount,
  goalsCount,
}: SalaryPeriodProgressProps) {
  const {
    totalDays,
    currentDay,
    percentage,
    status,
  } = getPeriodProgress(period);

  const radius = 116;
  const circumference = 2 * Math.PI * radius;

  const progress =
    status === 'Completed'
      ? 100
      : status === 'Upcoming'
        ? 0
        : percentage;

  const dashOffset =
    circumference - (progress / 100) * circumference;

  const statusClass =
    status === 'Active'
      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
      : status === 'Completed'
        ? 'bg-muted text-muted-foreground'
        : 'bg-amber-500/10 text-amber-600 dark:text-amber-400';

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
            {period.name}
          </h2>

          <p className="mt-1 text-sm text-muted-foreground sm:text-base">
            {formatShortDate(period.startDate)} –{' '}
            {formatShortDate(period.endDate)}
          </p>
        </div>

        <span
          className={`w-fit rounded-full px-4 py-1.5 text-sm font-medium ${statusClass}`}
        >
          {status}
        </span>
      </div>

      {/* Main content */}
      <div className="mt-8 flex flex-col items-center">
        <div className="relative h-[290px] w-[290px] sm:h-[330px] sm:w-[330px]">
          <svg
            viewBox="0 0 280 280"
            className="h-full w-full -rotate-90"
            aria-hidden="true"
          >
            {/* Background track */}
            <circle
              cx="140"
              cy="140"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="24"
              className="text-muted"
            />

            {/* Period progress */}
            <circle
              cx="140"
              cy="140"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="24"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="text-indigo-600 transition-all duration-700 dark:text-indigo-500"
            />

            {/* Payday marker - end of cycle */}
            <circle
              cx="140"
              cy={140 - radius}
              r="8"
              className="fill-indigo-600 stroke-card dark:fill-indigo-500"
              strokeWidth="4"
            />
          </svg>

          {/* Center */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            {status === 'Upcoming' ? (
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Starts soon
              </span>
            ) : (
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground sm:text-sm">
                Day {currentDay} of {totalDays}
              </span>
            )}

            <strong className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              {formatMoney(savings)}
            </strong>

            <span className="mt-1 text-sm text-muted-foreground sm:text-base">
              saved so far
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-indigo-600 dark:bg-indigo-500" />
            <span>
              Savings ·{' '}
              <strong className="font-medium text-foreground">
                {formatMoney(savings)}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-muted-foreground/35" />
            <span>
              Expenses ·{' '}
              <strong className="font-medium text-foreground">
                {formatMoney(expenses)}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="relative h-3 w-3 rounded-full border-2 border-indigo-600 dark:border-indigo-500">
              <span className="absolute inset-[2px] rounded-full bg-card" />
            </span>

            <span>Payday marker</span>
          </div>
        </div>

        {/* Bottom statistics */}
        <div className="mt-8 grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
          <StatBox value={accountsCount} label="Accounts" />
          <StatBox value={budgetsCount} label="Budgets" />
          <StatBox value={goalsCount} label="Goals" />
        </div>
      </div>
    </section>
  );
}

function StatBox({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  return (
    <div className="rounded-2xl bg-muted/60 px-4 py-5 text-center">
      <div className="text-2xl font-semibold tracking-tight">
        {value}
      </div>

      <div className="mt-1 text-sm text-muted-foreground">
        {label}
      </div>
    </div>
  );
}
