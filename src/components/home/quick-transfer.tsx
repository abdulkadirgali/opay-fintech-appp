"use client";

import { Send, Building2, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";

interface TransferButtonProps {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  freeBadge?: boolean;
}

function TransferButton({ icon: Icon, label, onClick, freeBadge }: TransferButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center gap-2 px-3 py-3.5 rounded-2xl bg-[#F8F9FA] border border-slate-100 hover:bg-opay-green-light hover:border-opay-green/30 transition-all active:scale-95",
        freeBadge ? "relative" : ""
      )}
    >
      <div className="h-10 w-10 rounded-full bg-[#E6F8F1] flex items-center justify-center text-[#00B875] shadow-sm shadow-opay-green/15">
        <Icon size={20} strokeWidth={2} />
      </div>
      <span className="text-xs font-semibold text-slate">{label}</span>
      {freeBadge && (
        <span className="absolute -top-1 -right-1 h-5 min-w-5 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center border border-white shadow-xs">
          Free
        </span>
      )}
    </button>
  );
}

interface QuickTransferProps {
  onTransferOPay: () => void;
  onTransferBank: () => void;
}

export function QuickTransfer({ onTransferOPay, onTransferBank }: QuickTransferProps) {
  return (
    <div className="w-full px-4 mb-4">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-bold text-slate">Quick Transfer</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <TransferButton
            icon={Send}
            label="To OPay"
            onClick={onTransferOPay}
            freeBadge
          />
          <TransferButton
            icon={Building2}
            label="To Bank"
            onClick={onTransferBank}
            freeBadge
          />
          <TransferButton
            icon={CreditCard}
            label="Withdraw"
            onClick={() => {}}
          />
        </div>
      </div>
    </div>
  );
}