import { Request, Response } from "express";
import prisma from "../../config/db";

export const getWallet = async (req: Request, res: Response) => {
  try {
    const wallet = await prisma.wallet.findFirst({
      where: {
        userId: req.user!.userId,
        status: "ACTIVE",
      },
      select: {
        id: true,
        currency: true,
        availableBalance: true,
        status: true,
        createdAt: true,
      },
    });

    if (!wallet) {
      return res.status(404).json({
        success: false,
        message: "Active wallet not found",
      });
    }

    return res.status(200).json({
      success: true,
      wallet,
    });
  } catch (error) {
    console.error("Wallet error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch wallet",
    });
  }
};