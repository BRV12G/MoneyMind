"use client";

import {
  createContext,
  useContext,
  useState,
} from "react";

type LayoutContextType = {
  collapsed: boolean;
  mobileOpen: boolean;
  toggleSidebar: () => void;
  openMobileSidebar: () => void;
  closeMobileSidebar: () => void;
};

const LayoutContext =
  createContext<LayoutContextType | null>(null);

export function LayoutProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] =
    useState(false);

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const toggleSidebar = () =>
    setCollapsed((prev) => !prev);

  const openMobileSidebar = () =>
    setMobileOpen(true);

  const closeMobileSidebar = () =>
    setMobileOpen(false);

  return (
    <LayoutContext.Provider
      value={{
        collapsed,
        mobileOpen,
        toggleSidebar,
        openMobileSidebar,
        closeMobileSidebar,
      }}
    >
      {children}
    </LayoutContext.Provider>
  );
}

export function useLayout() {
  const context =
    useContext(LayoutContext);

  if (!context) {
    throw new Error(
      "useLayout must be used inside LayoutProvider"
    );
  }

  return context;
}
