"use client";

import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function PromoBanner() {
  return (
    <div className="w-full px-4 mb-4">
      <div className="relative rounded-[20px] p-4 bg-gradient-to-r from-[#00D180] to-[#00B875] text-white overflow-hidden shadow-lg shadow-[#00D180]/25">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <svg width="100" height="100" fill="none" stroke="white" strokeWidth="2" opacity="0.3">
            <circle cx="50" cy="50" r="40" />
          </svg>
        </div>
        <div className="relative z-10 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold opacity-80 uppercase tracking-wider">Cashback Offer</span>
          </div>
          <h3 className="text-lg font-bold leading-snug">Get up to ₦1,000 bonus when you invite friends!</h3>
          <button className="w-fit px-4 py-2 bg-white text-[#00B875] font-bold rounded-full text-sm hover:bg-[#00D180]/10 transition-colors flex items-center gap-1.5">
            Go <ArrowRight size={14} strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}