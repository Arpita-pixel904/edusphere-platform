"use client";

import React from "react";
import { Users, CheckSquare, TrendingUp, ShieldCheck } from "lucide-react";
import { Course, AssignmentSubmission } from "@/types/lms";

interface AdminReportingProps {
  courses: Course[];
  submissions: AssignmentSubmission[];
}

export default function AdminReporting({ courses, submissions }: AdminReportingProps) {
  const totalEnrolled = courses.reduce((sum, c) => sum + c.enrolledCount, 0);
  const avgCompletion = Math.round(
    courses.reduce((sum, c) => sum + c.completionRate, 0) / Math.max(courses.length, 1)
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Total Enrollments</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{totalEnrolled}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Avg Completion Rate</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-600 mt-2">{avgCompletion}%</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Deliverables Logged</span>
            <CheckSquare className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{submissions.length}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">AI Grounding SLA</span>
            <ShieldCheck className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">99.4%</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <h2 className="text-lg font-bold text-slate-900 mb-4">
          Enterprise Course Performance & Completion Matrix
        </h2>
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <th className="py-3 px-3">Course Title</th>
              <th className="py-3 px-3">Instructor</th>
              <th className="py-3 px-3">Category</th>
              <th className="py-3 px-3">Enrolled</th>
              <th className="py-3 px-3">Completion</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {courses.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="py-3 px-3 font-semibold text-slate-900">{c.title}</td>
                <td className="py-3 px-3 text-slate-600">{c.instructor}</td>
                <td className="py-3 px-3 text-slate-600">{c.category}</td>
                <td className="py-3 px-3 font-medium">{c.enrolledCount}</td>
                <td className="py-3 px-3">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                    {c.completionRate}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}