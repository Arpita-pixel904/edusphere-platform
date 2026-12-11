import { Router } from "express";
import { validateAiPromptPayload } from "../validators/schemas.js";
import {
  orchestrateContextualAnswer,
  recordAiFeedback
} from "../services/aiOrchestrator.js";
import { db } from "../store/memoryStore.js";

const router = Router();

router.post("/ask", (req, res) => {
  const errors = validateAiPromptPayload(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const result = orchestrateContextualAnswer({
    prompt: req.body.prompt,
    courseId: req.body.courseId,
    lessonId: req.body.lessonId,
    simulateOutage: req.body.simulateOutage
  });

  if (!result) {
    return res.status(404).json({ error: "Course context not found." });
  }

  return res.status(200).json({ interaction: result });
});

router.post("/feedback", (req, res) => {
  const { interactionId, vote } = req.body || {};
  if (!interactionId || !["up", "down"].includes(vote)) {
    return res
      .status(400)
      .json({ error: "interactionId and vote ('up' or 'down') are required." });
  }

  const updated = recordAiFeedback(interactionId, vote);
  if (!updated) {
    return res.status(404).json({ error: "AI interaction not found." });
  }

  return res.json({ interaction: updated });
});

router.get("/audit", (req, res) => {
  res.json({
    total: db.aiInteractions.length,
    interactions: db.aiInteractions
  });
});

export default router;