from __future__ import annotations

import os
from typing import Any

import torch
from PIL import Image, ImageOps
from transformers import CLIPModel, CLIPProcessor

MODEL_ID = os.getenv("FASHIONCLIP_MODEL_ID", "patrickjohncyh/fashion-clip")

# Exact ClothingCategory enum expected by Node.js wardrobe-attributes.validator.ts
CATEGORIES = [
    "shirt",
    "tshirt",
    "top",
    "blouse",
    "trousers",
    "jeans",
    "shorts",
    "skirt",
    "dress",
    "jacket",
    "coat",
    "sweater",
    "hoodie",
    "suit",
    "shoes",
    "accessory",
    "other",
]

CATEGORY_PROMPTS = [f"a photo of a {cat}" for cat in CATEGORIES]

COLORS = ["black", "white", "navy", "blue", "beige", "gray", "red", "green", "brown", "pink", "olive", "yellow"]
COLOR_PROMPTS = [f"a {c} colored garment" for c in COLORS]

STYLES = ["casual", "formal", "smart-casual", "streetwear", "sporty", "minimalist", "party", "traditional"]
STYLE_PROMPTS = [f"{s} fashion style" for s in STYLES]

SEASONS = ["spring", "summer", "autumn", "winter", "all-season"]
SEASON_PROMPTS = [f"clothing suitable for {s}" for s in SEASONS]

PATTERNS = ["solid", "striped", "plaid", "floral", "graphic", "denim", "knit"]
PATTERN_PROMPTS = [f"a {p} pattern garment" for p in PATTERNS]


class FashionCLIPClassifier:
    """Real FashionCLIP zero-shot garment attribute classifier with square padding."""

    def __init__(self, model_id: str = MODEL_ID) -> None:
        self.model_id = model_id
        self._model: CLIPModel | None = None
        self._processor: CLIPProcessor | None = None

    @property
    def is_loaded(self) -> bool:
        return self._model is not None and self._processor is not None

    def load(self) -> None:
        if not self.is_loaded:
            self._processor = CLIPProcessor.from_pretrained(self.model_id)
            self._model = CLIPModel.from_pretrained(self.model_id)
            self._model.eval()

    @staticmethod
    def pad_to_square(image: Image.Image, fill_color: tuple[int, int, int] = (255, 255, 255)) -> Image.Image:
        """Pad image to a square aspect ratio before CLIP preprocessing to prevent distortion."""
        rgb = image.convert("RGB")
        max_side = max(rgb.size)
        return ImageOps.pad(rgb, (max_side, max_side), color=fill_color, centering=(0.5, 0.5))

    def _rank_prompts(self, image: Image.Image, prompts: list[str]) -> list[tuple[int, float]]:
        assert self._model is not None and self._processor is not None
        inputs = self._processor(text=prompts, images=image, return_tensors="pt", padding=True)
        with torch.no_grad():
            outputs = self._model(**inputs)
            probs = outputs.logits_per_image.softmax(dim=1)[0].tolist()
        ranked = sorted(enumerate(probs), key=lambda x: x[1], reverse=True)
        return ranked

    def predict(self, image: Image.Image) -> list[dict[str, Any]]:
        self.load()
        padded = self.pad_to_square(image)

        cat_ranked = self._rank_prompts(padded, CATEGORY_PROMPTS)
        color_ranked = self._rank_prompts(padded, COLOR_PROMPTS)
        style_ranked = self._rank_prompts(padded, STYLE_PROMPTS)
        season_ranked = self._rank_prompts(padded, SEASON_PROMPTS)
        pattern_ranked = self._rank_prompts(padded, PATTERN_PROMPTS)

        top_cat_idx, top_cat_conf = cat_ranked[0]
        top_color_idx, _ = color_ranked[0]
        top_style_idx, _ = style_ranked[0]
        top_season_idx, _ = season_ranked[0]
        top_pattern_idx, _ = pattern_ranked[0]

        prediction = {
            "category": CATEGORIES[top_cat_idx],
            "color": COLORS[top_color_idx],
            "pattern": PATTERNS[top_pattern_idx],
            "style": [STYLES[top_style_idx]],
            "season": [SEASONS[top_season_idx]],
            "occasions": ["casual" if STYLES[top_style_idx] in ("casual", "streetwear", "sporty") else "work"],
            "confidence": round(float(top_cat_conf), 4),
        }
        return [prediction]


classifier = FashionCLIPClassifier()
