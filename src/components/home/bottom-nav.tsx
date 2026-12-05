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
  { icon: Wallet, label: "Finance", href: "/finance" },
  { icon: CreditCard, label: "Cards", href: "/cards" },
  { icon: User, label: "Me", href: "/me" },
];

function NavItemButton({ icon: Icon, label, href, isActive }: { icon: React.ElementType; label: string; href: string; isActive: boolean }) {
  return (
    <a
      href={href}
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-1 px-2 py-3 text-xs font-medium transition-colors",
        isActive ? "text-opay-green" : "text-slate-500 hover:text-opay-green"
      )}
    >
      <div className="relative h-5 w-5">
        <Icon size={20} strokeWidth={2} />
        {label === "Finance" && (
          <span className="absolute top-0 right-0 h-4 min-w-4 rounded-full bg-red-500 text-[9px] font-bold text-white flex items-center justify-center border border-white shadow-xs">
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
      <div className="flex items-center justify-around px-4 py-3.5 pb-6 bg-white/80 backdrop-blur-md border-t border-slate-100 rounded-t-3xl shadow-lg shadow-slate/10">
        {NAV_ITEMS.map((item) => (
          <NavItemButton
            key={item.label}
            icon={item.icon}
            label={item.label}
            href={item.href}
            isActive={pathname === item.href}
          />
        ))}
      </div>
    </nav>
  );
}