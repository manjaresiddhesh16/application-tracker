const cloudinary = require("cloudinary").v2;

/**
 * Check whether Cloudinary credentials are configured in .env and apply them.
 */
const ensureCloudinaryConfigured = () => {
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME;
  const api_key = process.env.CLOUDINARY_API_KEY;
  const api_secret = process.env.CLOUDINARY_API_SECRET;

  if (!cloud_name || !api_key || !api_secret) {
    return false;
  }

  cloudinary.config({ cloud_name, api_key, api_secret });
  return true;
};

/**
 * Upload a file buffer (PDF/DOC/DOCX) to Cloudinary as a raw resource.
 */
const uploadToCloudinary = (fileBuffer, originalName) => {
  return new Promise((resolve, reject) => {
    if (!ensureCloudinaryConfigured()) {
      return reject(
        new Error(
          "Cloudinary credentials are missing in server/.env (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)"
        )
      );
    }

    const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "internship_tracker/jds",
        resource_type: "raw",
        public_id: `${Date.now()}-${safeName}`,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          originalName,
          fileUrl: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    uploadStream.end(fileBuffer);
  });
};

/**
 * Delete a previously uploaded raw file from Cloudinary.
 */
const deleteFromCloudinary = async (publicId) => {
  if (!publicId || !ensureCloudinaryConfigured()) return;
  await cloudinary.uploader.destroy(publicId, { resource_type: "raw" });
};

module.exports = {
  uploadToCloudinary,
  deleteFromCloudinary,
};
