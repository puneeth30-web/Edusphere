
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import "./quiz.css";
import Header from "../../components/header/header";
import Loader from "../../components/loader/loader";
import { CircleCheck, CircleX } from "lucide-react";

const Question = ({ questionData, num }) => {
  const [attempted, setAttempted] = useState(false);

  return (
    <div className="question">
      <h3>
        <span style={{ marginRight: "1ch" }}>{num}.</span>
        {questionData.question}
      </h3>

      <div className="flexbox options">
        {questionData.options.map((option, index) => (
          <div className="option" key={index}>
            <input
              type="radio"
              name={"ques" + num}
              id={"ques" + num + "index" + index}
              className={
                (index === questionData.answerIndex ? "correct" : "wrong") +
                " " +
                (attempted ? "attempted" : "")
              }
              onClick={(e) => {
                if (attempted) {
                  e.preventDefault();
                  return;
                }

                if (window.numAttmpt === window.numQues - 1) {
                  window.timeTaken =
                    new Date().getTime() - window.startTime;
                }

                if (index === questionData.answerIndex) {
                  window.numCorrect++;
                }

                window.numAttmpt++;

                console.log(
                  "Attempted:",
                  window.numAttmpt,
                  "Total:",
                  window.numQues,
                  "Correct:",
                  window.numCorrect
                );

                setAttempted(true);
              }}
            />

            <label htmlFor={"ques" + num + "index" + index}>
              {option}
            </label>

            {index === questionData.answerIndex ? (
              <CircleCheck
                className="optionIcon"
                size={35}
                strokeWidth={1}
                color="#00FFE0"
              />
            ) : (
              <CircleX
                className="optionIcon"
                size={35}
                strokeWidth={1}
                color="#FF3D00"
              />
            )}
          </div>
        ))}

        <div
          className="reason"
          style={{ display: attempted ? "block" : "none" }}
        >
          {questionData.reason}
        </div>
      </div>
    </div>
  );
};

const QuizPage = () => {
  const [quizResult, setQuizResult] = useState("");
  const [searchParams] = useSearchParams();

  const [subtopic, setSubtopic] = useState("");
  const [description, setDescription] = useState("");
  const [topic, setTopic] = useState("");
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quizError, setQuizError] = useState("");

  const navigate = useNavigate();

  const course =
    searchParams.get("course") || searchParams.get("topic");

  const weekNum = searchParams.get("week");
  const subtopicNum = searchParams.get("subtopic");

  // Load the selected topic from the existing saved roadmap.
  useEffect(() => {
    let cancelled = false;

    const loadQuizRoadmap = () => {
      setLoading(true);
      setQuizError("");

      if (!course || !weekNum || !subtopicNum) {
        console.error("Quiz URL is missing parameters:", {
          course,
          weekNum,
          subtopicNum,
          currentURL: window.location.href,
        });

        setQuizError(
          "Quiz details are missing. Please open the quiz from the roadmap."
        );
        setLoading(false);
        return;
      }

      try {
        const roadmaps = JSON.parse(
          localStorage.getItem("roadmaps") || "{}"
        );

        console.log("Quiz course:", course);
        console.log(
          "Available roadmap courses:",
          Object.keys(roadmaps)
        );

        const normalizeCourseName = (name) =>
          String(name || "")
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "");

        const requestedCourse = normalizeCourseName(course);

        const matchedCourse = Object.keys(roadmaps).find((name) => {
          const savedCourse = normalizeCourseName(name);

          return (
            savedCourse === requestedCourse ||
            savedCourse.includes(requestedCourse) ||
            requestedCourse.includes(savedCourse)
          );
        });

        if (!matchedCourse || !roadmaps[matchedCourse]) {
          console.error("Course not found in saved roadmaps:", {
            requestedCourse: course,
            availableCourses: Object.keys(roadmaps),
          });

          setQuizError(
            "The selected course was not found. Please return to the roadmap and open the quiz again."
          );
          setLoading(false);
          return;
        }

        const courseRoadmap = roadmaps[matchedCourse];
        let week;

        // Support the existing roadmap as either an array or an object.
        if (Array.isArray(courseRoadmap)) {
          week = courseRoadmap[Number(weekNum) - 1];
        } else if (
          typeof courseRoadmap === "object" &&
          courseRoadmap !== null
        ) {
          week =
            courseRoadmap[`week ${weekNum}`] ||
            courseRoadmap[`Week ${weekNum}`] ||
            courseRoadmap[`week${weekNum}`] ||
            courseRoadmap[weekNum] ||
            Object.entries(courseRoadmap).find(
              ([key]) =>
                normalizeCourseName(key) ===
                normalizeCourseName(`week ${weekNum}`)
            )?.[1];
        }

        if (!week || !Array.isArray(week.subtopics)) {
          console.error("Week or subtopics not found:", {
            course: matchedCourse,
            weekNum,
            selectedWeek: week,
            roadmap: courseRoadmap,
          });

          setQuizError(
            "The selected week could not be loaded. Please open the quiz again from the roadmap."
          );
          setLoading(false);
          return;
        }

        const subtopicIndex = Number(subtopicNum) - 1;
        const selectedSubtopic = week.subtopics[subtopicIndex];

        if (!selectedSubtopic) {
          console.error("Subtopic not found:", {
            subtopicNum,
            availableSubtopics: week.subtopics,
          });

          setQuizError(
            "The selected subtopic could not be found. Please choose it again from the roadmap."
          );
          setLoading(false);
          return;
        }

        if (cancelled) return;

        setTopic(week.topic || "");
        setSubtopic(selectedSubtopic.subtopic || "");
        setDescription(selectedSubtopic.description || "");
      } catch (error) {
        console.error("Failed to load quiz roadmap:", error);

        if (!cancelled) {
          setQuizError("Unable to load the roadmap. Please try again.");
          setLoading(false);
        }
      }
    };

    loadQuizRoadmap();

    return () => {
      cancelled = true;
    };
  }, [course, weekNum, subtopicNum]);

  // Generate questions using the existing Flask API.
  useEffect(() => {
    let cancelled = false;

    const fetchQuestions = async () => {
      if (!course || !weekNum || !subtopicNum || !topic || !subtopic || !description) {
        return;
      }

      setLoading(true);
      setQuizError("");

      try {
        const quizzes = JSON.parse(
          localStorage.getItem("quizzes") || "{}"
        );

        // Reuse the saved quiz if it already exists.
        if (
          quizzes[course] &&
          quizzes[course][weekNum] &&
          quizzes[course][weekNum][subtopicNum] &&
          quizzes[course][weekNum][subtopicNum].length > 0
        ) {
          const savedQuestions = quizzes[course][weekNum][subtopicNum];

          if (!cancelled) {
            setQuestions(savedQuestions);
            window.numQues = savedQuestions.length;
            window.startTime = Date.now();
            window.timeTaken = 0;
            window.numAttmpt = 0;
            window.numCorrect = 0;
            setLoading(false);
          }

          return;
        }

        console.log("Fetching quiz questions from Flask API...");

        const response = await axios.post(
          "http://localhost:5000/api/quiz",
          {
            course,
            topic,
            subtopic,
            description,
          }
        );

        const generatedQuestions = response.data?.questions;

        if (
          !Array.isArray(generatedQuestions) ||
          generatedQuestions.length === 0
        ) {
          throw new Error("The quiz API returned no questions.");
        }

        quizzes[course] = quizzes[course] || {};
        quizzes[course][weekNum] = quizzes[course][weekNum] || {};
        quizzes[course][weekNum][subtopicNum] = generatedQuestions;

        localStorage.setItem("quizzes", JSON.stringify(quizzes));

        if (!cancelled) {
          setQuestions(generatedQuestions);
          window.numQues = generatedQuestions.length;
          window.startTime = Date.now();
          window.timeTaken = 0;
          window.numAttmpt = 0;
          window.numCorrect = 0;
          setLoading(false);
        }
      } catch (error) {
        console.error("Failed to fetch quiz questions:", error);

        if (!cancelled) {
          setQuizError(
            "Unable to generate quiz questions. Check that the Flask backend is running and try again."
          );
          setLoading(false);
        }
      }
    };

    fetchQuestions();

    return () => {
      cancelled = true;
    };
  }, [course, weekNum, subtopicNum, topic, subtopic, description]);

  const handleSubmit = async () => {
    if (loading || questions.length === 0) {
      alert("Please wait until the quiz questions are loaded.");
      return;
    }

    if (window.numAttmpt < window.numQues) {
      alert(
        `Please answer all questions before submitting.\n\nAnswered: ${window.numAttmpt}/${window.numQues}`
      );
      return;
    }

    if (!window.timeTaken) {
      window.timeTaken = Date.now() - window.startTime;
    }

   let userId = localStorage.getItem("user_id");

if (!userId) {
  alert("Please log in before submitting the quiz.");
  navigate("/login");
  return;
}

const allUserQuizStats = JSON.parse(
  localStorage.getItem("userQuizStats") || "{}"
);

const quizStats = allUserQuizStats[userId] || {};
const previousResult =
    quizStats[course]?.[weekNum]?.[subtopicNum];

if (previousResult?.completed) {
    alert("You have already completed this quiz!");
    return;
}

quizStats[course] = quizStats[course] || {};
quizStats[course][weekNum] =
  quizStats[course][weekNum] || {};

quizStats[course][weekNum][subtopicNum] = {
  numCorrect: window.numCorrect,
  numQues: window.numQues,
  timeTaken: window.timeTaken,
  completed: true,
};
const percentage = (
    (window.numCorrect / window.numQues) * 100
).toFixed(1);

const timeInSeconds = Math.floor(window.timeTaken / 1000);
setQuizResult({
  percentage,
  timeInSeconds
});


allUserQuizStats[userId] = quizStats;

localStorage.setItem(
  "userQuizStats",
  JSON.stringify(allUserQuizStats)
);
// Keep the current user's results available to the roadmap.
// The roadmap reads results for the currently logged-in user.
localStorage.setItem(
  "quizStats",
  JSON.stringify({
    [course]: quizStats[course] || {},
  })
);
// Save this quiz attempt to the Flask backend
try {
    await axios.post("http://127.0.0.1:5000/api/quiz-attempts", {
        user_id: String(userId),
        course_name: course,
        topic: topic,
        subtopic: subtopic,
        num_correct: window.numCorrect,
        total_questions: window.numQues,
        time_taken: Math.floor(window.timeTaken / 1000)
    });

    console.log("Quiz attempt saved successfully.");
} catch (error) {
    console.error(
        "Failed to save quiz attempt:",
        error.response?.data || error.message
    );
}

    const roadmaps = JSON.parse(
      localStorage.getItem("roadmaps") || "{}"
    );

    const normalizeCourseName = (name) =>
      String(name || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

    const matchedCourse = Object.keys(roadmaps).find(
      (name) =>
        normalizeCourseName(name) === normalizeCourseName(course)
    );

    const courseRoadmap = matchedCourse
      ? roadmaps[matchedCourse]
      : null;

    let totalTopics = 0;
    let completedTopics = 0;

    if (Array.isArray(courseRoadmap)) {
      courseRoadmap.forEach((week) => {
        if (Array.isArray(week?.subtopics)) {
          totalTopics += week.subtopics.length;
        }
      });
    } else if (courseRoadmap && typeof courseRoadmap === "object") {
      Object.values(courseRoadmap).forEach((week) => {
        if (Array.isArray(week?.subtopics)) {
          totalTopics += week.subtopics.length;
        }
      });
    }

    if (quizStats[course]) {
      Object.values(quizStats[course]).forEach((week) => {
        if (week && typeof week === "object") {
          Object.values(week).forEach((quiz) => {
            if (quiz?.completed === true) {
              completedTopics++;
            }
          });
        }
      });
    }

    const progressPercentage =
      totalTopics > 0
        ? Math.min((completedTopics / totalTopics) * 100, 100)
        : 0;

    const courseCompleted =
      totalTopics > 0 && completedTopics >= totalTopics;

    console.log("Quiz result saved:", quizStats[course][weekNum][subtopicNum]);
    console.log("Completed topics:", completedTopics);
    console.log("Total topics:", totalTopics);
    console.log("Course progress:", progressPercentage);

    try {
      await axios.post(
        "http://localhost:5000/api/course-progress/update",
        {
          user_id: userId,
          course_name: course,
          completed_topics: completedTopics,
          total_topics: totalTopics,
        }
      );

      if (courseCompleted) {
        alert(
          `Congratulations! 🎉\n\nYou have completed the ${course} course!\n\nProgress: 100%`
        );
      } else {
        alert(
          `Quiz completed successfully!\n\nCourse Progress: ${progressPercentage.toFixed(1)}%`
        );
      }
    } catch (error) {
      console.error("Failed to update course progress:", error);

      alert(
        "Your quiz result was saved locally, but the backend progress update failed."
      );
    }

    let hardnessIndex =
      parseFloat(localStorage.getItem("hardnessIndex")) || 1;

    if (window.numQues > 0) {
      hardnessIndex +=
        ((window.numQues - window.numCorrect) /
          (window.numQues * 2)) *
        (window.timeTaken /
          (5 * 60 * 1000 * window.numQues));
    }

    localStorage.setItem("hardnessIndex", hardnessIndex);

    navigate(
      "/roadmap?topic=" + encodeURIComponent(course)
    );
  };

 
  return (
    <div className="quiz_wrapper">
      <Header />

      <Loader style={{ display: loading ? "block" : "none" }}>
        Generating Personalized Questions for You ...
      </Loader>

      <div className="content">
        {quizError && !loading && (
          <div
            style={{
              maxWidth: "800px",
              margin: "30px auto",
              padding: "16px",
              borderRadius: "10px",
              background: "#fff0f0",
              color: "#a40000",
              textAlign: "center",
            }}
          >
            <p>{quizError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        )}

        <h1>{subtopic}</h1>

        <h3
          style={{
            opacity: 0.61,
            fontWeight: 300,
            marginBottom: "2em",
          }}
        >
          {description}
        </h3>

        {!loading &&
          questions.map((question, index) => (
            <Question
              key={`${course}-${weekNum}-${subtopicNum}-${index}`}
              questionData={question}
              num={index + 1}
            />
          ))}

        {!quizResult && !loading && questions.length > 0 && (
          <div className="submit">
            <button
              type="button"
              className="SubmitButton"
              onClick={handleSubmit}
              disabled={loading}
            >
              Submit
            </button>
          </div>
        )}

{quizResult && (
  <div
    className="quiz-result-score"
    style={{
      marginTop: "20px",
      color: "#00b386",
      textAlign: "center",
      fontSize: "14px",
      fontWeight: "500",
    }}
  >
    {Number(quizResult.percentage).toFixed(1)}% Correct in{" "}
    {quizResult.timeInSeconds}s
  </div>
)}

      </div>
    </div>
  );
};

export default QuizPage;
