import React, { useEffect, useState } from "react";
import "./certificate.css";

export default function Certificate() {
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const generateCertificate = async () => {
      try {
        const userId = localStorage.getItem("user_id") || "demo-user";
        const learnerName =
          localStorage.getItem("user_name") ||
          localStorage.getItem("name") ||
          "Learner";
        const courseName =
          localStorage.getItem("course_name") || "Edusphere Course";

        let progress = 0;
        const savedProgress = localStorage.getItem("course_progress");

        if (savedProgress) {
          try {
            const parsed = JSON.parse(savedProgress);
            if (typeof parsed === "number") {
              progress = parsed;
            } else if (typeof parsed === "object" && parsed !== null) {
              progress = Number(parsed[courseName] ?? 0);
            }
          } catch {
            progress = Number(savedProgress) || 0;
          }
        }

        // Use the latest saved course progress if it is available.
        try {
          const progressResponse = await fetch(
            `http://127.0.0.1:5000/api/user/${encodeURIComponent(userId)}/progress`
          );

          if (progressResponse.ok) {
            const progressData = await progressResponse.json();
            const records = Array.isArray(progressData.progress)
              ? progressData.progress
              : [];

            const courseRecord = records.find(
              (item) =>
                String(item.course_name || "").trim().toLowerCase() ===
                courseName.trim().toLowerCase()
            );

            if (courseRecord) {
              progress = Number(courseRecord.progress_percentage) || 0;
            }
          }
        } catch (progressError) {
          console.warn("Could not fetch latest course progress:", progressError);
        }

        const response = await fetch(
          "http://127.0.0.1:5000/api/certificate/generate",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              user_id: userId,
              learner_name: learnerName,
              course_name: courseName,
              progress,
            }),
          }
        );

        const data = await response.json();

        if (!response.ok || data.success === false || data.eligible === false) {
          throw new Error(
            data.message || "Certificate is not available for this course yet."
          );
        }

        setCertificate({
          learnerName: data.learner_name || learnerName,
          courseName: data.course_name || courseName,
          certificateId: data.certificate_id || "EDU-PENDING",
          completionDate:
            data.completion_date ||
            new Date().toLocaleDateString("en-GB"),
          progress,
        });
      } catch (err) {
        console.error("Certificate generation error:", err);
        setError(
          err.message ||
            "Unable to generate the certificate. Please check that the backend is running."
        );
      } finally {
        setLoading(false);
      }
    };

    generateCertificate();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const goBackToCourse = () => {
    const topic = localStorage.getItem("course_name");
    window.location.href = topic
      ? `/roadmap?topic=${encodeURIComponent(topic)}`
      : "/";
  };

  if (loading) {
    return (
      <div className="cert-state-page">
        <div className="cert-state-card">
          <div className="cert-loader" />
          <h2>Preparing your certificate</h2>
          <p>Please wait while we verify your course completion.</p>
        </div>
      </div>
    );
  }

  if (error || !certificate) {
    return (
      <div className="cert-state-page">
        <div className="cert-state-card">
          <div className="cert-state-icon">!</div>
          <h2>Certificate not available</h2>
          <p>{error || "We could not load your certificate."}</p>
          <button className="cert-primary-button" onClick={goBackToCourse}>
            ← Back to course
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="certificate-page">
      <header className="cert-app-header">
        <button
          className="cert-brand"
          type="button"
          onClick={() => (window.location.href = "/")}
          aria-label="Edusphere home"
        >
          <span className="cert-brand-mark">E</span>
          <span className="cert-brand-copy">
            <strong>EDUSPHERE</strong>
            <small>Learning Platform</small>
          </span>
        </button>

        <button className="cert-home-link" onClick={() => (window.location.href = "/")}>
          Home
        </button>
      </header>

      <main className="cert-workspace">
        <section className="cert-main-column">
          <button className="cert-back-link" onClick={goBackToCourse}>
            ← Back to course
          </button>

          <div className="cert-page-heading">
            <span className="cert-eyebrow">YOUR LEARNING ACHIEVEMENT</span>
            <h1>Your Course Certificate</h1>
            <p>A milestone worth celebrating. Keep learning and keep growing.</p>
          </div>

          <article className="certificate-sheet">
            <aside className="certificate-sideband">
              <div className="certificate-sideband-inner">
                <span className="certificate-sideband-logo">E</span>
                <span className="certificate-sideband-name">EDUSPHERE</span>
                <span className="certificate-sideband-caption">
                  AI-POWERED PERSONALIZED LEARNING
                </span>
                <span className="certificate-sideband-star">✦</span>
              </div>
            </aside>

            <div className="certificate-paper">
              <div className="certificate-inner-border">
                <div className="certificate-topline">
                  <span>EDUSPHERE</span>
                  <span>OFFICIAL CERTIFICATE</span>
                </div>

                <div className="certificate-center">
                  <span className="certificate-kicker">
                    RECOGNITION OF ACHIEVEMENT
                  </span>

                  <h2 className="certificate-title">Certificate</h2>
                  <span className="certificate-completion">
                    OF COMPLETION
                  </span>

                  <div className="certificate-ornament">
                    <span />
                    ◆
                    <span />
                  </div>

                  <p className="certificate-presented">
                    THIS CERTIFICATE IS PROUDLY PRESENTED TO
                  </p>

                  <h3 className="certificate-learner">
                    {certificate.learnerName}
                  </h3>

                  <p className="certificate-for">
                    for successfully completing the course
                  </p>

                  <h4 className="certificate-course">
                    {certificate.courseName}
                  </h4>

                  <p className="certificate-description">
                    In recognition of the learning activities and assessments
                    completed on the Edusphere platform.
                  </p>

                  <div className="certificate-completed-pill">
                    <span>✓</span>
                    <span>
                      <strong>COURSE COMPLETED</strong>
                      <small>VERIFIED BY EDUSPHERE</small>
                    </span>
                  </div>
                </div>

                <div className="certificate-meta">
                  <div>
                    <span>CERTIFICATE ID</span>
                    <strong>{certificate.certificateId}</strong>
                  </div>
                  <div className="certificate-meta-divider" />
                  <div>
                    <span>COMPLETION DATE</span>
                    <strong>{certificate.completionDate}</strong>
                  </div>
                </div>

                <div className="certificate-signatures">
                  <div className="certificate-signature">
                    <span className="signature-script">Edusphere</span>
                    <span className="signature-line" />
                    <small>AUTHORIZED SIGNATORY</small>
                  </div>

                  <div className="certificate-seal">
                    <span>✓</span>
                    <small>VERIFIED</small>
                  </div>

                  <div className="certificate-signature">
                    <span className="signature-script">Edusphere Team</span>
                    <span className="signature-line" />
                    <small>LEARNING PLATFORM</small>
                  </div>
                </div>

                <div className="certificate-bottom-rule" />
              </div>
            </div>
          </article>

          <div className="cert-print-mobile">
            <button className="cert-primary-button" onClick={handlePrint}>
              Print / Download PDF
            </button>
          </div>
        </section>

        <aside className="cert-info-panel">
          <div className="cert-info-card cert-success-card">
            <div className="cert-info-icon">✓</div>
            <div>
              <h3>Certificate issued</h3>
              <p>
                Your certificate has been generated after checking your course
                eligibility.
              </p>
            </div>
          </div>

          <div className="cert-info-card">
            <div className="cert-info-icon">✦</div>
            <div className="cert-info-content">
              <h3>Achievement details</h3>
              <dl>
                <div>
                  <dt>Learner</dt>
                  <dd>{certificate.learnerName}</dd>
                </div>
                <div>
                  <dt>Course</dt>
                  <dd>{certificate.courseName}</dd>
                </div>
                <div>
                  <dt>Certificate ID</dt>
                  <dd>{certificate.certificateId}</dd>
                </div>
                <div>
                  <dt>Completion date</dt>
                  <dd>{certificate.completionDate}</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="cert-info-card cert-note-card">
            <span className="cert-note-star">✧</span>
            <div>
              <h3>Keep moving forward</h3>
              <p>
                Every skill you learn is another step toward your future.
              </p>
            </div>
          </div>

          <button className="cert-primary-button cert-print-button" onClick={handlePrint}>
            <span>↓</span> Print / Download PDF
          </button>
          <p className="cert-print-hint">
            In the print window, choose “Save as PDF” to save your certificate.
          </p>
        </aside>
      </main>
    </div>
  );
}