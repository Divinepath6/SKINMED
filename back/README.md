# SKINMED: Backend

FastAPI + PostgreSQL + SQLAlchemy 2.0. Base de datos: Gustavo Zavala, Eduardo Perez, Elidor Peñuelas. La API (autenticación, endpoints, pruebas) se construyó encima de esa base.

| Archivo | Contenido |
|---|---|
| `db/schema.sql` | Tablas, llaves y restricciones (la fuente de verdad) |
| `db/seed.sql` | Datos de prueba |
| `docs/der.md` | Diagrama entidad-relación y qué tabla usa cada pantalla |
| `docs/endpoints.md` | **Catálogo de endpoints** (para llenar "Servicios y APIs" en Notion) |
| `app/main.py` | Aplicación FastAPI |
| `app/routers/` | Endpoints: `auth`, `usuarios`, `pacientes`, `clinico` (historia y notas), `archivos` (consentimientos y fotos), `citas` (agenda y bitácora) |
| `app/schemas.py` | Qué recibe y qué regresa cada endpoint |
| `app/security.py` | Contraseñas con bcrypt y sesión con JWT |
| `app/models.py`, `app/database.py` | Modelos y conexión |
| `tests/` | `test_schema.py` (base) y `test_api.py` (API) |

## Ponerlo a funcionar
```bash
pip install -r requirements.txt
# PowerShell: copia .env.example a .env y configura DATABASE_URL con tu URL de Neon.
Copy-Item .env.example .env
set SECRET_KEY=una-clave-larga-y-aleatoria
alembic upgrade head                # crea las tablas en la base de DATABASE_URL
# opcional, solo desarrollo: datos de prueba con  psql "<tu URL>" -f db/seed.sql
python -m app.seed_passwords        # solo desarrollo: contraseña skinmed123 para los usuarios del seed
python -m uvicorn app.main:app --reload
```
Todas las rutas cuelgan de `/api` (ej. `POST /api/auth/login`; se cambia con `API_PREFIX`). Abre `http://localhost:8000/docs`: ahí se prueba cada endpoint (botón **Authorize**, pega el token que devuelve `/auth/login`).

Usuario de prueba: `zaulo.alcaraz@skinmed.test` / `skinmed123`.

## Variables de entorno
| Variable | Para qué | Por defecto |
|---|---|---|
| `DATABASE_URL` | Conexión a PostgreSQL; se lee del entorno o del `.env` en la raíz (`postgresql://` se normaliza a `postgresql+psycopg://`) | `postgresql+psycopg://skinmed:skinmed@localhost:5432/skinmed` |
| `SECRET_KEY` (`JWT_SECRET` como alias) | Firma de los tokens. **Cámbiala al desplegar** | clave de desarrollo |
| `CODIGO_REGISTRO` | Si se define, `/auth/registro` exige ese código (evita que cualquiera cree una cuenta de médico) | sin código |
| `CORS_ORIGINS` (`CORS_ORIGIN` como alias) | Orígenes del frontend, separados por coma | `*` |
| `STORAGE_DIR` | Carpeta donde se guardan firmas y fotos | `./storage` |
| `TOKEN_HORAS` | Duración de la sesión | `8` |

## Pruebas
```bash
python -m pytest tests          # necesita DATABASE_URL y PostgreSQL arriba
```
Crean y borran sus propios esquemas (`skinmed_test`, `skinmed_api_test`); no tocan tus datos.

## Antes de entregar / desplegar
- Definir `SECRET_KEY` y `CODIGO_REGISTRO`, y poner `CORS_ORIGINS` con la dirección real del frontend.
- Usar HTTPS: el expediente clínico es información sensible.
- Todos los médicos ven todos los pacientes (el esquema no tiene roles ni asignación por médico).
- No hay límite de intentos de login ni recuperación de contraseña.
- `storage/` debe respaldarse junto con la base de datos (ahí viven firmas y fotos).

Si cambias una tabla, cambia `schema.sql` **y** `models.py`, y crea una migración nueva (`alembic revision -m "descripción"`). No edites `migrations/versions/0001_*`. Las pruebas fallan si un modelo tiene una columna que no existe en el SQL.
