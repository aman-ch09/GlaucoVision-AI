import ssl
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings

# 1. Create a real Python SSL Context required by NeonDB
ssl_context = ssl.create_default_context()

# 2. Inject it safely into the engine
engine = create_engine(
    settings.DATABASE_URL, 
    connect_args={"ssl_context": ssl_context}, 
    pool_pre_ping=True
)

# Create a SessionLocal class that will be used to spawn database sessions
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for our database models
Base = declarative_base()

# Dependency to get the database session in our endpoints
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()