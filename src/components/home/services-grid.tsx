"use client";

import { Phone, Wifi, Dice2, Tv, Shield, CreditCard, Share2, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

interface ServiceItem {
  icon: React.ElementType;
  label: string;
  color: string;
  badge?: string;
  onClick?: () => void;
}

const SERVICES: ServiceItem[] = [
  { icon: Phone, label: "Airtime", color: "bg-[#10382B] text-[#00D180]", badge: "Hot" },
  { icon: Wifi, label: "Data", color: "bg-[#10382B] text-[#00D180]", badge: "Up to 6% Cashback" },
  { icon: Dice2, label: "Betting", color: "bg-[#10382B] text-[#00D180]", badge: "Hot" },
  { icon: Tv, label: "Electricity", color: "bg-[#10382B] text-[#00D180]" },
  { icon: Shield, label: "OWealth", color: "bg-[#10382B] text-[#00D180]", badge: "15% p.a." },
  { icon: CreditCard, label: "Loan Center", color: "bg-[#10382B] text-[#00D180]", badge: "Instant" },
  { icon: Share2, label: "Invitation", color: "bg-[#10382B] text-[#00D180]", badge: "Cashback" },
  { icon: MoreHorizontal, label: "More", color: "bg-[#10382B] text-[#8E9693]" },
];

function ServiceButton({ icon: Icon, label, color, badge, onClick }: ServiceItem) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center gap-2 p-3 rounded-xl bg-[#171A19] border border-white/5 hover:bg-[#00D180]/10 transition-colors active:scale-95 min-w-[72px]"
      )}
    >
      <div className="relative h-10 w-10 flex items-center justify-center rounded-xl text-white shadow-sm">
        <div className={`absolute inset-0 ${color} rounded-xl flex items-center justify-center`}>
          <Icon size={18} strokeWidth={2} />
        </div>
        {badge && (
          <span className="absolute -top-1 -right-1 h-5 min-w-[48px] rounded-full bg-[#EF4444] text-[9px] font-bold text-white flex items-center justify-center px-1.5 border border-white shadow-xs">
            {badge}
          </span>
        )}
      </div>
      <span className="text-xs font-medium text-[#FFFFFF] leading-none">{label}</span>
    </button>
  );
}

interface ServicesGridProps {
  onAirtimeData?: () => void;
}

export function ServicesGrid({ onAirtimeData }: ServicesGridProps = {}) {
  return (
    <div className="w-full px-4 mb-4">
      <div className="bg-[#171A19] rounded-[20px] shadow-sm border border-white/5 p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-bold text-[#FFFFFF]">Services</span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {SERVICES.map((svc, i) => (
            <ServiceButton
              key={i}
              {...svc}
              onClick={
                (svc.label === "Airtime" || svc.label === "Data") && onAirtimeData
                  ? onAirtimeData
                  : undefined
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}