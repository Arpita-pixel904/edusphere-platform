export function validateCoursePayload(body) {
  const errors = [];
  if (!body || typeof body !== "object") {
    return ["Request body must be a JSON object."];
  }
  if (!body.title || typeof body.title !== "string" || body.title.trim().length < 3) {
    errors.push("title is required and must be at least 3 characters.");
  }
  if (!body.instructor || typeof body.instructor !== "string") {
    errors.push("instructor is required.");
  }
  if (!body.category || typeof body.category !== "string") {
    errors.push("category is required.");
  }
  const allowedLevels = ["Beginner", "Intermediate", "Advanced"];
  if (body.level && !allowedLevels.includes(body.level)) {
    errors.push("level must be Beginner, Intermediate, or Advanced.");
  }
  return errors;
}

export function validateEnrollmentPayload(body) {
  const errors = [];
  if (!body?.courseId || typeof body.courseId !== "string") {
    errors.push("courseId is required.");
  }
  if (!body?.learnerName || typeof body.learnerName !== "string") {
    errors.push("learnerName is required.");
  }
  return errors;
}

export function validateQuizSubmission(body) {
  const errors = [];
  if (!body?.courseId || typeof body.courseId !== "string") {
    errors.push("courseId is required.");
  }
  if (!body?.lessonId || typeof body.lessonId !== "string") {
    errors.push("lessonId is required.");
  }
  if (!body?.answers || typeof body.answers !== "object" || Array.isArray(body.answers)) {
    errors.push("answers must be a key-value map of questionId to optionIndex.");
  }
  return errors;
}

export function validateAssignmentPayload(body) {
  const errors = [];
  if (!body?.courseId || typeof body.courseId !== "string") {
    errors.push("courseId is required.");
  }
  if (!body?.learnerName || typeof body.learnerName !== "string") {
    errors.push("learnerName is required.");
  }
  if (!body?.repoOrDocUrl || typeof body.repoOrDocUrl !== "string") {
    errors.push("repoOrDocUrl is required.");
  }
  return errors;
}

export function validateAiPromptPayload(body) {
  const errors = [];
  if (!body?.prompt || typeof body.prompt !== "string" || body.prompt.trim().length < 2) {
    errors.push("prompt is required and must be at least 2 characters.");
  }
  if (!body?.courseId || typeof body.courseId !== "string") {
    errors.push("courseId is required.");
  }
  return errors;
}