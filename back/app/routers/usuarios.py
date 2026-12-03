from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Usuario
from app.schemas import UsuarioOut, UsuarioUpdate
from app.security import hash_password, usuario_actual
from app.utils import aplicar_cambios, registrar

router = APIRouter(prefix="/usuarios", tags=["Usuarios"])


@router.get("/{usuario_id}", response_model=UsuarioOut, summary="Consulta los datos de un médico")
def ver_usuario(usuario_id: int, db: Session = Depends(get_db), _: Usuario = Depends(usuario_actual)):
    usuario = db.get(Usuario, usuario_id)
    if usuario is None:
        raise HTTPException(404, "Usuario no encontrado")
    return usuario


@router.patch("/{usuario_id}", response_model=UsuarioOut, summary="Edita tu propio perfil")
def editar_usuario(usuario_id: int, datos: UsuarioUpdate, db: Session = Depends(get_db),
                   actual: Usuario = Depends(usuario_actual)):
    if usuario_id != actual.id:
        raise HTTPException(403, "Solo puedes editar tu propio perfil")
    cambios = datos.model_dump(exclude_unset=True)
    nueva = cambios.pop("contraseña", None)
    campos = aplicar_cambios(actual, cambios, ("nombre",))
    if nueva:
        actual.password_hash = hash_password(nueva)
        campos.append("contraseña")  # la bitácora anota que cambió, nunca el valor
    if campos:
        registrar(db, actual, "modificacion", "usuarios", actual.id, detalle={"campos": campos})
    db.commit()
    return actual
