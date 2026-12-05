"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Gift, CheckCircle2, Clock, ArrowRight, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

export default function RewardsPage() {
  const router = useRouter();
  const [checkedIn, setCheckedIn] = useState(false);
  const [streak, setStreak] = useState(0);
  const [rewards, setRewards] = useState<{ id: string; title: string; description: string; points: number; claimed: boolean }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          setRewards([
            { id: "1", title: "Daily Check-in", description: "Check in daily to earn bonus", points: 10, claimed: checkedIn },
            { id: "2", title: "First Transfer", description: "Make your first OPay transfer", points: 50, claimed: false },
            { id: "3", title: "Save with OWealth", description: "Deposit ₦1,000 to OWealth", points: 100, claimed: false },
          ]);
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleCheckIn = async () => {
    const pin = prompt("Enter your 4-digit transaction PIN to claim daily bonus:");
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
    setCheckedIn(true);
    setStreak(prev => prev + 1);
    alert("Daily bonus claimed! +₦50 bonus added to your wallet.");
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
          <h1 className="text-2xl font-bold text-slate">Rewards</h1>
          <p className="text-sm text-slate-500">Earn rewards for using OPay</p>
        </div>
        <button
          onClick={() => router.push("/")}
          className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 font-medium hover:bg-opay-green-light hover:text-opay-green-dark transition-colors"
        >
          <ArrowRight size={16} /> Back to Home
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Daily Streak</p>
            <h2 className="text-3xl font-extrabold text-slate">{streak} Days</h2>
            <p className="text-sm text-slate-500 mt-1">Keep checking in daily to earn bonuses</p>
          </div>
          <div className="h-16 w-16 rounded-full bg-yellow-50 flex items-center justify-center text-yellow-600">
            <Trophy size={32} />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate">Daily Check-in Bonus</h3>
            <p className="text-sm text-slate-500">Check in every day to earn cash rewards</p>
          </div>
          <button
            onClick={handleCheckIn}
            disabled={checkedIn}
            className={cn(
              "px-6 py-3 rounded-2xl font-semibold transition-colors",
              checkedIn
                ? "bg-slate-200 text-slate-400"
                : "bg-opay-green text-white hover:bg-opay-green-dark shadow-lg shadow-opay-green/25"
            )}
          >
            {checkedIn ? (
              <><CheckCircle2 size={18} className="text-opay-green-dark" /> Claimed</>
            ) : (
              <><Gift size={18} /> Check In & Earn ₦50</>
            )}
          </button>
        </div>

        <div className="mt-6 p-4 rounded-2xl bg-[#F8F9FA] border border-slate-100">
          <div className="flex items-center gap-3">
            <Clock size={16} className="text-slate-400" />
            <div>
              <p className="text-sm font-medium text-slate">Next check-in available in</p>
              <p className="text-sm font-bold text-opay-green-dark">23h 45m</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-5">
        <h3 className="text-sm font-bold text-slate mb-4">Available Rewards</h3>
        <div className="space-y-3">
          {rewards.map((r) => (
            <div key={r.id} className="flex items-center justify-between p-3 rounded-2xl bg-[#F8F9FA]">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-white flex items-center justify-center text-slate-400 shadow-sm">
                  <Gift size={16} />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate">{r.title}</p>
                  <p className="text-xs text-slate-500">{r.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-opay-green-dark">+{r.points} pts</span>
                {r.claimed ? (
                  <span className="text-[10px] font-bold text-opay-green bg-opay-green-light px-2 py-0.5 rounded-full">Claimed</span>
                ) : (
                  <button className="text-xs font-bold text-opay-green hover:underline">Claim</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}