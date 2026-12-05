"use client";

import { useState } from "react";
import { Send, AlertCircle, CheckCircle, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface TransferOPayProps {
  onSuccess: (newBalance: number) => void;
}

export function TransferOPay({ onSuccess }: TransferOPayProps) {
  const [identifier, setIdentifier] = useState("");
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [recipient, setRecipient] = useState<{ accountNumber: string; phoneNumber: string; fullName: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);

  const handleLookup = async () => {
    const cleaned = identifier.replace(/[\s\-()+]/g, "").replace(/^\+/, "").replace(/^0/, "").replace(/^234/, "");
    if (!/^\d{10}$/.test(cleaned)) {
      setRecipient(null);
      setError("");
      return;
    }

    setLookupLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/users/lookup?identifier=${encodeURIComponent(cleaned)}`);
      if (res.ok) {
        const data = await res.json();
        setRecipient(data);
      } else if (res.status === 404) {
        setRecipient(null);
        setError("User not found");
      } else {
        setRecipient(null);
        setError("Lookup failed");
      }
    } catch {
      setRecipient(null);
      setError("Lookup failed");
    } finally {
      setLookupLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!recipient) {
      setError("Please look up a recipient first");
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setError("Please enter a valid amount");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/money/transfer/opay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientAccountNumber: recipient.accountNumber,
          amount: Number(amount),
          remark: remark || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Transfer failed");
        return;
      }

      onSuccess(data.newBalance);
      setIdentifier("");
      setAmount("");
      setRemark("");
      setRecipient(null);
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#171A19] rounded-[20px] shadow-sm border border-white/5 p-5">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-bold text-[#FFFFFF]">To OPay</span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <input
            type="tel"
            value={identifier}
            onChange={(e) => {
              setIdentifier(e.target.value);
              if (e.target.value.replace(/\D/g, "").length >= 10) {
                handleLookup();
              } else {
                setRecipient(null);
              }
            }}
            placeholder="Enter account number or phone"
            className="w-full px-4 py-3.5 pr-12 rounded-xl border border-slate-200 bg-white text-slate focus:border-opay-green focus:ring-1 focus:ring-opay-green outline-none transition-colors"
            autoComplete="off"
          />
          {lookupLoading && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <svg className="animate-spin h-4 w-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
          )}
        </div>

        {recipient && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-opay-green-light border border-opay-green/20">
            <CheckCircle size={14} className="text-opay-green" />
            <span className="text-sm font-medium text-opay-green-dark">{recipient.fullName}</span>
            <span className="text-[10px] text-slate-400">• {recipient.accountNumber}</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 border border-red-100">
            <AlertCircle size={14} className="text-red-500" />
            <span className="text-sm text-red-700">{error}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate mb-1.5">Amount (₦)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate focus:border-opay-green focus:ring-1 focus:ring-opay-green outline-none transition-colors"
            placeholder="0"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate mb-1.5">Remark (optional)</label>
          <input
            type="text"
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate focus:border-opay-green focus:ring-1 focus:ring-opay-green outline-none transition-colors"
            placeholder="e.g. School fees"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !recipient || !amount || Number(amount) <= 0}
          className={cn(
            "w-full flex items-center justify-center gap-2 px-4 py-4 rounded-2xl font-semibold text-white transition-colors disabled:opacity-60",
            loading || !recipient || !amount || Number(amount) <= 0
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
              <Send size={18} strokeWidth={2} />
              <span>Transfer</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}