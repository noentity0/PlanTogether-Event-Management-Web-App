const dotenv = require("dotenv");

dotenv.config();

module.exports = {
  port: Number(process.env.PORT || 8001),
  mongoUrl: process.env.MONGO_URL || "mongodb://localhost:27017",
  dbName: process.env.DB_NAME || "plantogether_db",
  jwtSecretKey: process.env.JWT_SECRET_KEY || "change-me-in-production",
  jwtAlgorithm: process.env.JWT_ALGORITHM || "HS256",
  jwtExpireMinutes: Number(process.env.JWT_EXPIRE_MINUTES || 1440),
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  cookieSecure: process.env.COOKIE_SECURE === "true",
  cookieSameSite: process.env.COOKIE_SAMESITE || "lax",
  adminEmails: String(process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean),
  llmApiKey: process.env.LLM_API_KEY || "",
  llmBaseUrl: process.env.LLM_BASE_URL || "https://api.groq.com/openai/v1",
  llmModel: process.env.LLM_MODEL || "",
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || "",
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || "",
};
