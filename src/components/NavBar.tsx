/**
 * src/components/NavBar.tsx
 * Minimal sticky top navigation: 3 tabs (Simulator / Science / Report) + theme toggle.
 */

import { Link, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { Sun, Moon, FlaskConical, FlaskRound, FileText } from "lucide-react";
import { cn } from "../lib/utils";

const NAV_TABS = [
  { path: "/", label: "Simulator", icon: FlaskConical },
  { path: "/science", label: "Science", icon: FlaskRound },
  { path: "/report", label: "Report", icon: FileText },
] as const;

export function NavBar() {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  return (
    <nav className="nav-bar" role="navigation" aria-label="Main navigation">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Title */}
        <Link
          to="/"
          className="flex items-center gap-2 shrink-0 text-zinc-950 dark:text-zinc-50"
          aria-label="P2P Digital Twin home"
        >
          <FlaskConical className="w-5 h-5" aria-hidden="true" />
          <span className="text-sm font-semibold tracking-tight hidden sm:block">
            P2P Digital Twin
          </span>
        </Link>

        {/* Tabs */}
        <div className="flex items-center gap-1 flex-1 justify-center sm:justify-start">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = location.pathname === tab.path;
            return (
              <Link
                key={tab.path}
                to={tab.path}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors",
                  isActive
                    ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                )}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">{tab.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          title={theme === "dark" ? "Light mode" : "Dark mode"}
        >
          {theme === "dark" ? (
            <Sun className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Moon className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>
    </nav>
  );
}
