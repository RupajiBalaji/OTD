import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import wardrobeImageRoutes from "../../src/modules/wardrobe/wardrobe-image.routes";

const JWT_SECRET = "test-secret-with-more-than-32-characters";
const USER_ID = "507f1f77bcf86cd799439011";

function createAccessToken(): string {
    return jwt.sign(
        { sub: USER_ID, email: "test@example.com", type: "access" },
        JWT_SECRET,
        { algorithm: "HS256", expiresIn: "15m" },
    );
}

const app = express();
app.use(express.json());
app.use("/api/wardrobe", wardrobeImageRoutes);

describe("Wardrobe recognition & image routes integration tests", () => {
    let accessToken: string;

    beforeEach(() => {
        process.env.JWT_ACCESS_SECRET = JWT_SECRET;
        process.env.AI_SERVICE_URL = "http://127.0.0.1:8000";
        accessToken = createAccessToken();
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.unstubAllEnvs();
        vi.restoreAllMocks();
    });

    it("returns 401 when no access token is provided to POST /api/wardrobe/recognize", async () => {
        const res = await request(app).post("/api/wardrobe/recognize");
        expect(res.status).toBe(401);
        expect(res.body.success).toBe(false);
    });

    it("returns 400 when neither image file nor imageUrl/imageBase64 is provided", async () => {
        const res = await request(app)
            .post("/api/wardrobe/recognize")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({});

        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });

    it("returns 400 when minimumConfidence is out of range", async () => {
        const res = await request(app)
            .post("/api/wardrobe/recognize")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({ imageBase64: "dGVzdA==", minimumConfidence: 1.5 });

        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });

    it("forwards multipart 'image' upload to FastAPI and returns validated prediction", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({
                predictions: [
                    {
                        category: "shirt",
                        color: "navy",
                        pattern: "solid",
                        style: ["smart-casual"],
                        season: ["summer"],
                        occasions: ["work"],
                        confidence: 0.89,
                    },
                ],
                modelVersion: "patrickjohncyh/fashion-clip",
                requestId: "req-123",
            }),
        });
        vi.stubGlobal("fetch", fetchMock);

        const validJpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0xff, 0xd9]);
        const res = await request(app)
            .post("/api/wardrobe/recognize")
            .set("Authorization", `Bearer ${accessToken}`)
            .attach("image", validJpeg, { filename: "shirt.jpg", contentType: "image/jpeg" });

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.requiresUserConfirmation).toBe(true);
        expect(res.body.data.predictions[0].category).toBe("shirt");
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("returns 503 when AI_SERVICE_URL is not configured", async () => {
        vi.stubEnv("AI_SERVICE_URL", "");
        const res = await request(app)
            .post("/api/wardrobe/recognize")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({ imageUrl: "https://example.com/shirt.jpg" });

        expect(res.status).toBe(503);
        expect(res.body.success).toBe(false);
    });

    it("returns 502 when FastAPI returns an upstream error", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 400 }));

        const res = await request(app)
            .post("/api/wardrobe/recognize")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({ imageUrl: "https://example.com/shirt.jpg" });

        expect(res.status).toBe(502);
        expect(res.body.success).toBe(false);
    });

    it("returns 400 on GET /api/wardrobe/images/:fileId for invalid ObjectId", async () => {
        const res = await request(app).get("/api/wardrobe/images/not-an-objectid");
        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });
});
