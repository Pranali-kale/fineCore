
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  RefreshCw,
  ShieldAlert,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  Send,
} from "lucide-react";
import {
  createDispute,
  getMyDisputes,
  type Dispute,
} from "@/lib/disputes";

export default function DisputesPage() {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [paymentIntentId, setPaymentIntentId] = useState("");
  const [reason, setReason] = useState("UNAUTHORIZED_TRANSACTION");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadDisputes = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getMyDisputes();
      setDisputes(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load disputes."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDisputes();
  }, [loadDisputes]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!paymentIntentId.trim()) {
      setError("Payment Intent ID is required.");
      return;
    }

    if (reason.trim().length < 3) {
      setError("Please select a valid dispute reason.");
      return;
    }

    setSubmitting(true);

    try {
      const dispute = await createDispute({
        paymentIntentId: paymentIntentId.trim(),
        reason,
        description: description.trim() || undefined,
      });

      setSuccess(`Dispute submitted successfully. Case ID: ${dispute.id}`);
      setPaymentIntentId("");
      setReason("UNAUTHORIZED_TRANSACTION");
      setDescription("");

      await loadDisputes();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit dispute."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const statusStyle = (status: string) => {
    switch (status.toUpperCase()) {
      case "OPEN":
        return "bg-amber-50 text-amber-700";
      case "UNDER_REVIEW":
        return "bg-blue-50 text-blue-700";
      case "WON":
      case "CLOSED":
        return "bg-emerald-50 text-emerald-700";
      case "LOST":
        return "bg-red-50 text-red-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const formatAmount = (amount: string, currency: string) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(Number(amount));

  return (
    <main className="min-h-screen bg-[#f5f7fb] px-4 py-6 text-slate-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-7">

        <header>
          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <h1 className="text-3xl font-bold tracking-tight">
            Dispute Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Report a payment issue and track your dispute status.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">

          {/* Create dispute */}
          <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <ShieldAlert size={23} />
              </div>
              <div>
                <h2 className="font-bold">Raise a Dispute</h2>
                <p className="text-xs text-slate-500">
                  Report an issue with a successful payment
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-4 flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle size={18} className="shrink-0" />
                {error}
              </div>
            )}

            {success && (
              <div className="mb-4 flex gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
                <CheckCircle2 size={18} className="shrink-0" />
                <span className="break-all">{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Payment Intent ID
                </label>
                <input
                  value={paymentIntentId}
                  onChange={(e) => setPaymentIntentId(e.target.value)}
                  placeholder="Enter successful payment UUID"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Dispute Reason
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="UNAUTHORIZED_TRANSACTION">
                    Unauthorized Transaction
                  </option>
                  <option value="DUPLICATE_PAYMENT">
                    Duplicate Payment
                  </option>
                  <option value="INCORRECT_AMOUNT">
                    Incorrect Amount
                  </option>
                  <option value="SERVICE_NOT_RECEIVED">
                    Service Not Received
                  </option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain the issue..."
                  maxLength={1000}
                  rows={4}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
                <p className="mt-1 text-right text-xs text-slate-400">
                  {description.length}/1000
                </p>
              </div>

              <div className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                Only successful payments belonging to your account can
                be disputed. An active dispute for the same payment
                cannot be submitted again.
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {submitting ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <Send size={17} />
                )}
                {submitting ? "Submitting..." : "Submit Dispute"}
              </button>
            </form>
          </section>

          {/* Dispute history */}
          <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold">My Disputes</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Track your submitted cases
                </p>
              </div>

              <button
                onClick={loadDisputes}
                disabled={loading}
                className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50 disabled:opacity-50"
                aria-label="Refresh disputes"
              >
                <RefreshCw
                  size={17}
                  className={loading ? "animate-spin" : ""}
                />
              </button>
            </div>

            <div className="mt-5 rounded-xl bg-indigo-50 p-4">
              <p className="text-sm text-indigo-700">Total disputes</p>
              <p className="mt-1 text-3xl font-bold text-indigo-900">
                {disputes.length}
              </p>
            </div>

            {loading ? (
              <div className="py-12 text-center text-sm text-slate-500">
                Loading disputes...
              </div>
            ) : disputes.length === 0 ? (
              <div className="py-12 text-center">
                <FileText size={34} className="mx-auto text-slate-300" />
                <p className="mt-3 font-semibold">No disputes found</p>
                <p className="mt-1 text-xs text-slate-500">
                  Your submitted disputes will appear here.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {disputes.map((dispute) => (
                  <article
                    key={dispute.id}
                    className="rounded-xl border border-slate-100 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="break-all text-sm font-bold">
                          Case #{dispute.id}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(dispute.createdAt)}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(
                          dispute.status
                        )}`}
                      >
                        {dispute.status.replaceAll("_", " ")}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                      <p className="text-sm">
                        <span className="text-slate-500">Reason: </span>
                        <span className="font-semibold">
                          {dispute.reason.replaceAll("_", " ")}
                        </span>
                      </p>

                      {dispute.paymentIntent && (
                        <p className="text-sm">
                          <span className="text-slate-500">Payment: </span>
                          <span className="font-semibold">
                            {formatAmount(
                              dispute.paymentIntent.amount,
                              dispute.paymentIntent.currency
                            )}
                          </span>
                        </p>
                      )}

                      {dispute.description && (
                        <p className="break-words text-xs leading-5 text-slate-500">
                          {dispute.description}
                        </p>
                      )}

                      {dispute.resolutionNote && (
                        <div className="rounded-lg bg-slate-50 p-3 text-xs leading-5">
                          <span className="font-bold">Resolution: </span>
                          {dispute.resolutionNote}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        <p className="text-center text-xs text-slate-400">
          FinCore · Dispute Management
        </p>
      </div>
    </main>
  );
}
