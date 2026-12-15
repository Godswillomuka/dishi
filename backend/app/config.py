import os

class Config:
    APP_ENV = os.getenv("APP_ENV", "development")
    IS_PRODUCTION = APP_ENV == "production"

    SECRET_KEY = os.getenv("SECRET_KEY")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")

    if IS_PRODUCTION and not SECRET_KEY:
        raise RuntimeError("SECRET_KEY must be configured in production.")

    if IS_PRODUCTION and not JWT_SECRET_KEY:
        raise RuntimeError("JWT_SECRET_KEY must be configured in production.")

    # Development-only fallbacks. Production must use environment secrets.
    SECRET_KEY = SECRET_KEY or "dev-only-change-this"
    JWT_SECRET_KEY = JWT_SECRET_KEY or "dev-only-change-this-too"

    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL")

    if SQLALCHEMY_DATABASE_URI and SQLALCHEMY_DATABASE_URI.startswith("postgres://"):
        SQLALCHEMY_DATABASE_URI = SQLALCHEMY_DATABASE_URI.replace(
            "postgres://",
            "postgresql://",
            1,
        )

    SQLALCHEMY_TRACK_MODIFICATIONS = False

    JWT_ACCESS_TOKEN_EXPIRES = 60 * 60
