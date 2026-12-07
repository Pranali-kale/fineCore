
import { apiFetch } from "@/lib/auth";

export type WalletData = {
  id: string;
  balance: string | number;
  currency: string;
  status: string;
};

export async function getWallet(): Promise<WalletData> {
  const token = localStorage.getItem("fincore_access_token");

  if (!token) {
    throw new Error("Please login to view your wallet.");
  }

  const response = await apiFetch("/api/wallets", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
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
    throw new Error(result.message || "Unable to load wallet.");
  }

  const wallet =
    result.wallet ??
    result.data?.wallet ??
    result.data ??
    result;

  if (!wallet || !wallet.id || wallet.availableBalance == null) {
    throw new Error(
      "Wallet response format is unexpected. Please check the wallet API."
    );
  }

  return {
    id: String(wallet.id),
    balance: wallet.availableBalance,
    currency: wallet.currency || "INR",
    status: wallet.status || "UNKNOWN",
  };
}
