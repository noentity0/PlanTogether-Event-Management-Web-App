const { nowUtc, parseEventDateTime } = require("../utils/date");

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildEventFilters(query) {
  const conditions = [];
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const category = typeof query.category === "string" ? query.category.trim() : "";
  const includePast = query.include_past === true || query.include_past === "true" || query.include_past === "1";
  if (!includePast) conditions.push({ $or: [{ starts_at: { $gte: nowUtc() } }, { startsAt: { $gte: nowUtc() } }] });
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    conditions.push({ $or: [{ title: regex }, { description: regex }, { location: regex }] });
  }
  if (category && category !== "All") conditions.push({ category });
  if (!conditions.length) return {};
  return conditions.length === 1 ? conditions[0] : { $and: conditions };
}

function buildAssistantFilters({ query, category, dateFrom, dateTo, hasSeats }) {
  const conditions = [{ $or: [{ starts_at: { $gte: nowUtc() } }, { startsAt: { $gte: nowUtc() } }] }];
  const words = String(query || "").split(/\s+/).filter(Boolean).slice(0, 6);
  for (const word of words) {
    const regex = new RegExp(escapeRegex(word), "i");
    conditions.push({ $or: [{ title: regex }, { description: regex }, { location: regex }] });
  }
  if (category) conditions.push({ category });
  if (dateFrom) conditions.push({ $or: [{ starts_at: { $gte: parseEventDateTime(dateFrom, "00:00") } }, { startsAt: { $gte: parseEventDateTime(dateFrom, "00:00") } }] });
  if (dateTo) conditions.push({ $or: [{ starts_at: { $lte: parseEventDateTime(dateTo, "23:59") } }, { startsAt: { $lte: parseEventDateTime(dateTo, "23:59") } }] });
  if (hasSeats) conditions.push({ $expr: { $or: [
    { $eq: [{ $ifNull: ["$capacity", null] }, null] },
    { $lt: [{ $size: { $ifNull: ["$registrations", []] } }, "$capacity"] },
  ] } });
  return { $and: conditions };
}

module.exports = { escapeRegex, buildEventFilters, buildAssistantFilters };
