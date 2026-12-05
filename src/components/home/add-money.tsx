"use client";

import { useState } from "react";
import { Copy, Phone, CreditCard, Banknote, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface AddMoneyProps {
  accountNumber: string;
  balance: number;
  onSuccess: (newBalance: number) => void;
}

const QUICK_AMOUNTS = [1000, 5000, 10000, 50000];

export function AddMoney({ accountNumber, balance, onSuccess }: AddMoneyProps) {
  const [customAmount, setCustomAmount] = useState("");
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const amountToUse = selectedAmount ?? Number(customAmount || 0);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(accountNumber);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!amountToUse || amountToUse <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    setLoading(true);
    try {
      const addRes = await fetch("/api/money/add-money", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amountToUse, method: "test_deposit" }),
      });

      const data = await addRes.json();

      if (!addRes.ok) {
        setError(data.error || "Failed to add money");
        return;
      }

      onSuccess(data.newBalance);
      setCustomAmount("");
      setSelectedAmount(null);
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#171A19] rounded-[20px] shadow-sm border border-white/5 p-5">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-bold text-[#FFFFFF]">Add Money</span>
      </div>

      {/* Account Number Card */}
      <div className="flex items-center gap-3 px-4 py-3 rounded-[16px] bg-[#0B0D0C] mb-5 border border-[#333A38]">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#00D180]/20 text-[#00D180]">
          <Banknote size={16} strokeWidth={2} />
        </div>
        <div className="flex-1">
          <p className="text-xs text-[#8E9693] uppercase tracking-wider font-semibold">OPay Account Number</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm font-mono font-bold text-[#FFFFFF]">{accountNumber}</span>
            <button
              onClick={handleCopy}
              className="p-1.5 rounded-lg text-[#8E9693] hover:text-[#00D180] hover:bg-[#00D180]/10 transition-colors"
              title="Copy"
            >
              <Copy size={16} />
            </button>
          </div>
          <p className="text-[10px] text-[#8E9693] mt-1">OPay Digital Services Limited</p>
        </div>
      </div>

      {/* Quick Top-Up */}
      <div className="mb-5">
        <p className="text-xs font-bold text-slate mb-3 uppercase tracking-wider">Quick Top-Up (Test Deposit)</p>
        <div className="grid grid-cols-2 gap-2 mb-3">
          {QUICK_AMOUNTS.map((amt) => (
            <button
              key={amt}
              onClick={() => setSelectedAmount(amt)}
              className={cn(
                "px-3 py-2.5 rounded-xl border text-xs font-medium transition-all",
                selectedAmount === amt
                  ? "border-opay-green bg-opay-green-light text-opay-green-dark"
                  : "border-slate-200 bg-white text-slate hover:border-opay-green"
              )}
            >
              ₦{amt.toLocaleString()}
            </button>
          ))}
        </div>
        <div>
          <label className="block text-xs font-medium text-slate mb-1.5">Custom Amount (₦)</label>
          <input
            type="number"
            value={customAmount}
            onChange={(e) => {
              setCustomAmount(e.target.value);
              setSelectedAmount(null);
            }}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate focus:border-opay-green focus:ring-1 focus:ring-opay-green outline-none transition-colors"
            placeholder="0"
          />
        </div>
      </div>

      {error && (
        <div className="mb-3 rounded-lg bg-red-50 p-3 text-red-700 text-sm">
          {error}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={loading || !amountToUse || amountToUse <= 0}
        className={cn(
          "w-full flex items-center justify-center gap-2 px-4 py-4 rounded-2xl font-semibold text-white transition-colors disabled:opacity-60",
          loading || !amountToUse || amountToUse <= 0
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
            <CreditCard size={18} strokeWidth={2} />
            <span>Fund Wallet</span>
          </>
        )}
      </button>
    </div>
  );
}