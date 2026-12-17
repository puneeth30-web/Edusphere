import sqlite3
import uuid
import os
from datetime import datetime

DB_NAME = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "edusphere.db"
)


def generate_certificate(user_id, learner_name, course_name, progress):
    """
    Generate and save a certificate when progress is 75% or higher.
    """

    if progress < 75:
        return {
            "success": False,
            "eligible": False,
            "message": "Complete at least 75% of the course to receive a certificate."
        }

    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()

    # Check whether certificate already exists
    cursor.execute("""
        SELECT certificate_id, completion_date
        FROM certificates
        WHERE user_id = ? AND course_name = ?
    """, (user_id, course_name))

    existing = cursor.fetchone()

    if existing:
        certificate_id = existing[0]
        completion_date = existing[1]

        conn.close()

        return {
            "success": True,
            "eligible": True,
            "certificate_id": certificate_id,
            "user_id": user_id,
            "learner_name": learner_name,
            "course_name": course_name,
            "progress": progress,
            "completion_date": completion_date,
            "message": "Certificate already exists."
        }

    # Create new certificate ID
    certificate_id = "EDU-" + str(uuid.uuid4())[:8].upper()

    completion_date = datetime.now().strftime("%d/%m/%Y")

    # Save certificate in database
    cursor.execute("""
        INSERT INTO certificates (
            user_id,
            learner_name,
            course_name,
            certificate_id,
            progress,
            completion_date
        )
        VALUES (?, ?, ?, ?, ?, ?)
    """, (
        user_id,
        learner_name,
        course_name,
        certificate_id,
        progress,
        completion_date
    ))

    conn.commit()
    conn.close()

    return {
        "success": True,
        "eligible": True,
        "certificate_id": certificate_id,
        "user_id": user_id,
        "learner_name": learner_name,
        "course_name": course_name,
        "progress": progress,
        "completion_date": completion_date,
        "message": "Certificate generated and saved successfully."
    }