import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./modules/auth/auth.routes";
import walletRoutes from "./modules/wallets/wallet.routes";
import transferRoutes from "./modules/transfers/transfer.routes";
import paymentRoutes from "./modules/payments/payment.routes";
import refundRoutes from "./modules/refunds/refund.routes";
import disputeRoutes from "./modules/disputes/dispute.routes";
// import refundRoutes from "./modules/refunds/refund.routes";

// app.use("/api/refunds", refundRoutes);
const app = express();

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "FinCore API is running",
    timestamp: new Date().toISOString(),
  });
});
app.use(helmet());
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "FinCore API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/wallets", walletRoutes);
app.use("/api/transfers", transferRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/refunds", refundRoutes);
app.use("/api/disputes", disputeRoutes);

export default app;