
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  UserRound,
  ShieldCheck,
  Bell,
  Settings,
  RefreshCw,
  Mail,
  LockKeyhole,
  CheckCircle2,
} from "lucide-react";
import { apiFetch, getStoredUser } from "@/lib/auth";

type Profile = {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
};

export default function SettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notifications, setNotifications] = useState(true);

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await apiFetch("/api/auth/me", {
          method: "GET",
        });

        const result = await response.json();

        if (!response.ok || result.success === false) {
          throw new Error(result.message || "Unable to load profile.");
        }

        const user = result.user ?? result.data?.user ?? result.data;

        if (!user) {
          throw new Error("Profile information not found.");
        }

        setProfile({
          id: user.id ?? "",
          fullName: user.fullName ?? user.name ?? "User",
          email: user.email ?? "",
          role: user.role ?? "CUSTOMER",
          isActive: user.isActive ?? true,
          createdAt: user.createdAt ?? "",
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load profile."
        );

        const storedUser = getStoredUser();

        if (storedUser) {
          setProfile({
            id: storedUser.id ?? "",
            fullName: storedUser.fullName || storedUser.name || "User",
            email: storedUser.email || "",
            role: storedUser.role || "CUSTOMER",
            isActive: true,
            createdAt: "",
          });
        }
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const initial =
    profile?.fullName?.charAt(0)?.toUpperCase() || "U";

  return (
    <main className="min-h-screen bg-[#f5f7fb] px-4 py-6 text-slate-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl space-y-7">
        <header>
          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <h1 className="text-3xl font-bold">Account Settings</h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage your profile and account preferences.
          </p>
        </header>

        {error && (
          <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
            {error} Showing locally saved profile information where available.
          </div>
        )}

        {loading ? (
          <div className="flex min-h-60 items-center justify-center gap-3 text-slate-500">
            <RefreshCw size={20} className="animate-spin" />
            Loading account settings...
          </div>
        ) : (
          <>
            {/* Profile card */}
            <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-indigo-600 text-3xl font-bold text-white">
                  {initial}
                </div>

                <div>
                  <h2 className="text-xl font-bold">
                    {profile?.fullName || "User"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {profile?.email || "Email unavailable"}
                  </p>

                  <span className="mt-3 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    {profile?.isActive ? "Active Account" : "Inactive Account"}
                  </span>
                </div>
              </div>
            </section>

            {/* Personal information */}
            <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <UserRound className="text-indigo-600" size={22} />

                <div>
                  <h2 className="font-bold">Personal Information</h2>
                  <p className="text-xs text-slate-500">
                    Your registered account details
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-500">Full Name</p>
                  <p className="mt-2 break-words font-semibold">
                    {profile?.fullName || "Not available"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Email Address</p>
                  <p className="mt-2 flex items-center gap-2 break-all font-semibold">
                    <Mail size={16} className="shrink-0 text-slate-400" />
                    {profile?.email || "Not available"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Account ID</p>
                  <p className="mt-2 break-all font-mono text-sm font-semibold">
                    {profile?.id || "Not available"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Account Role</p>
                  <p className="mt-2 font-semibold">
                    {profile?.role || "CUSTOMER"}
                  </p>
                </div>
              </div>
            </section>

            {/* Security */}
            <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <ShieldCheck className="text-emerald-600" size={23} />

                <div>
                  <h2 className="font-bold">Security</h2>
                  <p className="text-xs text-slate-500">
                    Account security information
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                <LockKeyhole className="text-slate-500" size={21} />

                <div>
                  <p className="text-sm font-semibold">
                    Password Protection
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Your password is securely hashed by the backend.
                  </p>
                </div>

                <CheckCircle2
                  className="ml-auto text-emerald-600"
                  size={20}
                />
              </div>
            </section>

            {/* Preferences */}
            <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <Bell className="text-indigo-600" size={22} />

                <div>
                  <h2 className="font-bold">Preferences</h2>
                  <p className="text-xs text-slate-500">
                    Local display preference for this demo
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold">
                    Enable Notifications
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Demo preference only; no push notifications are sent.
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={notifications}
                  onClick={() =>
                    setNotifications((value) => !value)
                  }
                  className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                    notifications ? "bg-indigo-600" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                      notifications ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>
            </section>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Settings size={15} />
              FinCore Account Settings
            </div>
          </>
        )}
      </div>
    </main>
  );
}
