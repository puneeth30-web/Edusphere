
from flask import Blueprint, request, jsonify
from quiz_attempts import save_quiz_attempt, get_user_quiz_attempts

quiz_attempts_bp = Blueprint("quiz_attempts", __name__)


@quiz_attempts_bp.route("/api/quiz-attempts", methods=["GET"])
def get_quiz_attempts():
    user_id = request.args.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "Missing user_id"
        }), 400

    attempts = get_user_quiz_attempts(user_id)

    return jsonify({
        "success": True,
        "attempts": attempts,
        "count": len(attempts)
    })


@quiz_attempts_bp.route("/api/quiz-attempts", methods=["POST"])
def create_quiz_attempt():
    data = request.get_json(silent=True) or {}

    user_id = data.get("user_id")
    course_name = data.get("course_name")
    topic = data.get("topic", "")
    subtopic = data.get("subtopic", "")
    num_correct = data.get("num_correct")
    total_questions = data.get("total_questions")
    time_taken = data.get("time_taken", 0)

    if not user_id or not course_name:
        return jsonify({
            "success": False,
            "message": "Missing user_id or course_name"
        }), 400

    try:
        num_correct = int(num_correct)
        total_questions = int(total_questions)
        time_taken = int(time_taken)

        if total_questions <= 0:
            raise ValueError("total_questions must be greater than zero")

        if not 0 <= num_correct <= total_questions or time_taken < 0:
            raise ValueError("Invalid quiz result")

    except (TypeError, ValueError):
        return jsonify({
            "success": False,
            "message": "Invalid quiz result values"
        }), 400

    save_quiz_attempt(
        user_id,
        course_name,
        topic,
        subtopic,
        num_correct,
        total_questions,
        time_taken
    )

    return jsonify({
        "success": True,
        "message": "Quiz attempt saved"
    }), 201
