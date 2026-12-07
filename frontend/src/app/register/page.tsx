
"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Send, Wallet } from "lucide-react";
import { createTransfer } from "@/lib/transfers";

export default function RefundsPage() {
  const [walletId, setWalletId] = useState("");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const value = Number(amount);

    if (!walletId.trim()) {
      setError("Please enter receiver Wallet ID.");
      return;
    }

    if (!Number.isFinite(value) || value <= 0) {
      setError("Please enter a valid amount.");
      return;
    }

    setLoading(true);

    try {
      const result = await createTransfer({
        receiverWalletId: walletId.trim(),
        amount: value,
        description: `Wallet refund: ${reason.trim() || "Refund request"}`,
      });

      setSuccess(
        `Wallet transfer successful! Reference: ${result.reference || result.id}`
      );

      setWalletId("");
      setAmount("");
      setReason("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Transaction failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb] px-4 py-8">
      <div className="mx-auto max-w-xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <Wallet size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Wallet Refund
              </h1>
              <p className="text-sm text-slate-500">
                Send money to another FinCore wallet
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Receiver Wallet ID
              </label>
              <input
                value={walletId}
                onChange={(e) => setWalletId(e.target.value)}
                placeholder="Enter receiver wallet UUID"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-400"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Amount (INR)
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-400"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Reason
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter reason"
                maxLength={250}
                rows={3}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-400"
              />
            </div>

            <p className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
              This action uses the wallet transfer API. It is a simulated
              wallet transfer, not a reversal of an original payment.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Send size={17} />
              {loading ? "Processing..." : "Send Wallet Amount"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
