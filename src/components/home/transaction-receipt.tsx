"use client";

import { CheckCircle2, Copy, Share2, ArrowRight, Banknote, CreditCard, Phone, Wifi } from "lucide-react";
import { cn } from "@/lib/utils";

interface TransactionReceiptProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: {
    reference: string;
    type: string;
    category: string;
    amount: number;
    status: string;
    description?: string | null;
    counterpartyName?: string | null;
    counterpartyAccount?: string | null;
    counterpartyPhone?: string | null;
    createdAt: Date;
  };
}

function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    TRANSFER: "Transfer to OPay",
    BANK_TRANSFER: "Bank Transfer",
    AIRTIME: "Airtime Purchase",
    DATA: "Data Bundle",
    ADD_MONEY: "Add Money",
    WITHDRAW: "Withdrawal",
    SAVINGS_DEPOSIT: "Savings Deposit",
    SAVINGS_WITHDRAWAL: "Savings Withdrawal",
    INTEREST: "OWealth Interest",
  };
  return labels[category] || "Transaction";
}

function getCategoryIcon(category: string): React.ElementType {
  switch (category) {
    case "TRANSFER": return Banknote;
    case "BANK_TRANSFER": return Banknote;
    case "AIRTIME": return Phone;
    case "DATA": return Wifi;
    case "ADD_MONEY": return CreditCard;
    default: return Banknote;
  }
}

function formatNaira(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function TransactionReceipt({ isOpen, onClose, transaction }: TransactionReceiptProps) {
  if (!transaction || !isOpen) return null;

  const Icon = getCategoryIcon(transaction.category);
  const isCredit = transaction.type === "CREDIT";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="w-full max-w-[480px] bg-white rounded-3xl shadow-2xl m-4 animate-in zoom-in duration-300">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-center mb-6">
            <div className="h-16 w-16 rounded-full bg-opay-green-light flex items-center justify-center text-opay-green">
              <CheckCircle2 size={32} />
            </div>
          </div>

          <h2 className="text-2xl font-bold text-slate text-center mb-1">Transaction Successful</h2>
          <p className="text-sm text-slate-500 text-center mb-8">
            Your transaction has been completed successfully
          </p>

          {/* Amount */}
          <div className="text-center mb-8">
            <span className={`text-3xl font-extrabold ${isCredit ? "text-opay-green-dark" : "text-red-600"}`}>
              {isCredit ? "+" : "-"}{formatNaira(transaction?.amount || 0)}
            </span>
          </div>

          {/* Details */}
          <div className="space-y-3 mb-8">
            <div className="flex items-center justify-between p-3 rounded-2xl bg-[#F8F9FA]">
              <span className="text-sm text-slate-500">Transaction Type</span>
              <span className="text-sm font-medium text-slate">{getCategoryLabel(transaction?.category || "")}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-2xl bg-[#F8F9FA]">
              <span className="text-sm text-slate-500">Reference Number</span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate">{transaction?.reference}</span>
                <button
                  onClick={() => navigator.clipboard.writeText(transaction?.reference || "")}
                  className="p-1 text-slate-400 hover:text-opay-green"
                >
                  <Copy size={16} />
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 rounded-2xl bg-[#F8F9FA]">
              <span className="text-sm text-slate-500">Date & Time</span>
              <span className="text-sm font-medium text-slate">
                {new Date(transaction?.createdAt || Date.now()).toLocaleString("en-NG", {
                  weekday: "short",
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
            {transaction?.counterpartyName && (
              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#F8F9FA]">
                <span className="text-sm text-slate-500">Recipient</span>
                <span className="text-sm font-medium text-slate">{transaction.counterpartyName}</span>
              </div>
            )}
            {transaction?.counterpartyAccount && (
              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#F8F9FA]">
                <span className="text-sm text-slate-500">Account Number</span>
                <span className="text-sm font-medium text-slate">{transaction.counterpartyAccount}</span>
              </div>
            )}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-[#F8F9FA]">
              <span className="text-sm text-slate-500">Status</span>
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-opay-green-light text-opay-green-dark border border-opay-green/20">
                Successful
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 px-4 py-4 rounded-2xl font-semibold text-white bg-opay-green hover:bg-opay-green-dark shadow-lg shadow-opay-green/25 transition-colors"
          >
            Done <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}