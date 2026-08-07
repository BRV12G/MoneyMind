"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Wallet2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./navigation";
import { useLayout } from "./layout-provider";

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { collapsed } = useLayout();

  return (
    <aside
      className={cn(
        "hidden lg:flex lg:flex-col shrink-0 border-r border-border bg-card h-screen sticky top-0 transition-all duration-300",
        collapsed ? "w-16" : "w-64",
      )}
    >
      <div
        className={cn(
          "h-16 border-b border-border flex items-center",
          collapsed ? "justify-center" : "gap-2 px-6",
        )}
      >
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <Wallet2 className="w-4 h-4 text-primary-foreground" />
        </div>

        {!collapsed && (
          <span className="font-display font-semibold">Money Mind</span>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center rounded-lg text-sm font-medium transition-colors",
                collapsed ? "justify-center px-0 py-3" : "gap-3 px-3 py-2.5",
                active
                  ? "bg-primary-50 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />

              {!collapsed && item.label}
            </Link>
          );
        })}
      </nav>

      <div className={cn("border-t border-border", collapsed ? "p-2" : "p-4")}>
        <Link
          href="/profile"
          title={collapsed ? "Profile" : undefined}
          className={cn(
            "rounded-lg transition-colors mb-3",
            collapsed
              ? "flex justify-center p-2"
              : "flex items-center gap-3 px-2 py-2",
            pathname === "/profile"
              ? "bg-primary-50 text-primary"
              : "hover:bg-muted",
          )}
        >
          <div className="w-9 h-9 rounded-full bg-secondary/20 text-secondary flex items-center justify-center font-semibold text-sm">
            {user?.name?.[0]?.toUpperCase() ?? "?"}
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>

              <p className="text-xs text-muted-foreground truncate">
                View profile
              </p>
            </div>
          )}
        </Link>
        <button
          onClick={logout}
          title={collapsed ? "Logout" : undefined}
          className={cn(
            "w-full rounded-lg transition-colors",
            collapsed
              ? "flex justify-center p-2"
              : "flex items-center gap-2 px-3 py-2",
            "text-muted-foreground hover:text-destructive hover:bg-muted",
          )}
        >
          <LogOut className="w-4 h-4" />

          {!collapsed && "Log out"}
        </button>
      </div>
    </aside>
  );
}
