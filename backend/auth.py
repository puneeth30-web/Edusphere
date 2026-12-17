import sqlite3
import hashlib
import re

DB_NAME = "edusphere.db"


def hash_password(password):
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def get_connection():
    return sqlite3.connect(DB_NAME)


def init_users_table():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE,
            phone TEXT UNIQUE,
            password TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    conn.commit()
    conn.close()


def validate_email(email):
    if not email:
        return False

    pattern = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"
    return re.match(pattern, email) is not None


def validate_phone(phone):
    if not phone:
        return False

    phone = phone.strip()

    return phone.isdigit() and 10 <= len(phone) <= 15


def register_user(name, email, phone, password):

    name = (name or "").strip()
    email = (email or "").strip().lower()
    phone = (phone or "").strip()
    password = password or ""

    if not name:
        return {
            "success": False,
            "message": "Name is required."
        }

    if not email and not phone:
        return {
            "success": False,
            "message": "Email or phone number is required."
        }

    if email and not validate_email(email):
        return {
            "success": False,
            "message": "Please enter a valid email address."
        }

    if phone and not validate_phone(phone):
        return {
            "success": False,
            "message": "Please enter a valid phone number."
        }

    if len(password) < 6:
        return {
            "success": False,
            "message": "Password must contain at least 6 characters."
        }

    conn = get_connection()
    cursor = conn.cursor()

    try:

        # Check existing email
        if email:
            cursor.execute(
                "SELECT id FROM users WHERE email = ?",
                (email,)
            )

            if cursor.fetchone():
                conn.close()

                return {
                    "success": False,
                    "message": "An account with this email already exists."
                }

        # Check existing phone
        if phone:
            cursor.execute(
                "SELECT id FROM users WHERE phone = ?",
                (phone,)
            )

            if cursor.fetchone():
                conn.close()

                return {
                    "success": False,
                    "message": "An account with this phone number already exists."
                }

        password_hash = hash_password(password)

        cursor.execute("""
            INSERT INTO users
            (name, email, phone, password)
            VALUES (?, ?, ?, ?)
        """, (
            name,
            email if email else None,
            phone if phone else None,
            password_hash
        ))

        user_id = cursor.lastrowid

        conn.commit()
        conn.close()

        return {
            "success": True,
            "message": "Account created successfully.",
            "user_id": str(user_id),
            "user_name": name,
            "email": email
        }

    except sqlite3.IntegrityError:
        conn.rollback()
        conn.close()

        return {
            "success": False,
            "message": "This email or phone number is already registered."
        }

    except Exception as e:
        conn.rollback()
        conn.close()

        return {
            "success": False,
            "message": str(e)
        }


def login_user(login, password):

    login = (login or "").strip()
    password = password or ""

    if not login:
        return {
            "success": False,
            "message": "Email or phone number is required."
        }

    if not password:
        return {
            "success": False,
            "message": "Password is required."
        }

    password_hash = hash_password(password)

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT id, name, email, phone
        FROM users
        WHERE (LOWER(email) = LOWER(?) OR phone = ?)
        AND password = ?
    """, (
        login,
        login,
        password_hash
    ))

    user = cursor.fetchone()

    conn.close()

    if not user:
        return {
            "success": False,
            "message": "Invalid email/phone number or password."
        }

    user_id, name, email, phone = user

    return {
        "success": True,
        "message": "Login successful.",
        "user_id": str(user_id),
        "user_name": name,
        "email": email or "",
        "phone": phone or ""
    }