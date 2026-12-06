import type { Request, Response } from "express";
import pool from "../config/db";
import { streamUpload } from "../middleware/Upload_to_cloudinary";
import { extractPhotoMetadata } from "../services/metadata.service";

export const uploadPhoto = async (req: Request, res: Response) => {
  try {
    // 2. Check for the file (critical)
    console.log("Req found!")
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Doctor image is required",
      });
    }

    // for now demo
    const userId = "550e8400-e29b-41d4-a716-446655440000";

    // Metedata
    const metadata = await extractPhotoMetadata(req.file.buffer);

    // 3. AWAIT the upload
    const uploadResult: any = await streamUpload(req.file, "cloud_photos");
    const finalImageUrl = uploadResult.secure_url;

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

      uploadResult.public_id,
      uploadResult.secure_url,
      uploadResult.format,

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

    res.status(200).json({
      success: true,
      message: "Photo uploaded successfully",
      photo: result.rows[0],
    });
  } catch (error) {
    console.error("Error adding doctor:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


export const getPhotos = async (req: Request, res: Response) => {
  try {
    const query = `
      SELECT * FROM photos
      ORDER BY date_taken DESC
    `;

    const result = await pool.query(query);

    res.status(200).json({
      success: true,
      photos: result.rows,
    });
  } catch (error) {
    console.error("Error fetching photos:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};