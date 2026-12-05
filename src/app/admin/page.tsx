"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Users, Wallet, Shield, Bell, ArrowRight, TrendingUp, CreditCard, MoreHorizontal } from "lucide-react";

interface AdminUser {
  id: string;
  phoneNumber: string;
  accountNumber: string;
  fullName: string | null;
  role: string;
  isFrozen: boolean;
  kycTier: string;
  walletBalance: number;
  savingsBalance: number;
  transactionCount: number;
}

interface AdminTransaction {
  id: string;
  reference: string;
  type: string;
  category: string;
  amount: number;
  status: string;
  description: string | null;
  counterpartyName: string | null;
  userPhone: string;
  userName: string | null;
  userAccount: string;
  createdAt: Date;
}

interface Stats {
  totalUsers: number;
  totalWalletBalance: number;
  totalSavings: number;
  totalTransactionVolume: number;
}

export default function AdminPage() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalWalletBalance: 0, totalSavings: 0, totalTransactionVolume: 0 });
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [, setError] = useState("");

  const [userSearch, setUserSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tierFilter, setTierFilter] = useState("all");

  const [txSearch, setTxSearch] = useState("");
  const [txCategoryFilter, setTxCategoryFilter] = useState("all");
  const [txTypeFilter, setTxTypeFilter] = useState("all");

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersRes, txRes] = await Promise.all([
        fetch("/api/admin/users"),
        fetch("/api/admin/transactions"),
      ]);

      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData.users || []);
      }

      if (txRes.ok) {
        const txData = await txRes.json();
        const allTx: AdminTransaction[] = txData.transactions || [];
        setTransactions(allTx);
        setStats({
          totalUsers: users.length || 0,
          totalWalletBalance: allTx.reduce((sum, t) => sum + (t.type === "CREDIT" ? t.amount : 0), 0),
          totalSavings: 0,
          totalTransactionVolume: allTx.reduce((sum, t) => sum + t.amount, 0),
        });
      }
    } catch {
      setError("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  const filteredUsers = users.filter((u) => {
    const matchesSearch = u.fullName?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.phoneNumber.includes(userSearch) ||
      u.accountNumber.includes(userSearch);
    const matchesStatus = statusFilter === "all" ||
      (statusFilter === "active" && !u.isFrozen) ||
      (statusFilter === "frozen" && u.isFrozen);
    const matchesTier = tierFilter === "all" || u.kycTier === tierFilter;
    return matchesSearch && matchesStatus && matchesTier;
  });

  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch = tx.reference.toLowerCase().includes(txSearch.toLowerCase()) ||
      (tx.userName?.toLowerCase().includes(txSearch.toLowerCase()) ?? false) ||
      tx.userPhone.includes(txSearch);
    const matchesCategory = txCategoryFilter === "all" || tx.category === txCategoryFilter;
    const matchesType = txTypeFilter === "all" || tx.type === txTypeFilter;
    return matchesSearch && matchesCategory && matchesType;
  });

  const handleAdjustWallet = async (userId: string, amount: number, type: "CREDIT" | "DEBIT") => {
    const desc = type === "CREDIT" ? "Admin Credit" : "Admin Debit";
    const res = await fetch("/api/admin/wallet/adjust", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId: userId, amount, type, description: desc }),
    });
    if (res.ok) {
      loadData();
    } else {
      const err = await res.json();
      alert(err.error || "Adjustment failed");
    }
  };

  const handleFreeze = async (userId: string, isFrozen: boolean) => {
    const res = await fetch("/api/admin/user/freeze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId: userId, isFrozen }),
    });
    if (res.ok) {
      loadData();
    } else {
      const err = await res.json();
      alert(err.error || "Freeze action failed");
    }
  };

  const handleKycUpgrade = async (userId: string, kycTier: string) => {
    const res = await fetch("/api/admin/user/kyc", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId: userId, kycTier }),
    });
    if (res.ok) {
      loadData();
    } else {
      const err = await res.json();
      alert(err.error || "KYC upgrade failed");
    }
  };

  if (loading) {
    return (
      <div className="app-container p-4">
        <div className="flex flex-col items-center justify-center py-20">
          <div className="animate-spin h-8 w-8 border-4 border-opay-green border-t-transparent rounded-full"></div>
          <p className="mt-4 text-slate-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }
  return (
    <div className="app-container p-4 bg-[#F8F9FA] min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate">Admin Dashboard</h1>
          <p className="text-sm text-slate-500">Platform overview and user management</p>
        </div>
        <button
          onClick={() => router.push("/")}
          className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 font-medium hover:bg-opay-green-light hover:text-opay-green-dark transition-colors"
        >
          <ArrowRight size={16} /> Back to Wallet
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Users</p>
              <p className="text-2xl font-bold text-slate">{stats.totalUsers}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
              <Users size={24} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Wallet Balance</p>
              <p className="text-2xl font-bold text-slate">₦{stats.totalWalletBalance.toLocaleString()}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-opay-green-light flex items-center justify-center text-opay-green">
              <Wallet size={24} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total OWealth Savings</p>
              <p className="text-2xl font-bold text-slate">₦{stats.totalSavings.toLocaleString()}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
              <CreditCard size={24} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Transaction Volume</p>
              <p className="text-2xl font-bold text-slate">₦{stats.totalTransactionVolume.toLocaleString()}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
              <TrendingUp size={24} />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 mb-6 p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate">User Management</h2>
            <p className="text-xs text-slate-500">Manage all platform users</p>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Search users..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="w-48 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate focus:border-opay-green focus:ring-1 focus:ring-opay-green outline-none"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate focus:border-opay-green focus:ring-1 focus:ring-opay-green outline-none"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="frozen">Frozen</option>
            </select>
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate focus:border-opay-green focus:ring-1 focus:ring-opay-green outline-none"
            >
              <option value="all">All Tiers</option>
              <option value="Tier 1">Tier 1</option>
              <option value="Tier 2">Tier 2</option>
              <option value="Tier 3">Tier 3</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-left border-b border-slate-200">
                <th className="pb-3 font-medium text-slate-500">User</th>
                <th className="pb-3 font-medium text-slate-500">Phone</th>
                <th className="pb-3 font-medium text-slate-500">Account No.</th>
                <th className="pb-3 font-medium text-slate-500">Wallet</th>
                <th className="pb-3 font-medium text-slate-500">Status</th>
                <th className="pb-3 font-medium text-slate-500">KYC Tier</th>
                <th className="pb-3 font-medium text-slate-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-slate-100 hover:bg-[#F8F9FA] transition-colors">
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-opay-green-light flex items-center justify-center text-opay-green font-medium text-xs">
                        {user.fullName?.charAt(0) || "U"}
                      </div>
                      <div>
                        <p className="font-medium text-slate">{user.fullName || "Unknown"}</p>
                        <p className="text-[10px] text-slate-400">{user.role === "ADMIN" ? "ADMIN" : "USER"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 text-slate font-mono text-xs">{user.phoneNumber}</td>
                  <td className="py-3 text-slate font-mono text-xs">{user.accountNumber}</td>
                  <td className="py-3 font-medium text-slate">₦{user.walletBalance.toLocaleString()}</td>
                  <td className="py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      user.isFrozen ? "bg-red-50 text-red-700 border-red-100" : "bg-opay-green-light text-opay-green-dark border-opay-green/20"
                    }`}>
                      {user.isFrozen ? "FROZEN" : "ACTIVE"}
                    </span>
                  </td>
                  <td className="py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border bg-slate-50 text-slate-700 border-slate-200`}>
                      {user.kycTier}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          const amt = prompt("Enter amount to adjust:");
                          if (amt && !isNaN(Number(amt))) {
                            const type = confirm("Credit wallet? (Cancel = Debit)") ? "CREDIT" : "DEBIT";
                            handleAdjustWallet(user.id, Number(amt), type);
                          }
                        }}
                        className="p-2 rounded-lg bg-opay-green-light text-opay-green-dark hover:bg-opay-green/30 transition-colors text-xs"
                        title="Adjust Wallet"
                      >
                        <Wallet size={14} />
                      </button>
                      <button
                        onClick={() => handleFreeze(user.id, !user.isFrozen)}
                        className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-opay-green-light hover:text-opay-green-dark transition-colors text-xs"
                        title={user.isFrozen ? "Unfreeze" : "Freeze"}
                      >
                        {user.isFrozen ? (
                          <Bell size={14} className="text-opay-green-dark" />
                        ) : (
                          <Shield size={14} />
                        )}
                      </button>
                      <button
                        onClick={() => {
                          const tier = prompt("Enter KYC tier (Tier 1, Tier 2, Tier 3):");
                          if (tier && ["Tier 1", "Tier 2", "Tier 3"].includes(tier)) {
                            handleKycUpgrade(user.id, tier);
                          }
                        }}
                        className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors text-xs"
                        title="Upgrade KYC"
                      >
                        <MoreHorizontal size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate">Global Transaction Monitor</h2>
            <p className="text-xs text-slate-500">Live feed of all platform transactions</p>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Search transactions..."
              value={txSearch}
              onChange={(e) => setTxSearch(e.target.value)}
              className="w-48 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate focus:border-opay-green focus:ring-1 focus:ring-opay-green outline-none"
            />
            <select
              value={txCategoryFilter}
              onChange={(e) => setTxCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate focus:border-opay-green focus:ring-1 focus:ring-opay-green outline-none"
            >
              <option value="all">All Categories</option>
              <option value="TRANSFER">Transfer</option>
              <option value="BANK_TRANSFER">Bank Transfer</option>
              <option value="AIRTIME">Airtime</option>
              <option value="DATA">Data</option>
              <option value="ADD_MONEY">Add Money</option>
            </select>
            <select
              value={txTypeFilter}
              onChange={(e) => setTxTypeFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate focus:border-opay-green focus:ring-1 focus:ring-opay-green outline-none"
            >
              <option value="all">All Types</option>
              <option value="DEBIT">Debit</option>
              <option value="CREDIT">Credit</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-left border-b border-slate-200">
                <th className="pb-3 font-medium text-slate-500">Reference</th>
                <th className="pb-3 font-medium text-slate-500">User</th>
                <th className="pb-3 font-medium text-slate-500">Type</th>
                <th className="pb-3 font-medium text-slate-500">Amount</th>
                <th className="pb-3 font-medium text-slate-500">Status</th>
                <th className="pb-3 font-medium text-slate-500">Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((tx) => (
                <tr key={tx.id} className="border-b border-slate-100 hover:bg-[#F8F9FA] transition-colors cursor-pointer">
                  <td className="py-3 font-mono text-xs text-slate">{tx.reference}</td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600">
                        {tx.userName?.charAt(0) || "U"}
                      </div>
                      <div className="flex flex-col">
                        <p className="text-xs font-medium text-slate">{tx.userName || "Unknown"}</p>
                        <p className="text-[10px] text-slate-400">{tx.userPhone}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 text-xs font-medium">
                    <span className={`text-slate ${tx.type === "CREDIT" ? "text-opay-green-dark" : "text-red-600"}`}>
                      {tx.category.replace("_", " ")}
                    </span>
                  </td>
                  <td className="py-3 font-medium text-slate">
                    {tx.type === "CREDIT" ? "+" : "-"}₦{tx.amount.toLocaleString()}
                  </td>
                  <td className="py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      tx.status === "COMPLETED" ? "bg-opay-green-light text-opay-green-dark border-opay-green/20" :
                      tx.status === "PENDING" ? "bg-yellow-50 text-yellow-700 border-yellow-100" :
                      tx.status === "FAILED" ? "bg-red-50 text-red-700 border-red-100" :
                      "bg-slate-100 text-slate-700 border-slate-200"
                    }`}>
                      {tx.status}
                    </span>
                  </td>
                  <td className="py-3 text-xs text-slate-500 font-mono">
                    {new Date(tx.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}