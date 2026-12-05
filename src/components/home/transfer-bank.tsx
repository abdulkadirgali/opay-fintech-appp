"use client";

import { useState } from "react";
import { Building2, AlertCircle, CheckCircle, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface TransferBankProps {
  onSuccess: (newBalance: number) => void;
}

const BANKS = [
  { code: "058", name: "GTBank", color: "bg-blue-50 text-blue-600 border-blue-100" },
  { code: "044", name: "Access Bank", color: "bg-purple-50 text-purple-600 border-purple-100" },
  { code: "057", name: "Zenith Bank", color: "bg-green-50 text-green-600 border-green-100" },
  { code: "033", name: "UBA", color: "bg-red-50 text-red-600 border-red-100" },
  { code: "011", name: "First Bank", color: "bg-orange-50 text-orange-600 border-orange-100" },
  { code: "50211", name: "Kuda", color: "bg-pink-50 text-pink-600 border-pink-100" },
  { code: "50123", name: "Moniepoint", color: "bg-indigo-50 text-indigo-600 border-indigo-100" },
  { code: "99999", name: "PalmPay", color: "bg-slate-100 text-slate-600 border-slate-200" },
];

export function TransferBank({ onSuccess }: TransferBankProps) {
  const [bank, setBank] = useState<typeof BANKS[0] | null>(null);
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [nameLookupLoading, setNameLookupLoading] = useState(false);

  const handleNameLookup = async () => {
    if (accountNumber.length !== 10 || !/^\d+$/.test(accountNumber)) {
      setAccountName("");
      return;
    }
    setNameLookupLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    const mockNames: Record<string, string> = {
      "08012345678": "Adeoluwa Oluwaseun",
      "08023456789": "Chinwe Okonkwo",
      "08034567890": "Bola Ahmed",
      "08045678901": "Tunde Bakare",
      "08056789012": "Fatima Ibrahim",
    };
    setAccountName(mockNames[accountNumber] || "Customer Name");
    setNameLookupLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!bank) {
      setError("Please select a bank");
      return;
    }
    if (!accountNumber || accountNumber.length !== 10) {
      setError("Please enter a valid 10-digit account number");
      return;
    }
    if (!accountName) {
      setError("Please verify the account name");
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/money/transfer/bank", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bankCode: bank.code,
          bankName: bank.name,
          accountNumber,
          accountName,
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
      setBank(null);
      setAccountNumber("");
      setAccountName("");
      setAmount("");
      setRemark("");
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#171A19] rounded-[20px] shadow-sm border border-white/5 p-5">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-bold text-[#FFFFFF]">To Bank</span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate mb-2">Select Bank</label>
          <div className="grid grid-cols-4 gap-2">
            {BANKS.map((b) => (
              <button
                key={b.code}
                onClick={() => setBank(b)}
                className={cn(
                  "px-3 py-2.5 rounded-xl border text-xs font-medium transition-all flex flex-col items-center gap-1",
                  bank?.code === b.code
                    ? `border-opay-green bg-opay-green-light text-opay-green-dark ${b.color.split(" ")[0]}`
                    : `border-slate-200 bg-white text-slate ${b.color.split(" ")[0].replace("50", "100")} hover:border-opay-green`
                )}
              >
                <span className="text-[10px] font-bold uppercase">{b.code}</span>
                <span className="text-[10px]">{b.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate mb-1.5">Account Number</label>
          <div className="relative">
            <input
              type="tel"
              value={accountNumber}
              onChange={(e) => {
                setAccountNumber(e.target.value.replace(/\D/g, "").slice(0, 10));
                if (e.target.value.replace(/\D/g, "").length === 10) {
                  handleNameLookup();
                } else {
                  setAccountName("");
                }
              }}
              placeholder="1234567890"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate focus:border-opay-green focus:ring-1 focus:ring-opay-green outline-none transition-colors"
            />
            {nameLookupLoading && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <svg className="animate-spin h-4 w-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
            )}
          </div>
          {accountNumber.length === 10 && accountName && (
            <div className="mt-2 flex items-center gap-2 px-3 py-2 rounded-xl bg-opay-green-light border border-opay-green/20">
              <CheckCircle size={14} className="text-opay-green" />
              <span className="text-sm font-medium text-opay-green-dark">{accountName}</span>
            </div>
          )}
        </div>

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
            placeholder="e.g. Rent payment"
          />
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-red-700 text-sm">{error}</div>
        )}

        <button
          type="submit"
          disabled={loading || !bank || !accountNumber || accountNumber.length !== 10 || !accountName || !amount || Number(amount) <= 0}
          className={cn(
            "w-full flex items-center justify-center gap-2 px-4 py-4 rounded-2xl font-semibold text-white transition-colors disabled:opacity-60",
            loading || !bank || !accountNumber || accountNumber.length !== 10 || !accountName || !amount || Number(amount) <= 0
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
              <ArrowRight size={18} strokeWidth={2} />
              <span>Transfer</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}