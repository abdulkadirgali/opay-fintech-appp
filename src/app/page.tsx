"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/home/header";
import { WalletCard } from "@/components/home/wallet-card";
import { QuickTransfer } from "@/components/home/quick-transfer";
import { ServicesGrid } from "@/components/home/services-grid";
import { PromoBanner } from "@/components/home/promo-banner";
import { RecentTransactions } from "@/components/home/recent-transactions";
import { BottomNav } from "@/components/home/bottom-nav";
import { PinModal } from "@/components/home/pin-modal";
import { AddMoney } from "@/components/home/add-money";
import { TransferOPay } from "@/components/home/transfer-opay";
import { TransferBank } from "@/components/home/transfer-bank";
import { AirtimeData } from "@/components/home/airtime-data";
import { TransactionReceipt } from "@/components/home/transaction-receipt";

export default function HomePage() {
  const router = useRouter();
  const [balance, setBalance] = useState(0);
  const [accountNumber, setAccountNumber] = useState("");
  const [firstName, setFirstName] = useState("");

  // Modal state
  const [openAction, setOpenAction] = useState<"add-money" | "transfer-opay" | "transfer-bank" | "airtime-data" | null>(null);
  const [openPin, setOpenPin] = useState(false);
  const [openReceipt, setOpenReceipt] = useState(false);
  const [pinVerifying, setPinVerifying] = useState(false);
  const [receiptTx, setReceiptTx] = useState<{ id?: string; reference: string; type: string; category: string; amount: number; status: string; description?: string | null; counterpartyName?: string | null; counterpartyAccount?: string | null; counterpartyPhone?: string | null; createdAt: Date } | undefined>(undefined);

  useEffect(() => {
    const init = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (!res.ok) {
          router.push("/auth/login");
          router.refresh();
          return;
        }
        const data = await res.json();
        setFirstName(data.user.fullName?.split(" ")[0] || "User");
        setAccountNumber(data.user.accountNumber);
        setBalance(Number(data.wallet?.balance || 0));
      } catch {
        router.push("/auth/login");
      }
    };
    init();
  }, [router]);

  const handlePinVerify = useCallback(async (pin: string) => {
    setPinVerifying(true);
    const res = await fetch("/api/auth/verify-pin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Invalid PIN");
    }
    setPinVerifying(false);
    setOpenPin(false);
  }, []);

  const handleAddMoneySuccess = (newBalance: number) => {
    setBalance(newBalance);
    setOpenReceipt(false);
  };

  const handleTransferOPaySuccess = (newBalance: number) => {
    setBalance(newBalance);
    setOpenReceipt(false);
  };

  const handleTransferBankSuccess = (newBalance: number) => {
    setBalance(newBalance);
    setOpenReceipt(false);
  };

  const handleAirtimeDataSuccess = (newBalance: number) => {
    setBalance(newBalance);
    setOpenReceipt(false);
  };

  return (
    <div className="app-container">
      <Header firstName={firstName} />

      <WalletCard
        firstName={firstName}
        accountNumber={accountNumber}
        balance={balance}
        onAddMoney={() => setOpenAction("add-money")}
      />

      <QuickTransfer
        onTransferOPay={() => setOpenAction("transfer-opay")}
        onTransferBank={() => setOpenAction("transfer-bank")}
      />

      <ServicesGrid onAirtimeData={() => setOpenAction("airtime-data")} />

      <PromoBanner />

      <RecentTransactions transactions={[]} />

      <div className="w-full px-4 mb-24">
        <div className="bg-[#171A19] rounded-[20px] shadow-sm border border-white/5 p-5">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold text-[#FFFFFF]">Complete Tasks, Earn Cash!</span>
            <span className="text-[#00D180]">🎁</span>
          </div>
          <div className="bg-[#202423] rounded-[16px] p-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-[#0B0D0C] flex items-center justify-center text-[#8E9693]">
                👤
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-[#FFFFFF]">Targets</p>
                <p className="text-xs text-[#8E9693]">Create Target and deposit to get a ₦100 cash reward.</p>
              </div>
              <button className="px-3 py-1.5 rounded-full text-xs font-bold text-[#FFFFFF] bg-[#00D180] hover:bg-[#00B875]">
                Go
              </button>
            </div>
          </div>
          <div className="flex items-center gap-3 px-4 py-3 rounded-[16px] bg-[#10382B] border border-[#00D180]/30">
            <span className="text-xs font-bold text-[#FFFFFF]">₦99 Airtime Voucher Unlocked!</span>
            <span className="text-[10px] text-[#8E9693]">Use it and unlock more amazing rewards!</span>
          </div>
        </div>
      </div>

      <BottomNav />

      {/* Modals */}
      {openAction === "add-money" && (
        <AddMoney
          accountNumber={accountNumber}
          balance={balance}
          onSuccess={(newBal) => {
            setBalance(newBal);
            setOpenAction(null);
            setOpenReceipt(true);
            setReceiptTx({
              reference: "DEP-" + Date.now(),
              type: "CREDIT",
              category: "ADD_MONEY",
              amount: 0,
              status: "COMPLETED",
              description: "Add Money",
              createdAt: new Date(),
            });
          }}
        />
      )}

      {openAction === "transfer-opay" && (
        <TransferOPay
          onSuccess={(newBal) => {
            setBalance(newBal);
            setOpenAction(null);
            setOpenReceipt(true);
          }}
        />
      )}

      {openAction === "transfer-bank" && (
        <TransferBank
          onSuccess={(newBal) => {
            setBalance(newBal);
            setOpenAction(null);
            setOpenReceipt(true);
          }}
        />
      )}

      {openAction === "airtime-data" && (
        <AirtimeData
          onSuccess={(newBal) => {
            setBalance(newBal);
            setOpenAction(null);
            setOpenReceipt(true);
          }}
        />
      )}

      <PinModal
        isOpen={openPin}
        onClose={() => setOpenPin(false)}
        onVerify={handlePinVerify}
        isVerifying={pinVerifying}
      />

      <TransactionReceipt
        isOpen={openReceipt}
        onClose={() => setOpenReceipt(false)}
        transaction={receiptTx}
      />
    </div>
  );
}
