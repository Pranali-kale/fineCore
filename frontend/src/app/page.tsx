
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Bell,
  ChevronRight,
  CircleHelp,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FileText,
  LayoutDashboard,
  Menu,
  LogOut,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Wallet,
  X,
  RefreshCw,
  AlertCircle,
  TrendingUp,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getStoredUser } from "@/lib/auth";
import type { AuthUser } from "@/lib/auth";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const navigation: {
  label: string;
  icon: LucideIcon;
}[] = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "My Wallet", icon: Wallet },
  { label: "Payments", icon: ArrowLeftRight },
  { label: "Transactions", icon: Activity },
  { label: "Refunds", icon: RefreshCw },
  { label: "Disputes", icon: AlertCircle },
];

const transactions = [
  {
    name: "Online Shopping",
    detail: "Today, 10:42 AM",
    type: "Debit",
    amount: "-₹2,450.00",
    status: "Completed",
    icon: CreditCard,
    color: "bg-violet-100 text-violet-700",
  },
  {
    name: "Salary Credit",
    detail: "Today, 09:15 AM",
    type: "Credit",
    amount: "+₹35,000.00",
    status: "Completed",
    icon: ArrowDownLeft,
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    name: "Mobile Recharge",
    detail: "Yesterday, 06:30 PM",
    type: "Debit",
    amount: "-₹499.00",
    status: "Completed",
    icon: CreditCard,
    color: "bg-blue-100 text-blue-700",
  },
  {
    name: "Received from Alex",
    detail: "Yesterday, 02:10 PM",
    type: "Credit",
    amount: "+₹1,500.00",
    status: "Completed",
    icon: ArrowDownLeft,
    color: "bg-emerald-100 text-emerald-700",
  },
];

function getDisplayName(user: AuthUser | null): string {
  if (!user) return "User";

  const name = user.fullName || user.name;

  if (name?.trim()) {
    return name.trim();
  }

  if (user.email) {
    return user.email.split("@")[0];
  }

  return "User";
}

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "U"
  );
}

export default function DashboardPage() {
  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [activePage, setActivePage] = useState("Overview");
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [userLoading, setUserLoading] = useState(true);
  const [todayDate, setTodayDate] = useState("");

  // Set current date after browser component mounts.
  useEffect(() => {
    const formattedDate = new Intl.DateTimeFormat("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date());

    setTodayDate(formattedDate);
  }, []);

  // Load logged-in user details.
  useEffect(() => {
    let isMounted = true;

    async function loadUser() {
      try {
        const storedUser = getStoredUser();

        if (storedUser && isMounted) {
          setCurrentUser(storedUser);
        }

        const token = localStorage.getItem("fincore_access_token");

        if (!token) {
          if (isMounted) {
            setUserLoading(false);
            router.replace("/login");
          }
          return;
        }

        const response = await fetch(`${API_URL}/api/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        });

        if (response.status === 401) {
          localStorage.removeItem("fincore_access_token");
          localStorage.removeItem("fincore_user");

          if (isMounted) {
            setCurrentUser(null);
            setUserLoading(false);
            router.replace("/login");
          }
          return;
        }

        if (!response.ok) {
          if (isMounted) {
            setUserLoading(false);
          }
          return;
        }

        const result = await response.json();

        const userData =
          result?.data?.user ??
          result?.data ??
          result?.user ??
          null;

        if (
          userData &&
          (userData.fullName || userData.name || userData.email)
        ) {
          const normalizedUser: AuthUser = {
            id: userData.id || storedUser?.id || "",
            fullName: userData.fullName || userData.name,
            name: userData.name || userData.fullName,
            email: userData.email || storedUser?.email || "",
            role: userData.role || storedUser?.role,
          };

          localStorage.setItem(
            "fincore_user",
            JSON.stringify(normalizedUser)
          );

          if (isMounted) {
            setCurrentUser(normalizedUser);
          }
        }
      } catch (error) {
        console.error("Unable to load user profile:", error);
      } finally {
        if (isMounted) {
          setUserLoading(false);
        }
      }
    }

    loadUser();

    return () => {
      isMounted = false;
    };
  }, [router]);

  const displayName = getDisplayName(currentUser);
  const firstName = displayName.split(/\s+/)[0];
  const initials = getInitials(displayName);

  // Navigation
  const handleNavigation = (label: string) => {
    setSidebarOpen(false);

    const routes: Record<string, string> = {
      Overview: "/",
      "My Wallet": "/wallet",
      "Add Money": "/add-money",
      Payments: "/transfer",
      "Send Money": "/transfer",
      Transactions: "/transactions",
      Refunds: "/refunds",
      Disputes: "/disputes",
      Settings: "/settings",
      Profile: "/settings",
      "Account Settings": "/settings",
      "Help & Support": "/help",
      Alerts: "/alerts",
    };

    const route = routes[label];

    if (route) {
      setActivePage(label);
      router.push(route);
      return;
    }

    setActivePage(label);
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("fincore_access_token");
    localStorage.removeItem("fincore_user");

    router.replace("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb]">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[265px] flex-col overflow-y-auto bg-[#111b35] text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-white/10 px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500">
              <Wallet size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-wide">
                FinCore
              </h1>
              <p className="text-[10px] tracking-[2px] text-slate-400">
                DIGITAL FINANCE
              </p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Workspace */}
        <div className="px-5 pt-8">
          <p className="mb-4 px-3 text-[10px] font-bold tracking-[2px] text-slate-500">
            WORKSPACE
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.label;

              return (
                <button
                  key={item.label}
                  onClick={() => handleNavigation(item.label)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                    active
                      ? "bg-indigo-500 text-white shadow-lg shadow-indigo-950/30"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}

                  {active && (
                    <ChevronRight className="ml-auto" size={16} />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Preferences */}
        <div className="mt-9 px-5">
          <p className="mb-4 px-3 text-[10px] font-bold tracking-[2px] text-slate-500">
            PREFERENCES
          </p>

          <button
            onClick={() => handleNavigation("Settings")}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <Settings size={19} />
            Settings
          </button>

          <button
            onClick={() => handleNavigation("Help & Support")}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <CircleHelp size={19} />
            Help & Support
          </button>
        </div>

        {/* Security and profile */}
        <div className="mt-auto p-5">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <div className="mb-3 flex items-center gap-2">
              <ShieldCheck className="text-emerald-400" size={19} />
              <span className="text-sm font-semibold">
                Secure Wallet
              </span>
            </div>

            <p className="text-xs leading-5 text-slate-400">
              Your account is protected with secure authentication.
            </p>

            <div className="mt-3 h-1.5 rounded-full bg-white/10">
              <div className="h-1.5 w-full rounded-full bg-emerald-400" />
            </div>

            <p className="mt-2 text-[10px] text-emerald-400">
              Security status: Protected
            </p>
          </div>

          {/* Sidebar profile */}
          <div className="mt-4 flex items-center gap-3 rounded-xl p-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-500 font-bold">
              {userLoading ? "..." : initials}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {userLoading ? "Loading..." : displayName}
              </p>
              <p className="truncate text-xs text-slate-400">
                {currentUser?.email || "Personal Account"}
              </p>
            </div>

            <button
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
              className="flex shrink-0 items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-300"
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="min-h-screen lg:pl-[265px]">

        {/* Navbar */}
        <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">

          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2.5 text-slate-700 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>

            <div>
              <p className="text-xs text-slate-400">
                Workspace / Dashboard
              </p>
              <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                {activePage}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">

            {/* Search */}
            <div className="hidden h-10 w-52 items-center gap-2 rounded-xl bg-slate-100 px-3 md:flex">
              <Search size={17} className="text-slate-400" />

              <input
                placeholder="Search anything..."
                className="w-full bg-transparent text-xs outline-none"
              />

              <span className="rounded border border-slate-300 px-1 text-[10px] text-slate-400">
                /
              </span>
            </div>

            {/* Notifications */}
            <button
              aria-label="Notifications"
              onClick={() => handleNavigation("Alerts")}
              className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-rose-500" />
            </button>

            {/* Navbar profile and logout */}
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">

              <div className="flex min-w-0 items-center gap-2 rounded-xl p-1.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                  {userLoading ? "..." : initials}
                </div>

                <div className="hidden max-w-[130px] sm:block">
                  <p className="truncate text-xs font-semibold text-slate-800">
                    {userLoading ? "Loading..." : displayName}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Personal Account
                  </p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                title="Logout"
                aria-label="Logout"
                className="flex shrink-0 items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
              >
                <LogOut size={17} />
                <span className="hidden sm:inline">Logout</span>
              </button>

            </div>
          </div>
        </header>

        {/* Dashboard content */}
        <main className="mx-auto max-w-[1500px] p-4 sm:p-7 lg:p-9">

          {/* Welcome */}
          <section className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-slate-500">
                {todayDate || "Loading date..."}
              </p>

              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Welcome back, {userLoading ? "..." : firstName}
                <span> 👋</span>
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Here's what's happening with your wallet today.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleNavigation("Transactions")}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
              >
                <Download size={16} />
                Export
              </button>

              <button
                onClick={() => handleNavigation("Add Money")}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700"
              >
                <Plus size={17} />
                Add Money
              </button>
            </div>
          </section>

          {/* Wallet card and stats */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

            {/* Wallet card */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#18264b] via-[#263c78] to-[#5148b8] p-6 text-white shadow-xl shadow-indigo-200/60 sm:p-8 xl:col-span-1">

              <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full border-[35px] border-white/[0.06]" />
              <div className="absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-indigo-400/10 blur-2xl" />

              <div className="relative">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-indigo-100">
                    <Wallet size={18} />
                    Total Wallet Balance
                  </div>

                  <button
                    onClick={() => setBalanceVisible(!balanceVisible)}
                    className="rounded-lg p-2 hover:bg-white/10"
                    aria-label="Toggle balance visibility"
                  >
                    {balanceVisible ? (
                      <Eye size={18} />
                    ) : (
                      <EyeOff size={18} />
                    )}
                  </button>
                </div>

                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
                  {balanceVisible ? "₹36,551.00" : "••••••••"}
                </h2>

                <div className="mt-2 flex items-center gap-2 text-xs text-indigo-200">
                  <span className="rounded-full bg-emerald-400/20 px-2 py-1 text-emerald-200">
                    INR
                  </span>
                  Available balance
                </div>

                <div className="mt-8 flex items-end justify-between border-t border-white/15 pt-5">
                  <div>
                    <p className="text-xs text-indigo-200">
                      Wallet status
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      Active
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-indigo-200">Account</p>
                    <p className="mt-1 text-sm font-semibold">
                      •••• 4829
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleNavigation("My Wallet")}
                  className="mt-5 text-xs font-semibold text-indigo-100 underline underline-offset-4 hover:text-white"
                >
                  View wallet details
                </button>
              </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:col-span-2">
              <StatCard
                title="Total Income"
                amount="₹35,000.00"
                change="+12.8%"
                description="Compared to last month"
                icon={ArrowDownLeft}
                iconColor="bg-emerald-50 text-emerald-600"
                positive
              />

              <StatCard
                title="Total Expenses"
                amount="₹2,949.00"
                change="+4.2%"
                description="Compared to last month"
                icon={ArrowUpRight}
                iconColor="bg-rose-50 text-rose-600"
              />

              <StatCard
                title="Transactions"
                amount="24"
                change="+8.4%"
                description="This month"
                icon={Activity}
                iconColor="bg-blue-50 text-blue-600"
                positive
              />

              <StatCard
                title="Savings"
                amount="₹32,051.00"
                change="+18.2%"
                description="Compared to last month"
                icon={TrendingUp}
                iconColor="bg-violet-50 text-violet-600"
                positive
              />
            </div>
          </section>

          {/* Quick actions */}
          <section className="mt-8">
            <div className="mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                Quick Actions
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Manage your money with one click.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <QuickAction
                icon={Plus}
                label="Add Money"
                color="bg-indigo-50 text-indigo-600"
                onClick={() => handleNavigation("Add Money")}
              />

              <QuickAction
                icon={ArrowUpRight}
                label="Send Money"
                color="bg-blue-50 text-blue-600"
                onClick={() => handleNavigation("Send Money")}
              />

              <QuickAction
                icon={FileText}
                label="Statements"
                color="bg-violet-50 text-violet-600"
                onClick={() => handleNavigation("Transactions")}
              />

              <QuickAction
                icon={RefreshCw}
                label="Refunds"
                color="bg-emerald-50 text-emerald-600"
                onClick={() => handleNavigation("Refunds")}
              />
            </div>
          </section>

          {/* Transactions and account summary */}
          <section className="mt-8 grid grid-cols-1 gap-5 xl:grid-cols-3">

            {/* Recent transactions */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white card-shadow xl:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Recent Transactions
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Your latest wallet activity
                  </p>
                </div>

                <button
                  onClick={() => handleNavigation("Transactions")}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  View all →
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[550px] text-left">
                  <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-6 py-4 font-semibold">
                        Transaction
                      </th>
                      <th className="px-4 py-4 font-semibold">
                        Type
                      </th>
                      <th className="px-4 py-4 font-semibold">
                        Amount
                      </th>
                      <th className="px-6 py-4 font-semibold">
                        Status
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {transactions.map((transaction) => {
                      const Icon = transaction.icon;

                      return (
                        <tr
                          key={transaction.name}
                          className="hover:bg-slate-50/70"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div
                                className={`flex h-10 w-10 items-center justify-center rounded-xl ${transaction.color}`}
                              >
                                <Icon size={18} />
                              </div>

                              <div>
                                <p className="text-sm font-semibold text-slate-800">
                                  {transaction.name}
                                </p>
                                <p className="mt-1 text-[11px] text-slate-400">
                                  {transaction.detail}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-4 text-xs text-slate-500">
                            {transaction.type}
                          </td>

                          <td
                            className={`px-4 py-4 text-sm font-bold ${
                              transaction.type === "Credit"
                                ? "text-emerald-600"
                                : "text-slate-800"
                            }`}
                          >
                            {transaction.amount}
                          </td>

                          <td className="px-6 py-4">
                            <span className="rounded-full bg-emerald-50 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-700">
                              {transaction.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Account summary */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 card-shadow sm:p-6">
              <h3 className="font-bold text-slate-900">
                Account Overview
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Your wallet information
              </p>

              <div className="mt-6 space-y-5">
                <SummaryRow
                  label="Account holder"
                  value={displayName}
                />

                <SummaryRow
                  label="Email"
                  value={currentUser?.email || "Not available"}
                />

                <SummaryRow
                  label="Account type"
                  value="Personal"
                />

                <SummaryRow
                  label="Currency"
                  value="INR (₹)"
                />

                <SummaryRow
                  label="Wallet status"
                  value="Active"
                  green
                />

                <SummaryRow
                  label="Verification"
                  value="Protected"
                  green
                />
              </div>

              <div className="mt-7 rounded-xl bg-indigo-50 p-4">
                <div className="flex items-center gap-2 text-indigo-700">
                  <ShieldCheck size={18} />
                  <p className="text-sm font-bold">
                    Your money is protected
                  </p>
                </div>

                <p className="mt-2 text-xs leading-5 text-indigo-600/80">
                  Keep your login credentials private and never share your passwords.
                </p>
              </div>

              <button
                onClick={() => handleNavigation("Account Settings")}
                className="mt-5 flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Account settings
                <ChevronRight size={17} />
              </button>
            </div>
          </section>

          {/* Footer */}
          <footer className="mt-9 flex flex-col justify-between gap-2 border-t border-slate-200 py-5 text-xs text-slate-400 sm:flex-row">
            <p>© 2026 FinCore. Digital wallet demo platform.</p>
            <p>Secure • Simple • Smart Finance</p>
          </footer>
        </main>
      </div>
    </div>
  );
}

// Statistics card component
function StatCard({
  title,
  amount,
  change,
  description,
  icon: Icon,
  iconColor,
  positive = false,
}: {
  title: string;
  amount: string;
  change: string;
  description: string;
  icon: LucideIcon;
  iconColor: string;
  positive?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 card-shadow transition hover:-translate-y-0.5 hover:shadow-lg sm:p-6">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconColor}`}
        >
          <Icon size={19} />
        </div>
      </div>

      <h3 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
        {amount}
      </h3>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span
          className={`rounded-md px-2 py-1 text-[10px] font-bold ${
            positive
              ? "bg-emerald-50 text-emerald-600"
              : "bg-rose-50 text-rose-600"
          }`}
        >
          {change}
        </span>

        <span className="text-[10px] text-slate-400">
          {description}
        </span>
      </div>
    </div>
  );
}

// Quick action component
function QuickAction({
  icon: Icon,
  label,
  color,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  color: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 text-left card-shadow transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg sm:p-5"
    >
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}
      >
        <Icon size={20} />
      </div>

      <span className="text-xs font-bold text-slate-700 sm:text-sm">
        {label}
      </span>
    </button>
  );
}

// Account summary row
function SummaryRow({
  label,
  value,
  green = false,
}: {
  label: string;
  value: string;
  green?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs text-slate-500">
        {label}
      </span>

      <span
        className={`max-w-[60%] truncate text-right text-xs font-semibold ${
          green ? "text-emerald-600" : "text-slate-800"
        }`}
        title={value}
      >
        {value}
      </span>
    </div>
  );
}
