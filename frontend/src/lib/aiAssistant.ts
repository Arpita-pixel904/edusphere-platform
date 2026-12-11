import type { AiCitation, Course, Lesson } from "../types/lms.ts";

export interface GeneratedAiReply {
  fullText: string;
  citations: AiCitation[];
  fallbackUsed: boolean;
}

export function buildContextualAiReply(
  prompt: string,
  course: Course,
  lesson: Lesson,
  simulateOutage = false
): GeneratedAiReply {
  const cleanPrompt = prompt.trim();
  if (!cleanPrompt) {
    return {
      fullText: "Please enter a question related to your active course or lesson.",
      citations: [],
      fallbackUsed: false
    };
  }

  if (simulateOutage) {
    return {
      fullText:
        `[Safe Fallback Mode] Live AI synthesis is temporarily unavailable. Based directly on "${lesson.title}", review these verified notes: ` +
        lesson.keyTakeaways.join(" "),
      citations: [
        {
          lessonTitle: `${course.title} — ${lesson.title}`,
          snippet: lesson.content
        }
      ],
      fallbackUsed: true
    };
  }

  const lower = cleanPrompt.toLowerCase();
  const matchedTakeaway =
    lesson.keyTakeaways.find((item) =>
      lower.split(/\s+/).some((word) => word.length > 3 && item.toLowerCase().includes(word))
    ) || lesson.keyTakeaways[0];

  const responseText =
    `In the context of "${course.title}" (${lesson.title}): ${lesson.content} ` +
    `Specifically addressing your question, remember that ${matchedTakeaway.charAt(0).toLowerCase() + matchedTakeaway.slice(1)}`;

  return {
    fullText: responseText,
    citations: [
      {
        lessonTitle: lesson.title,
        snippet: lesson.content
      },
      {
        lessonTitle: `${lesson.title} (Key Takeaway)`,
        snippet: matchedTakeaway
      }
    ],
    fallbackUsed: false
  };
}