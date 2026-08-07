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

  const totalDays = Math.max(
    1,
    Math.floor((end - start) / DAY) + 1,
  );

  let currentDay =
    Math.floor((today - start) / DAY) + 1;

  currentDay = Math.max(
    0,
    Math.min(currentDay, totalDays),
  );

  const progress =
    totalDays > 0
      ? currentDay / totalDays
      : 0;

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
    progress,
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
    progress,
    status,
  } = getPeriodProgress(period);

  /*
   * ---------------------------------------------------------
   * DAY RING
   * ---------------------------------------------------------
   */

  const dayRadius = 108;
  const dayCenter = 140;

  const dayCircumference =
    2 * Math.PI * dayRadius;

  const dayRingProgress =
    status === 'Upcoming'
      ? 0
      : status === 'Completed'
        ? 1
        : progress;

  const dayDashOffset =
    dayCircumference * (1 - dayRingProgress);

  const markerAngle =
    dayRingProgress * 2 * Math.PI - Math.PI / 2;

  const markerX =
    dayCenter +
    dayRadius * Math.cos(markerAngle);

  const markerY =
    dayCenter +
    dayRadius * Math.sin(markerAngle);

  const remainingDays =
    status === 'Upcoming'
      ? totalDays
      : Math.max(totalDays - currentDay, 0);

  /*
   * ---------------------------------------------------------
   * MONEY RING
   * ---------------------------------------------------------
   */

  const moneyRadius = 108;
  const moneyCenter = 140;

  const moneyCircumference =
    2 * Math.PI * moneyRadius;

  const totalMoney =
    Math.max(savings + expenses, 0);

  const savingsProgress =
    totalMoney > 0
      ? savings / totalMoney
      : 0;

  const expensesProgress =
    totalMoney > 0
      ? expenses / totalMoney
      : 0;

  const savingsDashLength =
    moneyCircumference * savingsProgress;

  const expensesDashLength =
    moneyCircumference * expensesProgress;

  const savingsPercent =
    Math.round(savingsProgress * 100);

  const expensesPercent =
    Math.round(expensesProgress * 100);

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

      {/* Two rings */}
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* =====================================================
            DAY RING
        ====================================================== */}
        <div className="flex flex-col items-center">
          <h3 className="text-sm font-semibold text-foreground">
            Salary period
          </h3>

          <p className="mt-1 text-xs text-muted-foreground">
            Time through this salary cycle
          </p>

          <div className="relative mt-5 h-[290px] w-[290px] sm:h-[310px] sm:w-[310px]">
            <svg
              viewBox="0 0 280 280"
              className="h-full w-full"
              aria-hidden="true"
            >
              {/* Remaining days */}
              <circle
                cx={dayCenter}
                cy={dayCenter}
                r={dayRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth="22"
                className="text-muted"
              />

              {/* Elapsed days */}
              <circle
                cx={dayCenter}
                cy={dayCenter}
                r={dayRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth="22"
                strokeLinecap="round"
                strokeDasharray={dayCircumference}
                strokeDashoffset={dayDashOffset}
                transform={`rotate(-90 ${dayCenter} ${dayCenter})`}
                className="text-indigo-600 transition-all duration-700 dark:text-indigo-500"
              />

              {/* Today marker */}
              {status === 'Active' && (
                <circle
                  cx={markerX}
                  cy={markerY}
                  r="7"
                  fill="hsl(var(--card))"
                  stroke="currentColor"
                  strokeWidth="4"
                  className="text-indigo-600 dark:text-indigo-500"
                />
              )}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              {status === 'Upcoming' ? (
                <>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Starts soon
                  </span>

                  <strong className="mt-2 text-3xl font-bold">
                    {totalDays}
                  </strong>

                  <span className="mt-1 text-sm text-muted-foreground">
                    days
                  </span>
                </>
              ) : status === 'Completed' ? (
                <>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Completed
                  </span>

                  <strong className="mt-2 text-3xl font-bold">
                    {totalDays}
                  </strong>

                  <span className="mt-1 text-sm text-muted-foreground">
                    days
                  </span>
                </>
              ) : (
                <>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Day
                  </span>

                  <strong className="mt-2 text-3xl font-bold">
                    {currentDay}
                  </strong>

                  <span className="mt-1 text-sm text-muted-foreground">
                    of {totalDays}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Day legend */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-indigo-600 dark:bg-indigo-500" />

              <span>
                Elapsed ·{' '}
                <strong className="font-medium text-foreground">
                  {status === 'Upcoming'
                    ? '0 days'
                    : `${currentDay} ${
                        currentDay === 1 ? 'day' : 'days'
                      }`}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-muted-foreground/25" />

              <span>
                Remaining ·{' '}
                <strong className="font-medium text-foreground">
                  {remainingDays}{' '}
                  {remainingDays === 1 ? 'day' : 'days'}
                </strong>
              </span>
            </div>

            {status === 'Active' && (
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full border-2 border-indigo-600 bg-card dark:border-indigo-500" />

                <span>Today</span>
              </div>
            )}
          </div>
        </div>

        {/* =====================================================
            SAVINGS / EXPENSES RING
        ====================================================== */}
        <div className="flex flex-col items-center">
          <h3 className="text-sm font-semibold text-foreground">
            Money split
          </h3>

          <p className="mt-1 text-xs text-muted-foreground">
            Savings compared with expenses
          </p>

          <div className="relative mt-5 h-[290px] w-[290px] sm:h-[310px] sm:w-[310px]">
            <svg
              viewBox="0 0 280 280"
              className="h-full w-full"
              aria-hidden="true"
            >
              {/* Background */}
              <circle
                cx={moneyCenter}
                cy={moneyCenter}
                r={moneyRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth="22"
                className="text-muted"
              />

              {/* Savings segment */}
              {totalMoney > 0 && (
                <circle
                  cx={moneyCenter}
                  cy={moneyCenter}
                  r={moneyRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="22"
                  strokeLinecap="round"
                  strokeDasharray={`${savingsDashLength} ${
                    moneyCircumference - savingsDashLength
                  }`}
                  transform={`rotate(-90 ${moneyCenter} ${moneyCenter})`}
                  className="text-indigo-600 dark:text-indigo-500"
                />
              )}

              {/* Expenses segment */}
              {totalMoney > 0 && expenses > 0 && (
                <circle
                  cx={moneyCenter}
                  cy={moneyCenter}
                  r={moneyRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="22"
                  strokeLinecap="round"
                  strokeDasharray={`${expensesDashLength} ${
                    moneyCircumference - expensesDashLength
                  }`}
                  strokeDashoffset={-savingsDashLength}
                  transform={`rotate(-90 ${moneyCenter} ${moneyCenter})`}
                  className="text-rose-500"
                />
              )}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Saved
              </span>

              <strong className="mt-2 text-3xl font-bold tracking-tight">
                {formatMoney(savings)}
              </strong>

              <span className="mt-1 text-sm text-muted-foreground">
                {savingsPercent}% of tracked money
              </span>
            </div>
          </div>

          {/* Money legend */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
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
              <span className="h-3 w-3 rounded-full bg-rose-500" />

              <span>
                Expenses ·{' '}
                <strong className="font-medium text-foreground">
                  {formatMoney(expenses)}
                </strong>
              </span>
            </div>
          </div>

          <div className="mt-2 text-xs text-muted-foreground">
            {expensesPercent}% spent · {savingsPercent}% saved
          </div>
        </div>
      </div>

      {/* Bottom statistics */}
      <div className="mt-10 grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
        <StatBox
          value={accountsCount}
          label="Accounts"
        />

        <StatBox
          value={budgetsCount}
          label="Budgets"
        />

        <StatBox
          value={goalsCount}
          label="Goals"
        />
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
