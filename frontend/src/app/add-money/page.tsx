
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleDollarSign,
  CreditCard,
  IndianRupee,
  LockKeyhole,
  ShieldCheck,
  Wallet,
  Zap,
} from "lucide-react";
import { addMoney, type DepositResult } from "@/lib/payments";

const presets = [500, 1000, 2000, 5000];

export default function AddMoneyPage() {
  const router = useRouter();

  const [amount, setAmount] = useState("1000");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<DepositResult | null>(null);

  const numericAmount = Number(amount);
  const isValidAmount =
    amount.trim() !== "" &&
    Number.isFinite(numericAmount) &&
    numericAmount >= 1;

  const formattedAmount = (value: number | string) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(value));

  async function handleAddMoney(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!isValidAmount) {
      setError("Please enter a valid amount of at least ₹1.");
      return;
    }

    const token = localStorage.getItem("fincore_access_token");

    if (!token) {
      router.push("/login");
      return;
    }

    try {
      setLoading(true);
      const response = await addMoney(numericAmount);
      setResult(response);
      setAmount("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb] px-4 py-6 text-slate-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Link
              href="/wallet"
              className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
            >
              <ArrowLeft size={17} />
              Back to Wallet
            </Link>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Add Money
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Add funds to your FinCore demo wallet.
            </p>
          </div>

          <div className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 sm:flex">
            <Wallet size={25} />
          </div>
        </div>

        <div className="grid gap-7 lg:grid-cols-[1fr_350px]">
          {/* Main Form */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            {result ? (
              <div className="py-8 text-center">
                <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 size={42} />
                </div>

                <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
                  Deposit Successful
                </p>

                <h2 className="mt-3 text-4xl font-bold tracking-tight">
                  {formattedAmount(result.amount)}
                </h2>

                <p className="mt-3 text-sm text-slate-500">
                  Your simulated wallet deposit was processed successfully.
                </p>

                <div className="mx-auto mt-8 max-w-md rounded-2xl bg-slate-50 p-5 text-left">
                  <div className="flex justify-between gap-4 border-b border-slate-200 pb-3 text-sm">
                    <span className="text-slate-500">Status</span>
                    <span className="font-semibold text-emerald-600">
                      {result.status}
                    </span>
                  </div>

                  {result.paymentId && (
                    <div className="flex justify-between gap-4 border-b border-slate-200 py-3 text-sm">
                      <span className="text-slate-500">Payment ID</span>
                      <span className="max-w-[180px] break-all text-right font-medium">
                        {result.paymentId}
                      </span>
                    </div>
                  )}

                  {result.reference && (
                    <div className="flex justify-between gap-4 border-b border-slate-200 py-3 text-sm">
                      <span className="text-slate-500">Reference</span>
                      <span className="max-w-[180px] break-all text-right font-medium">
                        {result.reference}
                      </span>
                    </div>
                  )}

                  {result.balance !== undefined && (
                    <div className="flex justify-between gap-4 pt-3 text-sm">
                      <span className="text-slate-500">Wallet balance</span>
                      <span className="font-bold text-slate-900">
                        {formattedAmount(result.balance)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <button
                    onClick={() => {
                      setResult(null);
                      setAmount("1000");
                    }}
                    className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold transition hover:bg-slate-50"
                  >
                    Add More Money
                  </button>

                  <Link
                    href="/wallet"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                  >
                    View Wallet <ArrowRight size={17} />
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-7">
                  <h2 className="text-lg font-bold">Enter deposit amount</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Select an amount or enter your own amount.
                  </p>
                </div>

                <form onSubmit={handleAddMoney}>
                  <label
                    htmlFor="amount"
                    className="mb-3 block text-sm font-semibold text-slate-700"
                  >
                    Amount (INR)
                  </label>

                  <div className="flex items-center rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 transition focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100">
                    <IndianRupee className="text-slate-400" size={23} />
                    <input
                      id="amount"
                      type="number"
                      min="1"
                      step="0.01"
                      inputMode="decimal"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="Enter amount"
                      className="w-full bg-transparent pl-3 text-3xl font-bold outline-none placeholder:text-slate-300 sm:text-4xl"
                    />
                    <span className="text-sm font-semibold text-slate-400">
                      INR
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-slate-400">
                    Minimum amount: ₹1
                  </p>

                  <div className="mt-7">
                    <p className="mb-3 text-sm font-semibold text-slate-700">
                      Quick select
                    </p>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {presets.map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setAmount(String(value))}
                          className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                            amount === String(value)
                              ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                              : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50"
                          }`}
                        >
                          ₹{value.toLocaleString("en-IN")}
                        </button>
                      ))}
                    </div>
                  </div>

                  {error && (
                    <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                      {error}
                      {error.toLowerCase().includes("login") ||
                      error.toLowerCase().includes("session") ? (
                        <Link
                          href="/login"
                          className="ml-2 font-bold underline"
                        >
                          Login
                        </Link>
                      ) : null}
                    </div>
                  )}

                  <div className="mt-8 rounded-2xl bg-indigo-50 p-4">
                    <div className="flex items-start gap-3">
                      <Zap className="mt-0.5 shrink-0 text-indigo-600" size={19} />
                      <div>
                        <p className="text-sm font-bold text-indigo-900">
                          Demo deposit
                        </p>
                        <p className="mt-1 text-xs leading-5 text-indigo-700">
                          This action simulates adding money to your FinCore
                          wallet. No real payment or bank transaction will
                          take place.
                        </p>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !isValidAmount}
                    className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-indigo-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Processing Deposit...
                      </>
                    ) : (
                      <>
                        Add {isValidAmount ? formattedAmount(numericAmount) : "Money"}
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </section>

          {/* Information Panel */}
          <aside className="space-y-5">
            <div className="rounded-3xl bg-gradient-to-br from-[#171c4a] via-[#252b68] to-[#4338ca] p-6 text-white shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                  <CircleDollarSign size={23} />
                </div>
                <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                  Demo Mode
                </span>
              </div>

              <h3 className="mt-7 text-xl font-bold">FinCore Wallet</h3>
              <p className="mt-2 text-sm leading-6 text-indigo-100">
                Manage your simulated funds and explore digital wallet
                transactions in one place.
              </p>

              <div className="mt-7 flex items-center gap-2 border-t border-white/15 pt-5 text-xs text-indigo-100">
                <ShieldCheck size={16} />
                Protected API request
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold">How it works</h3>

              <div className="mt-5 space-y-5">
                <div className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <IndianRupee size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Choose amount</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Enter the amount you want to simulate.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <LockKeyhole size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Secure request</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Your authenticated request is sent to the backend.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <CreditCard size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Deposit confirmation</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      View the simulated payment result and reference.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-xs leading-5 text-amber-800">
                <strong>Note:</strong> FinCore is a demonstration project.
                Deposits shown here do not represent real money transfers.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
