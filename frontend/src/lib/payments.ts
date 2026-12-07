
import { apiFetch } from "@/lib/auth";

export type DepositResult = {
  paymentId?: string;
  reference?: string;
  amount: number;
  status?: string;
  balance?: number | string;
  message?: string;
};

export async function addMoney(amount: number): Promise<DepositResult> {
  const token = localStorage.getItem("fincore_access_token");

  if (!token) {
    throw new Error("Please login to add money.");
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Please enter a valid deposit amount.");
  }

  const response = await apiFetch("/api/payments/mock-deposit", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ amount }),
    cache: "no-store",
  });

  let result: any;

  try {
    result = await response.json();
  } catch {
    throw new Error("Invalid response received from the server.");
  }

  if (response.status === 401) {
    throw new Error("Your session has expired. Please login again.");
  }

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message || result.error || "Unable to add money."
    );
  }

  const data = result.data ?? result;
  const payment = data.payment ?? data;

  return {
    paymentId: payment.paymentId ?? payment.id,
    reference: payment.reference ?? payment.transactionReference,
    amount: Number(payment.amount ?? amount),
    status: payment.status ?? "SUCCESS",
    balance:
      payment.balance ??
      payment.wallet?.balance ??
      data.wallet?.balance,
    message: result.message,
  };
}
