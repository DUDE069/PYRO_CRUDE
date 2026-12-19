/**
 * src/components/Layout.tsx
 * Minimalist shell: NavBar → main content → single permanent IntegrityBar.
 */

import type { ReactNode } from "react";
import { Outlet } from "react-router-dom";
import { NavBar } from "./NavBar";
import { IntegrityBar } from "./IntegrityBar";

export function Layout({ children }: { children?: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-24 sm:pb-14">
        {children ?? <Outlet />}
      </main>
      <IntegrityBar />
    </div>
  );
}
