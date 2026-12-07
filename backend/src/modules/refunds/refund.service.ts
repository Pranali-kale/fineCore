
import { Prisma, RefundStatus, WalletStatus } from "@prisma/client";
import db from "../../config/db";

type CreateRefundInput = {
  userId: string;
  receiverWalletId: string;
  amount: number;
  reason?: string;
};

export async function createWalletRefund(input: CreateRefundInput) {
  const { userId, receiverWalletId, amount, reason } = input;

  if (!userId || !receiverWalletId) {
    throw new Error("USER_AND_RECEIVER_WALLET_REQUIRED");
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("INVALID_REFUND_AMOUNT");
  }

  const normalizedAmount = new Prisma.Decimal(amount.toFixed(2));

  if (!normalizedAmount.equals(amount)) {
    throw new Error("INVALID_REFUND_AMOUNT");
  }

  return db.$transaction(
    async (tx) => {
      // Get the sender's active INR wallet from the authenticated user.
      const senderWallet = await tx.wallet.findFirst({
        where: {
          userId,
          currency: "INR",
          status: WalletStatus.ACTIVE,
        },
      });

      if (!senderWallet) {
        throw new Error("SENDER_WALLET_NOT_FOUND_OR_INACTIVE");
      }

      // Find the receiver wallet.
      const receiverWallet = await tx.wallet.findUnique({
        where: {
          id: receiverWalletId,
        },
      });

      if (!receiverWallet || receiverWallet.status !== WalletStatus.ACTIVE) {
        throw new Error("RECEIVER_WALLET_NOT_FOUND_OR_INACTIVE");
      }

      if (senderWallet.id === receiverWallet.id) {
        throw new Error("CANNOT_REFUND_TO_SAME_WALLET");
      }

      if (senderWallet.currency !== receiverWallet.currency) {
        throw new Error("WALLET_CURRENCY_MISMATCH");
      }

      // Atomic balance deduction prevents spending more than available.
      const debit = await tx.wallet.updateMany({
        where: {
          id: senderWallet.id,
          status: WalletStatus.ACTIVE,
          availableBalance: {
            gte: normalizedAmount,
          },
        },
        data: {
          availableBalance: {
            decrement: normalizedAmount,
          },
        },
      });

      if (debit.count !== 1) {
        throw new Error("INSUFFICIENT_WALLET_BALANCE");
      }

      await tx.wallet.update({
        where: {
          id: receiverWallet.id,
        },
        data: {
          availableBalance: {
            increment: normalizedAmount,
          },
        },
      });

      const reference = `REF-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;

      const ledgerTransaction = await tx.ledgerTransaction.create({
        data: {
          reference,
          type: "REFUND",
          description: reason?.trim() || "Wallet refund",
        },
      });

      await tx.ledgerEntry.createMany({
        data: [
          {
            transactionId: ledgerTransaction.id,
            walletId: senderWallet.id,
            type: "DEBIT",
            amount: normalizedAmount,
            currency: senderWallet.currency,
          },
          {
            transactionId: ledgerTransaction.id,
            walletId: receiverWallet.id,
            type: "CREDIT",
            amount: normalizedAmount,
            currency: receiverWallet.currency,
          },
        ],
      });

      const refund = await tx.refund.create({
        data: {
          reference,
          senderWalletId: senderWallet.id,
          receiverWalletId: receiverWallet.id,
          amount: normalizedAmount,
          status: RefundStatus.SUCCEEDED,
          reason: reason?.trim() || null,
          ledgerTransactionId: ledgerTransaction.id,
        },
        include: {
          senderWallet: {
            select: {
              id: true,
              currency: true,
            },
          },
          receiverWallet: {
            select: {
              id: true,
              currency: true,
            },
          },
        },
      });

      return refund;
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    }
  );
}

export async function getMyRefunds(userId: string) {
  return db.refund.findMany({
    where: {
      OR: [
        {
          senderWallet: {
            userId,
          },
        },
        {
          receiverWallet: {
            userId,
          },
        },
      ],
    },
    include: {
      senderWallet: {
        select: {
          id: true,
          userId: true,
          currency: true,
        },
      },
      receiverWallet: {
        select: {
          id: true,
          userId: true,
          currency: true,
        },
      },
      ledgerTransaction: {
        select: {
          reference: true,
          type: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}
