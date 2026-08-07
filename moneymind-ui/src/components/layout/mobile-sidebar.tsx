"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Wallet2,
  LogOut,
} from "lucide-react";

import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet";

import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

import { NAV_ITEMS } from "./navigation";
import { useLayout } from "./layout-provider";

export function MobileSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const {
    mobileOpen,
    closeMobileSidebar,
  } = useLayout();

  return (
    <Sheet
      open={mobileOpen}
      onOpenChange={closeMobileSidebar}
    >
      <SheetContent
        side="left"
        className="w-72 p-0 flex flex-col"
      >
        <div className="h-16 border-b border-border flex items-center gap-2 px-6">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Wallet2 className="w-4 h-4 text-primary-foreground" />
            </div>

            <span className="font-display font-semibold">
                Money Mind
            </span>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMobileSidebar}
                className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    pathname === item.href
                        ? "bg-primary-50 text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-border p-4">
            <Link
                href="/profile"
                onClick={closeMobileSidebar}
                className={cn(
                "flex items-center gap-3 px-2 py-2 rounded-lg mb-3 transition-colors",
                pathname === "/profile"
                    ? "bg-primary-50 text-primary"
                    : "hover:bg-muted"
                )}
            >
                <div className="w-9 h-9 rounded-full bg-secondary/20 text-secondary flex items-center justify-center font-semibold text-sm">
                {user?.name?.[0]?.toUpperCase() ?? "?"}
                </div>

                <div className="min-w-0">
                <p className="text-sm font-medium truncate">
                    {user?.name}
                </p>

                <p className="text-xs text-muted-foreground truncate">
                    View profile
                </p>
                </div>
            </Link>

            <button
                onClick={() => {
                closeMobileSidebar();
                logout();
                }}
                className="
                w-full
                flex
                items-center
                gap-2
                px-3
                py-2
                rounded-lg
                text-muted-foreground
                hover:text-destructive
                hover:bg-muted
                transition-colors
                "
            >
                <LogOut className="w-4 h-4" />

                Log out
            </button>
            </div>
      </SheetContent>
    </Sheet>
  );
}
