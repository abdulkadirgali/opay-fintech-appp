"use client";

import { Send, CreditCard, Wifi, Phone, Banknote } from "lucide-react";
import { cn } from "@/lib/utils";

interface Transaction {
  id: string;
  reference: string;
  type: string;
  category: string;
  amount: number;
  status: string;
  description?: string | null;
  counterpartyName?: string | null;
  counterpartyPhone?: string | null;
  createdAt: Date;
}

interface RecentTransactionsProps {
  transactions: Transaction[];
}

function formatAmount(amount: number, type: string): string {
  const sign = type === "CREDIT" ? "+" : "-";
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount).replace("₦", `₦${sign}`);
}

function getCategoryIcon(category: string): React.ElementType {
  switch (category) {
    case "TRANSFER": return Send;
    case "BANK_TRANSFER": return Banknote;
    case "AIRTIME": return Phone;
    case "DATA": return Wifi;
    case "ADD_MONEY": return CreditCard;
    default: return Send;
  }
}

function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    TRANSFER: "Transfer",
    BANK_TRANSFER: "Bank Transfer",
    AIRTIME: "Airtime",
    DATA: "Data",
    ADD_MONEY: "Add Money",
    WITHDRAW: "Withdraw",
    SAVINGS_DEPOSIT: "Savings Deposit",
    SAVINGS_WITHDRAWAL: "Savings Withdrawal",
    INTEREST: "Interest",
  };
  return labels[category] || "Transaction";
}

function getStatusColor(status: string): string {
  switch (status) {
    case "COMPLETED": return "bg-[#00D180]/20 text-[#00D180] border border-[#00D180]/30";
    case "PENDING": return "bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/30";
    case "FAILED": return "bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30";
    case "REVERSED": return "bg-[#8E9693]/20 text-[#8E9693] border border-[#8E9693]/30";
    default: return "bg-[#00D180]/20 text-[#00D180] border border-[#00D180]/30";
  }
}

function CategoryIcon({ category }: { category: string }) {
  const Icon = getCategoryIcon(category);
  return <Icon size={16} strokeWidth={2} />;
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="w-full px-4 mb-24">
        <div className="bg-[#171A19] rounded-[20px] shadow-sm border border-white/5 p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold text-[#FFFFFF]">Recent Transactions</span>
            <a href="/transactions" className="text-xs font-semibold text-[#00D180] hover:underline">View all</a>
          </div>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="h-12 w-12 rounded-full bg-[#10382B] flex items-center justify-center text-[#8E9693] mb-3">
              <Send size={20} strokeWidth={1.5} />
            </div>
            <p className="text-sm text-[#8E9693] font-medium">No recent transactions</p>
            <p className="text-xs text-[#4A5250] mt-1">Your transactions will appear here</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 mb-24">
      <div className="bg-[#171A19] rounded-[20px] shadow-sm border border-white/5 p-4">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-bold text-[#FFFFFF]">Recent Transactions</span>
          <a href="/transactions" className="text-xs font-semibold text-[#00D180] hover:underline">View all</a>
        </div>
        <div className="space-y-3">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between px-3 py-3 rounded-[16px] bg-[#10382B]/50 hover:bg-[#10382B] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl flex items-center justify-center bg-[#171A19] shadow-sm">
                  <CategoryIcon category={tx.category} />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-[#FFFFFF]">
                    {tx.counterpartyName || tx.description || getCategoryLabel(tx.category)}
                  </span>
                  <span className="text-xs text-[#8E9693]">{tx.reference}</span>
                </div>
              </div>
              <div className="text-right">
                <span className={`text-sm font-bold ${tx.type === "CREDIT" ? "text-[#00D180]" : "text-[#EF4444]"}`}>
                  {formatAmount(tx.amount, tx.type)}
                </span>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getStatusColor(tx.status)}`}>
                  {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}