"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shield, Banknote, ArrowRight } from "lucide-react";

export default function FinancePage() {
  const router = useRouter();
  const [balance, setBalance] = useState(0);
  const [interestRate, setInterestRate] = useState(15.0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          const savingsBalance = Number(data.savings?.balance || 0);
          setBalance(savingsBalance);
          setInterestRate(Number(data.savings?.interestRate || 15.0));
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleDeposit = async () => {
    const amount = prompt("Enter amount to deposit to OWealth:");
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) return;
    const pin = prompt("Enter your 4-digit transaction PIN:");
    if (!pin || pin.length !== 4) {
      alert("Invalid PIN");
      return;
    }
    const pinRes = await fetch("/api/auth/verify-pin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    if (!pinRes.ok) {
      alert("Invalid PIN");
      return;
    }
    alert("Deposit simulated. Refresh to see updated balance.");
    router.refresh();
  };

  const handleWithdraw = async () => {
    const amount = prompt("Enter amount to withdraw from OWealth:");
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) return;
    if (Number(amount) > balance) {
      alert("Insufficient OWealth balance");
      return;
    }
    const pin = prompt("Enter your 4-digit transaction PIN:");
    if (!pin || pin.length !== 4) {
      alert("Invalid PIN");
      return;
    }
    const pinRes = await fetch("/api/auth/verify-pin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    if (!pinRes.ok) {
      alert("Invalid PIN");
      return;
    }
    alert("Withdrawal simulated. Refresh to see updated balance.");
    router.refresh();
  };

  const dailyInterestAmount = (balance * (interestRate / 100)) / 365;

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
          <h1 className="text-2xl font-bold text-slate">OWealth Savings</h1>
          <p className="text-sm text-slate-500">Save and earn daily interest</p>
        </div>
        <button
          onClick={() => router.push("/")}
          className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 font-medium hover:bg-opay-green-light hover:text-opay-green-dark transition-colors"
        >
          <ArrowRight size={16} /> Back to Home
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">OWealth Balance</p>
            <h2 className="text-3xl font-extrabold text-slate">₦{balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
          </div>
          <div className="h-12 w-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
            <Shield size={24} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-slate-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Interest Rate</p>
            <p className="text-xl font-bold text-slate">{interestRate}% p.a.</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-slate-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Daily Interest</p>
            <p className="text-xl font-bold text-opay-green-dark">₦{dailyInterestAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-slate-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Next Accrual</p>
            <p className="text-lg font-medium text-slate">Tomorrow</p>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleDeposit}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-4 rounded-2xl font-semibold text-white bg-opay-green hover:bg-opay-green-dark shadow-lg shadow-opay-green/25 transition-colors"
          >
            <Banknote size={18} strokeWidth={2} />
            <span>Deposit to OWealth</span>
          </button>
          <button
            onClick={handleWithdraw}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-4 rounded-2xl font-semibold text-white border border-slate-200 text-slate-600 hover:bg-[#F8F9FA] transition-colors"
          >
            <Banknote size={18} strokeWidth={2} />
            <span>Withdraw to Wallet</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
        <h3 className="text-sm font-bold text-slate mb-3">About OWealth</h3>
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <p className="text-sm font-medium text-slate">Daily Interest Accrual</p>
            <p className="text-xs text-slate-500">Interest is calculated daily on your OWealth balance at {interestRate}% per annum.</p>
          </div>
          <div className="flex items-start gap-3">
            <p className="text-sm font-medium text-slate">Flexible Withdrawals</p>
            <p className="text-xs text-slate-500">Withdraw from your OWealth savings to your main wallet anytime.</p>
          </div>
          <div className="flex items-start gap-3">
            <p className="text-sm font-medium text-slate">Compound Growth</p>
            <p className="text-xs text-slate-500">Your savings grow with daily compounded interest.</p>
          </div>
        </div>
      </div>
    </div>
  );
}