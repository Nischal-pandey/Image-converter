import os

MAX_FILE_SIZE = 20 * 1024 * 1024  # 20MB
ALLOWED_MIME_TYPES = {
    "image/png", "image/jpeg", "image/webp", "image/avif",
    "image/tiff", "image/bmp", "image/gif",
}
SUPPORTED_FORMATS = {"png", "jpeg", "webp", "avif", "tiff"}
UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "uploads")
OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "..", "outputs")

os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)
