-- DropForeignKey
ALTER TABLE "Refund" DROP CONSTRAINT "Refund_paymentIntentId_fkey";

-- AlterTable
ALTER TABLE "Refund" ADD COLUMN     "receiverWalletId" UUID,
ADD COLUMN     "senderWalletId" UUID,
ALTER COLUMN "paymentIntentId" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "Refund_senderWalletId_createdAt_idx" ON "Refund"("senderWalletId", "createdAt");

-- CreateIndex
CREATE INDEX "Refund_receiverWalletId_createdAt_idx" ON "Refund"("receiverWalletId", "createdAt");

-- AddForeignKey
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_paymentIntentId_fkey" FOREIGN KEY ("paymentIntentId") REFERENCES "PaymentIntent"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_senderWalletId_fkey" FOREIGN KEY ("senderWalletId") REFERENCES "Wallet"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_receiverWalletId_fkey" FOREIGN KEY ("receiverWalletId") REFERENCES "Wallet"("id") ON DELETE SET NULL ON UPDATE CASCADE;
