"use client";

import { useState, useCallback } from "react";
import { Lock, X, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface PinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerify: (pin: string) => Promise<void>;
  isVerifying?: boolean;
  title?: string;
  subtitle?: string;
}

export function PinModal({
  isOpen,
  onClose,
  onVerify,
  isVerifying = false,
  title = "Enter Transaction PIN",
  subtitle = "Your 4-digit PIN is required to complete this transaction",
}: PinModalProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const handleDigit = useCallback((digit: string) => {
    setError("");
    if (pin.length < 4) {
      setPin(pin + digit);
    }
  }, [pin]);

  const handleDelete = useCallback(() => {
    setError("");
    setPin(pin.slice(0, -1));
  }, [pin]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) {
      setError("PIN must be 4 digits");
      return;
    }
    try {
      await onVerify(pin);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Invalid PIN");
      setPin("");
    }
  }, [onVerify, pin]);

  const handleAutoFill = useCallback((val: string) => {
    const digits = val.replace(/\D/g, "").slice(0, 4);
    setPin(digits);
    setError("");
    if (digits.length === 4) {
      handleSubmit({ preventDefault: () => {} } as React.FormEvent);
    }
  }, [handleSubmit]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center pb-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="w-full max-w-[480px] bg-[#171A19] rounded-t-[24px] shadow-2xl mb-4 animate-in slide-in-from-bottom duration-300 border border-white/10">
        <div className="p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-bold text-[#FFFFFF]">{title}</h2>
            <button onClick={onClose} className="p-2 text-[#8E9693] hover:text-[#FFFFFF]">
              <X size={20} />
            </button>
          </div>
          <p className="text-sm text-[#8E9693] mb-6">{subtitle}</p>

          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-red-700 text-sm">
              <AlertCircle size={18} /> {error}
            </div>
          )}

          {/* PIN input boxes */}
          <div className="flex gap-3 justify-center mb-8">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center border-2 transition-all",
                  i < pin.length
                    ? "bg-opay-green border-opay-green text-white"
                    : "border-slate-200 bg-[#F8F9FA]"
                )}
              >
                {i < pin.length ? (
                  <div className="w-2 h-2 rounded-full bg-current" />
                ) : null}
              </div>
            ))}
          </div>

          {/* Hidden input for keyboard */}
          <input
            type="text"
            maxLength={4}
            value={pin}
            onChange={(e) => handleAutoFill(e.target.value)}
            className="absolute inset-0 w-full h-full opacity-0 focus:outline-none caret-transparent"
            autoComplete="off"
            inputMode="numeric"
          />

          {/* Numeric keypad */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
              <button
                key={num}
                onClick={() => handleDigit(num)}
                className="h-14 rounded-2xl bg-[#F8F9FA] border border-slate-100 text-xl font-semibold text-slate hover:bg-opay-green-light hover:text-opay-green active:scale-95 transition-all"
              >
                {num}
              </button>
            ))}
            <div className="h-14 rounded-2xl bg-[#F8F9FA] border border-slate-100" />
            <button
              onClick={() => handleDigit("0")}
              className="h-14 rounded-2xl bg-[#F8F9FA] border border-slate-100 text-xl font-semibold text-slate hover:bg-opay-green-light hover:text-opay-green active:scale-95 transition-all"
            >
              0
            </button>
            <div className="h-14 rounded-2xl bg-[#F8F9FA] border border-slate-100" />
            <button
              onClick={handleDelete}
              className="h-14 rounded-2xl bg-[#F8F9FA] border border-slate-100 text-xl font-semibold text-slate flex items-center justify-center hover:bg-red-50 hover:text-red-600 active:scale-95 transition-all"
            >
              <X size={20} />
            </button>
          </div>

          <button
            onClick={handleSubmit}
            disabled={pin.length !== 4 || isVerifying}
            className={cn(
              "w-full flex items-center justify-center gap-2 px-4 py-4 rounded-2xl font-semibold text-white transition-colors disabled:opacity-60",
              pin.length !== 4 || isVerifying
                ? "bg-slate-400"
                : "bg-opay-green hover:bg-opay-green-dark shadow-lg shadow-opay-green/25"
            )}
          >
            {isVerifying ? (
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <>
                <Lock size={18} /> Confirm
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}