"use client";

import { useState } from "react";
import { ShieldCheck, Eye, EyeOff, ArrowRight, Plus, CheckCircle2 } from "lucide-react";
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

  const displayEarned = hidden ? "****" : new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(balance * 0.15 / 365);

  return (
    <div className="w-full px-4 mb-3">
      <div className="relative rounded-[24px] p-5 bg-gradient-to-br from-[#00D180] to-[#00B875] text-white shadow-lg shadow-[#00D180]/25 overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <svg width="120" height="120" fill="none" stroke="white" strokeWidth="2" opacity="0.3">
            <circle cx="60" cy="60" r="50" />
          </svg>
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck size={16} className="opacity-90" />
            <span className="text-sm font-medium opacity-90">Available</span>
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
            Earned Today ₦{displayEarned}
          </span>
          <button
            onClick={onAddMoney}
            className="flex items-center gap-2 px-3.5 py-2 bg-white text-[#00B875] font-semibold rounded-full shadow-sm hover:bg-[#00D180]/10 transition-colors"
          >
            <Plus size={14} strokeWidth={2.5} />
            <span className="text-sm">+ Add Money</span>
          </button>
        </div>
      </div>

      <div className="bg-[#171A19] rounded-[20px] border border-white/5 p-4 mt-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-[#00D180]/20 flex items-center justify-center text-[#00D180]">
              <CheckCircle2 size={16} strokeWidth={2} />
            </div>
            <div className="flex flex-col">
              <p className="text-sm font-bold text-[#FFFFFF]">Transfer from Adeoluwa O.</p>
              <p className="text-xs text-[#8E9693]">Just now · +₦2,000.00</p>
            </div>
          </div>
          <a href="/transactions" className="text-xs font-bold text-[#00D180] hover:underline">
            Transactions
          </a>
        </div>
      </div>
    </div>
  );
}