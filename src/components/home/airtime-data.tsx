"use client";

import { useState } from "react";
import { Phone, Wifi, AlertCircle, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface AirtimeDataProps {
  onSuccess: (newBalance: number) => void;
}

const NETWORKS = [
  { name: "MTN", color: "bg-yellow-50 text-yellow-600 border-yellow-100" },
  { name: "Airtel", color: "bg-red-50 text-red-600 border-red-100" },
  { name: "Glo", color: "bg-green-50 text-green-600 border-green-100" },
  { name: "9mobile", color: "bg-emerald-50 text-emerald-600 border-emerald-100" },
];

const AIRTIME_AMOUNTS = [100, 200, 500, 1000];
const DATA_BUNDLES = [
  { label: "1.5GB", amount: 1000, badge: "Hot" },
  { label: "3GB", amount: 1500 },
  { label: "10GB", amount: 3500, badge: "Cashback" },
];

export function AirtimeData({ onSuccess }: AirtimeDataProps) {
  const [mode, setMode] = useState<"airtime" | "data">("airtime");
  const [network, setNetwork] = useState<typeof NETWORKS[0] | null>(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const amountToUse = selectedAmount ?? Number(customAmount || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!network) {
      setError("Please select a network");
      return;
    }
    if (!phoneNumber || phoneNumber.length < 10) {
      setError("Please enter a valid phone number");
      return;
    }
    if (!amountToUse || amountToUse <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === "airtime" ? "/api/money/airtime" : "/api/money/data";
      const body: any = {
        network: network.name,
        phoneNumber,
        amount: amountToUse,
      };
      if (mode === "data") {
        const bundle = DATA_BUNDLES.find((b) => b.amount === amountToUse);
        body.bundle = bundle ? `${bundle.label} - ₦${amountToUse}` : `${amountToUse}`;
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Purchase failed");
        return;
      }

      onSuccess(data.newBalance);
      setPhoneNumber("");
      setSelectedAmount(null);
      setCustomAmount("");
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#171A19] rounded-[20px] shadow-sm border border-white/5 p-5">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-bold text-[#FFFFFF]">Airtime & Data</span>
        <div className="flex gap-1">
          {["airtime", "data"].map((m) => (
            <button
              key={m}
              onClick={() => setMode(m as "airtime" | "data")}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-medium transition-colors",
                mode === m
                  ? "bg-opay-green-light text-opay-green-dark border border-opay-green/20"
                  : "bg-[#F8F9FA] text-slate border border-slate-100"
              )}
            >
              {m === "airtime" ? "Airtime" : "Data"}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate mb-2">Select Network</label>
          <div className="grid grid-cols-4 gap-2">
            {NETWORKS.map((n) => (
              <button
                key={n.name}
                onClick={() => setNetwork(n)}
                className={cn(
                  "px-2.5 py-2.5 rounded-xl border text-xs font-medium transition-all flex items-center gap-1.5",
                  network?.name === n.name
                    ? `border-opay-green bg-opay-green-light text-opay-green-dark ${n.color.split(" ")[0]}`
                    : `${n.color} hover:border-opay-green`
                )}
              >
                <span className="text-[10px] font-bold uppercase">{n.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate mb-1.5">Phone Number</label>
          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 11))}
            placeholder="08012345678"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate focus:border-opay-green focus:ring-1 focus:ring-opay-green outline-none transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate mb-2">
            {mode === "airtime" ? "Amount (₦)" : "Data Bundle"}
          </label>
          {mode === "airtime" ? (
            <div className="grid grid-cols-2 gap-2 mb-3">
              {AIRTIME_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  onClick={() => { setSelectedAmount(amt); setCustomAmount(""); }}
                  className={cn(
                    "px-3 py-2.5 rounded-xl border text-xs font-medium transition-all",
                    selectedAmount === amt
                      ? "border-opay-green bg-opay-green-light text-opay-green-dark"
                      : "border-slate-200 bg-white text-slate hover:border-opay-green"
                  )}
                >
                  ₦{amt.toLocaleString()}
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2 mb-3">
              {DATA_BUNDLES.map((b) => (
                <button
                  key={b.label}
                  onClick={() => { setSelectedAmount(b.amount); setCustomAmount(""); }}
                  className={cn(
                    "px-2.5 py-2 rounded-xl border text-xs font-medium transition-all relative",
                    selectedAmount === b.amount
                      ? "border-opay-green bg-opay-green-light text-opay-green-dark"
                      : "border-slate-200 bg-white text-slate hover:border-opay-green"
                  )}
                >
                  {b.label} • ₦{b.amount.toLocaleString()}
                  {b.badge && (
                    <span className="absolute -top-1 -right-1 h-5 min-w-[56px] rounded-full bg-red-500 text-[8px] font-bold text-white flex items-center justify-center px-1.5 border border-white shadow-xs">
                      {b.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
          <div>
            <input
              type="number"
              value={customAmount}
              onChange={(e) => {
                setCustomAmount(e.target.value);
                setSelectedAmount(null);
              }}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate focus:border-opay-green focus:ring-1 focus:ring-opay-green outline-none transition-colors"
              placeholder="Custom amount"
            />
          </div>
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-red-700 text-sm">{error}</div>
        )}

        <button
          type="submit"
          disabled={loading || !network || !phoneNumber || phoneNumber.length < 10 || !amountToUse || amountToUse <= 0}
          className={cn(
            "w-full flex items-center justify-center gap-2 px-4 py-4 rounded-2xl font-semibold text-white transition-colors disabled:opacity-60",
            loading || !network || !phoneNumber || phoneNumber.length < 10 || !amountToUse || amountToUse <= 0
              ? "bg-slate-400"
              : "bg-opay-green hover:bg-opay-green-dark shadow-lg shadow-opay-green/25"
          )}
        >
          {loading ? (
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <>
              {mode === "airtime" ? <Phone size={18} strokeWidth={2} /> : <Wifi size={18} strokeWidth={2} />}
              <span>Buy</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}