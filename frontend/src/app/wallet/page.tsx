
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  ShieldCheck,
  Wallet,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import WalletCard from "@/components/WalletCard";
import { getWallet } from "@/lib/wallet";
import type { WalletData } from "@/lib/wallet";

export default function WalletPage() {
  const router = useRouter();

  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadWallet = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const data = await getWallet();
      setWallet(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load wallet."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadWallet();
  }, [loadWallet]);

  return (
    <main className="min-h-screen bg-[#f5f7fb] px-4 py-6 sm:px-7 sm:py-9">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-indigo-600">
              <Wallet size={17} />
              FINCORE WALLET
            </div>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              My Wallet
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              View your available balance and wallet information.
            </p>
          </div>

          <button
            onClick={() => void loadWallet(true)}
            disabled={loading || refreshing}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            {refreshing ? "Refreshing..." : "Refresh Balance"}
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <LoaderCircle
              size={32}
              className="animate-spin text-indigo-600"
            />
            <p className="mt-4 text-sm text-slate-500">
              Loading your wallet...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-white p-6 sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <AlertCircle size={23} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-900">
              Unable to load wallet
            </h2>

            <p className="mt-2 break-words text-sm text-rose-600">
              {error}
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={() => void loadWallet()}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Try Again
              </button>

              <Link
                href="/login"
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Go to Login
              </Link>
            </div>
          </div>
        ) : wallet ? (
          <>
            <WalletCard
              wallet={wallet}
              onRefresh={() => void loadWallet(true)}
              refreshing={refreshing}
            />

            <section className="mt-7 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <ArrowDownLeft size={21} />
                </div>
                <h3 className="mt-4 font-bold text-slate-900">
                  Add Money
                </h3>
                <p className="mt-1 text-sm leading-5 text-slate-500">
                  Add demo funds to your wallet using the mock deposit feature.
                </p>
                <Link
                  href="/add-money"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-800"
                >
                  Add funds <Plus size={16} />
                </Link>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <ArrowUpRight size={21} />
                </div>
                <h3 className="mt-4 font-bold text-slate-900">
                  Send Money
                </h3>
                <p className="mt-1 text-sm leading-5 text-slate-500">
                  Transfer funds to another active FinCore wallet.
                </p>
                <Link
                  href="/transfer"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-800"
                >
                  Make a transfer <ArrowUpRight size={16} />
                </Link>
              </div>
            </section>

            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-indigo-100 bg-indigo-50 p-4">
              <ShieldCheck
                size={20}
                className="mt-0.5 shrink-0 text-indigo-600"
              />
              <div>
                <p className="text-sm font-semibold text-indigo-900">
                  Wallet security
                </p>
                <p className="mt-1 text-xs leading-5 text-indigo-700">
                  This is a simulated digital wallet for demonstration.
                  No real money or bank account is involved.
                </p>
              </div>
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <Wallet className="mx-auto text-slate-400" size={32} />
            <p className="mt-3 font-semibold text-slate-800">
              No wallet information found.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
