import { Router } from "express";
import {
  DEFAULT_EVAL_BENCHMARKS,
  runAiEvaluationSuite
} from "../ai/evalHarness.js";

const router = Router();

router.get("/benchmarks", (req, res) => {
  res.json({
    total: DEFAULT_EVAL_BENCHMARKS.length,
    benchmarks: DEFAULT_EVAL_BENCHMARKS
  });
});

router.post("/run", (req, res) => {
  const customCases = Array.isArray(req.body?.cases) && req.body.cases.length > 0
    ? req.body.cases
    : DEFAULT_EVAL_BENCHMARKS;

  const report = runAiEvaluationSuite(customCases);
  res.json({ report });
});

export default router;