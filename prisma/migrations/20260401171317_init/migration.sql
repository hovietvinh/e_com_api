-- AlterTable
ALTER TABLE "payments" ADD COLUMN     "currency" TEXT NOT NULL DEFAULT 'usd';

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");
