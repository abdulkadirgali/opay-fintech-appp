"use client";

import { useState } from "react";
import { ShieldCheck, Eye, EyeOff, ArrowRight, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface WalletCardProps {
  firstName: string;
  accountNumber: string;
  balance: number;
  onAddMoney?: () => void;
}

export function WalletCard({ firstName, accountNumber, balance, onAddMoney }: WalletCardProps) {
  const [hidden, setHidden] = useState(false);

  const displayBalance = hidden ? "****" : new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(balance);

  return (
    <div className="w-full px-4 mb-4">
      <div className="relative rounded-2xl p-5 bg-gradient-to-br from-[#00B875] to-[#009E64] text-white shadow-lg shadow-opay-green/25 overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <svg width="120" height="120" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="60" cy="60" r="50" />
          </svg>
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck size={16} className="opacity-90" />
            <span className="text-sm font-medium opacity-90">Available Balance</span>
          </div>
          <button
            onClick={() => setHidden(!hidden)}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
          >
            {hidden ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        <div className="relative z-10 mt-6 flex items-baseline justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-extrabold tracking-tight">{displayBalance}</span>
          </div>
          <div>
            <span className="text-xs font-medium opacity-80 block mb-1">Transaction History</span>
            <button className="text-xs font-semibold opacity-90 hover:opacity-100 flex items-center gap-1 transition-opacity">
              View all <ArrowRight size={14} strokeWidth={2} />
            </button>
          </div>
        </div>

        <div className="relative z-10 mt-6 flex items-center justify-between">
          <span className="text-xs font-medium opacity-75">
            Account: {accountNumber}
          </span>
          <button
            onClick={onAddMoney}
            className="flex items-center gap-2 px-3.5 py-2 bg-white text-[#00B875] font-semibold rounded-full shadow-sm hover:bg-opay-green/5 transition-colors"
          >
            <Plus size={14} strokeWidth={2.5} />
            <span className="text-sm">+ Add Money</span>
          </button>
        </div>
      </div>
    </div>
  );
}