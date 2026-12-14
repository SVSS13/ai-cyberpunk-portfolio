import { useRef, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaSearch, FaArrowRight } from "react-icons/fa";
import { useBrushHover } from "../utils/brushHover";
import { useFileInspector } from "../context/FileInspectorContext";
import { PROJECTS_DATA, PROJECT_CATEGORIES } from "../data/projectsData";
import { trackEvent } from "../services/analytics";

const VP = { once: true, amount: 0.05 };

function ProjectCard({ project, index, onInspect }) {
  const cardRef = useRef();
  useBrushHover(cardRef);

  return (
    <motion.div
      ref={cardRef}
      className="glass-card project-card"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VP}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.25) }}
      style={{
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        border: project.featured ? "1px solid rgba(255, 183, 197, 0.28)" : undefined,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 3,
          background: "linear-gradient(105deg, transparent 40%, rgba(255,183,197,0.06) 50%, transparent 60%)",
          backgroundSize: "200% 100%",
          animation: "shimmer-sweep 3.5s linear infinite",
        }}
      />

      {/* Preview Screenshot Banner for Featured Projects */}
      {project.image && (
        <Link
          to={`/projects/${project.slug}`}
          onClick={() => trackEvent("project_view", { target: project.slug })}
          style={{
            position: "relative",
            width: "100%",
            aspectRatio: "16 / 9",
            borderRadius: "12px",
            overflow: "hidden",
            marginBottom: "16px",
            border: "1px solid var(--glass-border)",
            background: "rgba(6, 10, 18, 0.9)",
            display: "block",
            textDecoration: "none",
          }}
        >
          <img
            src={project.image}
            alt={project.imageAlt || project.title}
            loading="lazy"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "top center",
              display: "block",
              transition: "transform 0.45s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.03)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(180deg, transparent 60%, rgba(8, 3, 6, 0.85) 100%)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "10px",
              right: "10px",
              background: "rgba(10, 4, 8, 0.86)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(255, 183, 197, 0.35)",
              borderRadius: "100px",
              padding: "3px 10px",
              fontSize: "0.68rem",
              fontWeight: 700,
              color: "var(--sakura)",
            }}
          >
            📐 Open Full Case Study →
          </div>
        </Link>
      )}

      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: "12px", minWidth: 0, flex: 1 }}>
          <span style={{ fontSize: "1.7rem", flexShrink: 0 }}>{project.icon}</span>
          <div style={{ minWidth: 0 }}>
            <Link
              to={`/projects/${project.slug}`}
              style={{ textDecoration: "none" }}
            >
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.02em", wordBreak: "break-word", lineHeight: 1.35, margin: 0 }}>
                {project.title}
              </h3>
            </Link>
            {project.subtitle && (
              <p style={{ fontSize: "0.75rem", color: "var(--sakura)", fontWeight: 600, margin: "4px 0 0 0", wordBreak: "break-word" }}>
                {project.subtitle}
              </p>
            )}
          </div>
        </div>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", flexShrink: 0 }}>
          {project.featured && (
            <span className="badge badge-gold" style={{ fontSize: "0.68rem" }}>Featured</span>
          )}
          {project.localOnly && (
            <span
              style={{
                fontSize: "0.66rem",
                fontWeight: 700,
                padding: "3px 9px",
                borderRadius: "100px",
                background: "rgba(56, 189, 248, 0.14)",
                border: "1px solid rgba(56, 189, 248, 0.4)",
                color: "#7dd3fc",
              }}
            >
              🔒 Local-Only (127.0.0.1)
            </span>
          )}
        </div>
      </div>

      <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)", lineHeight: 1.7, marginBottom: "14px", flex: 1 }}>
        {project.summary}
      </p>

      {project.highlights && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "14px" }}>
          {project.highlights.map((h) => (
            <span
              key={h}
              style={{
                fontSize: "0.7rem",
                fontWeight: 700,
                padding: "3px 9px",
                borderRadius: "8px",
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

      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "18px" }}>
        {project.tech.map((t) => (
          <span key={t} className="tag">{t}</span>
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", zIndex: 10 }}>
        <Link
          to={`/projects/${project.slug}`}
          onClick={() => trackEvent("project_view", { target: project.slug })}
          className="btn-primary"
          style={{ fontSize: "0.78rem", padding: "8px 16px", textDecoration: "none" }}
        >
          Case Study <FaArrowRight size={10} />
        </Link>

        {project.live && (
          <a
            href={project.live}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost"
            style={{ fontSize: "0.78rem", padding: "8px 15px", textDecoration: "none", borderColor: "rgba(126, 200, 160, 0.45)", color: "var(--green)" }}
          >
            Live Demo ↗
          </a>
        )}

        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("github_click", { target: project.slug })}
          className="btn-ghost"
          style={{ fontSize: "0.78rem", padding: "8px 15px", textDecoration: "none" }}
        >
          GitHub ↗
        </a>

        {project.inspectorId && (
          <button
            onClick={() => onInspect(project.inspectorId)}
            className="btn-ghost"
            style={{ fontSize: "0.74rem", padding: "8px 13px", cursor: "pointer" }}
            title="Quick Visuals & Architecture Inspector"
          >
            🖼️ Visuals
          </button>
        )}
      </div>
    </motion.div>
  );
}

export default function Projects({ compact = false }) {
  const { openFile } = useFileInspector();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PROJECTS_DATA.filter((p) => {
      const catMatch =
        selectedCategory === "All" ||
        p.category === selectedCategory ||
        (p.categories || []).includes(selectedCategory);
      if (!catMatch) return false;
      if (!q) return true;
      const hay = `${p.title} ${p.subtitle} ${p.summary} ${p.tech.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [selectedCategory, searchQuery]);

  const displayedProjects = compact ? filteredProjects.slice(0, 4) : filteredProjects;
  const featured = displayedProjects.filter((p) => p.featured);
  const regular = displayedProjects.filter((p) => !p.featured);

  return (
    <section id="projects" className="section">
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={VP}
        style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", color: "var(--sakura)", marginBottom: 8 }}
      >
        // MISSIONS & CREATIONS
      </motion.p>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16, marginBottom: 20 }}>
        <div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VP}
            transition={{ delay: 0.05 }}
            className="section-title"
          >
            Engineering <span className="neon-cyan">Projects</span>
          </motion.h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.88rem", maxWidth: 680 }}>
            Filter by domain or technology, or open any project&apos;s interactive case study for architecture diagrams, engineering trade-offs, and benchmarks.
          </p>
        </div>
      </div>

      {/* Category Filter Pills & Tech Search Bar */}
      {!compact && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 24,
          }}
        >
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} role="tablist" aria-label="Filter projects by category">
            {PROJECT_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: "50px",
                    fontSize: "0.76rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    transition: "all 0.2s",
                    border: active ? "1px solid var(--sakura)" : "1px solid var(--glass-border)",
                    background: active
                      ? "linear-gradient(135deg, rgba(204,34,51,0.38), rgba(255,183,197,0.18))"
                      : "rgba(255,255,255,0.04)",
                    color: active ? "#fff" : "var(--text-secondary)",
                    boxShadow: active ? "0 0 14px rgba(204,34,51,0.35)" : "none",
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div style={{ position: "relative", minWidth: "min(280px, 100%)", flex: "0 1 290px" }}>
            <FaSearch
              style={{
                position: "absolute",
                left: 12,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-muted)",
                fontSize: "0.78rem",
                pointerEvents: "none",
              }}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tech (pgvector, Ollama, YOLOv8)..."
              aria-label="Search projects by title or technology"
              className="bento-input"
              style={{ padding: "8px 12px 8px 34px", fontSize: "0.8rem", borderRadius: 50 }}
            />
          </div>
        </div>
      )}

      {displayedProjects.length === 0 ? (
        <div className="glass-card" style={{ textAlign: "center", padding: "36px 20px" }}>
          <p style={{ color: "var(--text-secondary)", marginBottom: 12 }}>
            No projects matched &ldquo;{searchQuery}&rdquo; in {selectedCategory}.
          </p>
          <button
            className="btn-ghost"
            onClick={() => {
              setSelectedCategory("All");
              setSearchQuery("");
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          {featured.length > 0 && (
            <div
              className="featured-projects-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(440px, 100%), 1fr))",
                gap: "var(--gap)",
                marginBottom: regular.length > 0 ? "var(--gap)" : 0,
              }}
            >
              {featured.map((p, i) => (
                <ProjectCard key={p.slug} project={p} index={i} onInspect={openFile} />
              ))}
            </div>
          )}

          {regular.length > 0 && (
            <div
              className="projects-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(340px, 100%), 1fr))",
                gap: "var(--gap)",
              }}
            >
              {regular.map((p, i) => (
                <ProjectCard key={p.slug} project={p} index={i + featured.length} onInspect={openFile} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
