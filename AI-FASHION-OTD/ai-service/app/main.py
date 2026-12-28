from __future__ import annotations

import base64
import io
import urllib.request
import uuid
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, File, HTTPException, Request, UploadFile
from PIL import Image, UnidentifiedImageError

from app.classifier import MODEL_ID, classifier


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Preload FashionCLIP weights on startup so first request is fast
    classifier.load()
    yield


app = FastAPI(
    title="AI Fashion Companion - FashionCLIP Service",
    version="1.0.0",
    lifespan=lifespan,
)


def decode_image_bytes(raw_bytes: bytes) -> Image.Image:
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded image is empty.")
    try:
        img = Image.open(io.BytesIO(raw_bytes))
        img.verify()
        img = Image.open(io.BytesIO(raw_bytes))
        return img.convert("RGB")
    except (UnidentifiedImageError, OSError) as exc:
        raise HTTPException(status_code=400, detail=f"Invalid or corrupted image file: {exc}") from exc


async def extract_image_from_request(
    request: Request,
    image: UploadFile | None = None,
    file: UploadFile | None = None,
) -> Image.Image:
    upload = image or file
    if upload is not None:
        raw = await upload.read()
        return decode_image_bytes(raw)

    content_type = request.headers.get("content-type", "")
    if "application/json" in content_type:
        try:
            body: dict[str, Any] = await request.json()
        except Exception as exc:
            raise HTTPException(status_code=400, detail="Invalid JSON payload.") from exc

        image_b64 = body.get("imageBase64")
        image_url = body.get("imageUrl")

        if isinstance(image_b64, str) and image_b64.strip():
            # Strip optional data URI prefix
            if "," in image_b64 and image_b64.strip().startswith("data:"):
                image_b64 = image_b64.split(",", 1)[1]
            try:
                raw = base64.b64decode(image_b64, validate=True)
            except Exception as exc:
                raise HTTPException(status_code=400, detail="Invalid base64 image data.") from exc
            return decode_image_bytes(raw)

        if isinstance(image_url, str) and image_url.strip():
            if not (image_url.startswith("http://") or image_url.startswith("https://")):
                raise HTTPException(status_code=400, detail="imageUrl must start with http:// or https://.")
            try:
                req = urllib.request.Request(image_url, headers={"User-Agent": "AI-Fashion-OTD/1.0"})
                with urllib.request.urlopen(req, timeout=10) as resp:
                    raw = resp.read()
                return decode_image_bytes(raw)
            except HTTPException:
                raise
            except Exception as exc:
                raise HTTPException(status_code=400, detail=f"Failed to download imageUrl: {exc}") from exc

    raise HTTPException(
        status_code=400,
        detail="Provide a multipart 'image' file or JSON 'imageBase64' / 'imageUrl'.",
    )


def run_recognition(img: Image.Image) -> dict[str, Any]:
    try:
        predictions = classifier.predict(img)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Model inference failed: {exc}") from exc

    return {
        "predictions": predictions,
        "modelVersion": MODEL_ID,
        "requestId": str(uuid.uuid4()),
    }


@app.get("/health")
async def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "model": MODEL_ID,
        "modelLoaded": classifier.is_loaded,
    }


@app.post("/predict")
async def predict_endpoint(
    request: Request,
    image: UploadFile | None = File(default=None),
    file: UploadFile | None = File(default=None),
) -> dict[str, Any]:
    img = await extract_image_from_request(request, image=image, file=file)
    return run_recognition(img)


@app.post("/recognize-clothing")
async def recognize_clothing_endpoint(
    request: Request,
    image: UploadFile | None = File(default=None),
    file: UploadFile | None = File(default=None),
) -> dict[str, Any]:
    img = await extract_image_from_request(request, image=image, file=file)
    return run_recognition(img)
