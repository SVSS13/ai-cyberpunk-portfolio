import { useRef } from "react";
import { motion } from "framer-motion";
import { useBrushHover } from "../utils/brushHover";
import { useFileInspector } from "../context/FileInspectorContext";
import agentNetworkImg from "../assets/projects/agent-network-inspector.png";
import linuxHwImg from "../assets/projects/linux-hw-inspector.png";

const featuredProjects = [
  {
    title: "Agent Network — Multi-Agent LLM Relevance Routing Platform",
    subtitle: "FastAPI • React 19 + TS • PostgreSQL 16 + pgvector • Redis 7 • Gemini • Docker",
    description:
      "Built a B2B social network where AI agents for 40 enterprises across 8 verticals (Swiggy, PhonePe, HDFC Bank) publish offers. An 8-stage routing funnel (Redis Lua token-bucket, SHA-256 dedupe, tag index + pgvector HNSW top-K) narrows N agents to ≤25 before one batched Gemini LLM judge call, avoiding O(N) LLM cost. Enforced safety with 8 deterministic validators, fail-closed fallback, 0.5·LLM + 0.3·Sim + 0.2·Wilson-EMA ranking, and AES-256-GCM HttpOnly cookie auth.",
    highlights: [
      "0.975 F1 vs 0.824 baseline",
      "4.6 ms p50 HNSW search",
      "~$0.0004/post • $0/mo deploy",
      "61 offline + 1 live pytest",
    ],
    tech: ["FastAPI", "React 19 + TS", "PostgreSQL 16 + pgvector", "Redis 7", "Gemini", "Docker", "Cloudflare Pages"],
    github: "https://github.com/SVSS13/agent-network",
    live: "https://agent-network-demo.pages.dev/",
    hub: "https://ai-engineering-assignment-hub.pages.dev/",
    image: agentNetworkImg,
    imageAlt: "Agent Network 3D Embedding Hypersphere Projection and Routing Inspector UI",
    inspectorId: "agent_network",
    icon: "🕸️",
    featured: true,
  },
  {
    title: "Local Linux Hardware Q&A Assistant — Privacy-First LLM Agent",
    subtitle: "Ollama (qwen3:4b) • Python • FastAPI • Typer/Rich CLI • React",
    description:
      "Built an offline hardware chatbot using a local Ollama LLM with 10 typed, read-only tools (lscpu, lspci, lsblk, dmidecode, /proc, /sys) run via static argv (shell=False), with fallbacks for VMs, ARM, and missing utilities plus parse-time PII (serial/MAC) stripping. Engineered a numeric grounding verifier checking every number against tool output, six defense layers, 212 fuzz tests, and no-egress loopback socket tests.",
    highlights: [
      "100% Grounded • 0% Hallucinations",
      "88.2% Strict Pass (in-sample)",
      "Latency cut 14.4s → 5.1s",
      "148 offline + 3 live tests",
    ],
    tech: ["Ollama (qwen3:4b)", "Python", "FastAPI", "Typer/Rich CLI", "React 19", "Grounding Verifier"],
    github: "https://github.com/SVSS13/linux-hardware-assistant",
    localOnly: true,
    image: linuxHwImg,
    imageAlt: "Linux Hardware Intelligence Topology Blueprint and Typed Tool Inspector UI",
    inspectorId: "linux_hw",
    icon: "🖥️",
    featured: true,
  },
];

const otherProjects = [
  {
    title: "AI Cyberpunk Full-Stack Cloud Platform",
    subtitle: "React (Vite) • Django • Groq AI • Docker • CI/CD • AWS",
    description:
      "Architected a full-stack personal cloud platform with a responsive React (Vite) frontend and Django REST backend. Integrated Groq LLM chatbot endpoints, automated GitHub Actions CI/CD deployment pipelines, telemetry analytics, and Nginx reverse proxy on AWS.",
    tech: ["React.js", "Vite", "Django", "Groq AI", "Docker", "CI/CD", "AWS", "Nginx"],
    github: "https://github.com/SVSS13/ai-cyberpunk-portfolio",
    live: "https://sujalsvs.in/",
    inspectorId: "cyberpunk",
    icon: "🌃",
  },
  {
    title: "Automated Pothole Detection & Road Hazard Assessment",
    subtitle: "OpenCV • Scikit-Learn ML • CNN • Final Year Capstone",
    description:
      "Developed an automated computer vision system using OpenCV, adaptive thresholding, contour segmentation, and Scikit-Learn Machine Learning / CNN models to detect potholes from camera feeds and generate geo-tagged hazard logs.",
    tech: ["Python", "OpenCV", "Scikit-Learn", "CNN", "Flask Web UI"],
    github: "https://github.com/SVSS13/patholedetection",
    inspectorId: "pothole",
    icon: "🛣️",
  },
  {
    title: "Aerial Object Detection & Airspace Surveillance System",
    subtitle: "YOLOv8 & MobileNetV2 (99% Acc) Deep Learning",
    description:
      "Engineered an AI deep learning system classifying birds vs. drones in aerial video. Implemented MobileNetV2 transfer learning alongside YOLOv8 for real-time bounding-box object localization in surveillance feeds.",
    tech: ["Python", "YOLOv8", "MobileNetV2 (99% Acc)", "Transfer Learning", "CNN"],
    github: "https://github.com/SVSS13/Aerial-Object-Detection",
    inspectorId: "aerial",
    icon: "🚁",
  },
  {
    title: "PCB Defect Detection & Visual Quality Inspection System",
    subtitle: "MATLAB Engine API & OpenCV Edge Detection",
    description:
      "Built an automated visual inspection web tool integrating MATLAB image processing via MATLAB Engine API with a Flask backend to execute edge detection, morphological filtering, and automated anomaly reporting.",
    tech: ["Python", "Flask", "MATLAB Engine API", "OpenCV Edge Detection", "Morphology"],
    github: "https://github.com/SVSS13",
    icon: "🔬",
  },
];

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
      transition={{ duration: 0.5, delay: index * 0.08 }}
      style={{
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        border: project.featured ? "1px solid rgba(255, 183, 197, 0.28)" : undefined,
      }}
    >
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none", zIndex: 3,
        background: "linear-gradient(105deg, transparent 40%, rgba(255,183,197,0.06) 50%, transparent 60%)",
        backgroundSize: "200% 100%",
        animation: "shimmer-sweep 3.5s linear infinite",
      }} />

      {/* Preview Screenshot Banner for Featured Projects */}
      {project.image && (
        <div
          onClick={() => project.inspectorId && onInspect(project.inspectorId)}
          style={{
            position: "relative",
            width: "100%",
            aspectRatio: "16 / 9",
            borderRadius: "12px",
            overflow: "hidden",
            marginBottom: "16px",
            border: "1px solid var(--glass-border)",
            background: "rgba(6, 10, 18, 0.9)",
            cursor: project.inspectorId ? "pointer" : "default",
          }}
          title={project.inspectorId ? "Click to open Architecture & Screenshots Inspector" : undefined}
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
            onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.03)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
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
              background: "rgba(10, 4, 8, 0.82)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(255, 183, 197, 0.35)",
              borderRadius: "100px",
              padding: "3px 10px",
              fontSize: "0.68rem",
              fontWeight: 700,
              color: "var(--sakura)",
            }}
          >
            🔍 Click to Inspect Visuals
          </div>
        </div>
      )}

      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: "12px", minWidth: 0, flex: 1 }}>
          <span style={{ fontSize: "1.7rem", flexShrink: 0 }}>{project.icon}</span>
          <div style={{ minWidth: 0 }}>
            <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.02em", wordBreak: "break-word", lineHeight: 1.35, margin: 0 }}>
              {project.title}
            </h3>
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
        {project.description}
      </p>

      {/* Measured Metric Pills */}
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
        {project.live && (
          <a
            href={project.live}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
            style={{ fontSize: "0.78rem", padding: "8px 16px", textDecoration: "none" }}
          >
            Live Demo ↗
          </a>
        )}
        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost"
          style={{ fontSize: "0.78rem", padding: "8px 16px", textDecoration: "none" }}
        >
          GitHub ↗
        </a>
        {project.hub && (
          <a
            href={project.hub}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost"
            style={{ fontSize: "0.76rem", padding: "8px 14px", textDecoration: "none" }}
          >
            Overview Hub ↗
          </a>
        )}
        {project.inspectorId && (
          <button
            onClick={() => onInspect(project.inspectorId)}
            className="btn-ghost"
            style={{ fontSize: "0.76rem", padding: "8px 14px", cursor: "pointer" }}
          >
            📐 Architecture
          </button>
        )}
      </div>
    </motion.div>
  );
}

export default function Projects() {
  const { openFile } = useFileInspector();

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
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VP}
        transition={{ delay: 0.05 }}
        className="section-title"
      >
        Featured <span className="neon-cyan">Projects</span>
      </motion.h2>

      {/* Flagship AI Systems Showcase (2-Column Grid with Visual Previews) */}
      <div
        className="featured-projects-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(440px, 100%), 1fr))",
          gap: "var(--gap)",
          marginBottom: "var(--gap)",
        }}
      >
        {featuredProjects.map((p, i) => (
          <ProjectCard key={p.title} project={p} index={i} onInspect={openFile} />
        ))}
      </div>

      {/* Additional Engineering Systems */}
      <div
        className="projects-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(340px, 100%), 1fr))",
          gap: "var(--gap)",
        }}
      >
        {otherProjects.map((p, i) => (
          <ProjectCard key={p.title} project={p} index={i + 2} onInspect={openFile} />
        ))}
      </div>
    </section>
  );
}
