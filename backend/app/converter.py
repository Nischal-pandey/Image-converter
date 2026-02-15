import io
import logging
from PIL import Image
import pillow_avif  # noqa: F401 — registers AVIF plugin

logger = logging.getLogger(__name__)

FORMAT_MAP = {
    "png": "PNG",
    "jpeg": "JPEG",
    "webp": "WEBP",
    "avif": "AVIF",
    "tiff": "TIFF",
}

MIME_MAP = {
    "png": "image/png",
    "jpeg": "image/jpeg",
    "webp": "image/webp",
    "avif": "image/avif",
    "tiff": "image/tiff",
}


def convert_image(
    image_data: bytes,
    target_format: str,
    quality: int = 85,
    resize_width: int | None = None,
    resize_height: int | None = None,
    preserve_metadata: bool = False,
) -> tuple[bytes, str, dict]:
    img = Image.open(io.BytesIO(image_data))
    original_format = img.format or "UNKNOWN"
    original_size = img.size

    exif_data = None
    if preserve_metadata:
        exif_data = img.info.get("exif")

    if resize_width or resize_height:
        w, h = img.size
        if resize_width and resize_height:
            new_size = (resize_width, resize_height)
        elif resize_width:
            ratio = resize_width / w
            new_size = (resize_width, int(h * ratio))
        else:
            ratio = resize_height / h
            new_size = (int(w * ratio), resize_height)
        img = img.resize(new_size, Image.LANCZOS)

    pil_format = FORMAT_MAP[target_format]

    if pil_format in ("JPEG",) and img.mode in ("RGBA", "P", "LA"):
        img = img.convert("RGB")
    elif img.mode == "P":
        img = img.convert("RGBA")

    output = io.BytesIO()
    save_kwargs = {}

    if pil_format in ("JPEG", "WEBP", "AVIF"):
        save_kwargs["quality"] = quality
    if exif_data and pil_format in ("JPEG", "PNG", "WEBP", "TIFF"):
        save_kwargs["exif"] = exif_data

    img.save(output, format=pil_format, **save_kwargs)
    result_bytes = output.getvalue()

    info = {
        "original_format": original_format,
        "original_dimensions": {"width": original_size[0], "height": original_size[1]},
        "new_dimensions": {"width": img.size[0], "height": img.size[1]},
        "new_size_bytes": len(result_bytes),
        "target_format": target_format,
    }

    return result_bytes, MIME_MAP[target_format], info
