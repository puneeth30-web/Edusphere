import React, { useMemo, useState, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  Calendar,
  BookOpen,
  BarChart3,
  Award,
  CreditCard,
  LogOut,
  CheckCircle,
  Clock,
  Trophy,
  ArrowLeft,
  ArrowRight,
  Home,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import "./profile.css";

const getLocalData = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const ProfilePage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  
  const [subscriptions, setSubscriptions] = useState([]);
  const [progressData, setProgressData] = useState([]);
  const [quizAttempts, setQuizAttempts] = useState([]);
  useEffect(() => {
  const userId = localStorage.getItem("user_id");

  if (!userId) {
    return;
  }

  fetch(`http://127.0.0.1:5000/api/user/${userId}/progress`)
    .then((response) => response.json())
   .then((data) => {
    if (data.success) {
        console.log("Progress data from backend:", data.progress);
        setProgressData(data.progress);
    } else {
        console.error(data.message);
    }
})
    .catch((error) => {
      console.error("Error fetching progress:", error);
    });
    
  fetch(`http://127.0.0.1:5000/api/user/${userId}/subscriptions`)
  .then((response) => response.json())
  .then((data) => {
    if (data.success && Array.isArray(data.subscriptions)) {
      setSubscriptions(data.subscriptions);
    } else {
      console.error("Error fetching subscriptions:", data);
      setSubscriptions([]);
    }
  })
  .catch((error) => {
    console.error("Error fetching subscriptions:", error);
  });

}, []);

useEffect(() => {
    const userId = localStorage.getItem("user_id");

    if (!userId) {
        return;
    }

    fetch(`http://127.0.0.1:5000/api/user/${userId}/quiz-attempts`)
        .then((response) => response.json())
        .then((data) => {
            if (data.success) {
                setQuizAttempts(data.attempts);
            } else {
                console.error("Error fetching quiz attempts:", data.message);
            }
        })
        .catch((error) => {
            console.error("Error fetching quiz attempts:", error);
        });
}, []);
 
  useEffect(() => {
  const userId = localStorage.getItem("user_id");

  if (!userId) {
    navigate("/login", { replace: true });
    return;
  }

  fetch(`http://127.0.0.1:5000/api/user/${userId}`)
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        setUser(data.user);
      } else {
        console.error(data.message);
      }
    })
    .catch((error) => {
      console.error("Error fetching user:", error);
    });
}, [navigate]);
useEffect(() => {
  const userId = localStorage.getItem("user_id");

  if (!userId) {
    return;
  }

  fetch(`http://127.0.0.1:5000/api/user/${userId}/subscriptions`)
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        setSubscriptions(data.subscriptions);
      } else {
        console.error(data.message);
      }
    })
    .catch((error) => {
      console.error("Error fetching subscriptions:", error);
    });
}, []);

 const userName = user?.name || "Loading...";
const userEmail = user?.email || "Not provided";
  const roadmaps = getLocalData("roadmaps", []);
  const quizStats = getLocalData("quizStats", {});
  const courseProgress = getLocalData("course_progress", {});
  const courseName =
    localStorage.getItem("course_name") || "No course selected";

const enrolledCourses = useMemo(() => {
  if (!Array.isArray(subscriptions)) {
    return [];
  }

  return subscriptions.map((subscription) => ({
    name: subscription.course_name,
    ...subscription,
  }));
}, [subscriptions]);


  


const getProgress = (course) => {
  if (!Array.isArray(progressData)) {
    return 0;
  }

  const courseData = progressData.find(
    (item) =>
      String(item.course_name || "").trim().toLowerCase() ===
      String(course || "").trim().toLowerCase()
  );

  if (!courseData) {
    return 0;
  }

  const value = Number(courseData.progress_percentage ?? 0);

  return Number.isFinite(value)
    ? Math.min(100, Math.max(0, value))
    : 0;
};



  const currentProgress = getProgress(courseName);

  const quizCount =
    typeof quizStats === "object"
      ? Object.keys(quizStats).length
      : 0;

  const completedCourses = enrolledCourses.filter(
    (course) => getProgress(course?.name || course) >= 75
  ).length;

  const logout = () => {
    localStorage.removeItem("user_id");
    localStorage.removeItem("user_name");
    localStorage.removeItem("user_email");
    localStorage.removeItem("is_logged_in");

    navigate("/login", { replace: true });
  };

  return (
    <div className="user-profile-page">

      {/* Header */}
      <header className="user-profile-header">

       
<div className="profile-brand">
  <div className="profile-brand-icon">E</div>

  <div className="profile-brand-text">
    <strong>EDUSPHERE</strong>
    <span>Learning Platform</span>
  </div>
</div>


      
<div className="profile-header-actions">
  <button
    type="button"
    className="profile-home-button"
    onClick={() => navigate("/")}
  >
    <Home size={18} />
    <span>Home</span>
  </button>
</div>


      </header>

      <main className="user-profile-container">

        {/* Profile Hero */}
        <section className="profile-hero">

          <div className="profile-avatar">
            {userName.charAt(0).toUpperCase()}
          </div>

          <div className="profile-hero-info">

            <p className="profile-label">
              MY PROFILE
            </p>

            <h1>{userName}</h1>

            <p className="profile-email">
              <Mail size={17} />
              {userEmail}
            </p>

            <div className="profile-status">
              <CheckCircle size={16} />
              Active Learner
            </div>

          </div>

          <button
            className="logout-btn"
            onClick={logout}
          >
            <LogOut size={18} />
            Logout
          </button>

        </section>

        {/* Personal Information */}
        <section className="profile-section">

          <div className="section-title">

            <User size={22} />

            <div>
              <h2>Personal Information</h2>
              <p>Your account information</p>
            </div>

          </div>

          <div className="info-grid">

            <div className="info-card">

              <div className="info-icon">
                <User size={20} />
              </div>

              <div>
                <span>Full Name</span>
                <strong>{userName}</strong>
              </div>

            </div>

            <div className="info-card">

              <div className="info-icon">
                <Mail size={20} />
              </div>

              <div>
                <span>Email Address</span>
                <strong>{userEmail}</strong>
              </div>

            </div>

            <div className="info-card">

              <div className="info-icon">
                <Phone size={20} />
              </div>

              <div>
                <span>Phone Number</span>
                <strong>{user?.phone || "Not provided"}</strong>
              </div>

            </div>

            <div className="info-card">

              <div className="info-icon">
                <Calendar size={20} />
              </div>

              <div>
                <span>Account</span>
               <strong>
  {user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-IN")
    : "Loading..."}
</strong>
              </div>

            </div>

          </div>

        </section>

        {/* Learning Overview */}
        <section className="profile-section">

          <div className="section-title">

            <BarChart3 size={22} />

            <div>
              <h2>Learning Overview</h2>
              <p>Your learning activity at a glance</p>
            </div>

          </div>

          <div className="stats-grid">

            <div className="stat-card">

              <div className="stat-icon">
                <BookOpen size={23} />
              </div>

              <div>
              <strong>{subscriptions.length}</strong>
                <span>Enrolled Courses</span>
              </div>

            </div>

            <div className="stat-card">

              <div className="stat-icon">
                <CheckCircle size={23} />
              </div>

              <div>
                 {progressData.filter((course) => course.completed === 1).length}
                <span>Courses Completed</span>
              </div>

            </div>

            <div className="stat-card">

              <div className="stat-icon">
                <Trophy size={23} />
              </div>

              <div>
                <strong>{quizAttempts.length}</strong>
                <span>Quiz Attempts</span>
              </div>

            </div>

            <div className="stat-card">

              <div className="stat-icon">
                <Award size={23} />
              </div>

              <div>
                <strong>{completedCourses}</strong>
                <span>Certificates</span>
              </div>

            </div>

          </div>

        </section>

        {/* Current Learning */}
        <section className="profile-section">

          <div className="section-title">

            <BookOpen size={22} />

            <div>
              <h2>Current Learning</h2>
              <p>Continue your learning journey</p>
            </div>

          </div>

          <div className="current-course-card">

            <div className="course-main">

              <div className="course-icon">
                <BookOpen size={27} />
              </div>

              <div>

                <span className="course-label">
                  CURRENT COURSE
                </span>

                <h3>{courseName}</h3>

                <div className="course-progress-info">
                  <span>Progress</span>
                  <strong>
                    {Math.round(currentProgress)}%
                  </strong>
                </div>

                <div className="progress-track">

                  <div
                    className="progress-fill"
                    style={{
                      width: `${currentProgress}%`,
                    }}
                  />

                </div>

              </div>

            </div>

         
<button
  className="continue-learning-btn"
  onClick={() => {
    const course = localStorage.getItem("course_name");

    if (course) {
      navigate(`/roadmap/?topic=${encodeURIComponent(course)}`);
    } else {
      alert("No course selected. Please select a course first.");
    }
  }}
>
  Continue Learning
  <ArrowRight size={18} />
</button>


          </div>

        </section>

        {/* My Courses */}
        <section className="profile-section">

          <div className="section-title">

            <BookOpen size={22} />

            <div>
              <h2>My Courses</h2>
              <p>Courses connected to your learning account</p>
            </div>

          </div>

          {enrolledCourses.length > 0 ? (

            <div className="courses-grid">

              {enrolledCourses.map((course, index) => {

                const name =
                  typeof course === "string"
                    ? course
                    : course?.name ||
                      course?.course_name ||
                      `Course ${index + 1}`;

           
const progress = getProgress(name);
const hasStarted = progress > 0;


return (
  <div
    className="course-profile-card"
    key={`${name}-${index}`}
    onClick={() => {
      localStorage.setItem("course_name", name);
      navigate(`/roadmap/?topic=${encodeURIComponent(name)}`);
    }}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        localStorage.setItem("course_name", name);
        navigate(`/roadmap/?topic=${encodeURIComponent(name)}`);
      }
    }}
    style={{ cursor: "pointer" }}
  >

    <div className="course-card-top">
      <div className="small-course-icon">
        <BookOpen size={19} />
      </div>

      {hasStarted && (
        <span>
          {progress >= 100 ? "Completed" : "In Progress"}
        </span>
      )}
    </div>

    <h3>{name}</h3>

    {hasStarted && (
      <>
        <div className="mini-progress-info">
          <span>Progress</span>
          <strong>{Math.round(progress)}%</strong>
        </div>

        <div className="mini-progress">
          <div
            style={{
              width: `${progress}%`,
            }}
          />
        </div>
      </>
    )}
  </div>
);

              })}

            </div>

          ) : (

            <div className="empty-profile-card">

              <Clock size={30} />

              <h3>No courses yet</h3>

              <p>
                Start learning to see your courses and
                progress here.
              </p>

              <button
                onClick={() => navigate("/topic/")}
              >
                Start Learning
              </button>

            </div>

          )}

        </section>

        {/* Account Services */}
        <section className="profile-section">

          <div className="section-title">

            <CreditCard size={22} />

            <div>
              <h2>Account Services</h2>
              <p>Manage your Edusphere learning services</p>
            </div>

          </div>

          <div className="service-grid">

            <button
              onClick={() => navigate("/subscription/")}
              className="service-card"
            >

              <CreditCard size={25} />

              <div>
                <strong>Subscriptions</strong>
                <span>
                  View your course subscription
                </span>
              </div>

            </button>

            <button
              onClick={() => navigate("/certificate")}
              className="service-card"
            >

              <Award size={25} />

              <div>
                <strong>Certificates</strong>
                <span>
                  View your earned certificate
                </span>
              </div>

            </button>

          </div>

        </section>

      </main>

      <footer className="profile-footer">
        <p>
          © {new Date().getFullYear()} Edusphere —
          Personalized Learning Platform
        </p>
      </footer>

    </div>
  );
};

export default ProfilePage;