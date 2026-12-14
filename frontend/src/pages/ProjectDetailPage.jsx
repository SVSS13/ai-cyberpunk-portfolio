import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaArrowLeft, FaGithub, FaExternalLinkAlt, FaCheckCircle, FaBalanceScale, FaCogs, FaImages, FaProjectDiagram } from "react-icons/fa";
import { getProjectBySlug, PROJECTS_DATA } from "../data/projectsData";
import useDocumentMeta from "../hooks/useDocumentMeta";
import { trackEvent } from "../services/analytics";

const TABS = [
  { id: "overview", label: "Overview", icon: "📋" },
  { id: "architecture", label: "Architecture", icon: "📐" },
  { id: "decisions", label: "Engineering Decisions", icon: "⚙️" },
  { id: "results", label: "Trade-offs & Results", icon: "📊" },
  { id: "visuals", label: "Screenshots & Demo", icon: "🖼️" },
];

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const project = getProjectBySlug(slug);
  const [activeTab, setActiveTab] = useState("overview");

  useDocumentMeta({
    title: project ? `${project.shortTitle} — Case Study` : "Project Not Found",
    description: project?.summary || "Engineering project case study by SVS Sujal.",
    path: `/projects/${slug}`,
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setActiveTab("overview");
    if (project) {
      trackEvent("project_view", { path: `/projects/${project.slug}`, target: project.slug });
    }
  }, [slug, project]);

  if (!project) {
    return (
      <main id="main-content" className="section" style={{ paddingTop: 110, minHeight: "75vh" }}>
        <div className="glass-card" style={{ textAlign: "center", padding: "48px 24px" }}>
          <h1 className="section-title">Project Not Found</h1>
          <p style={{ color: "var(--text-secondary)", marginBottom: 24 }}>
            The requested engineering case study does not exist.
          </p>
          <Link to="/" className="btn-primary">
            <FaArrowLeft /> Back to Portfolio
          </Link>
        </div>
      </main>
    );
  }

  const otherProjects = PROJECTS_DATA.filter((p) => p.slug !== project.slug).slice(0, 3);

  return (
    <main id="main-content" className="section" style={{ paddingTop: 100, minHeight: "85vh" }}>
      <div style={{ marginBottom: 20 }}>
        <Link
          to="/#projects"
          className="btn-ghost"
          style={{ fontSize: "0.78rem", padding: "7px 14px" }}
        >
          <FaArrowLeft size={11} /> Back to All Projects
        </Link>
      </div>

      {/* Hero Case Study Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card"
        style={{ marginBottom: 22, border: "1px solid rgba(255, 183, 197, 0.28)" }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 14 }}>
          <div style={{ display: "flex", gap: 14, alignItems: "flex-start", flex: 1, minWidth: 260 }}>
            <span style={{ fontSize: "2.3rem" }}>{project.icon}</span>
            <div>
              <p style={{ fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--sakura)", marginBottom: 4 }}>
                // PROJECT CASE STUDY · {project.category}
              </p>
              <h1 style={{ fontSize: "clamp(1.45rem, 3.2vw, 2.15rem)", fontWeight: 900, letterSpacing: "-0.03em", lineHeight: 1.2, color: "var(--text-primary)", margin: 0 }}>
                {project.title}
              </h1>
              <p style={{ fontSize: "0.84rem", color: "var(--sakura)", fontWeight: 600, marginTop: 6 }}>
                {project.subtitle}
              </p>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {project.localOnly && (
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  padding: "6px 12px",
                  borderRadius: 50,
                  background: "rgba(56, 189, 248, 0.14)",
                  border: "1px solid rgba(56, 189, 248, 0.4)",
                  color: "#7dd3fc",
                }}
              >
                🔒 Intentionally Local-Only (127.0.0.1)
              </span>
            )}
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
                style={{ fontSize: "0.8rem", padding: "9px 18px" }}
              >
                Live Demo <FaExternalLinkAlt size={11} />
              </a>
            )}
            {project.hub && (
              <a
                href={project.hub}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
                style={{ fontSize: "0.8rem", padding: "9px 16px" }}
              >
                Overview Hub ↗
              </a>
            )}
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("github_click", { target: project.slug })}
              className="btn-ghost"
              style={{ fontSize: "0.8rem", padding: "9px 16px" }}
            >
              <FaGithub /> View Source ↗
            </a>
          </div>
        </div>

        {/* Highlights & Tech Stack */}
        {project.highlights && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
            {project.highlights.map((h) => (
              <span
                key={h}
                style={{
                  fontSize: "0.74rem",
                  fontWeight: 700,
                  padding: "4px 10px",
                  borderRadius: 8,
                  background: "rgba(126, 200, 160, 0.1)",
                  border: "1px solid rgba(126, 200, 160, 0.28)",
                  color: "var(--green)",
                }}
              >
                ✓ {h}
              </span>
            ))}
          </div>
        )}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {project.tech.map((t) => (
            <span key={t} className="tag">{t}</span>
          ))}
        </div>
      </motion.div>

      {/* Interactive Case Study Tabs */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }} role="tablist" aria-label="Case study sections">
        {TABS.map((t) => {
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(t.id)}
              style={{
                padding: "8px 16px",
                borderRadius: 50,
                fontSize: "0.8rem",
                fontWeight: 700,
                cursor: "pointer",
                border: isActive ? "1px solid var(--sakura)" : "1px solid var(--glass-border)",
                background: isActive
                  ? "linear-gradient(135deg, rgba(204,34,51,0.45), rgba(255,183,197,0.18))"
                  : "rgba(12, 4, 8, 0.78)",
                color: isActive ? "#fff" : "var(--text-secondary)",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <span>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="glass-card" style={{ marginBottom: 32 }}>
        {activeTab === "overview" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: 20 }}>
            <div style={{ gridColumn: "1 / -1" }}>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--sakura)", marginBottom: 8 }}>Overview</h2>
              <p style={{ color: "var(--text-secondary)", lineHeight: 1.8, fontSize: "0.92rem" }}>{project.overview}</p>
            </div>
            <div style={{ background: "rgba(204, 34, 51, 0.08)", border: "1px solid rgba(204, 34, 51, 0.25)", borderRadius: 14, padding: 18 }}>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 800, color: "#fca5a5", marginBottom: 8 }}>Problem Statement</h3>
              <p style={{ color: "var(--text-secondary)", lineHeight: 1.75, fontSize: "0.88rem" }}>{project.problemStatement}</p>
            </div>
            <div style={{ background: "rgba(126, 200, 160, 0.07)", border: "1px solid rgba(126, 200, 160, 0.25)", borderRadius: 14, padding: 18 }}>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 800, color: "var(--green)", marginBottom: 8 }}>Engineered Solution</h3>
              <p style={{ color: "var(--text-secondary)", lineHeight: 1.75, fontSize: "0.88rem" }}>{project.solution}</p>
            </div>
          </div>
        )}

        {activeTab === "architecture" && (
          <div>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--sakura)", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
              <FaProjectDiagram /> System Architecture Flow
            </h2>
            <pre
              style={{
                background: "rgba(6, 2, 5, 0.92)",
                border: "1px solid var(--glass-border)",
                borderRadius: 14,
                padding: "18px 20px",
                overflowX: "auto",
                color: "#f8e9dd",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "0.8rem",
                lineHeight: 1.65,
                marginBottom: project.screenshots?.length ? 20 : 0,
              }}
            >
              <code>{project.architectureDiagram}</code>
            </pre>
            {project.screenshots?.[1] && (
              <div style={{ borderRadius: 12, overflow: "hidden", border: "1px solid var(--glass-border)" }}>
                <img src={project.screenshots[1].src} alt={project.screenshots[1].title} style={{ width: "100%", height: "auto", display: "block" }} />
                <p style={{ padding: "10px 14px", fontSize: "0.8rem", color: "var(--text-secondary)", background: "rgba(8,3,6,0.9)" }}>
                  {project.screenshots[1].caption}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "decisions" && (
          <div>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--sakura)", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
              <FaCogs /> Key Engineering Decisions
            </h2>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 12 }}>
              {project.engineeringDecisions.map((item, i) => (
                <li
                  key={i}
                  style={{
                    background: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid var(--glass-border)",
                    borderRadius: 12,
                    padding: "14px 16px",
                    display: "flex",
                    gap: 10,
                    alignItems: "flex-start",
                    color: "var(--text-secondary)",
                    fontSize: "0.89rem",
                    lineHeight: 1.7,
                  }}
                >
                  <FaCheckCircle style={{ color: "var(--gold)", marginTop: 4, flexShrink: 0 }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {activeTab === "results" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: 20 }}>
            <div>
              <h2 style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--green)", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                <FaCheckCircle /> Measured Results & Benchmarks
              </h2>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
                {project.resultsAndBenchmarks.map((r, i) => (
                  <li key={i} style={{ background: "rgba(126, 200, 160, 0.06)", border: "1px solid rgba(126, 200, 160, 0.22)", borderRadius: 12, padding: "12px 14px", fontSize: "0.86rem", color: "var(--text-secondary)", lineHeight: 1.65 }}>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--gold)", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                <FaBalanceScale /> Challenges & Trade-Offs
              </h2>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
                {project.challengesAndTradeoffs.map((c, i) => (
                  <li key={i} style={{ background: "rgba(212, 175, 55, 0.06)", border: "1px solid rgba(212, 175, 55, 0.24)", borderRadius: 12, padding: "12px 14px", fontSize: "0.86rem", color: "var(--text-secondary)", lineHeight: 1.65 }}>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === "visuals" && (
          <div>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--sakura)", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
              <FaImages /> Screenshots & Visual Proof
            </h2>
            {project.screenshots && project.screenshots.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                {project.screenshots.map((shot) => (
                  <div key={shot.title} style={{ border: "1px solid var(--glass-border)", borderRadius: 14, overflow: "hidden", background: "rgba(6, 2, 5, 0.9)" }}>
                    <div style={{ padding: "10px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                      <strong style={{ fontSize: "0.9rem", color: "var(--text-primary)" }}>{shot.title}</strong>
                      <a href={shot.src} target="_blank" rel="noopener noreferrer" style={{ fontSize: "0.74rem", color: "var(--sakura)", fontWeight: 700, textDecoration: "none" }}>
                        Full Size ↗
                      </a>
                    </div>
                    <img src={shot.src} alt={shot.title} loading="lazy" style={{ width: "100%", height: "auto", display: "block" }} />
                    <p style={{ padding: "12px 16px", fontSize: "0.82rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>{shot.caption}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                Explore the full repository on <a href={project.github} target="_blank" rel="noopener noreferrer" style={{ color: "var(--sakura)" }}>GitHub ↗</a>
                {project.live ? <> or visit the <a href={project.live} target="_blank" rel="noopener noreferrer" style={{ color: "var(--green)" }}>Live Deployment ↗</a>.</> : "."}
              </p>
            )}
          </div>
        )}
      </div>

      {/* More Engineering Case Studies */}
      <div>
        <h2 style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: 14 }}>
          Explore More Engineering Case Studies
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "var(--gap)" }}>
          {otherProjects.map((p) => (
            <Link
              key={p.slug}
              to={`/projects/${p.slug}`}
              className="glass-card-sm"
              style={{ textDecoration: "none", display: "flex", flexDirection: "column", gap: 6 }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span>{p.icon}</span>
                <strong style={{ color: "var(--text-primary)", fontSize: "0.88rem" }}>{p.shortTitle}</strong>
              </div>
              <span style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>{p.category}</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
