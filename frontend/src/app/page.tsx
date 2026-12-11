"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import LearnerWorkspace from "@/components/LearnerWorkspace";
import InstructorBuilder from "@/components/InstructorBuilder";
import AdminReporting from "@/components/AdminReporting";
import AiAssistantDrawer from "@/components/AiAssistantDrawer";
import { initialCourses, initialSubmissions } from "@/lib/mockData";
import { Course, Lesson, UserRole, AssignmentSubmission } from "@/types/lms";
import {
  AuthSession,
  checkBackendHealth,
  fetchCoursesFromApi,
  loginUser,
  publishCourseToApi,
  submitAssignmentToApi
} from "@/lib/apiClient";

const ROLE_CREDENTIALS: Record<UserRole, { email: string; password: string }> = {
  learner: { email: "arpita@edusphere.io", password: "Learner@123" },
  instructor: { email: "meera@edusphere.io", password: "Instructor@123" },
  admin: { email: "admin@edusphere.io", password: "Admin@123" }
};

export default function EduSphereHome() {
  const [activeRole, setActiveRole] = useState<UserRole>("learner");
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [selectedCourse, setSelectedCourse] = useState<Course>(initialCourses[0]);
  const [selectedLesson, setSelectedLesson] = useState<Lesson>(initialCourses[0].lessons[0]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>(initialSubmissions);
  const [aiOpen, setAiOpen] = useState(false);
  const [externalPrompt, setExternalPrompt] = useState<string | null>(null);
  const [backendOnline, setBackendOnline] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      const healthy = await checkBackendHealth();
      if (!mounted) return;
      setBackendOnline(healthy);

      if (healthy) {
        const [apiCourses, authRes] = await Promise.all([
          fetchCoursesFromApi(),
          loginUser(ROLE_CREDENTIALS.learner.email, ROLE_CREDENTIALS.learner.password)
        ]);
        if (!mounted) return;
        if (apiCourses && apiCourses.length > 0) {
          setCourses(apiCourses);
          setSelectedCourse(apiCourses[0]);
          if (apiCourses[0].lessons?.length > 0) {
            setSelectedLesson(apiCourses[0].lessons[0]);
          }
        }
        if (authRes) {
          setSession(authRes);
        }
      }
    }
    hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  const handleQuickLogin = async (role: UserRole) => {
    const creds = ROLE_CREDENTIALS[role];
    const authRes = await loginUser(creds.email, creds.password);
    if (authRes) {
      setSession(authRes);
    }
  };

  const handleCreateCourse = async (newCourse: Course) => {
    const saved = await publishCourseToApi(
      {
        title: newCourse.title,
        instructor: newCourse.instructor,
        category: newCourse.category,
        level: newCourse.level,
        description: newCourse.description,
        lessons: newCourse.lessons
      },
      session?.token
    );
    const courseToUse = saved || newCourse;
    setCourses((prev) => [courseToUse, ...prev]);
    setSelectedCourse(courseToUse);
    if (courseToUse.lessons?.[0]) {
      setSelectedLesson(courseToUse.lessons[0]);
    }
  };

  const handleAddSubmission = async (sub: AssignmentSubmission) => {
    const saved = await submitAssignmentToApi({
      courseId: sub.courseId,
      learnerName: sub.studentName,
      repoOrDocUrl: sub.repoOrDocUrl,
      notes: sub.notes
    });
    setSubmissions((prev) => [saved || sub, ...prev]);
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
        backendOnline={backendOnline}
        session={session}
        onQuickLogin={handleQuickLogin}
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
            onAddSubmission={handleAddSubmission}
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