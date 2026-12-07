
import { Request, Response } from "express";
import { z } from "zod";
import { createHash, randomUUID } from "crypto";
import prisma from "../../config/db";

const transferSchema = z.object({
  receiverWalletId: z.string().uuid(),
  amount: z.number().positive().multipleOf(0.01).max(1000000),
  description: z.string().max(200).optional(),
});

const historyQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const createTransfer = async (req: Request, res: Response) => {
  const parsed = transferSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid transfer details",
      errors: parsed.error.flatten(),
    });
  }

  const senderUserId = req.user!.userId;
  const { receiverWalletId, amount, description } = parsed.data;

  // Prevent floating-point precision errors.
  if (!Number.isSafeInteger(Math.round(amount * 100))) {
    return res.status(400).json({
      success: false,
      message: "Invalid transfer amount",
    });
  }

  const clientKey = req.headers["idempotency-key"];

  if (
    typeof clientKey !== "string" ||
    clientKey.length < 8 ||
    clientKey.length > 128
  ) {
    return res.status(400).json({
      success: false,
      message: "A valid Idempotency-Key header is required",
    });
  }

  // Scope the key to the authenticated user.
  const idempotencyKey = `${senderUserId}:${clientKey}`;

  const requestHash = createHash("sha256")
    .update(
      JSON.stringify({
        receiverWalletId,
        amount,
        description: description ?? null,
      })
    )
    .digest("hex");

  const existing = await prisma.idempotencyKey.findUnique({
    where: { key: idempotencyKey },
  });

  if (existing && (!existing.expiresAt || existing.expiresAt > new Date())) {
    if (existing.requestHash !== requestHash) {
      return res.status(409).json({
        success: false,
        message: "Idempotency key was already used with different details",
      });
    }

    const savedResponse = existing.response as
      | { transferId?: string }
      | null;

    if (savedResponse?.transferId) {
      const previousTransfer = await prisma.transfer.findUnique({
        where: { id: savedResponse.transferId },
      });

      if (previousTransfer) {
        return res.status(200).json({
          success: true,
          message: "Transfer already processed",
          transfer: previousTransfer,
          idempotentReplay: true,
        });
      }
    }

    return res.status(409).json({
      success: false,
      message: "This request is already being processed",
    });
  }

  const reference = `TRF-${randomUUID()}`;

  try {
    let result: Awaited<ReturnType<typeof prisma.transfer.create>> | null =
      null;

    // Retry serialization conflicts a maximum of three times.
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        result = await prisma.$transaction(
          async (tx) => {
            // Remove an expired key before reusing it.
            await tx.idempotencyKey.deleteMany({
              where: {
                key: idempotencyKey,
                expiresAt: { lte: new Date() },
              },
            });

            await tx.idempotencyKey.create({
              data: {
                key: idempotencyKey,
                userId: senderUserId,
                requestHash,
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
              },
            });

            const sender = await tx.wallet.findFirst({
              where: {
                userId: senderUserId,
                status: "ACTIVE",
                currency: "INR",
              },
            });

            if (!sender) {
              throw new Error("SENDER_WALLET_NOT_FOUND");
            }

            if (sender.id === receiverWalletId) {
              throw new Error("SAME_WALLET");
            }

            const receiver = await tx.wallet.findUnique({
              where: { id: receiverWalletId },
            });

            if (!receiver || receiver.status !== "ACTIVE") {
              throw new Error("RECEIVER_WALLET_NOT_FOUND");
            }

            if (receiver.currency !== sender.currency) {
              throw new Error("CURRENCY_MISMATCH");
            }

            const debit = await tx.wallet.updateMany({
              where: {
                id: sender.id,
                status: "ACTIVE",
                availableBalance: { gte: amount },
              },
              data: {
                availableBalance: { decrement: amount },
              },
            });

            if (debit.count !== 1) {
              throw new Error("INSUFFICIENT_BALANCE");
            }

            await tx.wallet.update({
              where: { id: receiver.id },
              data: {
                availableBalance: { increment: amount },
              },
            });

            const ledger = await tx.ledgerTransaction.create({
              data: {
                reference,
                type: "TRANSFER",
                description: description || "Wallet transfer",
                entries: {
                  create: [
                    {
                      walletId: sender.id,
                      type: "DEBIT",
                      amount,
                      currency: sender.currency,
                    },
                    {
                      walletId: receiver.id,
                      type: "CREDIT",
                      amount,
                      currency: sender.currency,
                    },
                  ],
                },
              },
            });

            // Verify that the ledger has equal debit and credit totals.
            const entries = await tx.ledgerEntry.findMany({
              where: { transactionId: ledger.id },
              select: { type: true, amount: true },
            });

            const debitTotal = entries
              .filter((entry) => entry.type === "DEBIT")
              .reduce((sum, entry) => sum + Number(entry.amount), 0);

            const creditTotal = entries
              .filter((entry) => entry.type === "CREDIT")
              .reduce((sum, entry) => sum + Number(entry.amount), 0);

            if (
              entries.length !== 2 ||
              Math.round(debitTotal * 100) !== Math.round(creditTotal * 100) ||
              Math.round(debitTotal * 100) !== Math.round(amount * 100)
            ) {
              throw new Error("LEDGER_IMBALANCE");
            }

            const transfer = await tx.transfer.create({
              data: {
                reference,
                senderWalletId: sender.id,
                receiverWalletId: receiver.id,
                amount,
                currency: sender.currency,
                status: "COMPLETED",
                description,
                ledgerTransactionId: ledger.id,
              },
            });

            await tx.auditLog.create({
              data: {
                actorId: senderUserId,
                action: "TRANSFER_COMPLETED",
                entityType: "TRANSFER",
                entityId: transfer.id,
              },
            });

            await tx.idempotencyKey.update({
              where: { key: idempotencyKey },
              data: {
                response: { transferId: transfer.id },
              },
            });

            return transfer;
          },
          {
            isolationLevel: "Serializable",
          }
        );

        break;
      } catch (error: any) {
        if (error?.code === "P2034" && attempt < 3) {
          await sleep(100 * attempt);
          continue;
        }

        throw error;
      }
    }

    if (!result) {
      throw new Error("TRANSFER_RETRY_FAILED");
    }

    return res.status(201).json({
      success: true,
      message: "Transfer completed successfully",
      transfer: result,
      idempotentReplay: false,
    });
  } catch (error: any) {
    const message = error instanceof Error ? error.message : "";

    // Another simultaneous request may have created the same key.
    if (error?.code === "P2002") {
      const duplicate = await prisma.idempotencyKey.findUnique({
        where: { key: idempotencyKey },
      });

      if (duplicate && duplicate.requestHash !== requestHash) {
        return res.status(409).json({
          success: false,
          message: "Idempotency key was already used with different details",
        });
      }

      if (duplicate?.response) {
        const saved = duplicate.response as { transferId?: string };

        if (saved.transferId) {
          const previous = await prisma.transfer.findUnique({
            where: { id: saved.transferId },
          });

          if (previous) {
            return res.status(200).json({
              success: true,
              message: "Transfer already processed",
              transfer: previous,
              idempotentReplay: true,
            });
          }
        }
      }

      return res.status(409).json({
        success: false,
        message: "This request is already being processed",
      });
    }

    // Remove the idempotency record if the transfer transaction failed.
    // A failed transaction itself rolls back its idempotency insert.
    const errors: Record<string, [number, string]> = {
      SENDER_WALLET_NOT_FOUND: [404, "Sender wallet not found"],
      RECEIVER_WALLET_NOT_FOUND: [404, "Receiver wallet not found"],
      SAME_WALLET: [400, "Cannot transfer to the same wallet"],
      CURRENCY_MISMATCH: [400, "Wallet currencies do not match"],
      INSUFFICIENT_BALANCE: [400, "Insufficient wallet balance"],
      LEDGER_IMBALANCE: [500, "Ledger validation failed"],
      TRANSFER_RETRY_FAILED: [503, "Transfer could not be completed. Retry later."],
    };

    if (message in errors) {
      const [status, errorMessage] = errors[message];

      return res.status(status).json({
        success: false,
        message: errorMessage,
      });
    }

    console.error("Transfer error:", error);

    return res.status(500).json({
      success: false,
      message: "Transfer failed",
    });
  }
};

// Returns only transactions belonging to the authenticated user's wallets.
export const getTransferHistory = async (
  req: Request,
  res: Response
) => {
  const parsed = historyQuerySchema.safeParse(req.query);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid pagination parameters",
    });
  }

  try {
    const userId = req.user!.userId;
    const { page, limit } = parsed.data;

    const wallets = await prisma.wallet.findMany({
      where: { userId },
      select: { id: true },
    });

    const walletIds = wallets.map((wallet) => wallet.id);

    const where = {
      OR: [
        { senderWalletId: { in: walletIds } },
        { receiverWalletId: { in: walletIds } },
      ],
    };

    const [transfers, total] = await prisma.$transaction([
      prisma.transfer.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.transfer.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      transfers,
    });
  } catch (error) {
    console.error("Transfer history error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not fetch transfer history",
    });
  }
};
