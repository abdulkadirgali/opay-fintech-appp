"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, ArrowRight, CheckCircle2, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

export default function CardsPage() {
  const router = useRouter();
  const [cardType, setCardType] = useState<"verve" | "mastercard">("verve");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ id: string; fullName?: string } | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const cardNumber = "**** **** **** 1234";
  const cardHolder = user?.fullName?.toUpperCase() || "USER NAME";
  const expiry = "12/27";

  if (loading) {
    return (
      <div className="app-container p-4 flex flex-col items-center justify-center py-20">
        <div className="animate-spin h-8 w-8 border-4 border-opay-green border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="app-container p-4 bg-[#F8F9FA] min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate">OPay Cards</h1>
          <p className="text-sm text-slate-500">Manage your virtual cards</p>
        </div>
        <button
          onClick={() => router.push("/")}
          className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 font-medium hover:bg-opay-green-light hover:text-opay-green-dark transition-colors"
        >
          <ArrowRight size={16} /> Back to Home
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-lg border border-slate-100 p-6 mb-6 relative overflow-hidden">
        <div className={`absolute top-0 left-0 w-full h-full ${
          cardType === "verve"
            ? "bg-gradient-to-br from-[#00B875] to-[#009E64]"
            : "bg-gradient-to-br from-[#EB001B] to-[#F50030]"
        } opacity-90`} />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-xs font-medium text-white/80 uppercase tracking-wider">OPay Virtual Card</span>
              <div className="flex items-center gap-1 mt-1">
                <span className="text-[10px] font-bold text-white bg-white/20 px-2 py-0.5 rounded">
                  {cardType === "verve" ? "VERVE" : "MASTERCARD"}
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-medium text-white/60">CARD NUMBER</div>
              <div className="text-xl font-mono font-bold text-white">{cardNumber}</div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-medium text-white/60">CARD HOLDER</div>
              <div className="text-sm font-semibold text-white">{cardHolder}</div>
            </div>
            <div>
              <div className="text-[10px] font-medium text-white/60">EXPIRES</div>
              <div className="text-sm font-semibold text-white">{expiry}</div>
            </div>
          </div>
          <div className="mt-8 flex items-center gap-2">
            <Smartphone size={20} className="text-white/80" />
            <span className="text-sm text-white/80">Add to Google Wallet</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-5 mb-6">
        <h3 className="text-sm font-bold text-slate mb-4">Card Type</h3>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setCardType("verve")}
            className={cn(
              "px-4 py-3 rounded-2xl border font-medium text-sm transition-colors",
              cardType === "verve"
                ? "bg-opay-green-light text-opay-green-dark border-opay-green"
                : "bg-white text-slate border-slate-200 hover:border-opay-green"
            )}
          >
            Verve Card
          </button>
          <button
            onClick={() => setCardType("mastercard")}
            className={cn(
              "px-4 py-3 rounded-2xl border font-medium text-sm transition-colors",
              cardType === "mastercard"
                ? "bg-red-50 text-red-600 border-red-100"
                : "bg-white text-slate border-slate-200 hover:border-red-500"
            )}
          >
            Mastercard
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-5">
        <h3 className="text-sm font-bold text-slate mb-4">Card Actions</h3>
        <div className="space-y-3">
          <button
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-slate-200 bg-white text-slate-600 font-medium hover:bg-[#F8F9FA] transition-colors"
          >
            <CreditCard size={18} strokeWidth={2} />
            <span>View Card Details</span>
          </button>
          <button
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-slate-200 bg-white text-slate-600 font-medium hover:bg-[#F8F9FA] transition-colors"
          >
            <CheckCircle2 size={18} strokeWidth={2} />
            <span>Activate Card</span>
          </button>
        </div>
      </div>
    </div>
  );
}