"""Almacenamiento de archivos (firmas y fotos). La base de datos solo guarda la ruta relativa."""
import os
from pathlib import Path

from fastapi import HTTPException

STORAGE_DIR = Path(os.getenv("STORAGE_DIR", Path(__file__).resolve().parent.parent / "storage"))

PNG = b"\x89PNG\r\n\x1a\n"
JPEG = b"\xff\xd8\xff"


def extension_de(contenido: bytes) -> str | None:
    """Detecta el tipo real por los primeros bytes (no confiamos en el nombre ni en el Content-Type)."""
    if contenido.startswith(PNG):
        return "png"
    if contenido.startswith(JPEG):
        return "jpg"
    return None


def ruta_absoluta(ruta_relativa: str) -> Path:
    base = STORAGE_DIR.resolve()
    destino = (base / ruta_relativa).resolve()
    if base not in destino.parents:
        raise HTTPException(400, "Ruta de archivo inválida")
    return destino


def guardar(ruta_relativa: str, contenido: bytes) -> None:
    destino = ruta_absoluta(ruta_relativa)
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_bytes(contenido)
