
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  BrainCircuit,
  Code2,
  Database,
  Search,
  ShieldCheck,
  BarChart3,
  ArrowRight,
  GraduationCap,
  Sparkles,
  Clock,
  Menu,
  X,
} from "lucide-react";
import "./home.css";

const courses = [
  { name: "Python Programming", category: "Programming", level: "Beginner", icon: Code2, description: "Learn Python from the basics to practical coding." },
  { name: "Data Science", category: "Data & AI", level: "Beginner", icon: BrainCircuit, description: "Explore data, machine learning, and predictive models." },
  { name: "Data Analytics", category: "Data & AI", level: "Beginner", icon: BarChart3, description: "Turn raw data into meaningful insights." },
  { name: "Machine Learning", category: "Data & AI", level: "Intermediate", icon: BrainCircuit, description: "Understand algorithms and build intelligent models." },
  { name: "Web Development", category: "Development", level: "Beginner", icon: Code2, description: "Build modern websites using web technologies." },
  { name: "Java Programming", category: "Programming", level: "Beginner", icon: Code2, description: "Learn object-oriented programming with Java." },
  { name: "C Programming", category: "Programming", level: "Beginner", icon: Code2, description: "Build strong programming fundamentals." },
  { name: "C++ Programming", category: "Programming", level: "Beginner", icon: Code2, description: "Learn C++ concepts and problem-solving." },
  { name: "JavaScript", category: "Development", level: "Beginner", icon: Code2, description: "Make websites interactive with JavaScript." },
  { name: "React.js", category: "Development", level: "Intermediate", icon: Code2, description: "Create interactive interfaces with React." },
  { name: "HTML & CSS", category: "Development", level: "Beginner", icon: Code2, description: "Design and structure responsive websites." },
  { name: "SQL & MySQL", category: "Data & AI", level: "Beginner", icon: Database, description: "Store, query, and manage relational data." },
  { name: "MongoDB", category: "Data & AI", level: "Beginner", icon: Database, description: "Work with flexible NoSQL databases." },
  { name: "Power BI", category: "Data & AI", level: "Beginner", icon: BarChart3, description: "Build dashboards and interactive reports." },
  { name: "Advanced Excel", category: "Data & AI", level: "Beginner", icon: BarChart3, description: "Use formulas, analysis, and reporting tools." },
  { name: "Data Engineering", category: "Data & AI", level: "Intermediate", icon: Database, description: "Learn data pipelines and data infrastructure." },
  { name: "Artificial Intelligence", category: "Data & AI", level: "Beginner", icon: BrainCircuit, description: "Discover AI concepts and real-world applications." },
  { name: "Deep Learning", category: "Data & AI", level: "Intermediate", icon: BrainCircuit, description: "Explore neural networks and deep learning." },
  { name: "Natural Language Processing", category: "Data & AI", level: "Intermediate", icon: BrainCircuit, description: "Teach computers to work with human language." },
  { name: "Cybersecurity", category: "Security", level: "Beginner", icon: ShieldCheck, description: "Understand digital security and common threats." },
  { name: "Ethical Hacking", category: "Security", level: "Intermediate", icon: ShieldCheck, description: "Learn authorized security testing fundamentals." },
  { name: "Cloud Computing", category: "Technology", level: "Beginner", icon: Database, description: "Understand cloud platforms and services." },
  { name: "AWS Fundamentals", category: "Technology", level: "Beginner", icon: Database, description: "Explore core Amazon Web Services concepts." },
  { name: "DevOps Fundamentals", category: "Technology", level: "Beginner", icon: Code2, description: "Learn automation and software delivery practices." },
  { name: "Git & GitHub", category: "Development", level: "Beginner", icon: Code2, description: "Manage code and collaborate on projects." },
  { name: "Data Structures & Algorithms", category: "Programming", level: "Intermediate", icon: Code2, description: "Improve coding logic and problem-solving skills." },
  { name: "Competitive Programming", category: "Programming", level: "Intermediate", icon: Code2, description: "Practice algorithms and coding challenges." },
  { name: "Quantitative Finance", category: "Business", level: "Intermediate", icon: BarChart3, description: "Explore mathematical methods in finance." },
  { name: "Business Analytics", category: "Business", level: "Beginner", icon: BarChart3, description: "Use data to support business decisions." },
  { name: "Quantum Technology", category: "Technology", level: "Beginner", icon: BrainCircuit, description: "Discover the foundations of quantum computing." },
];

const categories = [
  "All Courses",
  "Programming",
  "Development",
  "Data & AI",
  "Security",
  "Technology",
  "Business",
];

export default function HomePage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Courses");
  const [menuOpen, setMenuOpen] = useState(false);

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();

    return courses.filter((course) => {
      const matchesCategory =
        activeCategory === "All Courses" ||
        course.category === activeCategory;

      const matchesSearch =
        !query ||
        course.name.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query) ||
        course.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory]);

  const openCourse = (courseName) => {
    const userId = localStorage.getItem("user_id");

    if (!userId) {
      localStorage.setItem("selected_course", courseName);
      navigate("/login");
      return;
    }

    navigate(`/roadmap?topic=${encodeURIComponent(courseName)}`);
  };

  return (
    <div className="edu-home">
      <header className="home-navbar">
        <button
          className="home-brand"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="EduSphere home"
        >
          <span className="brand-icon"><GraduationCap size={27} /></span>
          <span>Edu<span className="brand-purple">Sphere</span></span>
        </button>

        <button
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={`home-nav-links ${menuOpen ? "menu-open" : ""}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#courses" onClick={() => setMenuOpen(false)}>Courses</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <button className="nav-login" onClick={() => navigate("/login")}>
            Sign in
          </button>
          <button className="nav-register" onClick={() => navigate("/register")}>
            Get started <ArrowRight size={16} />
          </button>
        </nav>
      </header>

      <main>
        <section className="home-hero" id="home">
          <div className="hero-content">
            <div className="hero-pill">
              <Sparkles size={15} />
              YOUR FUTURE STARTS WITH LEARNING
            </div>

            <h1>
              Learn skills.
              <br />
              Build your <span>future.</span>
            </h1>

            <p>
              Discover practical courses, learn at your own pace, test your
              knowledge, and earn certificates as you progress.
            </p>

            <div className="hero-actions">
              <button
                className="hero-primary"
                onClick={() =>
                  document.getElementById("courses")?.scrollIntoView({
                    behavior: "smooth",
                  })
                }
              >
                Explore all courses <ArrowRight size={18} />
              </button>
              <button
                className="hero-secondary"
                onClick={() => navigate("/register")}
              >
                Create free account
              </button>
            </div>

            <div className="hero-trust">
              <span><BookOpen size={17} /> Learn at your pace</span>
              <span><ShieldCheck size={17} /> Track your progress</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-orbit orbit-one"></div>
            <div className="hero-orbit orbit-two"></div>
            <div className="hero-main-card">
              <div className="hero-card-icon"><GraduationCap size={42} /></div>
              <p className="hero-card-label">YOUR LEARNING JOURNEY</p>
              <h2>One skill at a time.</h2>
              <p className="hero-card-description">
                Learn. Practice. Improve.
              </p>
              <div className="hero-card-tags">
                <span>Programming</span>
                <span>Data & AI</span>
                <span>Technology</span>
              </div>
            </div>
            <div className="floating-card floating-card-top">
              <BrainCircuit size={23} />
              <div><strong>Learn smarter</strong><small>Personalized learning</small></div>
            </div>
            <div className="floating-card floating-card-bottom">
              <GraduationCap size={23} />
              <div><strong>Celebrate progress</strong><small>Course certificates</small></div>
            </div>
          </div>
        </section>

        <section className="home-stats" aria-label="Learning features">
          <div><strong>{courses.length}+</strong><span>Course topics to explore</span></div>
          <div><strong>Self-paced</strong><span>Learn on your schedule</span></div>
          <div><strong>Hands-on</strong><span>Practice as you learn</span></div>
          <div><strong>Milestones</strong><span>Track your learning journey</span></div>
        </section>

        <section className="courses-section" id="courses">
          <div className="courses-heading">
            <div>
              <span className="section-eyebrow">FIND YOUR NEXT SKILL</span>
              <h2>Explore our courses</h2>
              <p>Choose a topic that interests you and start learning.</p>
            </div>
            <span className="course-count">{filteredCourses.length} courses found</span>
          </div>

          <div className="course-search">
            <Search size={21} />
            <input
              type="search"
              placeholder="Search Python, Data Science, Cybersecurity..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search courses"
            />
            {search && (
              <button onClick={() => setSearch("")} aria-label="Clear search">
                <X size={18} />
              </button>
            )}
          </div>

          <div className="course-categories">
            {categories.map((category) => (
              <button
                key={category}
                className={activeCategory === category ? "category-active" : ""}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {filteredCourses.length > 0 ? (
            <div className="home-course-grid">
              {filteredCourses.map((course) => {
                const CourseIcon = course.icon;

                return (
                  <article className="home-course-card" key={course.name}>
                    <div className="course-card-top">
                      <div className="course-icon"><CourseIcon size={25} /></div>
                      <span className="course-level">{course.level}</span>
                    </div>

                    <span className="course-category-label">{course.category}</span>
                    <h3>{course.name}</h3>
                    <p>{course.description}</p>

                    <div className="course-card-bottom">
                      <span><Clock size={15} /> Self-paced</span>
                      <button
                        onClick={() => openCourse(course.name)}
                        aria-label={`Explore ${course.name}`}
                      >
                        Explore <ArrowRight size={16} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="no-courses">
              <Search size={35} />
              <h3>No courses found</h3>
              <p>Try another search or choose a different category.</p>
              <button
                onClick={() => {
                  setSearch("");
                  setActiveCategory("All Courses");
                }}
              >
                Show all courses
              </button>
            </div>
          )}
        </section>

        <section className="home-cta" id="about">
          <div className="cta-icon"><GraduationCap size={34} /></div>
          <div>
            <span>START YOUR JOURNEY</span>
            <h2>Your next opportunity begins with a new skill.</h2>
            <p>Create an account to access your learning journey and track your progress.</p>
          </div>
          <button onClick={() => navigate("/register")}>
            Join EduSphere <ArrowRight size={18} />
          </button>
        </section>
      </main>

      <footer className="home-footer">
        <button
          className="footer-brand"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <GraduationCap size={22} /> Edu<span>Sphere</span>
        </button>
        <p>Learn something new. Build something great.</p>
        <span>© {new Date().getFullYear()} EduSphere</span>
      </footer>
    </div>
  );
}
