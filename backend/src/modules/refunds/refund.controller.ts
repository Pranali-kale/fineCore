
import { Request, Response } from "express";
import {
  createWalletRefund,
  getMyRefunds,
} from "./refund.service";

// POST /api/refunds
export async function createRefund(req: Request, res: Response) {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please login to create a refund.",
      });
    }

    const { receiverWalletId, amount, reason } = req.body;

    if (
      typeof receiverWalletId !== "string" ||
      !receiverWalletId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Receiver wallet ID is required.",
      });
    }

    const parsedAmount = Number(amount);

    if (
      amount === undefined ||
      amount === null ||
      typeof amount === "boolean" ||
      (typeof amount === "string" && !amount.trim()) ||
      !Number.isFinite(parsedAmount) ||
      parsedAmount <= 0 ||
      !/^\d+(\.\d{1,2})?$/.test(String(amount).trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid amount with up to 2 decimal places.",
      });
    }

    if (reason !== undefined && typeof reason !== "string") {
      return res.status(400).json({
        success: false,
        message: "Refund reason must be text.",
      });
    }

    const refund = await createWalletRefund({
      userId,
      receiverWalletId: receiverWalletId.trim(),
      amount: parsedAmount,
      reason: typeof reason === "string" ? reason.trim() : undefined,
    });

    return res.status(201).json({
      success: true,
      message: "Refund completed successfully.",
      data: refund,
    });
  } catch (error: unknown) {
    console.error("Refund error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "UNKNOWN_ERROR";

    const errors: Record<string, { status: number; message: string }> = {
      USER_AND_RECEIVER_WALLET_REQUIRED: {
        status: 400,
        message: "User and receiver wallet are required.",
      },
      INVALID_REFUND_AMOUNT: {
        status: 400,
        message: "Invalid refund amount.",
      },
      SENDER_WALLET_NOT_FOUND_OR_INACTIVE: {
        status: 404,
        message: "Your active INR wallet was not found.",
      },
      RECEIVER_WALLET_NOT_FOUND_OR_INACTIVE: {
        status: 404,
        message: "Receiver wallet was not found or is inactive.",
      },
      CANNOT_REFUND_TO_SAME_WALLET: {
        status: 400,
        message: "You cannot send a refund to your own wallet.",
      },
      WALLET_CURRENCY_MISMATCH: {
        status: 400,
        message: "Sender and receiver wallet currencies do not match.",
      },
      INSUFFICIENT_WALLET_BALANCE: {
        status: 400,
        message: "Insufficient wallet balance.",
      },
    };

    const knownError = errors[errorMessage];

    if (knownError) {
      return res.status(knownError.status).json({
        success: false,
        message: knownError.message,
      });
    }

    if (errorMessage === "P2034" || errorMessage === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Refund conflict. Please refresh and try again.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to process refund. Please try again.",
    });
  }
}

// GET /api/refunds/my
export async function getRefundHistory(req: Request, res: Response) {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please login to view refund history.",
      });
    }

    const refunds = await getMyRefunds(userId);

    return res.status(200).json({
      success: true,
      message: "Refund history fetched successfully.",
      data: refunds,
    });
  } catch (error) {
    console.error("Refund history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch refund history.",
    });
  }
}
