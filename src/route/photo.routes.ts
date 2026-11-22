import { Router } from "express";
import upload from "../config/cloudinary";
import { uploadPhoto, getPhotos} from "../controller/photo.controller";

const router = Router();

router.post("/upload",upload.single("image"), uploadPhoto);
router.get("/photos", getPhotos);

export default router;
