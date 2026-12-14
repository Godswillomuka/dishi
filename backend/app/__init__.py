
from flask import Flask
from dotenv import load_dotenv
from pathlib import Path


def create_app():
    # Load environment variables first
    project_root = Path(__file__).resolve().parents[2]
    load_dotenv(project_root / ".env.local")

    # Import Config only after loading environment variables
    from app.config import Config
    from app.extensions import db, migrate, jwt, cors

    app = Flask(__name__)
    app.config.from_object(Config)

    if not app.config.get("SQLALCHEMY_DATABASE_URI"):
        raise RuntimeError("DATABASE_URL is missing from the project root .env.local")

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    cors.init_app(
        app,
        resources={r"/api/*": {"origins": ["http://localhost:5173"]}}
    )

    from app.routes.health import health_bp
    app.register_blueprint(health_bp, url_prefix="/api")

    return app
