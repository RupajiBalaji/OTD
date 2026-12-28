import mongoose from "mongoose";
import type { Request, Response, NextFunction } from "express";

import type { AuthenticatedRequest } from "../../middlewares/auth.middleware";

import {
    uploadWardrobeItemImage,
    deleteWardrobeItemImage,
    WardrobeImageServiceError,
} from "./wardrobe-image.service";

import {
    getImageStream,
    GridFSServiceError,
} from "../../integrations/storage/gridfs.service";

import {
    detectClothingAttributes,
} from "./clothing-recognition.service";

import {
    AiServiceError,
} from "../../integrations/ai/clothing-recognition.client";

function handleImageControllerError(
    error: unknown,
    res: Response,
): void {
    if (error instanceof WardrobeImageServiceError) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
        return;
    }

    if (error instanceof AiServiceError) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
        return;
    }

    res.status(500).json({
        success: false,
        message:
            "An unexpected error occurred while processing the wardrobe image.",
    });
}

function getAuthenticatedUserId(
    req: AuthenticatedRequest,
    res: Response,
): string | null {
    if (!req.user?.id) {
        res.status(401).json({
            success: false,
            message: "Authentication is required.",
        });
        return null;
    }

    return req.user.id;
}

function getWardrobeItemId(
    param: string | string[] | undefined,
): string | null {
    if (typeof param !== "string" || !param.trim()) {
        return null;
    }

    return param.trim();
}

/**
 * POST /api/wardrobe/:id/image
 * Uploads or replaces the image for a wardrobe item.
 * Requires upload middleware to populate req.file.
 */
export async function uploadWardrobeItemImageController(
    req: AuthenticatedRequest,
    res: Response,
    _next: NextFunction,
): Promise<void> {
    const userId = getAuthenticatedUserId(req, res);
    if (!userId) return;

    const itemId = getWardrobeItemId(req.params.id);

    if (!itemId) {
        res.status(400).json({
            success: false,
            message: "A valid wardrobe item ID is required.",
        });
        return;
    }

    const file = req.file;

    if (!file) {
        res.status(400).json({
            success: false,
            message: "Please upload an image using the 'image' field.",
        });
        return;
    }

    try {
        const result = await uploadWardrobeItemImage(
            userId,
            itemId,
            {
                filename: file.originalname,
                contentType: file.mimetype,
                buffer: file.buffer,
            },
        );

        res.status(200).json({
            success: true,
            message: "Wardrobe image uploaded successfully.",
            data: result,
        });
    } catch (error: unknown) {
        handleImageControllerError(error, res);
    }
}

/**
 * DELETE /api/wardrobe/:id/image
 * Deletes the image attached to a wardrobe item.
 */
export async function deleteWardrobeItemImageController(
    req: AuthenticatedRequest,
    res: Response,
    _next: NextFunction,
): Promise<void> {
    const userId = getAuthenticatedUserId(req, res);
    if (!userId) return;

    const itemId = getWardrobeItemId(req.params.id);

    if (!itemId) {
        res.status(400).json({
            success: false,
            message: "A valid wardrobe item ID is required.",
        });
        return;
    }

    try {
        await deleteWardrobeItemImage(userId, itemId);

        res.status(200).json({
            success: true,
            message: "Wardrobe image deleted successfully.",
        });
    } catch (error: unknown) {
        handleImageControllerError(error, res);
    }
}

/**
 * GET /api/wardrobe/images/:fileId
 * Streams a stored image from MongoDB GridFS.
 */
export async function getWardrobeImageStreamController(
    req: Request,
    res: Response,
    _next: NextFunction,
): Promise<void> {
    const rawFileId = req.params.fileId;
    const fileId = typeof rawFileId === "string" ? rawFileId : Array.isArray(rawFileId) ? rawFileId[0] : null;

    if (!fileId || !mongoose.isValidObjectId(fileId)) {
        res.status(400).json({
            success: false,
            message: "Invalid image file ID format.",
        });
        return;
    }

    try {
        const stream = getImageStream(fileId);

        stream.on("error", (error: unknown) => {
            if (!res.headersSent) {
                res.status(404).json({
                    success: false,
                    message: "Image file not found in storage.",
                });
            }
        });

        // Set default Content-Type for image responses
        res.setHeader("Content-Type", "image/jpeg");
        stream.pipe(res);
    } catch (error: unknown) {
        if (error instanceof GridFSServiceError) {
            res.status(error.statusCode).json({
                success: false,
                message: error.message,
            });
            return;
        }

        handleImageControllerError(error, res);
    }
}

/**
 * POST /api/wardrobe/recognize
 * Analyzes a garment image via the FastAPI AI service and returns predictions.
 */
export async function recognizeGarmentController(
    req: AuthenticatedRequest,
    res: Response,
    _next: NextFunction,
): Promise<void> {
    const userId = getAuthenticatedUserId(req, res);
    if (!userId) return;

    const file = req.file;
    const body = req.body || {};

    let imageUrl = body.imageUrl;
    let imageBase64 = body.imageBase64;
    const minimumConfidence = body.minimumConfidence !== undefined ? Number(body.minimumConfidence) : 0.65;

    if (!Number.isFinite(minimumConfidence) || minimumConfidence < 0 || minimumConfidence > 1) {
        res.status(400).json({
            success: false,
            message: "minimumConfidence must be a number between 0 and 1.",
        });
        return;
    }

    if (file) {
        imageBase64 = file.buffer.toString("base64");
    }

    if (!imageUrl && !imageBase64) {
        res.status(400).json({
            success: false,
            message: "Please upload an image file or provide an imageUrl/imageBase64.",
        });
        return;
    }

    try {
        const result = await detectClothingAttributes(
            {
                imageUrl,
                imageBase64,
                mimeType: file?.mimetype || body.mimeType,
            },
            minimumConfidence,
        );

        res.status(200).json({
            success: true,
            message: "Garment recognized successfully.",
            data: result,
        });
    } catch (error: unknown) {
        handleImageControllerError(error, res);
    }
}
