"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import LearnerWorkspace from "@/components/LearnerWorkspace";
import InstructorBuilder from "@/components/InstructorBuilder";
import AdminReporting from "@/components/AdminReporting";
import AiAssistantDrawer from "@/components/AiAssistantDrawer";
import { initialCourses, initialSubmissions } from "@/lib/mockData";
import { Course, Lesson, UserRole, AssignmentSubmission } from "@/types/lms";

export default function EduSphereHome() {
  const [activeRole, setActiveRole] = useState<UserRole>("learner");
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [selectedCourse, setSelectedCourse] = useState<Course>(initialCourses[0]);
  const [selectedLesson, setSelectedLesson] = useState<Lesson>(initialCourses[0].lessons[0]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>(initialSubmissions);
  const [aiOpen, setAiOpen] = useState(false);
  const [externalPrompt, setExternalPrompt] = useState<string | null>(null);

  const handleCreateCourse = (newCourse: Course) => {
    setCourses((prev) => [newCourse, ...prev]);
    setSelectedCourse(newCourse);
    setSelectedLesson(newCourse.lessons[0]);
  };

  const handleAskAiAboutLesson = (prompt: string) => {
    setExternalPrompt(prompt);
    setAiOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        activeRole={activeRole}
        onRoleChange={setActiveRole}
        onToggleAi={() => setAiOpen((prev) => !prev)}
        aiOpen={aiOpen}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeRole === "learner" && (
          <LearnerWorkspace
            courses={courses}
            selectedCourse={selectedCourse}
            selectedLesson={selectedLesson}
            onSelectCourse={setSelectedCourse}
            onSelectLesson={setSelectedLesson}
            submissions={submissions}
            onAddSubmission={(sub) => setSubmissions((prev) => [sub, ...prev])}
            onAskAiAboutLesson={handleAskAiAboutLesson}
          />
        )}

        {activeRole === "instructor" && (
          <InstructorBuilder courses={courses} onCreateCourse={handleCreateCourse} />
        )}

        {activeRole === "admin" && (
          <AdminReporting courses={courses} submissions={submissions} />
        )}
      </main>

      <AiAssistantDrawer
        isOpen={aiOpen}
        onClose={() => setAiOpen(false)}
        activeCourse={selectedCourse}
        activeLesson={selectedLesson}
        externalPrompt={externalPrompt}
        onClearExternalPrompt={() => setExternalPrompt(null)}
      />
    </div>
  );
}