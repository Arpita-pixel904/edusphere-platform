"use client";

import React from "react";
import {
  BookOpen,
  Sparkles,
  GraduationCap,
  PenTool,
  BarChart3,
  Wifi,
  WifiOff,
  ShieldCheck
} from "lucide-react";
import { UserRole } from "@/types/lms";
import { AuthSession } from "@/lib/apiClient";

interface NavbarProps {
  activeRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  onToggleAi: () => void;
  aiOpen: boolean;
  backendOnline: boolean;
  session: AuthSession | null;
  onQuickLogin: (role: UserRole) => void;
}

export default function Navbar({
  activeRole,
  onRoleChange,
  onToggleAi,
  aiOpen,
  backendOnline,
  session,
  onQuickLogin
}: NavbarProps) {
  const roles: { id: UserRole; label: string; icon: React.ReactNode }[] = [
    { id: "learner", label: "Learner Portal", icon: <GraduationCap className="w-4 h-4" /> },
    { id: "instructor", label: "Course Builder", icon: <PenTool className="w-4 h-4" /> },
    { id: "admin", label: "Admin Analytics", icon: <BarChart3 className="w-4 h-4" /> }
  ];

  const handleSelectRole = (role: UserRole) => {
    onRoleChange(role);
    onQuickLogin(role);
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-600 rounded-lg">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight">EduSphere</span>
            <span
              className={`hidden md:inline-flex items-center gap-1 ml-2 text-[11px] px-2 py-0.5 rounded border ${
                backendOnline
                  ? "bg-emerald-950/80 text-emerald-300 border-emerald-700"
                  : "bg-amber-950/80 text-amber-300 border-amber-700"
              }`}
            >
              {backendOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              {backendOnline ? "API Connected" : "Offline Fallback"}
            </span>
          </div>
        </div>

        <nav className="flex items-center gap-1 bg-slate-800/80 p-1 rounded-xl border border-slate-700">
          {roles.map((r) => (
            <button
              key={r.id}
              onClick={() => handleSelectRole(r.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition ${
                activeRole === r.id
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-300 hover:text-white hover:bg-slate-700/60"
              }`}
            >
              {r.icon}
              <span>{r.label}</span>
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {session && (
            <span className="hidden lg:inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 border border-slate-700">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              {session.user.name}
            </span>
          )}
          <button
            onClick={onToggleAi}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition border ${
              aiOpen
                ? "bg-amber-500 text-slate-950 border-amber-400"
                : "bg-slate-800 text-amber-300 border-slate-700 hover:bg-slate-700"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Study Copilot</span>
          </button>
        </div>
      </div>
    </header>
  );
}