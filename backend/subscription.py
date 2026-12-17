import sqlite3
from datetime import datetime

DB_NAME = "edusphere.db"


def get_connection():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_connection()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS subscriptions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            course_name TEXT NOT NULL,
            amount REAL NOT NULL,
            status TEXT NOT NULL,
            payment_id TEXT,
            subscribed_at TEXT NOT NULL
        )
    """)

    conn.commit()
    conn.close()


def create_subscription(user_id, course_name, amount):
    conn = get_connection()

    payment_id = "DEMO-" + datetime.now().strftime("%Y%m%d%H%M%S")

    conn.execute("""
        INSERT INTO subscriptions
        (user_id, course_name, amount, status, payment_id, subscribed_at)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (
        user_id,
        course_name,
        amount,
        "ACTIVE",
        payment_id,
        datetime.now().isoformat()
    ))

    conn.commit()
    conn.close()

    return payment_id

def get_active_payment_id(user_id, course_name):
    conn = get_connection()

    result = conn.execute("""
        SELECT payment_id
        FROM subscriptions
        WHERE user_id = ?
        AND course_name = ?
        AND status = 'ACTIVE'
    """, (user_id, course_name)).fetchone()

    conn.close()

    if result:
        return result["payment_id"]

    return None



def has_active_subscription(user_id, course_name):
    conn = get_connection()

    result = conn.execute("""
        SELECT 1
        FROM subscriptions
        WHERE user_id = ?
        AND LOWER(TRIM(course_name)) = LOWER(TRIM(?))
        AND status = 'ACTIVE'
        LIMIT 1
    """, (str(user_id).strip(), str(course_name).strip())).fetchone()

    conn.close()

    return result is not None

def get_user_subscriptions(user_id):
    conn = get_connection()

    results = conn.execute("""
        SELECT course_name, amount, status, payment_id, subscribed_at
        FROM subscriptions
        WHERE user_id = ?
        AND status = 'ACTIVE'
        ORDER BY subscribed_at DESC
    """, (user_id,)).fetchall()

    conn.close()

    return [dict(row) for row in results]


init_db()