
"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { createRefund, getRefunds, Refund } from "@/lib/refunds";

export default function RefundsPage() {
  const [receiverWalletId, setReceiverWalletId] = useState("");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");

  const [refunds, setRefunds] = useState<Refund[]>([]);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadRefunds() {
    try {
      setHistoryLoading(true);
      const data = await getRefunds();
      setRefunds(data);
    } catch (err) {
      console.error("Refund history error:", err);
    } finally {
      setHistoryLoading(false);
    }
  }

  useEffect(() => {
    loadRefunds();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    const numericAmount = Number(amount);

    if (!receiverWalletId.trim()) {
      setError("Receiver Wallet ID is required.");
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Please enter a valid refund amount.");
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(amount.trim())) {
      setError("Amount can have maximum 2 decimal places.");
      return;
    }

    try {
      setLoading(true);

      const result = await createRefund({
        receiverWalletId: receiverWalletId.trim(),
        amount: numericAmount,
        reason: reason.trim(),
      });

      setSuccess(
        `Refund successful! Reference: ${result.reference}`
      );

      setReceiverWalletId("");
      setAmount("");
      setReason("");

      await loadRefunds();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Refund could not be completed."
      );
    } finally {
      setLoading(false);
    }
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 text-gray-900">
      <div className="mx-auto max-w-5xl">

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Refunds</h1>
            <p className="mt-1 text-sm text-gray-500">
              Send money to another user's wallet and maintain refund records.
            </p>
          </div>

          <Link
            href="/"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium hover:bg-gray-100"
          >
            Back to Dashboard
          </Link>
        </div>

        {/* Create Refund Form */}
        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-xl font-semibold">
            Create Wallet Refund
          </h2>

          <p className="mb-6 text-sm text-gray-500">
            Enter the receiver's wallet ID, amount and refund reason.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label
                htmlFor="receiverWalletId"
                className="mb-2 block text-sm font-medium"
              >
                Receiver Wallet ID
              </label>

              <input
                id="receiverWalletId"
                type="text"
                value={receiverWalletId}
                onChange={(e) => setReceiverWalletId(e.target.value)}
                placeholder="Enter receiver wallet ID"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>

            <div>
              <label
                htmlFor="amount"
                className="mb-2 block text-sm font-medium"
              >
                Refund Amount (INR)
              </label>

              <input
                id="amount"
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>

            <div>
              <label
                htmlFor="reason"
                className="mb-2 block text-sm font-medium"
              >
                Refund Reason
              </label>

              <textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter refund reason"
                rows={3}
                className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Processing Refund..." : "Submit Refund"}
            </button>
          </form>

          <div className="mt-5 rounded-lg bg-blue-50 p-4 text-sm text-blue-800">
            <strong>Note:</strong> This is a simulated wallet-to-wallet
            refund. The sender's wallet will be debited, the receiver's
            wallet will be credited, and a REFUND record will be saved.
            Ensure sufficient wallet balance before submitting.
          </div>
        </section>

        {/* Refund History */}
        <section className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Refund History</h2>

            <button
              type="button"
              onClick={loadRefunds}
              disabled={historyLoading}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
            >
              Refresh
            </button>
          </div>

          {historyLoading ? (
            <p className="py-6 text-center text-gray-500">
              Loading refund history...
            </p>
          ) : refunds.length === 0 ? (
            <p className="py-6 text-center text-gray-500">
              No refund records found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead>
                  <tr className="border-b bg-gray-50 text-gray-600">
                    <th className="p-3">Reference</th>
                    <th className="p-3">Receiver Wallet</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Reason</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>

                <tbody>
                  {refunds.map((refund) => (
                    <tr key={refund.id} className="border-b last:border-0">
                      <td className="p-3 font-medium">
                        {refund.reference}
                      </td>

                      <td className="p-3">
                        <span className="break-all">
                          {refund.receiverWalletId || "-"}
                        </span>
                      </td>

                      <td className="p-3 font-semibold">
                        ₹{Number(refund.amount).toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>

                      <td className="p-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            refund.status === "SUCCEEDED"
                              ? "bg-green-100 text-green-700"
                              : refund.status === "FAILED"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {refund.status}
                        </span>
                      </td>

                      <td className="p-3">
                        {refund.reason || "-"}
                      </td>

                      <td className="p-3 whitespace-nowrap">
                        {formatDate(refund.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
