import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaDownload, FaFilePdf, FaBolt, FaGithub, FaLinkedin, FaEnvelope, FaPhone, FaArrowRight } from "react-icons/fa";
import { useRecruiterMode } from "../context/RecruiterModeContext";
import { useFileInspector } from "../context/FileInspectorContext";
import { PROJECTS_DATA } from "../data/projectsData";
import { trackEvent } from "../services/analytics";
import resumePdf from "../assets/resume.pdf";
import profilePhoto from "../assets/profile.png";

export default function RecruiterView() {
  const { toggleRecruiterMode } = useRecruiterMode();
  const { openFile, openAtsModal } = useFileInspector();

  const handleDownload = () => {
    trackEvent("cv_download", { target: "recruiter_mode" });
    const link = document.createElement("a");
    link.href = resumePdf || "/resume.pdf";
    link.download = "SVS_Sujal_CV.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <main id="main-content" className="section" style={{ paddingTop: 94 }}>
      {/* Recruiter Mode Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card"
        style={{
          marginBottom: 22,
          border: "1px solid rgba(212, 175, 55, 0.45)",
          background: "linear-gradient(135deg, rgba(24, 8, 14, 0.94), rgba(12, 4, 8, 0.96))",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14, marginBottom: 18 }}>
          <span className="badge badge-gold">💼 Recruiter Executive Brief · Samurai Edition</span>
          <button onClick={toggleRecruiterMode} className="btn-ghost" style={{ fontSize: "0.76rem", padding: "6px 14px" }}>
            Switch to Full Interactive Portfolio
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 20, alignItems: "center" }} className="recruiter-header-grid">
          <img
            src={profilePhoto}
            alt="SVS Sujal"
            style={{
              width: 88,
              height: 88,
              borderRadius: 18,
              objectFit: "cover",
              objectPosition: "center top",
              border: "2px solid var(--sakura)",
              boxShadow: "0 8px 24px rgba(204, 34, 51, 0.35)",
            }}
          />
          <div>
            <h1 style={{ fontSize: "clamp(1.5rem, 3.5vw, 2.2rem)", fontWeight: 900, letterSpacing: "-0.03em", color: "var(--text-primary)", margin: 0 }}>
              S V S Sujal — Full-Stack, Cloud &amp; AI Systems Engineer
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", lineHeight: 1.65, marginTop: 6, maxWidth: 820 }}>
              Technology Intern at <strong>Exdion Health</strong> (Feb 2026 – Present) &amp; B.Tech CSE senior at <strong>Dayananda Sagar University</strong> (CGPA 7.85, Grad Oct 2026). Production expertise in React/Vite, Django, FastAPI, LLM Agents (Gemini, Ollama, pgvector), Computer Vision (YOLOv8, OpenCV), AWS CloudWatch, Docker, and PostgreSQL/MySQL.
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
              <button onClick={handleDownload} className="btn-primary" style={{ fontSize: "0.8rem", padding: "9px 18px" }}>
                <FaDownload /> Download CV (PDF)
              </button>
              <button onClick={() => openFile("cv")} className="btn-ghost" style={{ fontSize: "0.8rem", padding: "9px 16px" }}>
                <FaFilePdf /> Fullscreen CV
              </button>
              <button onClick={openAtsModal} className="btn-ghost" style={{ fontSize: "0.8rem", padding: "9px 16px", borderColor: "rgba(212,175,55,0.45)", color: "var(--gold)" }}>
                <FaBolt /> Live ATS Audit
              </button>
              <a href="https://github.com/SVSS13" target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ fontSize: "0.8rem", padding: "9px 14px" }}>
                <FaGithub /> GitHub
              </a>
              <a href="https://www.linkedin.com/in/svss13" target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ fontSize: "0.8rem", padding: "9px 14px" }}>
                <FaLinkedin /> LinkedIn
              </a>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Experience + Education + Core Competencies */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(320px, 100%), 1fr))", gap: "var(--gap)", marginBottom: 22 }}>
        <div className="glass-card">
          <p style={{ fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.12em", color: "var(--sakura)", textTransform: "uppercase", marginBottom: 10 }}>
            Current Production Experience
          </p>
          <h2 style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: 4 }}>
            Exdion Health — Technology Intern
          </h2>
          <p style={{ fontSize: "0.78rem", color: "var(--gold)", fontWeight: 700, marginBottom: 10 }}>
            Feb 2026 – Present · Bengaluru, India
          </p>
          <ul style={{ paddingLeft: 18, color: "var(--text-secondary)", fontSize: "0.84rem", lineHeight: 1.65, display: "flex", flexDirection: "column", gap: 6 }}>
            <li><strong>Observability Portal:</strong> React 19 + Vite 7 / Django 5.2 + DRF (51+ routes, 37 REST endpoints) with Recharts charts, streaming CSV/Excel exports, and AWS Cognito cookie auth.</li>
            <li><strong>ExdionCode &amp; CASH:</strong> Multi-schema MySQL + multi-tenant PostgreSQL analytics, 16-stage stuck-job drill-downs, and hourly / 6-hour S3 trend snapshots.</li>
            <li><strong>CloudWatch &amp; Migration:</strong> 3-pass adaptive Logs Insights engine (up to 100K events) and a DEV/STG/PROD EC2 migration &amp; security audit.</li>
          </ul>
        </div>

        <div className="glass-card">
          <p style={{ fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.12em", color: "var(--sakura)", textTransform: "uppercase", marginBottom: 10 }}>
            Education &amp; Credentials
          </p>
          <h2 style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: 4 }}>
            B.Tech in Computer Science &amp; Engineering
          </h2>
          <p style={{ fontSize: "0.8rem", color: "var(--gold)", fontWeight: 700, marginBottom: 12 }}>
            Dayananda Sagar University · 2022–2026 · CGPA 7.85
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
            {[
              "NASA Space Apps Galactic Problem Solver",
              "TechA Linux Foundation (Infosys)",
              "Practical Jenkins CI/CD",
              "Scrum Foundation",
              "MATLAB Onramp 100%",
              "EA Product Management Simulation",
            ].map((c) => (
              <span key={c} className="tag" style={{ fontSize: "0.7rem" }}>✓ {c}</span>
            ))}
          </div>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: "0.8rem", color: "var(--text-secondary)" }}>
            <a href="mailto:svss.officia13@gmail.com" style={{ color: "var(--sakura)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6 }}>
              <FaEnvelope /> svss.officia13@gmail.com
            </a>
            <a href="tel:+918105115505" style={{ color: "var(--text-secondary)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6 }}>
              <FaPhone /> +91 8105115505
            </a>
          </div>
        </div>
      </div>

      {/* Top Engineering Projects */}
      <div className="glass-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--text-primary)", margin: 0 }}>
            Top Verified Projects
          </h2>
          <Link to="/blog" style={{ fontSize: "0.8rem", color: "var(--sakura)", fontWeight: 700, textDecoration: "none" }}>
            Read Engineering Blog →
          </Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: 14 }}>
          {PROJECTS_DATA.slice(0, 4).map((p) => (
            <div key={p.slug} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--glass-border)", borderRadius: 14, padding: 16, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
                  <strong style={{ color: "var(--text-primary)", fontSize: "0.92rem" }}>{p.icon} {p.shortTitle}</strong>
                  {p.localOnly && <span style={{ fontSize: "0.65rem", color: "#7dd3fc", fontWeight: 700 }}>🔒 Local-Only</span>}
                </div>
                <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 8 }}>{p.summary}</p>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Link to={`/projects/${p.slug}`} style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--sakura)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4 }}>
                  Case Study <FaArrowRight size={9} />
                </Link>
                {p.live && (
                  <a href={p.live} target="_blank" rel="noopener noreferrer" style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--green)", textDecoration: "none" }}>
                    Live Demo ↗
                  </a>
                )}
                <a href={p.github} target="_blank" rel="noopener noreferrer" style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textDecoration: "none" }}>
                  GitHub ↗
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 640px) {
          .recruiter-header-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </main>
  );
}
