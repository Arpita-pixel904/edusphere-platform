"use client";

import React, { useState } from "react";
import {
  PlayCircle,
  CheckCircle2,
  Award,
  FileUp,
  Search,
  Sparkles,
  Clock
} from "lucide-react";
import { Course, Lesson, AssignmentSubmission } from "@/types/lms";

interface LearnerWorkspaceProps {
  courses: Course[];
  selectedCourse: Course;
  selectedLesson: Lesson;
  onSelectCourse: (course: Course) => void;
  onSelectLesson: (lesson: Lesson) => void;
  submissions: AssignmentSubmission[];
  onAddSubmission: (sub: AssignmentSubmission) => void;
  onAskAiAboutLesson: (prompt: string) => void;
}

export default function LearnerWorkspace({
  courses,
  selectedCourse,
  selectedLesson,
  onSelectCourse,
  onSelectLesson,
  submissions,
  onAddSubmission,
  onAskAiAboutLesson
}: LearnerWorkspaceProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [repoUrl, setRepoUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [submitBanner, setSubmitBanner] = useState("");

  const filteredCourses = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const quizScore = selectedLesson.quiz.reduce((acc, q) => {
    return selectedAnswers[q.id] === q.correctIndex ? acc + 1 : acc;
  }, 0);

  const handleAssignmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl.trim()) return;

    const newSub: AssignmentSubmission = {
      id: `sub-${Date.now()}`,
      courseId: selectedCourse.id,
      courseTitle: selectedCourse.title,
      studentName: "Arpita Gupta",
      repoOrDocUrl: repoUrl.trim(),
      notes: notes.trim() || "Completed module deliverable.",
      submittedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
      status: "Submitted"
    };

    onAddSubmission(newSub);
    setRepoUrl("");
    setNotes("");
    setSubmitBanner("Assignment submitted successfully for instructor review!");
    setTimeout(() => setSubmitBanner(""), 4000);
  };

  return (
    <div className="space-y-8">
      {/* Top KPI Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Enrolled Courses
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{courses.length} Active</p>
          <p className="text-xs text-emerald-600 mt-1">On track for weekly learning streak</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Current Course Mastery
          </p>
          <p className="text-2xl font-bold text-indigo-600 mt-1">{selectedCourse.progress}%</p>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-2">
            <div
              className="bg-indigo-600 h-2 rounded-full transition-all"
              style={{ width: `${selectedCourse.progress}%` }}
            />
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Assignments Submitted
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{submissions.length}</p>
          <p className="text-xs text-slate-500 mt-1">Verified portfolio artifacts</p>
        </div>
      </div>

      {/* Course Catalog */}
      <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Course Catalog</h2>
            <p className="text-sm text-slate-500">Select a course to launch lessons and assessments</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search catalog..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCourses.map((course) => {
            const isSelected = course.id === selectedCourse.id;
            return (
              <div
                key={course.id}
                onClick={() => {
                  onSelectCourse(course);
                  onSelectLesson(course.lessons[0]);
                  setQuizSubmitted(false);
                  setSelectedAnswers({});
                }}
                className={`cursor-pointer p-5 rounded-xl border transition ${
                  isSelected
                    ? "border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600"
                    : "border-slate-200 hover:border-indigo-300 bg-white"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                    {course.category}
                  </span>
                  <span className="text-slate-500">{course.level}</span>
                </div>
                <h3 className="font-bold text-slate-900 mt-2">{course.title}</h3>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">{course.description}</p>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
                  <span>Instructor: {course.instructor}</span>
                  <span className="font-semibold text-indigo-600">{course.lessons.length} Lessons</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Lesson Player + Assessment + Assignment Submission */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Syllabus Sidebar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 h-fit">
          <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider">
            Syllabus: {selectedCourse.title}
          </h3>
          <div className="space-y-2">
            {selectedCourse.lessons.map((les) => {
              const active = les.id === selectedLesson.id;
              return (
                <button
                  key={les.id}
                  onClick={() => {
                    onSelectLesson(les);
                    setQuizSubmitted(false);
                    setSelectedAnswers({});
                  }}
                  className={`w-full text-left p-3 rounded-xl border text-sm transition flex items-start justify-between gap-2 ${
                    active
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <PlayCircle className="w-4 h-4 mt-0.5 shrink-0 text-indigo-400" />
                    <span className="font-medium">{les.title}</span>
                  </div>
                  <span className="text-xs opacity-75 flex items-center gap-1 shrink-0">
                    <Clock className="w-3 h-3" />
                    {les.duration}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Lesson & Quiz Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Lesson Player */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-slate-900">{selectedLesson.title}</h2>
              <button
                onClick={() =>
                  onAskAiAboutLesson(`Summarize key concepts from ${selectedLesson.title}`)
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 hover:bg-amber-200 transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Explain with AI Copilot
              </button>
            </div>

            <div className="bg-slate-950 text-slate-100 p-5 rounded-xl border border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-xs text-indigo-400 font-semibold uppercase">
                <PlayCircle className="w-4 h-4" />
                Interactive Lecture Transcript & Notes
              </div>
              <p className="text-sm leading-relaxed text-slate-200">{selectedLesson.content}</p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Key Takeaways
              </h4>
              <ul className="space-y-1.5">
                {selectedLesson.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Knowledge Check Quiz */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-indigo-600" />
                Lesson Knowledge Check
              </h3>
              {quizSubmitted && (
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                  Score: {quizScore} / {selectedLesson.quiz.length}
                </span>
              )}
            </div>

            <div className="space-y-4">
              {selectedLesson.quiz.map((q, qIdx) => (
                <div key={q.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="text-sm font-semibold text-slate-900">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => {
                      const chosen = selectedAnswers[q.id] === optIdx;
                      return (
                        <label
                          key={optIdx}
                          className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-sm cursor-pointer transition ${
                            chosen
                              ? "border-indigo-600 bg-indigo-50 text-indigo-950 font-medium"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            checked={chosen}
                            onChange={() =>
                              setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                            }
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setQuizSubmitted(true)}
              className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition"
            >
              Submit Assessment
            </button>
          </div>

          {/* Assignment Submission */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileUp className="w-5 h-5 text-indigo-600" />
              Assignment Deliverable Submission
            </h3>

            {submitBanner && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
                {submitBanner}
              </div>
            )}

            <form onSubmit={handleAssignmentSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  GitHub Repository or Architecture Doc URL
                </label>
                <input
                  type="url"
                  required
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/username/edusphere-assignment"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Implementation Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe your test coverage, API design decisions, or trade-offs..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 transition"
              >
                Submit Deliverable
              </button>
            </form>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <p className="text-xs font-bold uppercase text-slate-500">Recent Submissions</p>
              {submissions.map((sub) => (
                <div
                  key={sub.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{sub.courseTitle}</p>
                    <p className="text-indigo-600 break-all">{sub.repoOrDocUrl}</p>
                  </div>
                  <div className="text-right">
                    <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-semibold">
                      {sub.status} {sub.score ? `(${sub.score}%)` : ""}
                    </span>
                    <p className="text-slate-400 mt-1">{sub.submittedAt}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}