import React, { useState } from "react";
import axios from "axios";
import { useSearchParams } from "react-router-dom";
import "./subscription.css";

const SubscriptionPage = () => {
  const [searchParams] = useSearchParams();

  const selectedCourse =
    searchParams.get("topic") || "Course";

  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
 
  const userId = localStorage.getItem("user_id");
  const courseName = selectedCourse;
  const amount = 499;

  const handleSubscribe = async () => {
    setLoading(true);
    setMessage("");

    try {
      const response = await axios.post(
        "http://127.0.0.1:5000/api/subscription/create",
        {
          user_id: userId,
          course_name: courseName,
          amount: amount,
        }
      );

     
if (response.data.success && response.data.subscribed === true) {
  setSubscribed(true);
  localStorage.setItem("course_name", courseName);

  setMessage(
    "Subscription successful! Opening your course..."
  );

} else {
  setMessage(
    response.data.message || "Subscription could not be confirmed."
  );
}

    } catch (error) {
      console.error("Subscription error:", error);

      setMessage(
        "Unable to complete subscription. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="subscription-page">
      <div className="subscription-card">

        <div className="subscription-header">
          <span className="subscription-badge">
            EDUSPHERE
          </span>

          <h1>{courseName}</h1>

          <p>
            Master {courseName} with a
            personalized learning experience.
          </p>
        </div>

        <div className="course-features">

          <div className="feature">
            <span>✓</span>
            AI Generated Roadmap
          </div>

          <div className="feature">
            <span>✓</span>
            Practice Quizzes
          </div>

          <div className="feature">
            <span>✓</span>
            YouTube Learning Resources
          </div>

          <div className="feature">
            <span>✓</span>
            Personalized Learning
          </div>

          <div className="feature">
            <span>✓</span>
            Course Completion Certificate
          </div>

        </div>

        <div className="price-section">
          <span className="currency">₹</span>
          <span className="price">{amount}</span>
          <span className="price-label">
            / course
          </span>
        </div>

        {!subscribed ? (
          <button
            className="subscribe-button"
            onClick={handleSubscribe}
            disabled={loading}
          >
            {loading ? "Processing..." : "Subscribe Now"}
          </button>
        ) : (
          <div className="success-section">
            <div className="success-icon">✓</div>

            <h2>Course Unlocked!</h2>

            <p>
              Your subscription is active.
              You can now access the course.
            </p>

            <button
              className="course-button"
               onClick={() => {
                                window.location.href =
                                `/roadmap/?topic=${encodeURIComponent(courseName)}`;
              }}
            >
              Start Course
            </button>
          </div>
        )}

        {message && (
          <div className="subscription-message">
            {message}
          </div>
        )}

      </div>
    </div>
  );
};

export default SubscriptionPage;