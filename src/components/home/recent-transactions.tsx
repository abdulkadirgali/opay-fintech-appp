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
    case "COMPLETED": return "bg-opay-green-light text-opay-green-dark border border-opay-green/20";
    case "PENDING": return "bg-yellow-50 text-yellow-700 border border-yellow/20";
    case "FAILED": return "bg-red-50 text-red-700 border border-red/20";
    case "REVERSED": return "bg-slate-100 text-slate-700 border border-slate/20";
    default: return "bg-opay-green-light text-opay-green-dark border border-opay-green/20";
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
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold text-slate">Recent Transactions</span>
            <a href="/transactions" className="text-xs font-semibold text-opay-green hover:underline">View all</a>
          </div>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="h-12 w-12 rounded-full bg-[#F8F9FA] flex items-center justify-center text-slate-400 mb-3">
              <Send size={20} strokeWidth={1.5} />
            </div>
            <p className="text-sm text-slate-500 font-medium">No recent transactions</p>
            <p className="text-xs text-slate-400 mt-1">Your transactions will appear here</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 mb-24">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-4">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-bold text-slate">Recent Transactions</span>
          <a href="/transactions" className="text-xs font-semibold text-opay-green hover:underline">View all</a>
        </div>
        <div className="space-y-3">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between px-3 py-3 rounded-2xl bg-[#F8F9FA]/50 hover:bg-[#F8F9FA] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl flex items-center justify-center bg-white shadow-sm">
                  <CategoryIcon category={tx.category} />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-slate">
                    {tx.counterpartyName || tx.description || getCategoryLabel(tx.category)}
                  </span>
                  <span className="text-xs text-slate-500">{tx.reference}</span>
                </div>
              </div>
              <div className="text-right">
                <span className={`text-sm font-bold ${tx.type === "CREDIT" ? "text-opay-green-dark" : "text-red-600"}`}>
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