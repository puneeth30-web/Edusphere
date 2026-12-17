import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import "./roadmap.css";
import Header from "../../components/header/header";
import Loader from "../../components/loader/loader";
import Modal from "../../components/modal/modal";
import {
  CirclePlus,
  ChevronDown,
  ChevronRight,
  LoaderPinwheel,
  FolderSearch,
  Bot,
} from "lucide-react";
import { translateLocalStorage, translateObj } from "../../translate/translate";
import Markdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import "katex/dist/katex.min.css";
import ConfettiExplosion from "react-confetti-explosion";

const RoadmapPage = (props) => {
  const [resources, setResources] = useState(null);
  const [resourceParam, setResourceParam] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const [roadmap, setRoadmap] = useState({});
  const [topicDetails, setTopicDetails] = useState({
    time: "-",
    knowledge_level: "-",
  });
  const [quizStats, setQuizStats] = useState({});
  const [courseProgress, setCourseProgress] = useState({
  completed_topics: 0,
  total_topics: 0,
  progress_percentage: 0,
  completed: false,
  completed_at: null
});
  const [confettiExplode, setConfettiExplode] = useState(false);
  const navigate = useNavigate();
  const topic = searchParams.get("topic");
  const [subscriptionChecked, setSubscriptionChecked] = useState(false);
const [hasSubscription, setHasSubscription] = useState(false);
useEffect(() => {
  const loadProgress = async () => {
    if (!topic) return;

    try {
    const response = await axios.get(
    "http://127.0.0.1:5000/api/course-progress",
    {
        params: {
            user_id: localStorage.getItem("user_id"),
            course_name: topic
        }
    }
);

  
    if (response.data.success && response.data.progress) {
    setCourseProgress(response.data.progress);
      } else {
         setCourseProgress({
         completed_topics: 0,
         total_topics: 0,
         progress_percentage: 0,
         completed: false,
         completed_at: null,
          });
 }


  
localStorage.setItem(
  "course_progress",
  JSON.stringify({
    [topic]: Number(response.data.progress?.progress_percentage ?? 0)
  })
);

localStorage.setItem("course_name", topic);

      

    } catch (error) {
      console.error("Failed to load course progress:", error);
    }
  };

  loadProgress();
}, [topic]);


 
useEffect(() => {
  const checkSubscription = async () => {
    if (!topic) {
      setSubscriptionChecked(true);
      return;
    }

    const userId = localStorage.getItem("user_id");

    if (!userId) {
      setHasSubscription(false);
      navigate("/login", { replace: true });
      return;
    }

    try {
      const response = await axios.post(
        "http://127.0.0.1:5000/api/subscription/status",
        {
          user_id: userId,
          course_name: topic,
        }
      );

      const isSubscribed =
        response.data.success === true &&
        response.data.subscribed === true;

      setHasSubscription(isSubscribed);

    
    if (!isSubscribed) {
       navigate(
        `/subscription?topic=${encodeURIComponent(topic)}`,
          { replace: true }
      );
       return;
    }

      
    } catch (error) {
      console.error("Subscription check failed:", error);
      setHasSubscription(false);
    } finally {
      setSubscriptionChecked(true);
    }
  };

  checkSubscription();
}, [topic, navigate]);


  if (!topic) {
    navigate("/");
  }
  useEffect(() => {
    const topics = JSON.parse(localStorage.getItem("topics")) || {};

    setTopicDetails(topics[topic]);

    const roadmaps = JSON.parse(localStorage.getItem("roadmaps")) || {};
    setRoadmap(roadmaps[topic]);
    // setLoading(true);
    // translateObj(roadmaps[topic], "hi").then((translatedObj) => {
    // setRoadmap(translatedObj);
    // setLoading(false);
    //   console.log(translatedObj);
    // });

    const userId = localStorage.getItem("user_id");

const allUserQuizStats = JSON.parse(
  localStorage.getItem("userQuizStats") || "{}"
);

const userStats = userId
  ? allUserQuizStats[userId] || {}
  : {};

setQuizStats(userStats[topic] || {});
    if (
  !Object.prototype.hasOwnProperty.call(roadmaps, topic) ||
  !Object.prototype.hasOwnProperty.call(topics, topic)
) {
  localStorage.setItem("selected_course", topic);
  navigate(`/topic/`, { replace: true });
  return;
}
    console.log(roadmap);
    console.log(topicDetails);
  }, [topic]);

  const colors = [
    "#D14EC4",
    "#4ED1B1",
    "#D14E4E",
    "#4EAAD1",
    "#D1854E",
    "#904ED1",
    "#AFD14E",
  ];

  const Subtopic = ({ subtopic, number, style, weekNum, quizStats }) => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const topic = searchParams.get("topic");
    if (!subscriptionChecked) {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      color: "white"
    }}>
      Checking course access...
    </div>
  );
}

if (!hasSubscription) {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      gap: "20px",
      color: "white",
      textAlign: "center"
    }}>
      <h1>🔒 Course Subscription Required</h1>

      <p>
        Please subscribe to access the complete {topic} course.
      </p>

     <button
  onClick={() => {
    window.location.href =
      `/subscription/?topic=${encodeURIComponent(topic)}`;
  }}
  style={{
    padding: "14px 28px",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "bold"
  }}
>
  Subscribe Now
</button>
    </div>
  );
}
    return (
      <div
        className="flexbox subtopic"
        style={{ ...style, justifyContent: "space-between" }}
      >
        <h1 className="number">{number}</h1>
        <div className="detail">
          <h3
            style={{
              fontWeight: "600",
              textTransform: "capitalize",
            }}
          >
            {subtopic.subtopic}
          </h3>
          <p className="time">
            {(
              parseFloat(subtopic.time.replace(/^\D+/g, "")) *
              (parseFloat(localStorage.getItem("hardnessIndex")) || 1)
            ).toFixed(1)}{" "}
            {subtopic.time.replace(/[0-9]/g, "")}
          </p>
          <p style={{ fontWeight: "300", opacity: "61%", marginTop: "1em" }}>
            {subtopic.description}
          </p>
        </div>
        <div
          className="hardness"
          onClick={() => {
            let hardness = prompt(
              "Rate Hardness on a rating of 1-10 (where 5 means perfect)"
            );
            if (hardness) {
              let hardnessIndex =
                parseFloat(localStorage.getItem("hardnessIndex")) || 1;
              hardnessIndex = hardnessIndex + (hardness - 5) / 10;
              localStorage.setItem("hardnessIndex", hardnessIndex);
              window.location.reload();
            }
          }}
        >
          Rate Hardness
        </div>

        <div className="flexbox buttons" style={{ flexDirection: "column" }}>
          <button
            className="resourcesButton"
            onClick={() => {
              setModalOpen(true);
              setResourceParam({
                subtopic: subtopic.subtopic,
                description: subtopic.description,
                time: subtopic.time,
                course: topic,
                knowledge_level: topicDetails.knowledge_level,
              });
            }}
          >
            Resources
          </button>
 
  {quizStats &&
quizStats.timeTaken > 0 &&
quizStats.numQues > 0 ? (
  <div
    className="quiz_completed"
    style={{
      marginTop: "20px",
      color: "#00b386",
      fontSize: "13px",
      fontWeight: "500",
      textAlign: "center",
    }}
  >
    {(
      (quizStats.numCorrect / quizStats.numQues) *
      100
    ).toFixed(1)}
    % Correct in{" "}
    {(quizStats.timeTaken / 1000).toFixed(0)}s
  </div>
) : (
  <button
    className="quizButton"
    onClick={() => {
      navigate(
        `/quiz?course=${encodeURIComponent(topic)}&topic=${encodeURIComponent(topic)}&week=${weekNum}&subtopic=${number}`
      );
    }}
  >
    Start Quiz
  </button>
)}
        </div>
      </div>
    );
  };

  const TopicBar = ({
    week,
    topic,
    color,
    subtopics,
    style,
    children,
    weekNum,
    quizStats,
  }) => {
    const [open, setOpen] = useState(false);
    return (
      <div style={style}>
        <div className="topic-bar" style={{ "--clr": color }}>
          <div className="topic-bar-title">
            <h3
              className="week"
              style={{ fontWeight: "400", textTransform: "capitalize" }}
            >
              {week}
            </h3>
            <h2
              style={{
                fontWeight: "400",
                textTransform: "capitalize",
                color: "white",
              }}
            >
              {topic}
            </h2>
          </div>
          <button
            className="plus"
            style={{ transform: open ? "rotate(90deg)" : "rotate(0deg)" }}
            onClick={() => {
              setOpen(!open);
            }}
          >
            <ChevronRight
              size={50}
              strokeWidth={2}
              color={color}
            ></ChevronRight>
          </button>
          <div
            className="subtopics"
            style={{ display: open ? "block" : "none" }}
          >
            {subtopics?.map((subtopic, i) => (
              <Subtopic
                subtopic={subtopic}
                number={i + 1}
                weekNum={weekNum}
                quizStats={quizStats[i + 1] || {}}
              ></Subtopic>
            ))}
          </div>
        </div>

        {children}
      </div>
    );
  };
  const ResourcesSection = ({ children }) => {
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
      // Automatically search when the component mounts
      handleSearch();
    }, [resourceParam.subtopic]);

    const handleSearch = async () => {
      if (!resourceParam.subtopic) return;

      setIsSearching(true);
      setError(null);
      try {
        // Using a public API key for demonstration
        // In production, you should use your own API key and store it securely
        const API_KEY = 'AIzaSyDzqVEMy2rCl8NzFfIYaPVK1IezXAwyssM';
        const response = await axios.get(
          `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=10&q=${encodeURIComponent(
            resourceParam.subtopic + " tutorial"
          )}&type=video&key=${API_KEY}`
        );
        
        if (response.data.items && response.data.items.length > 0) {
          setSearchResults(response.data.items);
        } else {
          setError('No videos found for this topic. Try a different search term.');
        }
      } catch (error) {
        console.error('Error searching YouTube videos:', error);
        if (error.response) {
          setError(`Error: ${error.response.data.error.message}`);
        } else {
          setError('Failed to fetch videos. Please try again later.');
        }
        setSearchResults([]);
      }
      setIsSearching(false);
    };

    return (
      <div className="flexbox resources">
        <div className="generativeFill">
          <button
            className="primary"
            onClick={() => {
              setLoading(true);
              axios.defaults.baseURL = "http://localhost:5000";

              axios({
                method: "POST",
                url: "/api/generate-resource",
                data: resourceParam,
                withCredentials: false,
                headers: {
                  "Access-Control-Allow-Origin": "*",
                },
              })
                .then((res) => {
                  setLoading(false);
                  setResources(
                    <div className="res">
                      <h2 className="res-heading">{resourceParam.subtopic}</h2>
                      <Markdown
  remarkPlugins={[remarkMath]}
  rehypePlugins={[rehypeRaw, rehypeKatex]}
>
  {typeof res.data === "string"
    ? res.data
    : JSON.stringify(res.data, null, 2)}
</Markdown>
                    </div>
                  );
                  setTimeout(() => {
                    setConfettiExplode(true);
                    console.log("exploding confetti...");
                  }, 500);
                })
                .catch((err) => {
                  setLoading(false);
                  alert("error generating resources");
                  navigate("/roadmap?topic=" + encodeURI(topic));
                });
            }}
          >
            <Bot size={70} strokeWidth={1} className="icon"></Bot> AI Generated
            Resources
          </button>
        </div>
        <div className="databaseFill">
          <div className="search-container">
            <h3 className="search-title">YouTube Tutorials for {resourceParam.subtopic}</h3>
            
            {isSearching ? (
              <div className="search-loading">
                <LoaderPinwheel size={24} className="spinner" />
                Searching YouTube...
              </div>
            ) : error ? (
              <div className="error-message">{error}</div>
            ) : searchResults.length > 0 ? (
              <div className="search-results">
                {searchResults.map((video) => (
                  <a
                    key={video.id.videoId}
                    href={`https://www.youtube.com/watch?v=${video.id.videoId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="course-card"
                  >
                    <div className="video-thumbnail">
                      <img 
                        src={video.snippet.thumbnails.medium.url} 
                        alt={video.snippet.title}
                      />
                    </div>
                    <h3>{video.snippet.title}</h3>
                    <p>{video.snippet.description}</p>
                    <span className="provider">{video.snippet.channelTitle}</span>
                  </a>
                ))}
              </div>
            ) : (
              <div className="no-results">No videos found</div>
            )}
          </div>
        </div>
      </div>
    );
  };
  return (
    <div className="roadmap_wrapper">
      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setResources(null);
        }}
      >
        {!resources ? (
          <ResourcesSection></ResourcesSection>
        ) : (
          <>
            {confettiExplode && (
              <ConfettiExplosion zIndex={10000} style={{ margin: "auto" }} />
            )}

            {resources}
          </>
        )}
      </Modal>
      <Header></Header>

      <Loader style={{ display: loading ? "block" : "none" }}>
        Generating Resource...
      </Loader>
      <div className="content">
        <div className="flexbox topic">
          <h1 style={{ display: "inline-block", marginRight: "2ch" }}>
            {topic}
          </h1>
          <h2 style={{ display: "inline-block", color: "#B6B6B6" }}>
            {topicDetails.time}
          </h2>
        </div>
        <div className="roadmap">
          {Object.keys(roadmap)
            .sort(
              (a, b) => parseInt(a.split(" ")[1]) - parseInt(b.split(" ")[1])
            )
            .map((week, i) => {
              return (
                <TopicBar
                  weekNum={i + 1}
                  week={week}
                  topic={roadmap[week].topic}
                  subtopics={roadmap[week].subtopics}
                  color={colors[i % colors.length]}
                  quizStats={quizStats[i + 1] || {}}
                ></TopicBar>
              );
            })}
        </div>
     {Math.max(
    Number(courseProgress.progress_percentage) || 0,
    Number(localStorage.getItem("course_progress")) || 0
) >= 75 && (
    <div
        style={{
            display: "flex",
            justifyContent: "center",
            marginTop: "35px",
            marginBottom: "40px"
        }}
    >
        <button
            onClick={() => navigate("/certificate")}
            style={{
                padding: "16px 32px",
                border: "none",
                borderRadius: "12px",
                background: "linear-gradient(135deg, #c9a227, #e8c65a)",
                color: "#172b4d",
                fontSize: "18px",
                fontWeight: "700",
                cursor: "pointer",
                boxShadow: "0 8px 25px rgba(0,0,0,0.25)"
            }}
        >
            🎓 Get Your Certificate
        </button>
    </div>
)}
      </div>
    </div>
  );
};

export default RoadmapPage;
