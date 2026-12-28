import { Router } from "express";

import { authMiddleware } from "../../middlewares/auth.middleware";
import { uploadSingleImage } from "../../middlewares/upload.middleware";

import {
    uploadWardrobeItemImageController,
    deleteWardrobeItemImageController,
    getWardrobeImageStreamController,
    recognizeGarmentController,
} from "./wardrobe-image.controller";

const router = Router();

// Stream image from GridFS - public or authenticated read
router.get(
    "/images/:fileId",
    getWardrobeImageStreamController,
);

// All subsequent image management endpoints require authentication.
router.use(authMiddleware);

// AI Garment recognition from image (FastAPI ML service integration)
router.post(
    "/recognize",
    uploadSingleImage,
    recognizeGarmentController,
);

// Upload or replace an item's image.
// The uploaded file must use the multipart field name "image".
router.post(
    "/:id/image",
    uploadSingleImage,
    uploadWardrobeItemImageController,
);

// Delete an item's image.
router.delete(
    "/:id/image",
    deleteWardrobeItemImageController,
);

export default router;
