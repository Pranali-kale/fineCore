
import { Router } from "express";
import { authenticate } from "../../middleware/auth";
import { mockDeposit } from "./payment.controller";

const router = Router();

router.post("/mock-deposit", authenticate, mockDeposit);

export default router;
