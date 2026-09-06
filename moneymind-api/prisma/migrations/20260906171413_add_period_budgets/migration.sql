-- CreateTable
CREATE TABLE "budgets" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "financialPeriodId" TEXT NOT NULL,
    "limit" DECIMAL(14,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "budgets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "budgets_userId_financialPeriodId_idx" ON "budgets"("userId", "financialPeriodId");

-- CreateIndex
CREATE UNIQUE INDEX "budgets_userId_categoryId_financialPeriodId_key" ON "budgets"("userId", "categoryId", "financialPeriodId");

-- AddForeignKey
ALTER TABLE "budgets" ADD CONSTRAINT "budgets_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "budgets" ADD CONSTRAINT "budgets_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "budgets" ADD CONSTRAINT "budgets_financialPeriodId_fkey" FOREIGN KEY ("financialPeriodId") REFERENCES "financial_periods"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Carry existing category-level budget limits into each existing financial period
-- before removing the old global column.
INSERT INTO "budgets" (
    "id",
    "userId",
    "categoryId",
    "financialPeriodId",
    "limit",
    "createdAt",
    "updatedAt"
)
SELECT
    md5(c."id" || fp."id"),
    c."userId",
    c."id",
    fp."id",
    c."budgetLimit",
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "categories" c
JOIN "financial_periods" fp ON fp."userId" = c."userId"
WHERE c."type" = 'EXPENSE'
  AND c."budgetLimit" IS NOT NULL;

-- AlterTable
ALTER TABLE "categories" DROP COLUMN "budgetLimit";
