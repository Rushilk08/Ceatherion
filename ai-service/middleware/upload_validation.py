import io
from fastapi import HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError

ALLOWED_TYPES = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}


async def validate_upload(upload: UploadFile, max_mb: int) -> tuple[bytes, dict]:
    if not upload:
        raise HTTPException(status_code=400, detail="No image uploaded.")
    data = await upload.read()
    if len(data) > max_mb * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image exceeds configured size limit.")
    mime = upload.content_type
    if mime not in ALLOWED_TYPES:
        raise HTTPException(status_code=415, detail="Unsupported image format.")
    try:
        with Image.open(io.BytesIO(data)) as image:
            image.verify()
        with Image.open(io.BytesIO(data)) as image:
            width, height = image.size
            exif = image.getexif()
            metadata = {str(k): str(v) for k, v in exif.items()} if exif else {}
    except (UnidentifiedImageError, OSError):
        raise HTTPException(status_code=400, detail="Corrupted or invalid image.")
    return data, {"width": width, "height": height, "metadata": metadata}
