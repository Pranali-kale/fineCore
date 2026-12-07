
import { Router } from "express";
import { authenticate } from "../../middleware/auth";
import {
  createDispute,
  getMyDisputes,
  getAllDisputes,
  resolveDispute,
} from "./dispute.controller";

const router = Router();

router.use(authenticate);

router.post("/", createDispute);
router.get("/my", getMyDisputes);
router.get("/", getAllDisputes);
router.patch("/:id/resolve", resolveDispute);

export default router;
