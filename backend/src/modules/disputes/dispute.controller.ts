
import { Request, Response } from "express";
import { z } from "zod";
import prisma from "../../config/db";

const createDisputeSchema = z.object({
  paymentIntentId: z.string().uuid(),
  reason: z.string().trim().min(3).max(100),
  description: z.string().trim().max(1000).optional(),
});

const resolveDisputeSchema = z.object({
  status: z.enum(["WON", "LOST", "CLOSED"]),
  resolutionNote: z.string().trim().min(3).max(1000),
});

const reviewerRoles: string[] = [
  "SUPPORT_AGENT",
  "FINANCE_ADMIN",
  "PLATFORM_ADMIN",
];

// Create dispute
export const createDispute = async (req: Request, res: Response) => {
  try {
    const parsed = createDisputeSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid dispute request",
        errors: parsed.error.flatten(),
      });
    }

    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const { paymentIntentId, reason, description } = parsed.data;

    const result = await prisma.$transaction(async (tx) => {
      const payment = await tx.paymentIntent.findFirst({
        where: {
          id: paymentIntentId,
          userId,
          status: "SUCCEEDED",
        },
      });

      if (!payment) {
        throw new Error("PAYMENT_NOT_FOUND");
      }

      const existing = await tx.dispute.findFirst({
        where: {
          paymentIntentId,
          userId,
          status: {
            in: ["OPEN", "UNDER_REVIEW"],
          },
        },
      });

      if (existing) {
        throw new Error("ACTIVE_DISPUTE_EXISTS");
      }

      const dispute = await tx.dispute.create({
        data: {
          userId,
          paymentIntentId,
          reason,
          description,
          status: "OPEN",
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: userId,
          action: "DISPUTE_CREATED",
          entityType: "DISPUTE",
          entityId: dispute.id,
          ipAddress: req.ip,
          metadata: {
            paymentIntentId,
            reason,
          },
        },
      });

      return dispute;
    });

    return res.status(201).json({
      success: true,
      message: "Dispute submitted successfully",
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "PAYMENT_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Successful payment not found",
      });
    }

    if (message === "ACTIVE_DISPUTE_EXISTS") {
      return res.status(409).json({
        success: false,
        message: "An active dispute already exists for this payment",
      });
    }

    console.error("Create dispute error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create dispute",
    });
  }
};

// Get customer's disputes
export const getMyDisputes = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const disputes = await prisma.dispute.findMany({
      where: {
        userId,
      },
      include: {
        paymentIntent: {
          select: {
            id: true,
            amount: true,
            currency: true,
            status: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      count: disputes.length,
      data: disputes.map((dispute) => ({
        ...dispute,
        paymentIntent: {
          ...dispute.paymentIntent,
          amount: dispute.paymentIntent.amount.toString(),
        },
      })),
    });
  } catch (error) {
    console.error("Dispute history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch disputes",
    });
  }
};

// Get all disputes (reviewer only)
export const getAllDisputes = async (req: Request, res: Response) => {
  try {
    const role = req.user?.role;

    if (!role || !reviewerRoles.includes(role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view all disputes",
      });
    }

    const disputes = await prisma.dispute.findMany({
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        paymentIntent: {
          select: {
            id: true,
            amount: true,
            currency: true,
            status: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      count: disputes.length,
      data: disputes.map((dispute) => ({
        ...dispute,
        paymentIntent: {
          ...dispute.paymentIntent,
          amount: dispute.paymentIntent.amount.toString(),
        },
      })),
    });
  } catch (error) {
    console.error("All disputes error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch disputes",
    });
  }
};

// Resolve dispute (reviewer only)
export const resolveDispute = async (req: Request, res: Response) => {
  try {
    const role = req.user?.role;

    if (!role || !reviewerRoles.includes(role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to resolve disputes",
      });
    }

    const parsed = resolveDisputeSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid resolution details",
        errors: parsed.error.flatten(),
      });
    }

    const rawId = req.params.id;
    const disputeId = Array.isArray(rawId) ? rawId[0] : rawId;

    if (!disputeId) {
      return res.status(400).json({
        success: false,
        message: "Invalid dispute ID",
      });
    }

    const reviewerId = req.user?.userId;

    if (!reviewerId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const dispute = await tx.dispute.findUnique({
        where: {
          id: disputeId,
        },
      });

      if (!dispute) {
        throw new Error("DISPUTE_NOT_FOUND");
      }

      if (!["OPEN", "UNDER_REVIEW"].includes(dispute.status)) {
        throw new Error("DISPUTE_ALREADY_RESOLVED");
      }

      const result = await tx.dispute.updateMany({
        where: {
          id: disputeId,
          status: {
            in: ["OPEN", "UNDER_REVIEW"],
          },
        },
        data: {
          status: parsed.data.status,
          resolutionNote: parsed.data.resolutionNote,
        },
      });

      if (result.count !== 1) {
        throw new Error("DISPUTE_ALREADY_RESOLVED");
      }

      await tx.auditLog.create({
        data: {
          actorId: reviewerId,
          action: "DISPUTE_RESOLVED",
          entityType: "DISPUTE",
          entityId: disputeId,
          ipAddress: req.ip,
          metadata: {
            status: parsed.data.status,
            resolutionNote: parsed.data.resolutionNote,
          },
        },
      });

      return tx.dispute.findUniqueOrThrow({
        where: {
          id: disputeId,
        },
      });
    });

    return res.status(200).json({
      success: true,
      message: "Dispute updated successfully",
      data: updated,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "DISPUTE_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Dispute not found",
      });
    }

    if (message === "DISPUTE_ALREADY_RESOLVED") {
      return res.status(409).json({
        success: false,
        message: "Dispute is already resolved",
      });
    }

    console.error("Resolve dispute error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to resolve dispute",
    });
  }
};
