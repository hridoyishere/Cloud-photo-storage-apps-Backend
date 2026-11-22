import multer from "multer";

const storage = multer.memoryStorage();

export const photoUpload = multer({
  storage,
  limits: {
    fileSize: 20 * 1024 * 1024, // 20 MB
    files: 1,
  },
  fileFilter: (_req, file, callback) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/heic",
      "image/heif",
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      return callback(new Error("Unsupported image format"));
    }

    callback(null, true);
  },
});