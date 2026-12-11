"use client";

import React from "react";
import { BookOpen, Sparkles, GraduationCap, PenTool, BarChart3 } from "lucide-react";
import { UserRole } from "@/types/lms";

interface NavbarProps {
  activeRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  onToggleAi: () => void;
  aiOpen: boolean;
}

export default function Navbar({
  activeRole,
  onRoleChange,
  onToggleAi,
  aiOpen
}: NavbarProps) {
  const roles: { id: UserRole; label: string; icon: React.ReactNode }[] = [
    { id: "learner", label: "Learner Portal", icon: <GraduationCap className="w-4 h-4" /> },
    { id: "instructor", label: "Course Builder", icon: <PenTool className="w-4 h-4" /> },
    { id: "admin", label: "Admin Analytics", icon: <BarChart3 className="w-4 h-4" /> }
  ];

  return (
    <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-600 rounded-lg">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight">EduSphere</span>
            <span className="hidden sm:inline-block ml-2 text-xs px-2 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700">
              LMS & Assessment Cloud
            </span>
          </div>
        </div>

        <nav className="flex items-center gap-1 bg-slate-800/80 p-1 rounded-xl border border-slate-700">
          {roles.map((r) => (
            <button
              key={r.id}
              onClick={() => onRoleChange(r.id)}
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
    </header>
  );
}