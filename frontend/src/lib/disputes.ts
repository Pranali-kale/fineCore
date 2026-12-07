
import { apiFetch } from "@/lib/auth";

export type Dispute = {
  id: string;
  paymentIntentId: string;
  reason: string;
  description?: string | null;
  status: string;
  resolutionNote?: string | null;
  createdAt: string;
  paymentIntent?: {
    id: string;
    amount: string;
    currency: string;
    status: string;
  };
};

export type CreateDisputePayload = {
  paymentIntentId: string;
  reason: string;
  description?: string;
};

export async function getMyDisputes(): Promise<Dispute[]> {
  const response = await apiFetch("/api/disputes/my", {
    method: "GET",
  });

  const result = await response.json();

  if (!response.ok || result.success === false) {
    throw new Error(result.message || "Unable to load disputes.");
  }

  return result.data ?? [];
}

export async function createDispute(
  payload: CreateDisputePayload
): Promise<Dispute> {
  const response = await apiFetch("/api/disputes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const result = await response.json();

  if (!response.ok || result.success === false) {
    throw new Error(result.message || "Unable to submit dispute.");
  }

  return result.data;
}
