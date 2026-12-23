
from flask import Blueprint, jsonify
from sqlalchemy import text

from app.extensions import db

health_bp = Blueprint("health", __name__)


@health_bp.get("/")
def health():
    try:
        db.session.execute(text("SELECT 1"))
        return jsonify({
            "status": "healthy",
            "database": "connected",
            "message": "Dishi API is running!"
        }), 200

    except Exception:
        db.session.rollback()
        return jsonify({
            "status": "unhealthy",
            "database": "disconnected"
        }), 500
