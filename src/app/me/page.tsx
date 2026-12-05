"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Phone, Lock, LogOut, Shield, ArrowRight, Copy } from "lucide-react";

export default function MePage() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; fullName?: string; phoneNumber?: string; accountNumber?: string; role?: string; kycTier?: string; pinSet?: boolean } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        } else {
          router.push("/auth/login");
        }
      } catch {
        router.push("/auth/login");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [router]);

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    alert("Copied to clipboard");
  };

  const handleResetPin = async () => {
    const pin = prompt("Enter your new 4-digit PIN:");
    if (!pin || pin.length !== 4) {
      alert("Invalid PIN");
      return;
    }
    alert("PIN reset simulated.");
  };

  const handleLogout = () => {
    if (confirm("Are you sure you want to log out?")) {
      router.push("/auth/login");
      router.refresh();
    }
  };

  if (loading || !user) {
    return (
      <div className="app-container p-4 flex flex-col items-center justify-center py-20">
        <div className="animate-spin h-8 w-8 border-4 border-opay-green border-t-transparent rounded-full"></div>
      </div>
    );
  }

  const firstName = user?.fullName?.split(" ")[0] || "User";

  return (
    <div className="app-container p-4 bg-[#F8F9FA] min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate">Profile</h1>
          <p className="text-sm text-slate-500">Manage your OPay account</p>
        </div>
        <button
          onClick={() => router.push("/")}
          className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 font-medium hover:bg-opay-green-light hover:text-opay-green-dark transition-colors"
        >
          <ArrowRight size={16} /> Back to Home
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="h-16 w-16 rounded-full bg-opay-green-light flex items-center justify-center text-opay-green font-bold text-2xl">
            {firstName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate">{user.fullName || "Unknown User"}</h2>
            <p className="text-sm text-slate-500">{user.phoneNumber}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-slate-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Account Number</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-sm font-mono font-bold text-slate">{user.accountNumber}</span>
              <button
                onClick={() => handleCopy(user.accountNumber || "")}
                className="p-1.5 rounded-lg text-slate-400 hover:text-opay-green hover:bg-opay-green/10 transition-colors"
                title="Copy"
              >
                <Copy size={16} />
              </button>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-slate-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">KYC Tier</p>
            <div className="flex items-center gap-2 mt-2">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border bg-slate-50 text-slate-700 border-slate-200`}>
                {user.kycTier}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleResetPin}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-slate-200 bg-white text-slate-600 font-medium hover:bg-[#F8F9FA] transition-colors"
          >
            <Lock size={18} strokeWidth={2} />
            <span>Reset Transaction PIN</span>
          </button>
          {user.role === "ADMIN" && (
            <button
              onClick={() => router.push("/admin")}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-slate-200 bg-white text-slate-600 font-medium hover:bg-[#F8F9FA] transition-colors"
            >
              <Shield size={18} strokeWidth={2} />
              <span>Admin Panel</span>
            </button>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-red-100 bg-white text-red-600 font-medium hover:bg-red-50 transition-colors"
          >
            <LogOut size={18} strokeWidth={2} />
            <span>Log Out</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
        <h3 className="text-sm font-bold text-slate mb-3">Account Information</h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between items-center p-3 rounded-xl bg-[#F8F9FA]">
            <span className="text-slate-500">Phone Number</span>
            <span className="font-medium text-slate">{user.phoneNumber}</span>
          </div>
          <div className="flex justify-between items-center p-3 rounded-xl bg-[#F8F9FA]">
            <span className="text-slate-500">Account Number</span>
            <span className="font-medium text-slate font-mono">{user.accountNumber}</span>
          </div>
          <div className="flex justify-between items-center p-3 rounded-xl bg-[#F8F9FA]">
            <span className="text-slate-500">KYC Tier</span>
            <span className="font-medium text-slate">{user.kycTier}</span>
          </div>
          <div className="flex justify-between items-center p-3 rounded-xl bg-[#F8F9FA]">
            <span className="text-slate-500">Transaction PIN</span>
            <span className="font-medium text-slate">{user.pinSet ? "Set" : "Not set"}</span>
          </div>
          <div className="flex justify-between items-center p-3 rounded-xl bg-[#F8F9FA]">
            <span className="text-slate-500">Account Status</span>
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border bg-opay-green-light text-opay-green-dark border-opay-green/20`}>
              ACTIVE
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}