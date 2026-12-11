"use client";

import React, { useState } from "react";
import { PlusCircle, BookPlus, CheckCircle } from "lucide-react";
import { Course } from "@/types/lms";

interface InstructorBuilderProps {
  courses: Course[];
  onCreateCourse: (course: Course) => void;
}

export default function InstructorBuilder({
  courses,
  onCreateCourse
}: InstructorBuilderProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Full-Stack Engineering");
  const [level, setLevel] = useState<"Beginner" | "Intermediate" | "Advanced">("Intermediate");
  const [description, setDescription] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonContent, setLessonContent] = useState("");
  const [quizQuestion, setQuizQuestion] = useState("");
  const [correctOption, setCorrectOption] = useState("");
  const [distractorOption, setDistractorOption] = useState("");
  const [publishedBanner, setPublishedBanner] = useState("");

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !lessonTitle.trim()) return;

    const newCourse: Course = {
      id: `course-${Date.now()}`,
      title: title.trim(),
      instructor: "Arpita Gupta (Author)",
      category,
      level,
      description:
        description.trim() || "Structured hands-on engineering module created in Course Builder.",
      progress: 0,
      enrolledCount: 1,
      completionRate: 100,
      lessons: [
        {
          id: `les-${Date.now()}`,
          title: `1. ${lessonTitle.trim()}`,
          duration: "20 min",
          content:
            lessonContent.trim() ||
            "Core architectural walkthrough and production best practices.",
          keyTakeaways: [
            "Apply modular separation of concerns across services.",
            "Validate edge cases with automated integration tests."
          ],
          quiz: [
            {
              id: `q-${Date.now()}`,
              question:
                quizQuestion.trim() || `What is the primary goal of ${lessonTitle.trim()}?`,
              options: [
                correctOption.trim() || "Ensure deterministic, scalable system behavior",
                distractorOption.trim() || "Skip schema validation in production"
              ],
              correctIndex: 0
            }
          ]
        }
      ]
    };

    onCreateCourse(newCourse);
    setTitle("");
    setDescription("");
    setLessonTitle("");
    setLessonContent("");
    setQuizQuestion("");
    setCorrectOption("");
    setDistractorOption("");
    setPublishedBanner(`Published "${newCourse.title}" to the live LMS Catalog!`);
    setTimeout(() => setPublishedBanner(""), 4000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <BookPlus className="w-6 h-6 text-indigo-600" />
          <div>
            <h2 className="text-xl font-bold text-slate-900">Instructor Course & Quiz Authoring</h2>
            <p className="text-sm text-slate-500">
              Design structured modules, lecture notes, and embedded formative assessments
            </p>
          </div>
        </div>

        {publishedBanner && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            {publishedBanner}
          </div>
        )}

        <form onSubmit={handlePublish} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Course Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Production Kubernetes & Observability"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
                <select
                  value={level}
                  onChange={(e) =>
                    setLevel(e.target.value as "Beginner" | "Intermediate" | "Advanced")
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Course Overview
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize learning outcomes and target audience..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
            />
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <h3 className="text-sm font-bold text-slate-800">Initial Module & Assessment</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Lesson 1 Title</label>
              <input
                type="text"
                required
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                placeholder="e.g., Pod Autoscaling & Health Probes"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Lesson Lecture Content (Indexed by AI Study Copilot)
              </label>
              <textarea
                rows={3}
                value={lessonContent}
                onChange={(e) => setLessonContent(e.target.value)}
                placeholder="Write clear technical explanations that learners can query..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={quizQuestion}
                onChange={(e) => setQuizQuestion(e.target.value)}
                placeholder="Quiz Question"
                className="px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white"
              />
              <input
                type="text"
                value={correctOption}
                onChange={(e) => setCorrectOption(e.target.value)}
                placeholder="Correct Answer"
                className="px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white"
              />
              <input
                type="text"
                value={distractorOption}
                onChange={(e) => setDistractorOption(e.target.value)}
                placeholder="Incorrect Option"
                className="px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition"
          >
            <PlusCircle className="w-4 h-4" />
            Publish Course to Catalog
          </button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 h-fit">
        <h3 className="font-bold text-slate-900">Published Catalog ({courses.length})</h3>
        <div className="space-y-3">
          {courses.map((c) => (
            <div key={c.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="font-semibold text-sm text-slate-900">{c.title}</p>
              <p className="text-xs text-slate-500 mt-0.5">
                {c.category} • {c.lessons.length} Lesson(s)
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}