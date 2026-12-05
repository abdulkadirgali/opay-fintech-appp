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
        <div className="h-10 w-10 rounded-full bg-opay-green-light flex items-center justify-center text-opay-green font-bold text-lg shadow-sm shadow-opay-green/20">
          {firstName.charAt(0).toUpperCase()}
        </div>
        <div className="flex flex-col">
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-bold text-slate">Hi, {firstName}</span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#F59E0B] text-[10px] font-bold text-white shadow-xs">
              Tier 3
            </span>
          </div>
          <span className="text-xs text-slate-500">Verified · Tier 3</span>
        </div>
      </div>

      <div className="flex items-center gap-5">
        <button className="p-2 rounded-xl bg-[#F8F9FA] text-slate-600 hover:bg-opay-green-light hover:text-opay-green transition-colors">
          <Headset size={20} />
        </button>
        <button className="p-2 rounded-xl bg-[#F8F9FA] text-slate-600 hover:bg-opay-green-light hover:text-opay-green transition-colors">
          <QrCode size={20} />
        </button>
        <button className="relative p-2 rounded-xl bg-[#F8F9FA] text-slate-600 hover:bg-opay-green-light hover:text-opay-green transition-colors">
          <Bell size={20} />
          <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500 border-2 border-white"></span>
        </button>
      </div>
    </div>
  );
}