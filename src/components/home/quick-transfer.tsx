"use client";

import { Send, Building2, Wallet, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";

interface TransferButtonProps {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  freeBadge?: boolean;
}

function TransferButton({ icon: Icon, label, onClick }: TransferButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center gap-2 px-3 py-3.5 rounded-2xl bg-[#171A19] border border-white/5 hover:bg-[#00D180]/10 hover:border-[#00D180]/30 transition-all active:scale-95"
      )}
    >
      <div className="h-10 w-10 rounded-full bg-[#10382B] flex items-center justify-center text-[#00D180] shadow-sm shadow-[#00D180]/15">
        <Icon size={20} strokeWidth={2} />
      </div>
      <span className="text-xs font-semibold text-[#FFFFFF]">{label}</span>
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
      <div className="bg-[#171A19] rounded-[20px] shadow-sm border border-white/5 p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-bold text-[#FFFFFF]">Quick Transfer</span>
        </div>
        <div className="grid grid-cols-4 gap-3">
          <TransferButton
            icon={Send}
            label="To OPay"
            onClick={onTransferOPay}
          />
          <TransferButton
            icon={Building2}
            label="To Bank"
            onClick={onTransferBank}
          />
          <TransferButton
            icon={Wallet}
            label="Save"
            onClick={() => {}}
          />
          <TransferButton
            icon={CreditCard}
            label="Loan"
            onClick={() => {}}
          />
        </div>
      </div>
    </div>
  );
}