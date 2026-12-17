import sqlite3
import os
from datetime import datetime

DB_NAME = os.path.join(os.path.dirname(os.path.abspath(__file__)),
 "edusphere.db"
 )


def get_connection():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_connection()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS course_progress (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            course_name TEXT NOT NULL,
            completed_topics INTEGER DEFAULT 0,
            total_topics INTEGER DEFAULT 0,
            progress_percentage REAL DEFAULT 0,
            completed INTEGER DEFAULT 0,
            completed_at TEXT
        )
    """)

    conn.commit()
    conn.close()


def get_progress(user_id, course_name):
    conn = get_connection()

    result = conn.execute("""
        SELECT * FROM course_progress
        WHERE user_id = ? AND course_name = ?
    """, (user_id, course_name)).fetchone()

    conn.close()

    if result is None:
        return None

    return dict(result)

def get_user_progress(user_id):
    conn = get_connection()

    results = conn.execute("""
        SELECT *
        FROM course_progress
        WHERE user_id = ?
        ORDER BY id DESC
    """, (user_id,)).fetchall()

    conn.close()

    return [dict(row) for row in results]


def update_progress(user_id, course_name, completed_topics, total_topics):
    conn = get_connection()

    if total_topics <= 0:
        progress_percentage = 0
    else:
        progress_percentage = (completed_topics / total_topics) * 100
    completed = 1 if total_topics > 0 and completed_topics >= total_topics else 0

    completed_at = None

    if completed:
        completed_at = datetime.now().isoformat()

    existing = conn.execute("""
        SELECT id FROM course_progress
        WHERE user_id = ? AND course_name = ?
    """, (user_id, course_name)).fetchone()

    if existing:
        conn.execute("""
            UPDATE course_progress
            SET completed_topics = ?,
                total_topics = ?,
                progress_percentage = ?,
                completed = ?,
                completed_at = ?
            WHERE user_id = ? AND course_name = ?
        """, (
            completed_topics,
            total_topics,
            progress_percentage,
            completed,
            completed_at,
            user_id,
            course_name
        ))
    else:
        conn.execute("""
            INSERT INTO course_progress (
                user_id,
                course_name,
                completed_topics,
                total_topics,
                progress_percentage,
                completed,
                completed_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            user_id,
            course_name,
            completed_topics,
            total_topics,
            progress_percentage,
            completed,
            completed_at
        ))

    conn.commit()
    conn.close()

    return {
        "user_id": user_id,
        "course_name": course_name,
        "completed_topics": completed_topics,
        "total_topics": total_topics,
        "progress_percentage": progress_percentage,
        "completed": bool(completed),
        "completed_at": completed_at
    }


init_db()
from flask import Blueprint, request, jsonify

progress_bp = Blueprint("progress", __name__)

@progress_bp.route("/api/course-progress/update", methods=["POST"])
def update_course_progress():

    data = request.json

    user_id = data.get("user_id")
    course_name = data.get("course_name")
    completed_topics = data.get("completed_topics")
    total_topics = data.get("total_topics")

    if not user_id or not course_name:
        return jsonify({
            "success": False,
            "message": "Missing user_id or course_name"
        }), 400

    result = update_progress(
        user_id,
        course_name,
        completed_topics,
        total_topics
    )

    return jsonify({
        "success": True,
        "progress": result
    })