const cloudinary = require("cloudinary").v2;
const ApiError = require("../utils/apiError");
const { cloudinaryCloudName, cloudinaryApiKey, cloudinaryApiSecret } = require("../config/env");

function configuredCloudinary() {
  if (!cloudinaryCloudName || !cloudinaryApiKey || !cloudinaryApiSecret) {
    throw new ApiError(503, "Image uploads are not configured on the server");
  }
  cloudinary.config({ cloud_name: cloudinaryCloudName, api_key: cloudinaryApiKey, api_secret: cloudinaryApiSecret, secure: true });
  return cloudinary;
}

function uploadEventImage(buffer, userId) {
  const client = configuredCloudinary();
  return new Promise((resolve, reject) => {
    const stream = client.uploader.upload_stream({
      folder: `plantogether/events/${userId}`,
      resource_type: "image",
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
      transformation: [{ width: 1800, height: 1400, crop: "limit", quality: "auto", fetch_format: "auto" }],
    }, (error, result) => {
      if (error) { reject(new ApiError(502, "Unable to upload the event image")); return; }
      resolve({ image_url: result.secure_url, image_public_id: result.public_id });
    });
    stream.end(buffer);
  });
}

async function deleteEventImage(publicId) {
  const result = await configuredCloudinary().uploader.destroy(publicId, { resource_type: "image", invalidate: true });
  return result.result === "ok" || result.result === "not found";
}

module.exports = { uploadEventImage, deleteEventImage };
