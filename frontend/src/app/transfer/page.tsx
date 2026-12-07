
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  Clock,
  LockKeyhole,
  ShieldCheck,
  Wallet,
  UserRound,
  IndianRupee,
  FileText,
  Copy,
} from "lucide-react";
import {
  createTransfer,
  type TransferResult,
} from "@/lib/transfers";

export default function TransferPage() {
  const router = useRouter();

  const [receiverWalletId, setReceiverWalletId] = useState("");
  const [amount, setAmount] = useState("100");
  const [description, setDescription] = useState("");
  const [step, setStep] = useState<"form" | "review" | "success">("form");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [transfer, setTransfer] = useState<TransferResult | null>(null);

  const numericAmount = Number(amount);

  const isValidAmount =
    amount.trim() !== "" &&
    Number.isFinite(numericAmount) &&
    numericAmount > 0 &&
    Number.isInteger(numericAmount * 100);

  const isValidWalletId =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      receiverWalletId.trim()
    );

  const formatAmount = (value: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);

  function handleReview(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!localStorage.getItem("fincore_access_token")) {
      router.push("/login");
      return;
    }

    if (!isValidWalletId) {
      setError("Please enter a valid receiver Wallet ID (UUID).");
      return;
    }

    if (!isValidAmount) {
      setError("Enter a valid amount greater than ₹0.");
      return;
    }

    if (description.trim().length > 200) {
      setError("Description cannot exceed 200 characters.");
      return;
    }

    setStep("review");
  }

  async function handleConfirmTransfer() {
    setError("");

    try {
      setLoading(true);

      const result = await createTransfer({
        receiverWalletId: receiverWalletId.trim(),
        amount: numericAmount,
        description: description.trim() || "Wallet transfer",
      });

      setTransfer(result);
      setStep("success");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong during transfer."
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setReceiverWalletId("");
    setAmount("100");
    setDescription("");
    setTransfer(null);
    setError("");
    setStep("form");
  }

  async function copyReference() {
    if (transfer?.reference) {
      try {
        await navigator.clipboard.writeText(transfer.reference);
      } catch {
        setError("Unable to copy reference.");
      }
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb] px-4 py-6 text-slate-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Link
              href="/"
              className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
            >
              <ArrowLeft size={17} />
              Back to Dashboard
            </Link>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Send Money
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Transfer funds securely to another FinCore wallet.
            </p>
          </div>

          <div className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 sm:flex">
            <ArrowUpRight size={25} />
          </div>
        </div>

        <div className="grid gap-7 lg:grid-cols-[1fr_350px]">
          {/* Main section */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            {step === "success" && transfer ? (
              <div className="py-8 text-center">
                <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 size={42} />
                </div>

                <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
                  Transfer Successful
                </p>

                <h2 className="mt-3 text-4xl font-bold tracking-tight">
                  {formatAmount(transfer.amount)}
                </h2>

                <p className="mt-3 text-sm text-slate-500">
                  Your transfer request was successfully processed.
                </p>

                <div className="mx-auto mt-8 max-w-md rounded-2xl bg-slate-50 p-5 text-left">
                  <div className="flex justify-between gap-3 border-b border-slate-200 pb-3 text-sm">
                    <span className="text-slate-500">Status</span>
                    <span className="font-semibold text-emerald-600">
                      {transfer.status}
                    </span>
                  </div>

                  {transfer.id && (
                    <div className="flex justify-between gap-3 border-b border-slate-200 py-3 text-sm">
                      <span className="text-slate-500">Transfer ID</span>
                      <span className="max-w-[190px] break-all text-right font-medium">
                        {transfer.id}
                      </span>
                    </div>
                  )}

                  {transfer.reference && (
                    <div className="flex items-center justify-between gap-3 border-b border-slate-200 py-3 text-sm">
                      <span className="text-slate-500">Reference</span>
                      <div className="flex max-w-[200px] items-center gap-2">
                        <span className="break-all text-right font-medium">
                          {transfer.reference}
                        </span>
                        <button
                          onClick={copyReference}
                          aria-label="Copy reference"
                          className="shrink-0 rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50"
                        >
                          <Copy size={15} />
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between gap-3 pt-3 text-sm">
                    <span className="text-slate-500">Receiver Wallet</span>
                    <span className="max-w-[190px] break-all text-right font-medium">
                      {transfer.receiverWalletId}
                    </span>
                  </div>
                </div>

                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <button
                    onClick={resetForm}
                    className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold transition hover:bg-slate-50"
                  >
                    New Transfer
                  </button>

                  <Link
                    href="/wallet"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                  >
                    View Wallet
                    <ArrowRight size={17} />
                  </Link>
                </div>
              </div>
            ) : step === "review" ? (
              <div>
                <button
                  onClick={() => {
                    setError("");
                    setStep("form");
                  }}
                  className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600"
                >
                  <ArrowLeft size={17} />
                  Edit transfer
                </button>

                <h2 className="text-xl font-bold">Review your transfer</h2>
                <p className="mt-2 text-sm text-slate-500">
                  Please verify the details before confirming.
                </p>

                <div className="mt-7 rounded-2xl bg-slate-50 p-5 sm:p-6">
                  <p className="text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Transfer amount
                  </p>

                  <h3 className="mt-3 text-center text-4xl font-bold">
                    {formatAmount(numericAmount)}
                  </h3>

                  <div className="my-6 flex justify-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                      <ArrowUpRight size={23} />
                    </div>
                  </div>

                  <div className="space-y-4 border-t border-slate-200 pt-5">
                    <div>
                      <p className="text-xs text-slate-400">
                        Receiver Wallet ID
                      </p>
                      <p className="mt-1 break-all text-sm font-semibold">
                        {receiverWalletId}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">Description</p>
                      <p className="mt-1 text-sm font-semibold">
                        {description.trim() || "Wallet transfer"}
                      </p>
                    </div>

                    <div className="flex justify-between border-t border-slate-200 pt-4 text-sm">
                      <span className="text-slate-500">Transfer amount</span>
                      <span className="font-bold">
                        {formatAmount(numericAmount)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <CircleAlert
                    size={19}
                    className="mt-0.5 shrink-0 text-amber-600"
                  />
                  <p className="text-xs leading-5 text-amber-800">
                    Verify the receiver Wallet ID carefully. A successful
                    transfer may not be reversible.
                  </p>
                </div>

                {error && (
                  <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {error}
                  </div>
                )}

                <button
                  onClick={handleConfirmTransfer}
                  disabled={loading}
                  className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-indigo-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Processing Transfer...
                    </>
                  ) : (
                    <>
                      Confirm and Send Money
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </div>
            ) : (
              <>
                <div className="mb-7">
                  <h2 className="text-lg font-bold">
                    Transfer details
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Enter the receiver wallet and transfer amount.
                  </p>
                </div>

                <form onSubmit={handleReview}>
                  <label
                    htmlFor="receiverWalletId"
                    className="mb-3 block text-sm font-semibold text-slate-700"
                  >
                    Receiver Wallet ID
                  </label>

                  <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 transition focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100">
                    <UserRound
                      size={21}
                      className="shrink-0 text-slate-400"
                    />

                    <input
                      id="receiverWalletId"
                      type="text"
                      value={receiverWalletId}
                      onChange={(e) =>
                        setReceiverWalletId(e.target.value)
                      }
                      placeholder="Enter receiver wallet UUID"
                      autoComplete="off"
                      className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-slate-400"
                    />
                  </div>

                  <p className="mt-2 text-xs leading-5 text-slate-400">
                    Enter the receiver&apos;s Wallet ID, not their User ID.
                  </p>

                  <label
                    htmlFor="amount"
                    className="mb-3 mt-7 block text-sm font-semibold text-slate-700"
                  >
                    Transfer Amount
                  </label>

                  <div className="flex items-center rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 transition focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100">
                    <IndianRupee
                      size={23}
                      className="text-slate-400"
                    />

                    <input
                      id="amount"
                      type="number"
                      min="0.01"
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

                  <label
                    htmlFor="description"
                    className="mb-3 mt-7 block text-sm font-semibold text-slate-700"
                  >
                    Description
                    <span className="ml-2 font-normal text-slate-400">
                      (Optional)
                    </span>
                  </label>

                  <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100">
                    <FileText
                      size={19}
                      className="mt-1 shrink-0 text-slate-400"
                    />

                    <textarea
                      id="description"
                      rows={3}
                      maxLength={200}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="What is this transfer for?"
                      className="w-full resize-none bg-transparent text-sm outline-none placeholder:text-slate-400"
                    />
                  </div>

                  <p className="mt-2 text-right text-xs text-slate-400">
                    {description.length}/200
                  </p>

                  {error && (
                    <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={!isValidWalletId || !isValidAmount}
                    className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-indigo-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Review Transfer
                    <ArrowRight size={18} />
                  </button>
                </form>
              </>
            )}
          </section>

          {/* Information panel */}
          <aside className="space-y-5">
            <div className="rounded-3xl bg-gradient-to-br from-[#171c4a] via-[#252b68] to-[#4338ca] p-6 text-white shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                  <Wallet size={23} />
                </div>

                <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                  Secure Transfer
                </span>
              </div>

              <h3 className="mt-7 text-xl font-bold">
                FinCore Payments
              </h3>

              <p className="mt-2 text-sm leading-6 text-indigo-100">
                Transfer funds between FinCore wallets with authenticated
                requests and ledger-based transaction processing.
              </p>

              <div className="mt-7 flex items-center gap-2 border-t border-white/15 pt-5 text-xs text-indigo-100">
                <ShieldCheck size={16} />
                Protected API request
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold">Transfer process</h3>

              <div className="mt-5 space-y-5">
                <InfoStep
                  icon={UserRound}
                  title="Enter receiver"
                  description="Provide the other wallet's unique ID."
                />

                <InfoStep
                  icon={IndianRupee}
                  title="Enter amount"
                  description="Choose the amount you want to send."
                />

                <InfoStep
                  icon={ShieldCheck}
                  title="Review and confirm"
                  description="Verify the details before sending."
                />

                <InfoStep
                  icon={CheckCircle2}
                  title="Transfer receipt"
                  description="View the transaction confirmation."
                />
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-center gap-2 text-amber-800">
                <Clock size={17} />
                <p className="text-sm font-bold">Important</p>
              </div>

              <p className="mt-2 text-xs leading-5 text-amber-800">
                Only transfer to a wallet ID you trust. Make sure the
                receiver details are correct before confirming.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2 text-slate-700">
                <LockKeyhole size={17} />
                <p className="text-sm font-bold">Demo platform</p>
              </div>

              <p className="mt-2 text-xs leading-5 text-slate-500">
                FinCore is a simulated wallet project. It does not process
                real bank payments or move real money.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function InfoStep({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
        <Icon size={18} />
      </div>

      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}
