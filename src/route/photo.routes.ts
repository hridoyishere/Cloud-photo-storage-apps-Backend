import { Router } from "express";
import upload from "../config/cloudinary";
import { uploadPhoto } from "../controller/photo.controller";

const router = Router();

router.post("/upload",upload.single("image"), uploadPhoto);

export default router;
