ALTER TYPE "BankType" ADD VALUE IF NOT EXISTS 'INVESTMENT';

ALTER TABLE "banks"
  ADD COLUMN "investmentType" "InvestmentType",
  ADD COLUMN "currentValue" DECIMAL(14, 2),
  ADD COLUMN "notes" TEXT;
