
import { apiFetch } from "@/lib/auth";

export type TransferPayload = {
  receiverWalletId: string;
  amount: number;
  description?: string;
};

export type TransferResult = {
  id?: string;
  reference?: string;
  amount: number;
  status: string;
  createdAt?: string;
  receiverWalletId?: string;
};

export async function createTransfer(
  payload: TransferPayload
): Promise<TransferResult> {
  const token = localStorage.getItem("fincore_access_token");

  if (!token) {
    throw new Error("Please login before making a transfer.");
  }

  if (!payload.receiverWalletId?.trim()) {
    throw new Error("Receiver wallet ID is required.");
  }

  if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
    throw new Error("Please enter a valid transfer amount.");
  }

  const response = await apiFetch("/api/transfers", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": crypto.randomUUID(),
    },
    body: JSON.stringify(payload),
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

  if (response.status === 409) {
    throw new Error(
      result.message || "Transfer conflict. Please refresh and try again."
    );
  }

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message ||
        result.error ||
        "Transfer could not be completed."
    );
  }

  const data = result.data ?? result;
  const transfer = data.transfer ?? data;

  return {
    id: transfer.id,
    reference: transfer.reference ?? transfer.transactionReference,
    amount: Number(transfer.amount ?? payload.amount),
    status: transfer.status ?? "SUCCESS",
    createdAt: transfer.createdAt,
    receiverWalletId:
      transfer.receiverWalletId ?? payload.receiverWalletId,
  };
}
