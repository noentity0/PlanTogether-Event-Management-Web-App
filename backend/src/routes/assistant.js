const express = require("express");
const { rateLimit } = require("express-rate-limit");
const { z } = require("zod");
const { requireAuth } = require("../middleware/auth");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const { runAssistant } = require("../agent/agent");

const router = express.Router();
const perMinute = rateLimit({ windowMs: 60_000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { detail: "Too many assistant requests. Please wait a minute." } });
const perDay = rateLimit({ windowMs: 86_400_000, limit: 100, standardHeaders: true, legacyHeaders: false, message: { detail: "Daily assistant limit reached." } });
const requestSchema = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(1000) }).strict()).min(1).max(10),
  today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
}).strict();

function resolveToday(clientToday) {
  const now = new Date();
  if (clientToday) {
    const candidate = new Date(`${clientToday}T12:00:00.000Z`);
    if (!Number.isNaN(candidate.getTime()) && candidate.toISOString().slice(0, 10) === clientToday && Math.abs(candidate - now) <= 2 * 86_400_000) return clientToday;
  }
  return now.toISOString().slice(0, 10);
}

router.post("/", requireAuth, perMinute, perDay, asyncHandler(async (req, res) => {
  const parsed = requestSchema.safeParse(req.body);
  if (!parsed.success) throw new ApiError(400, "Invalid assistant request. Send 1 to 10 user/assistant messages, each no longer than 1000 characters.");
  if (parsed.data.messages.at(-1).role !== "user") throw new ApiError(400, "The last assistant message must be from the user.");
  const result = await runAssistant({ messages: parsed.data.messages, user: req.currentUser, today: resolveToday(parsed.data.today) });
  res.json(result);
}));

module.exports = router;
