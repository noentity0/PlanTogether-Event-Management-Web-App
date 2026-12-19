const express = require("express");
const multer = require("multer");
const { rateLimit } = require("express-rate-limit");

const { requireAuth } = require("../middleware/auth");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const { uploadEventImage, deleteEventImage } = require("../services/cloudinary");

const router = express.Router();
const imageUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
const uploadRateLimit = rateLimit({ windowMs: 60_000, limit: 8, standardHeaders: true, legacyHeaders: false, message: { detail: "Too many image uploads. Please wait a minute." } });

function parseImage(req, res, next) {
  imageUpload.single("image")(req, res, (error) => {
    if (!error) { next(); return; }
    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") { next(new ApiError(413, "Images must be 5 MB or smaller")); return; }
    next(new ApiError(400, "Upload one JPG, PNG, or WebP image"));
  });
}

function hasValidImageSignature(file) {
  const buffer = file.buffer;
  if (file.mimetype === "image/jpeg") return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (file.mimetype === "image/png") return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (file.mimetype === "image/webp") return buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
  return false;
}

router.post("/event-image", requireAuth, uploadRateLimit, parseImage, asyncHandler(async (req, res) => {
  if (!req.file || !hasValidImageSignature(req.file)) throw new ApiError(400, "Upload a valid JPG, PNG, or WebP image");
  res.status(201).json(await uploadEventImage(req.file.buffer, req.currentUser._id.toString()));
}));

router.delete("/event-image", requireAuth, asyncHandler(async (req, res) => {
  const publicId = typeof req.body?.public_id === "string" ? req.body.public_id : "";
  const ownerPrefix = `plantogether/events/${req.currentUser._id.toString()}/`;
  if (!publicId.startsWith(ownerPrefix)) throw new ApiError(400, "Invalid event image");
  await deleteEventImage(publicId);
  res.status(204).send();
}));

module.exports = router;
