
"use client";

import { useState } from "react";
import {
  Wallet,
  Eye,
  EyeOff,
  Copy,
  Check,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import type { WalletData } from "@/lib/wallet";

type WalletCardProps = {
  wallet: WalletData;
  onRefresh: () => void;
  refreshing: boolean;
};

export default function WalletCard({
  wallet,
  onRefresh,
  refreshing,
}: WalletCardProps) {
  const [visible, setVisible] = useState(true);
  const [copied, setCopied] = useState(false);

  const balance = Number(wallet.balance);
  const formattedBalance = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(balance);

  async function copyWalletId() {
    try {
      await navigator.clipboard.writeText(wallet.id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  const active = wallet.status.toUpperCase() === "ACTIVE";

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#17264c] via-[#293d78] to-[#5548bd] p-6 text-white shadow-xl shadow-indigo-200/60 sm:p-8">
      <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[45px] border-white/[0.06]" />
      <div className="pointer-events-none absolute -bottom-28 right-24 h-52 w-52 rounded-full bg-indigo-300/10 blur-2xl" />

      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-indigo-100">
            <Wallet size={19} />
            Available Wallet Balance
          </div>

          <button
            onClick={() => setVisible((value) => !value)}
            aria-label={visible ? "Hide balance" : "Show balance"}
            className="rounded-lg p-2 transition hover:bg-white/10"
          >
            {visible ? <Eye size={19} /> : <EyeOff size={19} />}
          </button>
        </div>

        <p className="mt-5 break-words text-3xl font-bold tracking-tight sm:text-4xl">
          {visible
            ? `${wallet.currency} ${formattedBalance}`
            : "••••••••"}
        </p>

        <div className="mt-3 flex items-center gap-2 text-xs text-indigo-200">
          <span className="rounded-full bg-white/10 px-2.5 py-1">
            {wallet.currency}
          </span>
          Live wallet balance
        </div>

        <div className="mt-8 flex flex-col justify-between gap-4 border-t border-white/15 pt-5 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <p className="text-xs text-indigo-200">Wallet ID</p>
            <div className="mt-2 flex items-center gap-2">
              <p className="max-w-[220px] truncate text-sm font-semibold sm:max-w-[300px]">
                {wallet.id}
              </p>
              <button
                onClick={copyWalletId}
                aria-label="Copy wallet ID"
                className="shrink-0 rounded-md p-1.5 hover:bg-white/10"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
            {copied && (
              <p className="mt-1 text-[11px] text-emerald-200">
                Wallet ID copied
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <div>
              <p className="text-xs text-indigo-200">Wallet status</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
                <span
                  className={`h-2 w-2 rounded-full ${
                    active ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                {wallet.status}
              </p>
            </div>

            <button
              onClick={onRefresh}
              disabled={refreshing}
              aria-label="Refresh wallet balance"
              className="rounded-xl border border-white/20 p-2.5 transition hover:bg-white/10 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 text-[11px] text-indigo-200">
          <ShieldCheck size={15} />
          Wallet information retrieved from FinCore API
        </div>
      </div>
    </section>
  );
}
