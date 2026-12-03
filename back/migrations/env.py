"""Alembic usa la misma DATABASE_URL que la API (entorno o back/.env)."""
from alembic import context
from sqlalchemy import create_engine

from app.database import DATABASE_URL
from app.models import Base

if context.is_offline_mode():
    context.configure(url=DATABASE_URL, target_metadata=Base.metadata, literal_binds=True)
    with context.begin_transaction():
        context.run_migrations()
else:
    engine = create_engine(DATABASE_URL)
    with engine.connect() as connection:
        context.configure(connection=connection, target_metadata=Base.metadata)
        with context.begin_transaction():
            context.run_migrations()
    engine.dispose()
