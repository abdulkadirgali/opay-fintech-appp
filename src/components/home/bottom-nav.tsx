"use client";

import { usePathname } from "next/navigation";
import { Home, Gift, Wallet, CreditCard, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  icon: React.ElementType;
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { icon: Home, label: "Home", href: "/" },
  { icon: Gift, label: "Rewards", href: "/rewards" },
  { icon: Wallet, label: "Wealth", href: "/wealth" },
  { icon: CreditCard, label: "Cards", href: "/cards" },
  { icon: User, label: "Me", href: "/me" },
];

function NavItemButton({ icon: Icon, label, href, isActive }: { icon: React.ElementType; label: string; href: string; isActive: boolean }) {
  return (
    <a
      href={href}
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-1 px-2 py-3 text-xs font-medium transition-colors",
        isActive ? "text-[#00D180]" : "text-[#8E9693] hover:text-[#00D180]"
      )}
    >
      <div className="relative h-5 w-5">
        <Icon size={20} strokeWidth={2} />
        {label === "Wealth" && (
          <span className="absolute top-0 right-0 h-4 min-w-4 rounded-full bg-[#EF4444] text-[9px] font-bold text-white flex items-center justify-center border border-[#0B0D0C] shadow-xs">
            15%
          </span>
        )}
      </div>
      <span className={cn(
        isActive ? "font-bold tracking-tight" : "font-normal"
      )}>{label}</span>
    </a>
  );
}

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 z-50 w-full max-w-[480px]">
      <div className="flex items-center justify-around px-4 py-3.5 pb-6 bg-[#121413]/80 backdrop-blur-md border-t border-white/10 rounded-t-[24px] shadow-lg shadow-black/20">
        {NAV_ITEMS.map((item) => (
          <NavItemButton
            key={item.label}
            icon={item.icon}
            label={item.label}
            href={item.href}
            isActive={pathname === item.href || (item.label === "Wealth" && pathname === "/finance")}
          />
        ))}
      </div>
    </nav>
  );
}