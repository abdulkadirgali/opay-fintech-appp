"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Phone, Lock, AlertCircle, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const phoneNumber = formData.get("phoneNumber") as string;
    const password = formData.get("password") as string;

    if (!phoneNumber) {
      setError("Phone number is required");
      return;
    }
    if (!password) {
      setError("Password is required");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }

      if (data.requiresPinSetup) {
        router.push("/auth/setup-pin");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F9FA]">
      <div className={cn("app-container w-full p-4")}>
        {/* Header */}
        <div className="mb-8 flex flex-col items-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-opay-green text-white">
            <Phone size={24} />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate">Welcome Back</h1>
          <p className="mt-1 text-sm text-slate-600">Sign in to your OPay wallet</p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-3xl shadow-sm p-6">
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-red-700 text-sm">
              <AlertCircle size={18} /> {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-3">
              <label className="flex items-center gap-2 text-sm font-medium text-slate">
                <span className="text-opay-green">+234</span>
                <span className="text-slate-400">Phone Number</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                  +234
                </span>
                <input
                  name="phoneNumber"
                  type="tel"
                  className={cn(
                    "w-full pl-14 pr-4 py-3 rounded-xl border border-slate-200 bg-[#F8F9FA] text-slate focus:border-opay-green focus:ring-1 focus:ring-opay-green outline-none transition-colors"
                  )}
                  placeholder="8012345678"
                  autoComplete="tel"
                  required
                />
              </div>
            </div>

            <div className="grid gap-3">
              <label className="flex items-center gap-2 text-sm font-medium text-slate">
                <Lock size={16} /> Password
              </label>
              <input
                name="password"
                type="password"
                className={cn(
                  "w-full px-4 py-3 rounded-xl border border-slate-200 bg-[#F8F9FA] text-slate focus:border-opay-green focus:ring-1 focus:ring-opay-green outline-none transition-colors"
                )}
                placeholder="••••••"
                autoComplete="current-password"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={cn(
                "w-full flex items-center justify-center gap-2 px-4 py-4 rounded-2xl font-semibold text-white transition-colors disabled:opacity-60",
                loading
                  ? "bg-slate-400"
                  : "bg-opay-green hover:bg-opay-green-dark shadow-lg shadow-opay-green/25"
              )}
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <>
                  Sign In <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-sm text-slate-600">
            Don't have an account?{" "}
            <a href="/auth/signup" className="text-opay-green font-medium hover:underline">
              Create one
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}