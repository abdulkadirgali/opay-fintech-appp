"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, AlertCircle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SetupPinPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"enter" | "confirm" | "success">("enter");
  const [pin, setPin] = useState("");
  const [storedPin, setStoredPin] = useState("");

  const isFourDigits = /^\d{4}$/;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (step === "enter") {
      if (!isFourDigits.test(pin)) {
        setError("PIN must be exactly 4 digits");
        return;
      }
      setStoredPin(pin);
      setStep("confirm");
      setPin("");
      return;
    }

    if (step === "confirm") {
      if (pin !== storedPin) {
        setError("PINs do not match. Please try again.");
        setPin("");
        return;
      }

      setLoading(true);
      try {
        const res = await fetch("/api/auth/pin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pin: storedPin, confirmPin: pin }),
        });

        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "Failed to set PIN");
          return;
        }

        setStep("success");
      } catch {
        setError("Something went wrong. Please try again.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleDigitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 4);
    setPin(value);
    if (value.length === 4 && step === "enter") {
      setStoredPin(value);
      setStep("confirm");
      setPin("");
    }
  };

  const renderPinDots = (currentPin: string) => (
    <div className="flex gap-2 justify-center">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors",
            i < currentPin.length
              ? "bg-opay-green border-opay-green text-white"
              : "border-slate-200 bg-[#F8F9FA]"
          )}
        >
          {i < currentPin.length ? (
            <div className="w-2 h-2 rounded-full bg-current" />
          ) : null}
        </div>
      ))}
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F9FA]">
      <div className={cn("app-container w-full p-4")}>
        <div className="mb-8 flex flex-col items-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-opay-green text-white">
            <Lock size={24} />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate">
            {step === "success" ? "PIN Set" : step === "confirm" ? "Confirm PIN" : "Set Transaction PIN"}
          </h1>
          <p className="mt-1 text-sm text-slate-600 text-center">
            {step === "success"
              ? "Your transaction PIN is ready. You can now send money and pay bills securely."
              : step === "confirm"
                ? "Enter your 4-digit PIN again to confirm"
                : "Create a 4-digit PIN to secure your wallet transactions"}
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm p-6">
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-red-700 text-sm">
              <AlertCircle size={18} /> {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <p className="mb-4 text-sm font-medium text-slate">
                Enter your 4-digit transaction PIN
              </p>
              {renderPinDots(pin)}
              <input
                type="text"
                maxLength={4}
                value={pin}
                onChange={handleDigitChange}
                className="absolute inset-0 w-full h-full opacity-0 focus:outline-none caret-transparent"
                autoComplete="off"
                inputMode="numeric"
              />
              <p className="mt-3 text-xs text-slate-400 text-center">
                This PIN is required before any money leaves your wallet
              </p>
            </div>

            {step === "enter" && (
              <button
                type="button"
                disabled={pin.length !== 4}
                onClick={handleSubmit}
                className={cn(
                  "w-full flex items-center justify-center gap-2 px-4 py-4 rounded-2xl font-semibold text-white transition-colors disabled:opacity-60",
                  pin.length !== 4
                    ? "bg-slate-400"
                    : "bg-opay-green hover:bg-opay-green-dark shadow-lg shadow-opay-green/25"
                )}
              >
                Continue <span style={{ fontWeight: "bold" }}>›</span>
              </button>
            )}

            {step === "confirm" && (
              <button
                type="submit"
                disabled={loading}
                className={cn(
                  "w-full flex items-center justify-center gap-2 px-4 py-4 rounded-2xl font-semibold text-white transition-colors disabled:opacity-60",
                  loading ? "bg-slate-400" : "bg-opay-green hover:bg-opay-green-dark shadow-lg shadow-opay-green/25"
                )}
              >
                {loading ? (
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  "Set PIN"
                )}
              </button>
            )}

            {step === "success" && (
              <div className="text-center space-y-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-opay-green-light text-opay-green">
                  <CheckCircle size={32} />
                </div>
                <h2 className="text-xl font-bold text-slate">PIN Set Successfully</h2>
                <button
                  onClick={() => {
                    router.push("/");
                    router.refresh();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-opay-green text-white rounded-2xl font-semibold hover:bg-opay-green-dark transition-colors"
                >
                  Go to Wallet <span style={{ fontWeight: "bold" }}>›</span>
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}