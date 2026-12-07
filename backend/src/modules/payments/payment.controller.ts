
import { Request, Response } from "express";
import { randomUUID } from "crypto";
import { z } from "zod";
import prisma from "../../config/db";

const depositSchema = z.object({
  amount: z.number().positive().max(100000).refine(
    (value) => Number.isFinite(value) && Math.round(value * 100) === value * 100,
    "Amount must have at most 2 decimal places"
  ),
});

const TREASURY_WALLET_ID =
  "0102e0fc-21dc-4813-b39c-b6a7b3773e3c";

export const mockDeposit = async (req: Request, res: Response) => {
  try {
    const parsed = depositSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid deposit amount",
        errors: parsed.error.flatten(),
      });
    }

    const amount = parsed.data.amount;

    if (!req.user?.userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const customerWallet = await tx.wallet.findFirst({
        where: {
          userId: req.user!.userId,
          currency: "INR",
          status: "ACTIVE",
        },
      });

      if (!customerWallet) {
        throw new Error("ACTIVE_WALLET_NOT_FOUND");
      }

      const treasuryWallet = await tx.wallet.findUnique({
        where: { id: TREASURY_WALLET_ID },
      });

      if (!treasuryWallet || treasuryWallet.status !== "ACTIVE") {
        throw new Error("TREASURY_NOT_AVAILABLE");
      }

      if (treasuryWallet.currency !== customerWallet.currency) {
        throw new Error("CURRENCY_MISMATCH");
      }

      const debit = await tx.wallet.updateMany({
        where: {
          id: treasuryWallet.id,
          status: "ACTIVE",
          availableBalance: { gte: amount },
        },
        data: {
          availableBalance: { decrement: amount },
        },
      });

      if (debit.count !== 1) {
        throw new Error("INSUFFICIENT_TREASURY_BALANCE");
      }

      await tx.wallet.update({
        where: { id: customerWallet.id },
        data: {
          availableBalance: { increment: amount },
        },
      });

      const reference = `DEP-${randomUUID()}`;
      const providerReference = `MOCK-${randomUUID()}`;

      const payment = await tx.paymentIntent.create({
        data: {
          userId: req.user!.userId,
          walletId: customerWallet.id,
          amount,
          currency: customerWallet.currency,
          status: "SUCCEEDED",
          provider: "MOCK",
          providerReference,
        },
      });

      const ledger = await tx.ledgerTransaction.create({
        data: {
          reference,
          type: "DEPOSIT",
          description: "Simulated mock wallet deposit",
          entries: {
            create: [
              {
                walletId: treasuryWallet.id,
                type: "DEBIT",
                amount,
                currency: customerWallet.currency,
              },
              {
                walletId: customerWallet.id,
                type: "CREDIT",
                amount,
                currency: customerWallet.currency,
              },
            ],
          },
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: req.user!.userId,
          action: "MOCK_DEPOSIT_COMPLETED",
          entityType: "PAYMENT",
          entityId: payment.id,
          ipAddress: req.ip,
          metadata: {
            amount,
            currency: customerWallet.currency,
            reference,
            provider: "MOCK",
          },
        },
      });

      const updatedWallet = await tx.wallet.findUniqueOrThrow({
        where: { id: customerWallet.id },
        select: {
          id: true,
          currency: true,
          availableBalance: true,
        },
      });

      return {
        payment,
        ledger,
        wallet: updatedWallet,
      };
    }, {
      isolationLevel: "Serializable",
    });

    return res.status(201).json({
      success: true,
      message: "Mock deposit completed successfully",
      data: {
        paymentId: result.payment.id,
        reference: result.ledger.reference,
        amount: result.payment.amount.toString(),
        status: result.payment.status,
        wallet: {
          ...result.wallet,
          availableBalance: result.wallet.availableBalance.toString(),
        },
      },
    });
  } catch (error) {
    console.error("Mock deposit error:", error);

    const message =
      error instanceof Error ? error.message : "Unknown error";

    const status =
      message === "ACTIVE_WALLET_NOT_FOUND" ? 404 :
      message === "INSUFFICIENT_TREASURY_BALANCE" ? 409 :
      message === "TREASURY_NOT_AVAILABLE" || message === "CURRENCY_MISMATCH" ? 503 :
      500;

    return res.status(status).json({
      success: false,
      message:
        status === 500
          ? "Mock deposit failed"
          :message.replace(/_/g, " ").toLowerCase()
    });
  }
};
