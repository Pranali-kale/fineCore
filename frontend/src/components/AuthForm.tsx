
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Wallet,
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  UserRound,
  ArrowRight,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";
import { authRequest, clearAuthData } from "@/lib/auth";

type AuthFormProps = {
  mode: "login" | "register";
};

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Full name validation
    if (isRegister && name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    // Email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    // Password validation
    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const result = await authRequest(mode, {
        fullName: isRegister ? name.trim() : undefined,
        email: email.trim(),
        password,
      });

      const userData = result.data ?? result;
      const token = userData.accessToken || userData.token;

      // REGISTRATION SUCCESS
      if (isRegister) {
        // Clear authentication data so registration
        // does not automatically log the user in.
        clearAuthData();

        setSuccess(
          "Account created successfully! Please login to continue."
        );

        setTimeout(() => {
          router.replace("/login");
          router.refresh();
        }, 1200);

        return;
      }

      // LOGIN SUCCESS
      if (!token) {
        throw new Error(
          "Login response did not contain an access token."
        );
      }

      setSuccess("Login successful! Redirecting to dashboard...");

      setTimeout(() => {
        router.replace("/");
        router.refresh();
      }, 700);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen bg-[#f5f7fb]">

      {/* Left branding section */}
      <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#111b35] p-12 text-white lg:flex">

        <div className="absolute -right-28 top-24 h-96 w-96 rounded-full border-[55px] border-indigo-400/10" />

        <div className="absolute -bottom-36 -left-20 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />

        <Link href="/" className="relative flex items-center gap-3">

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500">
            <Wallet size={26} />
          </div>

          <div>
            <h1 className="text-2xl font-bold">FinCore</h1>
            <p className="text-[10px] tracking-[3px] text-slate-400">
              DIGITAL FINANCE
            </p>
          </div>

        </Link>

        <div className="relative max-w-lg">

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-400/10 px-4 py-2 text-xs text-indigo-200">
            <ShieldCheck size={15} />
            Secure Digital Wallet Platform
          </div>

          <h2 className="text-5xl font-bold leading-tight tracking-tight">
            Your money.
            <br />
            Your control.
            <br />
            <span className="text-indigo-400">Your future.</span>
          </h2>

          <p className="mt-6 max-w-md text-base leading-7 text-slate-400">
            Experience a smarter way to manage your wallet,
            track transactions and take control of your finances.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-4">

            <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5">
              <ShieldCheck className="mb-3 text-emerald-400" />
              <p className="font-semibold">Secure Access</p>
              <p className="mt-1 text-xs text-slate-400">
                Protected authentication
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5">
              <Wallet className="mb-3 text-indigo-400" />
              <p className="font-semibold">Smart Wallet</p>
              <p className="mt-1 text-xs text-slate-400">
                Simple money management
              </p>
            </div>

          </div>
        </div>

        <p className="relative text-xs text-slate-500">
          © 2026 FinCore. Digital wallet demonstration platform.
        </p>

      </section>

      {/* Authentication form */}
      <section className="flex min-h-screen w-full items-center justify-center px-5 py-10 lg:w-1/2">

        <div className="w-full max-w-[440px]">

          {/* Mobile logo */}
          <Link
            href="/"
            className="mb-10 flex items-center justify-center gap-2 lg:hidden"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Wallet size={22} />
            </div>

            <span className="text-2xl font-bold text-slate-900">
              FinCore
            </span>
          </Link>

          {/* Heading */}
          <div className="mb-8">

            <p className="text-sm font-semibold text-indigo-600">
              {isRegister ? "GET STARTED" : "WELCOME BACK"}
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              {isRegister ? "Create your account" : "Welcome back!"}
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              {isRegister
                ? "Create your FinCore account to get started."
                : "Enter your credentials to access your wallet."}
            </p>

          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Full name */}
            {isRegister && (
              <div>

                <label
                  htmlFor="fullName"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Full Name
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100">

                  <UserRound size={18} className="text-slate-400" />

                  <input
                    id="fullName"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                    minLength={2}
                    className="h-12 w-full bg-transparent text-sm text-slate-900 outline-none"
                  />

                </div>
              </div>
            )}

            {/* Email */}
            <div>

              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Email Address
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100">

                <Mail size={18} className="text-slate-400" />

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="h-12 w-full bg-transparent text-sm text-slate-900 outline-none"
                />

              </div>
            </div>

            {/* Password */}
            <div>

              <div className="mb-2 flex items-center justify-between">

                <label
                  htmlFor="password"
                  className="text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                {!isRegister && (
                  <span className="text-xs font-medium text-slate-400">
                    Forgot password?
                  </span>
                )}

              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100">

                <LockKeyhole size={18} className="text-slate-400" />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete={
                    isRegister ? "new-password" : "current-password"
                  }
                  minLength={8}
                  required
                  className="h-12 w-full bg-transparent text-sm text-slate-900 outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400 hover:text-slate-700"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>

              {isRegister && (
                <p className="mt-2 text-xs text-slate-400">
                  Use at least 8 characters.
                </p>
              )}

            </div>

            {/* Error message */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700"
              >
                {error}
              </div>
            )}

            {/* Success message */}
            {success && (
              <div
                role="status"
                className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
              >
                {success}
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >

              {loading ? (
                <>
                  <LoaderCircle className="animate-spin" size={19} />
                  Please wait...
                </>
              ) : (
                <>
                  {isRegister ? "Create Account" : "Sign In"}
                  <ArrowRight size={18} />
                </>
              )}

            </button>

          </form>

          {/* Secure access divider */}
          <div className="my-7 flex items-center gap-3">

            <div className="h-px flex-1 bg-slate-200" />

            <span className="text-xs text-slate-400">
              SECURE ACCESS
            </span>

            <div className="h-px flex-1 bg-slate-200" />

          </div>

          {/* Switch between login and register */}
          <p className="text-center text-sm text-slate-500">

            {isRegister
              ? "Already have an account?"
              : "Don't have an account?"}{" "}

            <Link
              href={isRegister ? "/login" : "/register"}
              className="font-bold text-indigo-600 hover:text-indigo-800"
            >
              {isRegister ? "Sign in" : "Create account"}
            </Link>

          </p>

          {/* Footer */}
          <p className="mt-8 text-center text-[11px] leading-5 text-slate-400">
            By continuing, you agree to the FinCore demo platform terms.
            Never share your passwords or authentication tokens.
          </p>

        </div>
      </section>

    </main>
  );
}
