import hashlib

from PIL import Image
from imagehash import phash


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def perceptual_hash(data: bytes) -> str:
    with Image.open(__import__("io").BytesIO(data)) as image:
        image.load()
        return str(phash(image.convert("RGB")))
