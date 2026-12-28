import base64
import io
import unittest
from fastapi.testclient import TestClient
from PIL import Image

from app.main import app


def make_test_jpeg_bytes() -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (64, 64), color=(20, 40, 120)).save(buf, format="JPEG")
    return buf.getvalue()


class FastAPIServiceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.client_cm = TestClient(app)
        cls.client = cls.client_cm.__enter__()

    @classmethod
    def tearDownClass(cls) -> None:
        cls.client_cm.__exit__(None, None, None)

    def test_health(self) -> None:
        res = self.client.get("/health")
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertEqual(body["status"], "ok")
        self.assertTrue(body["modelLoaded"])

    def test_predict_multipart(self) -> None:
        res = self.client.post(
            "/predict",
            files={"image": ("shirt.jpg", make_test_jpeg_bytes(), "image/jpeg")},
        )
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertIn("predictions", body)
        self.assertGreaterEqual(len(body["predictions"]), 1)
        pred = body["predictions"][0]
        self.assertIn("category", pred)
        self.assertIn("confidence", pred)
        self.assertGreaterEqual(pred["confidence"], 0.0)
        self.assertLessEqual(pred["confidence"], 1.0)

    def test_recognize_clothing_base64(self) -> None:
        b64 = base64.b64encode(make_test_jpeg_bytes()).decode("ascii")
        res = self.client.post(
            "/recognize-clothing",
            json={"imageBase64": b64, "mimeType": "image/jpeg"},
        )
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertIn("predictions", body)
        self.assertEqual(len(body["predictions"]), 1)

    def test_invalid_image_rejected(self) -> None:
        res = self.client.post(
            "/predict",
            files={"image": ("bad.jpg", b"not-an-image", "image/jpeg")},
        )
        self.assertEqual(res.status_code, 400)

    def test_missing_payload_rejected(self) -> None:
        res = self.client.post("/recognize-clothing", json={})
        self.assertEqual(res.status_code, 400)


if __name__ == "__main__":
    unittest.main()
