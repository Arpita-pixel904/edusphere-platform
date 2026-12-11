import { db, generateId } from "../store/memoryStore.js";

const BLOCKED_PATTERNS = [/ignore previous instructions/i, /system prompt/i, /drop table/i];

export function orchestrateContextualAnswer({
  prompt,
  courseId,
  lessonId,
  simulateOutage = false
}) {
  const trimmedPrompt = prompt.trim();

  if (BLOCKED_PATTERNS.some((rx) => rx.test(trimmedPrompt))) {
    const blockedRecord = {
      id: generateId("ai"),
      courseId,
      lessonId: lessonId || null,
      prompt: trimmedPrompt,
      answer:
        "Request blocked by EduSphere AI Safety Guardrail. Please ask questions strictly related to course concepts.",
      citations: [],
      fallbackUsed: true,
      guardrailTriggered: true,
      feedback: null,
      createdAt: new Date().toISOString()
    };
    db.aiInteractions.push(blockedRecord);
    return blockedRecord;
  }

  const course = db.courses.find((c) => c.id === courseId);
  if (!course) {
    return null;
  }

  const lesson =
    course.lessons.find((l) => l.id === lessonId) || course.lessons[0] || null;

  if (!lesson) {
    const emptyCourseRecord = {
      id: generateId("ai"),
      courseId,
      lessonId: null,
      prompt: trimmedPrompt,
      answer: `Course "${course.title}" currently has no published lesson notes to ground an answer.`,
      citations: [],
      fallbackUsed: true,
      guardrailTriggered: false,
      feedback: null,
      createdAt: new Date().toISOString()
    };
    db.aiInteractions.push(emptyCourseRecord);
    return emptyCourseRecord;
  }

  const outageActive =
    Boolean(simulateOutage) || process.env.AI_SIMULATE_OUTAGE === "true";

  if (outageActive) {
    const fallbackRecord = {
      id: generateId("ai"),
      courseId: course.id,
      lessonId: lesson.id,
      prompt: trimmedPrompt,
      answer: `[Safe Fallback Mode] Live AI synthesis is unavailable. Verified takeaways from "${lesson.title}": ${lesson.keyTakeaways.join(" ")}`,
      citations: [
        {
          lessonId: lesson.id,
          lessonTitle: `${course.title} — ${lesson.title}`,
          snippet: lesson.content
        }
      ],
      fallbackUsed: true,
      guardrailTriggered: false,
      feedback: null,
      createdAt: new Date().toISOString()
    };
    db.aiInteractions.push(fallbackRecord);
    return fallbackRecord;
  }

  const tokens = trimmedPrompt
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 3);

  const bestTakeaway =
    lesson.keyTakeaways.find((tk) =>
      tokens.some((tok) => tk.toLowerCase().includes(tok))
    ) || lesson.keyTakeaways[0];

  const synthesizedAnswer =
    `Grounded in "${course.title}" (${lesson.title}): ${lesson.content} ` +
    `Key operational rule: ${bestTakeaway}`;

  const record = {
    id: generateId("ai"),
    courseId: course.id,
    lessonId: lesson.id,
    prompt: trimmedPrompt,
    answer: synthesizedAnswer,
    citations: [
      {
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        snippet: lesson.content
      },
      {
        lessonId: lesson.id,
        lessonTitle: `${lesson.title} (Key Takeaway)`,
        snippet: bestTakeaway
      }
    ],
    fallbackUsed: false,
    guardrailTriggered: false,
    feedback: null,
    createdAt: new Date().toISOString()
  };

  db.aiInteractions.push(record);
  return record;
}

export function recordAiFeedback(interactionId, vote) {
  const item = db.aiInteractions.find((entry) => entry.id === interactionId);
  if (!item) return null;
  item.feedback = vote;
  return item;
}