import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock3,
  GraduationCap,
  LibraryBig,
  Search,
  Sparkles,
  Target,
} from "lucide-react";

import "./topic.css";
import Header from "../../components/header/header";
import Loader from "../../components/loader/loader";

const suggestionList = [
  "Python Programming",
  "Data Science",
  "Data Analytics",
  "Data Engineering",
  "Artificial Intelligence",
  "Machine Learning",
  "Deep Learning",
  "Generative AI",
  "Web Development",
  "Full Stack Development",
  "Java Programming",
  "C Programming",
  "C++ Programming",
  "JavaScript",
  "React.js",
  "SQL and Database Management",
  "MySQL",
  "MongoDB",
  "Power BI",
  "Advanced Excel",
  "Cloud Computing",
  "Cybersecurity",
  "DevOps",
  "Competitive Programming",
  "Data Structures and Algorithms",
  "Quantitative Finance",
  "Quantum Computing",
  "Mobile App Development",
  "Software Testing",
  "UI/UX Design",
];

const TopicPage = () => {
  const navigate = useNavigate();

  const [topic, setTopic] = useState(
    () => localStorage.getItem("selected_course") || ""
  );
  const [inputValue, setInputValue] = useState("");
  const [timeInput, setTimeInput] = useState("4");
  const [timeUnit, setTimeUnit] = useState("Weeks");
  const [knowledgeLevel, setKnowledgeLevel] = useState(
    "Absolute Beginner"
  );
  const [loading, setLoading] = useState(false);

  const time = `${timeInput} ${timeUnit}`;

  useEffect(() => {
    if (topic) {
      localStorage.setItem("selected_course", topic);
    }
  }, [topic]);

  const chooseTopic = (selectedTopic) => {
    const cleanTopic = selectedTopic.trim();

    if (!cleanTopic) return;

    setTopic(cleanTopic);
    setInputValue(cleanTopic);
  };

  const handleTopicSearch = (event) => {
    event.preventDefault();
    chooseTopic(inputValue);
  };

  const handleStartLearning = async () => {
    if (!topic.trim()) {
      alert("Please select a topic first.");
      return;
    }

    const duration = Number(timeInput);

    if (!Number.isFinite(duration) || duration < 1 || duration > 100) {
      alert("Please enter a duration between 1 and 100.");
      return;
    }

    setLoading(true);

    try {
      const topics = JSON.parse(localStorage.getItem("topics") || "{}");
      const roadmaps = JSON.parse(
        localStorage.getItem("roadmaps") || "{}"
      );

      // Reuse the saved roadmap only when it actually exists.
      if (
        Object.prototype.hasOwnProperty.call(topics, topic) &&
        Object.prototype.hasOwnProperty.call(roadmaps, topic)
      ) {
        navigate(`/roadmap?topic=${encodeURIComponent(topic)}`);
        return;
      }

      const response = await axios.post(
        "http://localhost:5000/api/roadmap",
        {
          topic,
          time,
          knowledge_level: knowledgeLevel,
        }
      );

      topics[topic] = {
        time,
        knowledge_level: knowledgeLevel,
      };

      roadmaps[topic] = response.data;

      localStorage.setItem("topics", JSON.stringify(topics));
      localStorage.setItem("roadmaps", JSON.stringify(roadmaps));
      localStorage.setItem("selected_course", topic);
      localStorage.setItem("topic", topic);
      localStorage.setItem("course_name", topic);

      navigate(`/roadmap?topic=${encodeURIComponent(topic)}`);
    } catch (error) {
      console.error("Roadmap generation failed:", error);

      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Could not generate your roadmap. Please check that the Flask backend is running and try again.";

      alert(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="topic-page">
      <Loader style={{ display: loading ? "block" : "none" }}>
        Generating your personalized roadmap...
      </Loader>

      <Header />

      <main className="topic-main">
        <section className="topic-hero">
          <div className="topic-hero-copy">
            <span className="topic-eyebrow">
              <Sparkles size={15} />
              YOUR PERSONAL LEARNING JOURNEY
            </span>

            <h1>
              Turn your curiosity into
              <span> real skills.</span>
            </h1>

            <p>
              Choose what you want to learn, set your pace, and get a
              personalized roadmap designed around your goals.
            </p>

            <div className="topic-trust-row">
              <span>
                <CheckCircle2 size={17} />
                Personalized roadmap
              </span>
              <span>
                <CheckCircle2 size={17} />
                Learn at your pace
              </span>
            </div>
          </div>

          <div className="topic-hero-art" aria-hidden="true">
            <div className="topic-art-glow" />
            <div className="topic-art-card">
              <div className="topic-art-icon">
                <GraduationCap size={36} />
              </div>
              <span className="topic-art-label">YOUR NEXT CHAPTER</span>
              <h2>Learn something amazing.</h2>
              <div className="topic-art-line">
                <span />
              </div>
              <div className="topic-art-bottom">
                <span>
                  <BookOpen size={16} /> New skills
                </span>
                <span>
                  <Target size={16} /> Your goals
                </span>
              </div>
            </div>
            <div className="topic-floating-icon topic-floating-one">
              <Brain size={22} />
            </div>
            <div className="topic-floating-icon topic-floating-two">
              <Sparkles size={21} />
            </div>
          </div>
        </section>

        <section className="topic-setup-card">
          <div className="topic-section-heading">
            <div className="topic-heading-icon">
              <LibraryBig size={23} />
            </div>
            <div>
              <span className="topic-step-label">STEP 01</span>
              <h2>What do you want to learn?</h2>
              <p>Choose a topic to build your personalized learning plan.</p>
            </div>
          </div>

          <form className="topic-search-form" onSubmit={handleTopicSearch}>
            <Search size={21} className="topic-search-icon" />

            <input
              type="text"
              placeholder="e.g. Python, Data Science, Web Development..."
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              aria-label="Enter a learning topic"
            />

            <button type="submit" disabled={!inputValue.trim()}>
              Select topic
              <ArrowRight size={18} />
            </button>
          </form>

          {topic && (
            <div className="topic-selected">
              <CheckCircle2 size={18} />
              <span>
                Selected topic: <strong>{topic}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setTopic("");
                  setInputValue("");
                  localStorage.removeItem("selected_course");
                }}
              >
                Change
              </button>
            </div>
          )}

          <div className="topic-suggestions-heading">
            <span>POPULAR TOPICS</span>
            <span>{suggestionList.length} topics to explore</span>
          </div>

          <div className="topic-suggestions">
            {suggestionList.map((item) => (
              <button
                type="button"
                key={item}
                className={`topic-pill ${
                  topic === item ? "topic-pill-active" : ""
                }`}
                onClick={() => chooseTopic(item)}
              >
                {item}
                <ArrowRight size={14} />
              </button>
            ))}
          </div>
        </section>

        <section className="topic-setup-card topic-details-card">
          <div className="topic-section-heading">
            <div className="topic-heading-icon">
              <Target size={23} />
            </div>
            <div>
              <span className="topic-step-label">STEP 02</span>
              <h2>Customize your learning plan</h2>
              <p>
                Tell us how much time you have and where you are starting
                from.
              </p>
            </div>
          </div>

          <div className="topic-details-grid">
            <div className="topic-field">
              <label htmlFor="topic-duration">
                <Clock3 size={17} />
                Learning duration
              </label>
              <p>How long can you dedicate to learning?</p>

              <div className="topic-duration-control">
                <input
                  id="topic-duration"
                  type="number"
                  min="1"
                  max="100"
                  value={timeInput}
                  onChange={(event) => setTimeInput(event.target.value)}
                />

                <select
                  aria-label="Duration unit"
                  value={timeUnit}
                  onChange={(event) => setTimeUnit(event.target.value)}
                >
                  <option value="Weeks">Weeks</option>
                  <option value="Months">Months</option>
                </select>
              </div>

              <span className="topic-field-hint">
                Your plan duration: {time}
              </span>
            </div>

            <div className="topic-field">
              <label htmlFor="topic-level">
                <GraduationCap size={18} />
                Your current knowledge
              </label>
              <p>Choose the level that best describes you.</p>

              <select
                id="topic-level"
                className="topic-level-select"
                value={knowledgeLevel}
                onChange={(event) =>
                  setKnowledgeLevel(event.target.value)
                }
              >
                <option value="Absolute Beginner">
                  Absolute Beginner
                </option>
                <option value="Beginner">Beginner</option>
                <option value="Moderate">Intermediate</option>
                <option value="Expert">Advanced / Expert</option>
              </select>

              <span className="topic-field-hint">
                Your roadmap will match your selected level.
              </span>
            </div>
          </div>

          <div className="topic-start-footer">
            <div className="topic-start-note">
              <Sparkles size={19} />
              <div>
                <strong>Ready to get started?</strong>
                <span>
                  Your roadmap will be created using your preferences.
                </span>
              </div>
            </div>

            <button
              type="button"
              className="topic-start-button"
              onClick={handleStartLearning}
              disabled={loading || !topic.trim()}
            >
              {loading ? "Creating roadmap..." : "Start Learning"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </div>

          {!topic && (
            <p className="topic-required-note">
              Select a topic above to enable Start Learning.
            </p>
          )}
        </section>

        <footer className="topic-page-footer">
          <span>EDUSPHERE</span>
          <span>Small steps today. Strong skills tomorrow.</span>
        </footer>
      </main>
    </div>
  );
};

export default TopicPage;