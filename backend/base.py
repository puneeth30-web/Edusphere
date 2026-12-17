from flask import Flask, request , jsonify
import roadmap
import quiz
import quiz_attempts
import generativeResources
import subscription
from certificate import generate_certificate
import course_progress as course_progress_module
import auth
from course_progress import get_progress, update_progress
from quiz_attempts_routes import quiz_attempts_bp
from flask_cors import CORS

api = Flask(__name__)
api.register_blueprint(quiz_attempts_bp)
CORS(api)
auth.init_users_table()


@api.route("/api/register", methods=["POST"])
def register_api():
    data = request.get_json() or {}

    name = data.get("name", "")
    email = data.get("email", "")
    phone = data.get("phone", "")
    password = data.get("password", "")

    result = auth.register_user(
        name,
        email,
        phone,
        password
    )

    status_code = 200 if result.get("success") else 400

    return jsonify(result), status_code


@api.route("/api/login", methods=["POST"])
def login_api():
    data = request.get_json() or {}

    login = data.get("login", "")
    password = data.get("password", "")

    result = auth.login_user(
        login,
        password
    )

    status_code = 200 if result.get("success") else 401

    return jsonify(result), status_code


@api.route("/api/roadmap", methods=["POST"])
def get_roadmap():
    req = request.get_json()

    response_body = roadmap.create_roadmap(
        topic=req.get("topic", "Machine Learning"),
        time=req.get("time", "4 weeks"),
        knowledge_level=req.get("knowledge_level", "Absoulte Beginner"),
    )

    return response_body


@api.route("/api/quiz", methods=["POST"])
def get_quiz():
    req = request.get_json()

    course = req.get("course")
    topic = req.get("topic")
    subtopic = req.get("subtopic")
    description = req.get("description")

    if not (course and topic and subtopic and description):
        return "Required Fields not provided", 400

    print("getting quiz...")
    response_body = quiz.get_quiz(course, topic, subtopic, description)
    return response_body

@api.route("/api/quiz-attempt", methods=["POST"])
def save_quiz_attempt():
    try:
        data = request.get_json()

        user_id = data.get("user_id")
        course_name = data.get("course_name")
        topic = data.get("topic")
        subtopic = data.get("subtopic")
        num_correct = data.get("num_correct", 0)
        total_questions = data.get("total_questions", 0)
        time_taken = data.get("time_taken", 0)

        if not user_id or not course_name:
            return jsonify({
                "success": False,
                "message": "Missing user_id or course_name"
            }), 400

        quiz_attempts.save_quiz_attempt(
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
            "message": "Quiz attempt saved successfully."
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

@api.route("/api/user/<user_id>/quiz-attempts", methods=["GET"])
def get_quiz_attempts(user_id):
    try:
        attempts = quiz_attempts.get_user_quiz_attempts(user_id)

        return jsonify({
            "success": True,
            "attempts": attempts
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500




@api.route("/api/translate", methods=["POST"])
def get_translations():
    req = request.get_json()

    text = req.get("textArr")
    toLang = req.get("toLang")

    print(f"Translating to {toLang}: { text}")
    translated_text = translate.translate_text_arr(text_arr=text, target=toLang)
    return translated_text


@api.route("/api/generate-resource", methods=["POST"])
def generative_resource():
    req = request.get_json()
    req_data = {
        "course": False,
        "knowledge_level": False,
        "description": False,
        "time": False,
    }
    for key in req_data.keys():
        req_data[key] = req.get(key)
        if not req_data[key]:
            return "Required Fields not provided", 400
    print(f"generative resources for {req_data['course']}")
    resources = generativeResources.generate_resources(**req_data)
    return resources


@api.route("/api/subscription/status", methods=["POST"])
def subscription_status():
    req = request.get_json() or {}

    user_id = str(req.get("user_id", "")).strip()
    course_name = str(req.get("course_name", "")).strip()

    if not user_id or not course_name:
        return jsonify({
            "success": False,
            "subscribed": False,
            "message": "User ID and course name are required"
        }), 400

    active = subscription.has_active_subscription(
        user_id,
        course_name
    )

    return jsonify({
        "success": True,
        "subscribed": active,
        "course_name": course_name
    }), 200


@api.route("/api/subscription/create", methods=["POST"])
def create_subscription():
    req = request.get_json()

    user_id = str(req.get("user_id", "")).strip()
    course_name = req.get("course_name")
    amount = req.get("amount", 499)

    if not user_id or user_id == "demo-user":
     return jsonify({
        "success": False,
        "message": "Please log in with a valid account before subscribing."
    }), 401

    if not course_name:
        return {
            "success": False,
            "message": "Course name is required"
        }, 400

    # Check whether the user already has an active subscription
    if subscription.has_active_subscription(user_id, course_name):
        payment_id = subscription.get_active_payment_id(
            user_id,
            course_name
        )

        return {
            "success": True,
            "message": "Already subscribed",
            "subscribed": True,
            "payment_id": payment_id,
            "course_name": course_name,
            "amount": amount
        }

    # Create a new subscription
    payment_id = subscription.create_subscription(
        user_id,
        course_name,
        amount
    )

    return {
        "success": True,
        "message": "Subscription successful",
        "subscribed": True,
        "payment_id": payment_id,
        "course_name": course_name,
        "amount": amount
    }

    


@api.route("/api/progress", methods=["POST"])
def update_course_progress():
    req = request.get_json()

    user_id = req.get("user_id")
    course_name = req.get("course_name")
    completed_topics = req.get("completed_topics")
    total_topics = req.get("total_topics")

    if not user_id:
        return {
            "success": False,
            "message": "User ID is required"
        }, 400

    if not course_name:
        return {
            "success": False,
            "message": "Course name is required"
        }, 400

    if completed_topics is None or total_topics is None:
        return {
            "success": False,
            "message": "Progress information is required"
        }, 400

    result = course_progress.update_progress(
        user_id,
        course_name,
        int(completed_topics),
        int(total_topics)
    )

    return {
        "success": True,
        "progress": result
    }

@api.route("/api/progress", methods=["GET"])
@api.route("/api/course-progress", methods=["GET"])
def get_course_progress():
    user_id = request.args.get("user_id")
    course_name = request.args.get("course_name")

    if not user_id or not course_name:
        return {
            "success": False,
            "message": "User ID and course name are required"
        }, 400

    result = get_progress(
        user_id,
        course_name
    )

    if result is None:
        return {
            "success": True,
            "progress": None
        }

    return {
        "success": True,
        "progress": result
    }

@api.route("/api/course-progress", methods=["POST"])
@api.route("/api/course-progress/update", methods=["POST"])
def course_progress():
    try:
        data = request.get_json() or {}
        print("COURSE PROGRESS DATA RECEIVED:", data)

        user_id = data.get("user_id")
        course_name = data.get("course_name")

        completed_topics = data.get("completed_topics", 0)
        total_topics = data.get("total_topics", 0)

        if not user_id or not course_name:
            return jsonify({
                "success": False,
                "message": "user_id and course_name are required"
            }), 400

        progress = update_progress(
            user_id,
            course_name,
            int(completed_topics),
            int(total_topics)
        )

        return jsonify({
            "success": True,
            "progress": progress
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

@api.route("/api/certificate/generate", methods=["POST"])
def generate_certificate_api():
    try:
        data = request.get_json(silent=True) or {}

        user_id = data.get("user_id", "demo-user")
        learner_name = data.get("learner_name", "Learner")
        course_name = data.get("course_name", "Edusphere Course")
        progress = float(data.get("progress", 0))

        certificate = generate_certificate(
            user_id,
            learner_name,
            course_name,
            progress
        )

        status_code = 200 if certificate.get("success") else 400
        return jsonify(certificate), status_code

    except (TypeError, ValueError) as error:
        return jsonify({
            "success": False,
            "message": f"Invalid certificate request: {error}"
        }), 400

    except Exception as error:
        print("Certificate generation error:", error)
        return jsonify({
            "success": False,
            "message": "An error occurred while generating the certificate."
        }), 500

@api.route("/api/user/<user_id>", methods=["GET"])
def get_user_api(user_id):
    conn = auth.get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT id, name, email, phone, created_at
        FROM users
        WHERE id = ?
    """, (user_id,))

    user = cursor.fetchone()
    conn.close()

    if not user:
        return jsonify({
            "success": False,
            "message": "User not found."
        }), 404

    user_id, name, email, phone, created_at = user

    return jsonify({
        "success": True,
        "user": {
            "id": str(user_id),
            "name": name,
            "email": email or "",
            "phone": phone or "",
            "created_at": created_at
        }
    }), 200

    return jsonify(certificate)

@api.route("/api/user/<user_id>/subscriptions", methods=["GET"])
def get_user_subscriptions_api(user_id):
    try:
        subscriptions = subscription.get_user_subscriptions(user_id)

        return jsonify({
            "success": True,
            "subscriptions": subscriptions
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

@api.route("/api/user/<user_id>/progress", methods=["GET"])
def get_user_progress_api(user_id):
    try:
        progress = course_progress_module.get_user_progress(user_id)

        return jsonify({
            "success": True,
            "progress": progress
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500
if __name__ == "__main__":
    api.run(debug=True, port=5000)