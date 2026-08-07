"use client";

import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import { useLayout } from "./layout-provider";

export function Header() {
  const {
    collapsed,
    toggleSidebar,
    openMobileSidebar,
  } = useLayout();

  return (
    <header className="sticky top-0 z-30 bg-background border-b h-16 flex items-center px-4">
      <button
        onClick={openMobileSidebar}
        className="lg:hidden"
      >
        <Menu className="w-5 h-5" />
      </button>

      <button
        onClick={toggleSidebar}
        className="hidden lg:flex"
      >
        {collapsed ? (
          <PanelLeftOpen className="w-5 h-5" />
        ) : (
          <PanelLeftClose className="w-5 h-5" />
        )}
      </button>
    </header>
  );
}
