import { v2 as cloudinary } from "cloudinary";
import type { UploadApiResponse } from "cloudinary";

export const uploadToCloudinary = (
  buffer: Buffer
): Promise<UploadApiResponse> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "user-photos",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        if (!result) {
          return reject(new Error("Cloudinary upload returned no result"));
        }

        resolve(result);
      }
    );

    stream.end(buffer);
  });
};