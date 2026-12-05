"use client";

import { Headset, QrCode, Bell } from "lucide-react";
import { cn } from "@/lib/utils";

interface HeaderProps {
  firstName: string;
}

export function Header({ firstName }: HeaderProps) {
  return (
    <div className="w-full px-4 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-[#00D180]/20 flex items-center justify-center text-[#00D180] font-bold text-lg shadow-sm shadow-[#00D180]/20">
          {firstName.charAt(0).toUpperCase()}
        </div>
        <div className="flex flex-col">
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-bold text-[#FFFFFF]">Hi, {firstName.toUpperCase()}</span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#D97706] text-[10px] font-bold text-white shadow-xs">
              3
            </span>
          </div>
          <span className="text-xs text-[#8E9693]">Verified · Tier 3</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 rounded-xl bg-[#171A19] text-[#FFFFFF]/70 hover:bg-[#00D180]/20 hover:text-[#00D180] transition-colors">
          <Headset size={20} />
          <span className="absolute top-1 right-0 h-5 min-w-[36px] rounded-full bg-[#EF4444] text-[9px] font-bold text-white flex items-center justify-center border border-white shadow-xs">
            HELP
          </span>
        </button>
        <button className="p-2 rounded-xl bg-[#171A19] text-[#FFFFFF]/70 hover:bg-[#00D180]/20 hover:text-[#00D180] transition-colors">
          <QrCode size={20} />
        </button>
        <button className="relative p-2 rounded-xl bg-[#171A19] text-[#FFFFFF]/70 hover:bg-[#00D180]/20 hover:text-[#00D180] transition-colors">
          <Bell size={20} />
          <span className="absolute top-1 right-1 h-5 w-5 rounded-full bg-[#EF4444] text-[9px] font-bold text-white flex items-center justify-center border border-white shadow-xs">
            99+
          </span>
        </button>
      </div>
    </div>
  );
}