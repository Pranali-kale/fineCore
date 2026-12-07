
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  ReceiptText,
  Clock,
  CheckCircle2,
  XCircle,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { apiFetch } from "@/lib/auth";

type Transfer = {
  id: string;
  reference: string;
  senderWalletId: string;
  receiverWalletId: string;
  amount: number | string;
  currency: string;
  status: string;
  description?: string | null;
  createdAt: string;
};

type FilterType = "ALL" | "SENT" | "RECEIVED";

type HistoryResponse = {
  success: boolean;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  transfers: Transfer[];
  message?: string;
};

export default function TransactionsPage() {
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [filter, setFilter] = useState<FilterType>("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiFetch(
        `/api/transfers/history?page=${page}&limit=20`,
        { method: "GET" }
      );

      const result: HistoryResponse = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Unable to load transactions."
        );
      }

      setTransfers(Array.isArray(result.transfers) ? result.transfers : []);
      setTotal(result.total ?? 0);
      setTotalPages(Math.max(1, result.totalPages ?? 1));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const filteredTransfers = transfers.filter((transfer) => {
    const matchesFilter =
      filter === "ALL" ||
      (filter === "SENT" &&
        transfer.senderWalletId !== transfer.receiverWalletId) ||
      filter === "RECEIVED";

    const query = search.trim().toLowerCase();

    const matchesSearch =
      !query ||
      transfer.reference?.toLowerCase().includes(query) ||
      transfer.description?.toLowerCase().includes(query) ||
      transfer.status?.toLowerCase().includes(query);

    return matchesFilter && matchesSearch;
  });

  const formatAmount = (amount: number | string, currency = "INR") =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(Number(amount));

  const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const getStatusStyle = (status: string) => {
    switch (status?.toUpperCase()) {
      case "COMPLETED":
      case "SUCCESS":
        return "bg-emerald-50 text-emerald-700";
      case "PENDING":
        return "bg-amber-50 text-amber-700";
      case "FAILED":
      case "REJECTED":
        return "bg-red-50 text-red-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f7fb] px-4 py-6 text-slate-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/"
              className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Transactions
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              View and manage your wallet transfer history.
            </p>
          </div>

          <button
            onClick={fetchTransactions}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Total Transactions
                </p>
                <h2 className="mt-2 text-3xl font-bold">{total}</h2>
              </div>
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <ReceiptText size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Current Page
                </p>
                <h2 className="mt-2 text-3xl font-bold">
                  {page} <span className="text-lg text-slate-400">/ {totalPages}</span>
                </h2>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <Wallet size={23} />
              </div>
            </div>
          </div>
        </div>

        {/* Transactions panel */}
        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="space-y-4 border-b border-slate-100 p-5">
            <div>
              <h2 className="text-lg font-bold">Transaction History</h2>
              <p className="mt-1 text-sm text-slate-500">
                Your latest wallet transfers.
              </p>
            </div>

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2">
                {(["ALL", "SENT", "RECEIVED"] as FilterType[]).map(
                  (item) => (
                    <button
                      key={item}
                      onClick={() => setFilter(item)}
                      className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                        filter === item
                          ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {item === "ALL"
                        ? "All"
                        : item === "SENT"
                        ? "Sent"
                        : "Received"}
                    </button>
                  )
                )}
              </div>

              <div className="relative w-full lg:max-w-xs">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search reference or status..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="m-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
              {error}
              <button
                onClick={fetchTransactions}
                className="ml-2 font-bold underline"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3">
              <RefreshCw className="animate-spin text-indigo-600" size={28} />
              <p className="text-sm text-slate-500">
                Loading transactions...
              </p>
            </div>
          ) : filteredTransfers.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
              <div className="rounded-2xl bg-slate-100 p-5 text-slate-400">
                <ReceiptText size={34} />
              </div>
              <h3 className="mt-4 text-lg font-bold">
                No transactions found
              </h3>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Your matching transactions will appear here after a transfer.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Transaction</th>
                      <th className="px-6 py-4 font-semibold">Reference</th>
                      <th className="px-6 py-4 font-semibold">Date</th>
                      <th className="px-6 py-4 font-semibold">Amount</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredTransfers.map((transfer) => (
                      <tr
                        key={transfer.id}
                        className="transition hover:bg-slate-50/70"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                              <ArrowUpRight size={18} />
                            </div>
                            <div>
                              <p className="text-sm font-semibold">
                                Wallet Transfer
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {transfer.description || "Money transfer"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {transfer.reference}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-500">
                          {formatDate(transfer.createdAt)}
                        </td>
                        <td className="px-6 py-4 text-sm font-bold">
                          {formatAmount(transfer.amount, transfer.currency)}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                              transfer.status
                            )}`}
                          >
                            <CheckCircle2 size={13} />
                            {transfer.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="space-y-3 p-4 md:hidden">
                {filteredTransfers.map((transfer) => (
                  <div
                    key={transfer.id}
                    className="rounded-xl border border-slate-100 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                          <ArrowUpRight size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-bold">Wallet Transfer</p>
                          <p className="text-xs text-slate-500">
                            {transfer.description || "Money transfer"}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm font-bold">
                        {formatAmount(transfer.amount, transfer.currency)}
                      </p>
                    </div>

                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Reference</span>
                        <span className="break-all text-right font-medium">
                          {transfer.reference}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Date</span>
                        <span>{formatDate(transfer.createdAt)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Status</span>
                        <span
                          className={`rounded-full px-2.5 py-1 font-semibold ${getStatusStyle(
                            transfer.status
                          )}`}
                        >
                          {transfer.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
              <p className="text-xs text-slate-500 sm:text-sm">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1}
                  className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                  disabled={page >= totalPages}
                  className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </section>

        <p className="text-center text-xs text-slate-400">
          FinCore · Secure Wallet Transaction History
        </p>
      </div>
    </main>
  );
}
