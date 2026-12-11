import type { Course, AssignmentSubmission, AiCitation } from "../types/lms.ts";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export interface AuthSession {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: "learner" | "instructor" | "admin";
  };
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/health`, { cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function loginUser(email: string, password: string): Promise<AuthSession | null> {
  try {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) return null;
    return (await res.json()) as AuthSession;
  } catch {
    return null;
  }
}

export async function fetchCoursesFromApi(): Promise<Course[] | null> {
  try {
    const res = await fetch(`${API_BASE}/api/courses`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data.courses)) return null;

    return data.courses.map((c: Record<string, unknown>) => ({
      id: String(c.id),
      title: String(c.title),
      instructor: String(c.instructor),
      category: String(c.category),
      level: (c.level as "Beginner" | "Intermediate" | "Advanced") || "Intermediate",
      description: String(c.description || ""),
      progress: typeof c.progress === "number" ? c.progress : 40,
      enrolledCount: typeof c.enrolledCount === "number" ? c.enrolledCount : 240,
      completionRate: typeof c.completionRate === "number" ? c.completionRate : 82,
      lessons: Array.isArray(c.lessons) ? c.lessons : []
    }));
  } catch {
    return null;
  }
}

export async function publishCourseToApi(
  payload: {
    title: string;
    instructor: string;
    category: string;
    level: string;
    description: string;
    lessons: Course["lessons"];
  },
  token?: string
): Promise<Course | null> {
  try {
    const res = await fetch(`${API_BASE}/api/courses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) return null;
    const data = await res.json();
    return {
      ...data.course,
      progress: 0,
      enrolledCount: 1,
      completionRate: 100
    };
  } catch {
    return null;
  }
}

export async function submitAssignmentToApi(payload: {
  courseId: string;
  learnerName: string;
  repoOrDocUrl: string;
  notes: string;
}): Promise<AssignmentSubmission | null> {
  try {
    const res = await fetch(`${API_BASE}/api/assessments/submissions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) return null;
    const data = await res.json();
    return {
      id: data.submission.id,
      courseId: data.submission.courseId,
      courseTitle: data.submission.courseTitle || "EduSphere Course",
      studentName: data.submission.learnerName,
      repoOrDocUrl: data.submission.repoOrDocUrl,
      notes: data.submission.notes,
      submittedAt: data.submission.submittedAt.slice(0, 16).replace("T", " "),
      status: data.submission.status
    };
  } catch {
    return null;
  }
}

export async function askAiBackend(payload: {
  prompt: string;
  courseId: string;
  lessonId?: string;
  simulateOutage?: boolean;
}): Promise<{
  id: string;
  answer: string;
  citations: AiCitation[];
  fallbackUsed: boolean;
} | null> {
  try {
    const res = await fetch(`${API_BASE}/api/ai/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) return null;
    const data = await res.json();
    return {
      id: data.interaction.id,
      answer: data.interaction.answer,
      citations: data.interaction.citations || [],
      fallbackUsed: Boolean(data.interaction.fallbackUsed)
    };
  } catch {
    return null;
  }
}

export async function sendAiFeedbackToApi(
  interactionId: string,
  vote: "up" | "down"
): Promise<void> {
  try {
    await fetch(`${API_BASE}/api/ai/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ interactionId, vote })
    });
  } catch {
    // Best-effort telemetry
  }
}