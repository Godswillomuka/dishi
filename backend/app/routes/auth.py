
import re

from flask import Blueprint, request, jsonify
from sqlalchemy import or_
from sqlalchemy.exc import IntegrityError
from flask_jwt_extended import create_access_token
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.models import User

auth_bp = Blueprint("auth", __name__)


@auth_bp.post("/register")
def register():
    data = request.get_json(silent=True) or {}

    username = data.get("username", "").strip()
    email = data.get("email", "").strip().lower()
    phone = data.get("phone")
    password = data.get("password", "")

    if not all([username, email, password]):
        return jsonify({
            "message": "Username, email and password are required."
        }), 400

    if not re.fullmatch(r"[A-Za-z0-9._-]{3,24}", username):
        return jsonify({
            "message": "Username must be 3–24 characters and contain only letters, numbers, dots, underscores or hyphens."
        }), 400

    if len(password) < 8:
        return jsonify({
            "message": "Password must be at least 8 characters."
        }), 400

    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        return jsonify({
            "message": "Please provide a valid email address."
        }), 400

    if phone is not None:
        phone = phone.strip() or None

    existing_user = User.query.filter(
        or_(
            User.username == username,
            User.email == email,
            User.phone == phone if phone else False
        )
    ).first()

    if existing_user:
        return jsonify({
            "message": "Username, email or phone number is already registered."
        }), 409

    user = User(
        username=username,
        email=email,
        phone=phone,
        role="customer"
    )

    user.set_password(password)

    try:
        db.session.add(user)
        db.session.commit()

        access_token = create_access_token(
            identity=str(user.id)
        )

        return jsonify({
            "message": "Account created successfully.",
            "user": user.to_dict(),
            "access_token": access_token
        }), 201

    except IntegrityError:
        db.session.rollback()
        return jsonify({
            "message": "Username, email or phone number is already registered."
        }), 409

    except Exception:
        db.session.rollback()
        return jsonify({
            "message": "Registration failed. Please try again."
        }), 500

@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}

    identity = data.get("identity", "").strip()
    password = data.get("password", "")

    if not identity or not password:
        return jsonify({
            "message": "Username, email or phone and password are required."
        }), 400

    user = User.query.filter(
        or_(
            User.email == identity.lower(),
            User.username == identity,
            User.phone == identity
        )
    ).first()

    if not user or not user.check_password(password):
        return jsonify({
            "message": "Invalid login credentials."
        }), 401

    if not user.is_active:
        return jsonify({
            "message": "This account is currently inactive."
        }), 403

    access_token = create_access_token(
        identity=str(user.id)
    )

    return jsonify({
        "message": "Login successful.",
        "user": user.to_dict(),
        "access_token": access_token
    }), 200


@auth_bp.get("/me")
@jwt_required()
def get_current_user():
    user_id = get_jwt_identity()

    user = db.session.get(User, int(user_id))

    if not user:
        return jsonify({
            "message": "User not found."
        }), 404

    if not user.is_active:
        return jsonify({
            "message": "Account is inactive."
        }), 403

    return jsonify({
        "user": user.to_dict()
    }), 200
