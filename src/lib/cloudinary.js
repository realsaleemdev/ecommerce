import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

let configured = false;
if (
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  configured = true;
}

export { cloudinary, configured };

// Tries cloudinary, falls back to passing through the image (data URI / URL)
export const uploadImage = async (image, folder = "products") => {
  if (!image) return "";
  if (!configured) return image;
  try {
    const res = await cloudinary.uploader.upload(image, { folder });
    return res.secure_url;
  } catch (err) {
    console.error("Cloudinary upload failed:", err.message);
    return image;
  }
};

export const destroyImage = async (publicId) => {
  if (!configured || !publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error("Cloudinary destroy failed:", err.message);
  }
};
