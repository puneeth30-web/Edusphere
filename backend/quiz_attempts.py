import sqlite3
import os
from datetime import datetime

DB_NAME = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "edusphere.db"
)


def get_connection():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_connection()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS quiz_attempts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            course_name TEXT NOT NULL,
            topic TEXT,
            subtopic TEXT,
            num_correct INTEGER DEFAULT 0,
            total_questions INTEGER DEFAULT 0,
            score_percentage REAL DEFAULT 0,
            time_taken INTEGER DEFAULT 0,
            attempted_at TEXT NOT NULL
        )
    """)

    conn.commit()
    conn.close()


def save_quiz_attempt(
    user_id,
    course_name,
    topic,
    subtopic,
    num_correct,
    total_questions,
    time_taken
):
    conn = get_connection()

    if total_questions > 0:
        score_percentage = (
            num_correct / total_questions
        ) * 100
    else:
        score_percentage = 0

    conn.execute("""
        INSERT INTO quiz_attempts (
            user_id,
            course_name,
            topic,
            subtopic,
            num_correct,
            total_questions,
            score_percentage,
            time_taken,
            attempted_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        user_id,
        course_name,
        topic,
        subtopic,
        num_correct,
        total_questions,
        score_percentage,
        time_taken,
        datetime.now().isoformat()
    ))

    conn.commit()
    conn.close()


def get_user_quiz_attempts(user_id):
    conn = get_connection()

    results = conn.execute("""
        SELECT *
        FROM quiz_attempts
        WHERE user_id = ?
        ORDER BY id DESC
    """, (user_id,)).fetchall()

    conn.close()

    return [dict(row) for row in results]


init_db()