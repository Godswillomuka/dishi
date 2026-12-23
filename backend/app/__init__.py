
from flask import Flask
from dotenv import load_dotenv
from pathlib import Path


def create_app():
    project_root = Path(__file__).resolve().parents[2]
    load_dotenv(project_root / ".env.local")

    from app.config import Config
    from app.extensions import db, migrate, jwt, cors

    app = Flask(__name__)
    app.config.from_object(Config)

    if not app.config.get("SQLALCHEMY_DATABASE_URI"):
        raise RuntimeError(
            "DATABASE_URL is missing from the project root .env.local"
        )

    # SQLAlchemy connection pool configuration
    app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {
        "pool_pre_ping": True,
        "pool_recycle": 300,
        "pool_size": 5,
        "max_overflow": 2,
        "pool_timeout": 30,
    }

    # Initialize database
    db.init_app(app)

    from app.models import User

    # Initialize extensions
    migrate.init_app(app, db)
    jwt.init_app(app)

    # Configure CORS
    cors.init_app(
        app,
        resources={
            r"/api/*": {
                "origins": [
                    "http://localhost:5173",
                    "http://127.0.0.1:5173",
                    "https://dishi-beta.vercel.app/"
                ]
            }
        },
    )

    # Register routes
    from app.routes.health import health_bp
    from app.routes.auth import auth_bp

    app.register_blueprint(health_bp, url_prefix="/api")
    app.register_blueprint(auth_bp, url_prefix="/api/auth")

    return app
