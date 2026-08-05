-- Financial periods are now explicit salary-cycle ranges, not generated from
-- one fixed salary day on the user profile.
ALTER TABLE "users" DROP COLUMN IF EXISTS "periodStartDay";
