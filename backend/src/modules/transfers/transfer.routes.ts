
import { Router } from "express";
import {
  createTransfer,
  getTransferHistory,
} from "./transfer.controller";
import { authenticate } from "../../middleware/auth";

const router = Router();

router.post("/", authenticate, createTransfer);
router.get("/history", authenticate, getTransferHistory);

export default router;
