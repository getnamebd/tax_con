"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Settings,
  LogOut,
  Menu,
  X,
  Database,
  ListChecks,
} from "lucide-react";

import { getProfile, logoutUser, type AuthUser } from "@/src/services/authService";
import {
  startAutoTokenRefresh,
  stopAutoTokenRefresh,
} from "@/src/lib/apiConfig";

const navItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Services", href: "/admin/services", icon: ListChecks },
  { label: "Callbacks", href: "/admin/callbacks", icon: FileText },
  { label: "Meta Data", href: "/admin/meta-data", icon: Database },
  { label: "Sliders", href: "/admin/sliders", icon: Briefcase },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

function getInitials(name?: string, email?: string) {
  const source = (name || email || "AD").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function AdminShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [adminUser, setAdminUser] = useState<AuthUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      try {
        const profile = await getProfile();
        if (!active) return;
        setAdminUser(profile);
        startAutoTokenRefresh();
      } catch {
        if (!active) return;
        stopAutoTokenRefresh();
        router.replace("/admin/");
      } finally {
        if (active) {
          setAuthChecking(false);
        }
      }
    };

    verifySession();

    return () => {
      active = false;
      stopAutoTokenRefresh();
    };
  }, [router]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logoutUser();
    } finally {
      stopAutoTokenRefresh();
      setAdminUser(null);
      router.replace("/admin/");
      setLoggingOut(false);
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="w-full max-w-xs rounded-xl border border-slate-200 bg-white px-6 py-8 shadow-sm flex flex-col items-center text-center">
          <div className="relative flex h-12 w-12 items-center justify-center mb-4">
            <span className="absolute inset-0 rounded-full border-2 border-slate-200" />
            <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#0F172A] animate-spin" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#0F172A] animate-pulse" />
          </div>

          <h2 className="text-sm font-semibold text-slate-900 tracking-tight">
            Verifying Session
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Securing your admin workspace...
          </p>

          <div className="mt-5 w-full h-1 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full w-1/2 rounded-full bg-[#0F172A] animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  const displayName = adminUser?.name || "Admin";
  const displayEmail = adminUser?.email || "admin@test.com";
  const initials = getInitials(adminUser?.name, adminUser?.email);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 bg-[#0F172A] text-slate-200 flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md bg-white text-[#0F172A] font-black text-sm flex items-center justify-center">
              FS
            </div>
            <div className="leading-tight">
              <div className="text-sm font-bold text-white tracking-tight">
                firstserve Global
              </div>
              <div className="text-[11px] text-slate-400">Admin Console</div>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-slate-800">
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-60 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {loggingOut ? "Signing Out..." : "Sign Out"}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 -ml-1.5 rounded-md text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right hidden sm:block leading-tight">
              <div className="text-xs font-semibold text-slate-800">
                {displayName}
              </div>
              <div className="text-[11px] text-slate-500">{displayEmail}</div>
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center">
              {initials}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}