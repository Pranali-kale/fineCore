
import { apiFetch } from "@/lib/auth";

export type Refund = {
  id: string;
  reference: string;
  senderWalletId: string;
  receiverWalletId: string;
  amount: string;
  status: string;
  reason?: string | null;
  createdAt: string;
  senderWallet?: {
    id: string;
    userId?: string;
    currency: string;
  };
  receiverWallet?: {
    id: string;
    userId?: string;
    currency: string;
  };
  ledgerTransaction?: {
    reference: string;
    type: string;
  } | null;
};

export type CreateRefundPayload = {
  receiverWalletId: string;
  amount: number;
  reason?: string;
};

// Safely parse API response
async function parseResponse(response: Response) {
  const contentType = response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    const responseText = await response.text();

    console.error("Non-JSON refund API response:", responseText.slice(0, 300));

    throw new Error(
      "Server returned HTML instead of JSON. Please check the backend API URL and route."
    );
  }

  return response.json();
}

// GET /api/refunds/my
export async function getRefunds(): Promise<Refund[]> {
  const response = await apiFetch("/api/refunds/my", {
    method: "GET",
    cache: "no-store",
  });

  const result = await parseResponse(response);

  if (response.status === 401) {
    throw new Error("Your session has expired. Please login again.");
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to load refunds.");
  }

  return result.data ?? [];
}

// POST /api/refunds
export async function createRefund(payload: CreateRefundPayload) {
  if (!payload.receiverWalletId?.trim()) {
    throw new Error("Receiver Wallet ID is required.");
  }

  if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
    throw new Error("Please enter a valid refund amount.");
  }

  const response = await apiFetch("/api/refunds", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": crypto.randomUUID(),
    },
    body: JSON.stringify({
      receiverWalletId: payload.receiverWalletId.trim(),
      amount: payload.amount,
      reason: payload.reason?.trim() || "",
    }),
    cache: "no-store",
  });

  const result = await parseResponse(response);

  if (response.status === 401) {
    throw new Error("Your session has expired. Please login again.");
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Refund failed.");
  }

  return result.data;
}
