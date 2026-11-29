"""Solo para desarrollo: pone una contraseña real a los usuarios del seed (que traen 'PENDIENTE_HASH').

    python -m app.seed_passwords            # contraseña: skinmed123
    python -m app.seed_passwords OtraClave1
"""
import sys

from sqlalchemy import update

from app.database import SessionLocal
from app.models import Usuario
from app.security import hash_password

if __name__ == "__main__":
    clave = sys.argv[1] if len(sys.argv) > 1 else "skinmed123"
    with SessionLocal() as db:
        n = db.execute(update(Usuario).where(Usuario.password_hash == "PENDIENTE_HASH")
                       .values(password_hash=hash_password(clave))).rowcount
        db.commit()
    print(f"{n} usuario(s) actualizados. Contraseña: {clave}")
