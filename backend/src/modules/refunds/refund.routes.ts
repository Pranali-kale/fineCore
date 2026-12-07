
import { Router } from "express";
import {
  createRefund,
  getRefundHistory,
} from "./refund.controller";
import { authenticate } from "../../middleware/auth";

const router = Router();

// Create wallet-to-wallet refund
router.post("/", authenticate, createRefund);

// Get logged-in user's refund history
router.get("/my", authenticate, getRefundHistory);

export default router;
