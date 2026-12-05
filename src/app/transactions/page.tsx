"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, Filter, ArrowRight, Send, CreditCard, Wifi, Phone, Banknote, CheckCircle2, Copy, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Transaction {
  id: string;
  reference: string;
  type: string;
  category: string;
  amount: number;
  status: string;
  description: string | null;
  counterpartyName: string | null;
  counterpartyPhone: string | null;
  counterpartyAccount: string | null;
  createdAt: Date;
}

export default function TransactionsPage() {
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "credits" | "debits" | "transfers" | "bills">("all");
  const [search, setSearch] = useState("");
  const [openReceipt, setOpenReceipt] = useState(false);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          const txs = (data.transactions || []).map((tx: any) => ({
            id: tx.id,
            reference: tx.reference,
            type: tx.type,
            category: tx.category,
            amount: Number(tx.amount),
            status: tx.status,
            description: tx.description,
            counterpartyName: tx.counterpartyName,
            counterpartyPhone: tx.counterpartyPhone,
            counterpartyAccount: tx.counterpartyAccount,
            createdAt: new Date(tx.createdAt),
          }));
          setTransactions(txs);
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filtered = transactions.filter((tx) => {
    const matchesSearch = tx.reference.toLowerCase().includes(search.toLowerCase()) ||
      (tx.counterpartyName?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (tx.description?.toLowerCase().includes(search.toLowerCase()) ?? false);
    const matchesFilter = filter === "all" ||
      (filter === "credits" && tx.type === "CREDIT") ||
      (filter === "debits" && tx.type === "DEBIT") ||
      (filter === "transfers" && tx.category === "TRANSFER") ||
      (filter === "bills" && (tx.category === "AIRTIME" || tx.category === "DATA" || tx.category === "BANK_TRANSFER"));
    return matchesSearch && matchesFilter;
  });

  const formatAmount = (amount: number, type: string) => {
    const sign = type === "CREDIT" ? "+" : "-";
    return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount).replace("₦", `₦${sign}`);
  };

  const getCategoryLabel = (category: string) => {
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
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "TRANSFER": return Send;
      case "BANK_TRANSFER": return Banknote;
      case "AIRTIME": return Phone;
      case "DATA": return Wifi;
      case "ADD_MONEY": return CreditCard;
      default: return Send;
    }
  };

  function TxCategoryIcon({ category }: { category: string }) {
    const Icon = getCategoryIcon(category);
    return <Icon size={16} strokeWidth={2} />;
  }

  const handleViewReceipt = (tx: Transaction) => {
    setSelectedTx(tx);
    setOpenReceipt(true);
  };

  if (loading) {
    return (
      <div className="app-container p-4 flex flex-col items-center justify-center py-20">
        <div className="animate-spin h-8 w-8 border-4 border-opay-green border-t-transparent rounded-full"></div>
      </div>
    );
  }
  return (
    <div className="app-container p-4 bg-[#F8F9FA] min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate">Transaction History</h1>
          <p className="text-sm text-slate-500">Track all your wallet activities</p>
        </div>
        <button
          onClick={() => router.push("/")}
          className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 font-medium hover:bg-opay-green-light hover:text-opay-green-dark transition-colors"
        >
          <ArrowRight size={16} /> Back to Home
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-4 mb-6">
        <div className="flex gap-2 mb-4">
          {[ { label: "All", value: "all" }, { label: "Credits", value: "credits" }, { label: "Debits", value: "debits" }, { label: "Transfers", value: "transfers" }, { label: "Bills", value: "bills" } ].map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value as "all" | "credits" | "debits" | "transfers" | "bills")}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-medium border transition-colors",
                filter === f.value
                  ? "bg-opay-green-light text-opay-green-dark border-opay-green/20"
                  : "bg-white text-slate border-slate-200 hover:bg-[#F8F9FA]"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate focus:border-opay-green focus:ring-1 focus:ring-opay-green outline-none transition-colors"
          />
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-[#F8F9FA]">
                <th className="py-4 px-6 text-left text-xs font-semibold text-slate-500 uppercase">Reference</th>
                <th className="py-4 px-6 text-left text-xs font-semibold text-slate-500 uppercase">Description</th>
                <th className="py-4 px-6 text-right text-xs font-semibold text-slate-500 uppercase">Amount</th>
                <th className="py-4 px-6 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="py-4 px-6 text-right text-xs font-semibold text-slate-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500">
                    No transactions found
                  </td>
                </tr>
              ) : (
                filtered.map((tx) => (
                  <tr
                    key={tx.id}
                    onClick={() => handleViewReceipt(tx)}
                    className="border-b border-slate-100 hover:bg-[#F8F9FA] transition-colors cursor-pointer group"
                  >
                    <td className="py-4 px-6 font-mono text-xs text-slate">{tx.reference}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-xl flex items-center justify-center bg-white shadow-sm">
                          <TxCategoryIcon category={tx.category} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate">{tx.counterpartyName || getCategoryLabel(tx.category)}</p>
                          <p className="text-xs text-slate-500">{new Date(tx.createdAt).toLocaleString("en-NG", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <span className={`font-bold ${tx.type === "CREDIT" ? "text-opay-green-dark" : "text-red-600"}`}>
                        {formatAmount(tx.amount, tx.type)}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        tx.status === "COMPLETED" ? "bg-opay-green-light text-opay-green-dark border-opay-green/20" :
                        tx.status === "PENDING" ? "bg-yellow-50 text-yellow-700 border-yellow-100" :
                        tx.status === "FAILED" ? "bg-red-50 text-red-700 border-red-100" :
                        "bg-slate-100 text-slate-700 border-slate-200"
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <ArrowRight size={14} className="text-slate-400 group-hover:text-opay-green" />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}