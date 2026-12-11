export type UserRole = "learner" | "instructor" | "admin";

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  content: string;
  keyTakeaways: string[];
  quiz: QuizQuestion[];
}

export interface Course {
  id: string;
  title: string;
  instructor: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  description: string;
  progress: number;
  enrolledCount: number;
  completionRate: number;
  lessons: Lesson[];
}

export interface AssignmentSubmission {
  id: string;
  courseId: string;
  courseTitle: string;
  studentName: string;
  repoOrDocUrl: string;
  notes: string;
  submittedAt: string;
  status: "Submitted" | "Graded";
  score?: number;
}

export interface AiCitation {
  lessonTitle: string;
  snippet: string;
}

export interface AiMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  citations?: AiCitation[];
  feedback?: "up" | "down" | null;
  fallbackUsed?: boolean;
}