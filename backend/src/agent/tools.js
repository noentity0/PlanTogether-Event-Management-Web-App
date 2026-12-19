const mongoose = require("mongoose");
const { z } = require("zod");
const Event = require("../models/Event");
const { buildAssistantFilters } = require("../services/eventQueries");
const { nowUtc, parseEventDateTime } = require("../utils/date");
const { EVENT_CATEGORIES } = require("../utils/validation");

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  try { parseEventDateTime(value, "00:00"); return true; } catch { return false; }
}, "Use a real date in YYYY-MM-DD format");
const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM in 24-hour time");
const schemas = {
  searchEvents: z.object({ query: z.string().max(100).optional(), category: z.enum(EVENT_CATEGORIES).optional(), date_from: dateSchema.optional(), date_to: dateSchema.optional(), has_seats: z.boolean().optional(), limit: z.number().int().min(1).max(8).default(5) }).strict(),
  getEventDetails: z.object({ event_id: z.string().regex(/^[a-f\d]{24}$/i) }).strict(),
  proposeEventDraft: z.object({ title: z.string().trim().min(3).max(120), description: z.string().trim().min(10).max(1500), category: z.enum(EVENT_CATEGORIES), date: dateSchema, time: timeSchema, location: z.string().trim().min(2).max(200), capacity: z.number().int().min(1).max(10000).nullable().optional() }).strict(),
  getMyRegistrations: z.object({}).strict(),
  getMyBookmarks: z.object({}).strict(),
};

// Restrict both model context and browser cards to public event fields.
function safeEvent(event) {
  return {
    id: event.id, title: event.title, description: event.description, date: event.date, time: event.time,
    location: event.location, category: event.category, capacity: event.capacity,
    image_url: event.image_url || "",
    created_by_name: event.created_by_name, attendee_count: event.attendee_count,
    available_spots: event.available_spots,
  };
}
function compact(event) {
  const safe = safeEvent(event);
  return { id: safe.id, title: safe.title, category: safe.category, date: safe.date, time: safe.time,
    location: safe.location, host: safe.created_by_name, attendees: safe.attendee_count,
    capacity: safe.capacity, spots_left: safe.available_spots, description: (safe.description || "").slice(0, 200) };
}
function cards(events) { return events.map((event) => ({ ...safeEvent(event), attendee_count: event.attendee_count })); }
async function readEvents(filter, user, limit) {
  const docs = await Event.find(filter).sort({ starts_at: 1 }).limit(limit).lean().exec();
  const { serializeEvent } = require("../utils/formatters");
  const serialized = docs.map((doc) => serializeEvent(doc, user));
  return { model: { count: serialized.length, events: serialized.map(compact) }, ui: { events: cards(serialized) } };
}

const executors = {
  async searchEvents(args, { user }) {
    if (args.date_from && args.date_to && args.date_from > args.date_to) return { model: { error: "date_from must be on or before date_to" } };
    const filter = buildAssistantFilters({ query: args.query, category: args.category, dateFrom: args.date_from, dateTo: args.date_to, hasSeats: args.has_seats });
    return readEvents(filter, user, args.limit);
  },
  async getEventDetails({ event_id }, { user }) {
    if (!mongoose.Types.ObjectId.isValid(event_id)) return { model: { error: "Event not found" } };
    const doc = await Event.findById(event_id).exec();
    if (!doc) return { model: { error: "Event not found" } };
    const { serializeEvent } = require("../utils/formatters");
    const event = serializeEvent(doc, user);
    return { model: compact(event), ui: { events: cards([event]) } };
  },
  async proposeEventDraft(args) {
    let startsAt;
    try { startsAt = parseEventDateTime(args.date, args.time); } catch { return { model: { error: "Use a real future date (YYYY-MM-DD) and time (HH:MM)." } }; }
    if (startsAt <= nowUtc()) return { model: { error: "Date/time must be in the future. Pick a later date." } };
    return { model: { status: "draft_ready_for_user_review", note: "Not published. The user must review and click Publish." }, ui: { draft: { ...args, capacity: args.capacity ?? null } } };
  },
  async getMyRegistrations(_args, { user }) {
    if (!user) return { model: { error: "login_required" } };
    const id = user._id.toString();
    return readEvents({ $or: [{ "registrations.user_id": id }, { "registrations.userId": id }] }, user, 10);
  },
  async getMyBookmarks(_args, { user }) {
    if (!user) return { model: { error: "login_required" } };
    const id = user._id.toString();
    return readEvents({ $or: [{ "bookmarked_by.id": id }, { "bookmarkedBy.id": id }] }, user, 10);
  },
};

const tool = (name, description, properties = {}, required = []) => ({ type: "function", function: { name, description, parameters: { type: "object", properties, ...(required.length ? { required } : {}) } } });
const TOOL_DEFINITIONS = [
  tool("searchEvents", "Search upcoming PlanTogether events; use for questions about events that exist.", { query: { type: "string" }, category: { type: "string", enum: EVENT_CATEGORIES }, date_from: { type: "string", description: "Inclusive YYYY-MM-DD" }, date_to: { type: "string", description: "Inclusive YYYY-MM-DD" }, has_seats: { type: "boolean" }, limit: { type: "integer", minimum: 1, maximum: 8, description: "Number of events to return (1 to 8, default 5). Do not exceed 8." } }),
  tool("getEventDetails", "Get an event's details using an id returned by searchEvents.", { event_id: { type: "string" } }, ["event_id"]),
  tool("proposeEventDraft", "Prepare an event draft for the user to review. Never publishes or saves it.", { title: { type: "string" }, description: { type: "string" }, category: { type: "string", enum: EVENT_CATEGORIES }, date: { type: "string" }, time: { type: "string" }, location: { type: "string" }, capacity: { type: ["integer", "null"] } }, ["title", "description", "category", "date", "time", "location"]),
  tool("getMyRegistrations", "List events the logged-in user registered for."),
  tool("getMyBookmarks", "List events the logged-in user saved."),
];

async function executeTool(name, rawArgs, ctx) {
  const schema = schemas[name];
  if (!schema) return { model: { error: "Unknown tool" } };
  let args;
  try { args = schema.parse(JSON.parse(rawArgs || "{}")); }
  catch (error) { return { model: { error: `Invalid arguments: ${error.message}`.slice(0, 300) } }; }
  try { return await executors[name](args, ctx); }
  catch (error) { console.error("assistant_tool_error", name, error.message); return { model: { error: "Tool failed" } }; }
}

module.exports = { TOOL_DEFINITIONS, executeTool, schemas, compact };
