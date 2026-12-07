
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Search,
  MessageCircle,
  Mail,
  ShieldCheck,
  Wallet,
  CreditCard,
  RefreshCcw,
  UserRound,
  ChevronDown,
  ChevronUp,
  Send,
  CircleHelp,
  Headphones,
  CheckCircle2,
  Clock,
} from "lucide-react";

const faqs = [
  {
    category: "Account",
    question: "How do I create a FinCore account?",
    answer:
      "Go to the Register page, enter your name, email address and password, then submit the form. After successful registration, you can log in to your account.",
  },
  {
    category: "Account",
    question: "I forgot my password. What should I do?",
    answer:
      "If you cannot remember your password, use the password recovery option if it is available in your login flow. If you still need help, contact our support team.",
  },
  {
    category: "Wallet",
    question: "How can I check my wallet balance?",
    answer:
      "Open the My Wallet section from your dashboard. Your available wallet balance and wallet details are displayed there.",
  },
  {
    category: "Wallet",
    question: "How do I add money to my wallet?",
    answer:
      "Open Add Money, enter the amount and follow the instructions. FinCore currently uses simulated payments for demonstration purposes. No real money is transferred.",
  },
  {
    category: "Payments",
    question: "How can I send money to another user?",
    answer:
      "Open Send Money, enter the recipient details and amount, review the information, and submit the transfer.",
  },
  {
    category: "Payments",
    question: "Where can I see my transactions?",
    answer:
      "Open the Transactions page to review your available transaction history and payment details.",
  },
  {
    category: "Refunds",
    question: "How can I request a refund?",
    answer:
      "Visit the Refunds page and submit a refund request for an eligible payment. The request is subject to the platform's validation rules.",
  },
  {
    category: "Security",
    question: "Is my account information secure?",
    answer:
      "FinCore is a demonstration wallet application. Do not enter real banking credentials, card details, or sensitive financial information.",
  },
];

const categories = [
  { name: "All", icon: CircleHelp },
  { name: "Account", icon: UserRound },
  { name: "Wallet", icon: Wallet },
  { name: "Payments", icon: CreditCard },
  { name: "Refunds", icon: RefreshCcw },
  { name: "Security", icon: ShieldCheck },
];

export default function HelpPage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [form, setForm] = useState({
    name: "",
    email: "",
    category: "Account",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  // Fix: Read the current year after the component mounts.
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const filteredFaqs = useMemo(() => {
    return faqs.filter((faq) => {
      const matchesCategory =
        activeCategory === "All" || faq.category === activeCategory;

      const searchText =
        `${faq.question} ${faq.answer} ${faq.category}`.toLowerCase();

      return matchesCategory && searchText.includes(search.toLowerCase());
    });
  }, [search, activeCategory]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.subject.trim() ||
      !form.message.trim()
    ) {
      return;
    }

    // Demo only: this form does not send a request to the backend.
    setSubmitted(true);

    setForm({
      name: "",
      email: "",
      category: "Account",
      subject: "",
      message: "",
    });
  }

  return (
    <main className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white transition hover:bg-slate-100"
            >
              <ArrowLeft size={19} />
            </Link>

            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Help & Support
              </h1>
              <p className="text-sm text-slate-500">
                We&apos;re here to help you with FinCore.
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Back to Dashboard
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Hero */}
        <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-7 text-white sm:p-10">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium">
              <Headphones size={15} />
              FinCore Support Center
            </div>

            <h2 className="mb-3 text-3xl font-bold leading-tight sm:text-4xl">
              How can we help you today?
            </h2>

            <p className="mb-6 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
              Find answers to common questions about your wallet, payments,
              transactions, refunds and account security.
            </p>

            <div className="relative max-w-xl">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search for help..."
                className="w-full rounded-xl border border-white/20 bg-white py-3.5 pl-12 pr-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-300"
              />
            </div>
          </div>

          <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border-[35px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full border-[30px] border-white/10" />
        </section>

        {/* Support options */}
        <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <MessageCircle size={22} />
            </div>
            <h3 className="mb-1 font-semibold">FAQs</h3>
            <p className="text-sm leading-6 text-slate-500">
              Find quick answers to frequently asked questions.
            </p>
            <button
              onClick={() =>
                document.getElementById("faq-section")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
              className="mt-4 flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Browse FAQs <ArrowRight size={15} />
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Mail size={22} />
            </div>
            <h3 className="mb-1 font-semibold">Email Support</h3>
            <p className="text-sm leading-6 text-slate-500">
              Send us your question through the support form.
            </p>
            <button
              onClick={() =>
                document.getElementById("contact-section")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
              className="mt-4 flex items-center gap-2 text-sm font-semibold text-emerald-600 hover:text-emerald-800"
            >
              Contact Support <ArrowRight size={15} />
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock size={22} />
            </div>
            <h3 className="mb-1 font-semibold">Support Availability</h3>
            <p className="text-sm leading-6 text-slate-500">
              Submit a support request anytime using the form.
            </p>
            <div className="mt-4 text-sm font-semibold text-amber-600">
              Online request form
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq-section" className="mb-12 scroll-mt-8">
          <div className="mb-5">
            <h2 className="text-xl font-bold">
              Frequently Asked Questions
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Explore answers to common FinCore questions.
            </p>
          </div>

          {/* Categories */}
          <div className="mb-5 flex gap-2 overflow-x-auto pb-2">
            {categories.map((category) => {
              const Icon = category.icon;
              const active = activeCategory === category.name;

              return (
                <button
                  key={category.name}
                  onClick={() => {
                    setActiveCategory(category.name);
                    setOpenFaq(0);
                  }}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon size={16} />
                  {category.name}
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq, index) => {
                const isOpen = openFaq === index;

                return (
                  <div
                    key={faq.question}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      className="flex w-full items-center justify-between gap-4 p-5 text-left"
                    >
                      <div>
                        <span className="mb-2 inline-block rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-600">
                          {faq.category}
                        </span>
                        <h3 className="text-sm font-semibold sm:text-base">
                          {faq.question}
                        </h3>
                      </div>

                      {isOpen ? (
                        <ChevronUp className="shrink-0 text-indigo-600" />
                      ) : (
                        <ChevronDown className="shrink-0 text-slate-400" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="border-t border-slate-100 px-5 py-4">
                        <p className="text-sm leading-7 text-slate-600">
                          {faq.answer}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center">
                <Search
                  className="mx-auto mb-3 text-slate-400"
                  size={28}
                />
                <h3 className="font-semibold">No results found</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Try another search term or category.
                </p>
                <button
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("All");
                    setOpenFaq(0);
                  }}
                  className="mt-4 text-sm font-semibold text-indigo-600"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Contact form */}
        <section id="contact-section" className="mb-10 scroll-mt-8">
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="rounded-3xl bg-slate-900 p-7 text-white lg:col-span-2">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                <Headphones size={25} />
              </div>

              <h2 className="mb-3 text-2xl font-bold">
                Still need help?
              </h2>

              <p className="mb-8 text-sm leading-7 text-slate-300">
                Could not find the answer you were looking for? Send us a
                message with your question and the details of your issue.
              </p>

              <div className="space-y-5">
                <div className="flex items-start gap-3">
                  <Mail className="mt-1 text-indigo-300" size={19} />
                  <div>
                    <p className="text-sm font-semibold">Email Support</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Use the contact form to submit your query.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-1 text-indigo-300" size={19} />
                  <div>
                    <p className="text-sm font-semibold">
                      Request Submission
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      The form is available anytime.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-1 text-indigo-300" size={19} />
                  <div>
                    <p className="text-sm font-semibold">Account Safety</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Never share your password or OTP.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-3">
              <div className="mb-6">
                <h2 className="text-xl font-bold">Contact Support</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Fill in the details below to submit your request.
                </p>
              </div>

              {submitted ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                  <CheckCircle2
                    size={42}
                    className="mx-auto mb-3 text-emerald-600"
                  />
                  <h3 className="text-lg font-bold text-emerald-800">
                    Request submitted!
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-emerald-700">
                    Your demo support request has been accepted on this page.
                    It has not been sent to a support server.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    Submit another request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium">
                        Full Name *
                      </label>
                      <input
                        required
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        placeholder="Enter your name"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium">
                        Email Address *
                      </label>
                      <input
                        required
                        type="email"
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Support Category
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm({ ...form, category: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    >
                      <option>Account</option>
                      <option>Wallet</option>
                      <option>Payments</option>
                      <option>Transactions</option>
                      <option>Refunds</option>
                      <option>Disputes</option>
                      <option>Security</option>
                      <option>Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Subject *
                    </label>
                    <input
                      required
                      value={form.subject}
                      onChange={(e) =>
                        setForm({ ...form, subject: e.target.value })
                      }
                      placeholder="Briefly describe your issue"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Message *
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={form.message}
                      onChange={(e) =>
                        setForm({ ...form, message: e.target.value })
                      }
                      placeholder="Explain how we can help you..."
                      className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>

                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700 sm:w-auto"
                  >
                    Submit Request
                    <Send size={16} />
                  </button>

                  <p className="text-xs leading-5 text-slate-400">
                    Demo notice: this form currently shows a local confirmation.
                    It does not email or save your request to the backend.
                  </p>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 py-6 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Wallet size={17} />
            </div>
            FinCore
          </div>

          <p className="text-xs text-slate-400">
            © {currentYear ?? "2026"} FinCore. Digital wallet demo platform.
          </p>

          <Link
            href="/"
            className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-800"
          >
            Dashboard <ArrowRight size={15} />
          </Link>
        </footer>
      </div>
    </main>
  );
}
