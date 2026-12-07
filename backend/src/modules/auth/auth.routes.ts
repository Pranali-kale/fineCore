
import { Router } from "express";

import {
  register,
  login,
  getProfile,
  refreshSession,
  logout,
} from "./auth.controller";

import { authenticate } from "../../middleware/auth";
import {
  authLimiter,
  refreshLimiter,
} from "../../middleware/rateLimit";

const router = Router();

// Public authentication routes
router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/refresh", refreshLimiter, refreshSession);

// Protected authentication routes
router.post("/logout", authenticate, logout);
router.get("/me", authenticate, getProfile);

export default router;
