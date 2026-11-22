import { Request, Response } from "express";
import pool from "../config/db";
import { extractPhotoMetadata } from "../services/metadata.service";
import { uploadToCloudinary } from "../services/cloudinary.service";
import { v2 as cloudinary } from "cloudinary";

export const uploadPhoto = async (
  req: Request,
  res: Response
): Promise<void> => {
  let cloudinaryPublicId: string | null = null;

  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "Please select a photo",
      });
      return;
    }

    // Your authentication middleware must provide this ID.
    const userId = req.user.id;

    // 1. Extract metadata
    const metadata = await extractPhotoMetadata(req.file.buffer);

    // 2. Upload image to Cloudinary
    const cloudinaryResult = await uploadToCloudinary(
      req.file.buffer
    );

    cloudinaryPublicId = cloudinaryResult.public_id;

    // 3. Save photo information in PostgreSQL
    const query = `
      INSERT INTO photos (
        user_id,
        file_name,
        file_size,
        mime_type,

        cloudinary_public_id,
        image_url,
        format,

        camera_make,
        camera_model,
        lens_model,

        latitude,
        longitude,
        date_taken,

        width,
        height,
        orientation,

        iso,
        aperture,
        shutter_speed,
        focal_length
      )
      VALUES (
        $1, $2, $3, $4,
        $5, $6, $7,
        $8, $9, $10,
        $11, $12, $13,
        $14, $15, $16,
        $17, $18, $19, $20
      )
      RETURNING *
    `;

    const values = [
      userId,
      req.file.originalname,
      req.file.size,
      req.file.mimetype,

      cloudinaryResult.public_id,
      cloudinaryResult.secure_url,
      cloudinaryResult.format,

      metadata.cameraMake,
      metadata.cameraModel,
      metadata.lensModel,

      metadata.latitude,
      metadata.longitude,
      metadata.dateTaken,

      metadata.width,
      metadata.height,
      metadata.orientation,

      metadata.iso,
      metadata.aperture,
      metadata.shutterSpeed,
      metadata.focalLength,
    ];

    const result = await pool.query(query, values);

    res.status(201).json({
      success: true,
      message: "Photo uploaded successfully",
      photo: result.rows[0],
    });

  } catch (error) {
    console.error("Photo upload error:", error);

    // Remove Cloudinary image if database insertion failed.
    if (cloudinaryPublicId) {
      try {
        await cloudinary.uploader.destroy(cloudinaryPublicId);
      } catch (cleanupError) {
        console.error("Cloudinary cleanup failed:", cleanupError);
      }
    }

    res.status(500).json({
      success: false,
      message: "Failed to upload photo",
    });
  }
};