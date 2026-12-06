import { Router } from "express";
import upload from "../config/cloudinary";
import { uploadPhoto, getPhotos} from "../controller/photo.controller";
import { createUser,login } from "../controller/user.controler";

const router = Router();

router.post("/upload",upload.single("image"), uploadPhoto);
router.get("/photos", getPhotos);
router.post("/create/user",createUser);
router.post("/login/user",login);
export default router;
