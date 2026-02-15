import io
import logging
import os
import re
import uuid
import zipfile

from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse

from .config import MAX_FILE_SIZE, ALLOWED_MIME_TYPES, SUPPORTED_FORMATS
from .converter import convert_image

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Image Type Converter API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

converted_files: dict[str, tuple[bytes, str, str]] = {}


def sanitize_filename(name: str) -> str:
    name = os.path.basename(name)
    name = re.sub(r'[^\w\-.]', '_', name)
    return name or "converted"


@app.get("/api/health")
async def health():
    return {"status": "ok"}


@app.post("/api/convert")
async def convert(
    files: list[UploadFile] = File(...),
    target_format: str = Form("png"),
    quality: int = Form(85),
    resize_width: int | None = Form(None),
    resize_height: int | None = Form(None),
    preserve_metadata: bool = Form(False),
):
    if target_format not in SUPPORTED_FORMATS:
        raise HTTPException(400, f"Unsupported format: {target_format}. Supported: {', '.join(SUPPORTED_FORMATS)}")

    if quality < 0 or quality > 100:
        raise HTTPException(400, "Quality must be between 0 and 100")

    if not files:
        raise HTTPException(400, "No files provided")

    results = []

    for upload_file in files:
        if upload_file.content_type and upload_file.content_type not in ALLOWED_MIME_TYPES:
            raise HTTPException(400, f"Unsupported file type: {upload_file.content_type}")

        data = await upload_file.read()
        if len(data) > MAX_FILE_SIZE:
            raise HTTPException(400, f"File {upload_file.filename} exceeds 20MB limit")

        try:
            result_bytes, mime_type, info = convert_image(
                data, target_format, quality,
                resize_width, resize_height, preserve_metadata,
            )
        except Exception as e:
            logger.error(f"Conversion error for {upload_file.filename}: {e}")
            raise HTTPException(500, f"Failed to convert {upload_file.filename}: {str(e)}")

        file_id = str(uuid.uuid4())
        base = os.path.splitext(sanitize_filename(upload_file.filename or "image"))[0]
        out_name = f"{base}.{target_format}"

        converted_files[file_id] = (result_bytes, mime_type, out_name)

        results.append({
            "file_id": file_id,
            "filename": out_name,
            "original_filename": upload_file.filename,
            "download_url": f"/api/download/{file_id}",
            **info,
        })

    return {"success": True, "files": results}


@app.get("/api/download/{file_id}")
async def download(file_id: str):
    if file_id not in converted_files:
        raise HTTPException(404, "File not found or expired")

    data, mime_type, filename = converted_files[file_id]
    return StreamingResponse(
        io.BytesIO(data),
        media_type=mime_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.post("/api/download-zip")
async def download_zip(file_ids: list[str]):
    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zf:
        for fid in file_ids:
            if fid not in converted_files:
                raise HTTPException(404, f"File {fid} not found")
            data, _, filename = converted_files[fid]
            zf.writestr(filename, data)

    zip_buffer.seek(0)
    return StreamingResponse(
        zip_buffer,
        media_type="application/zip",
        headers={"Content-Disposition": 'attachment; filename="converted_images.zip"'},
    )
