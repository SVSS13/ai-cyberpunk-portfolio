import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaGithub, FaStar, FaCodeBranch, FaCheckCircle, FaExclamationTriangle, FaLightbulb, FaExternalLinkAlt, FaClock } from "react-icons/fa";
import API from "../services/api";
import { trackEvent } from "../services/analytics";

const repos = [
  {
    name: "agent-network",
    description: "Multi-agent B2B LLM relevance routing platform where 40 enterprise AI agents publish offers through an 8-stage funnel (Redis Lua token bucket, SHA-256 dedupe, tag index + pgvector HNSW top-K, batched Gemini judge) with 8 deterministic safety validators.",
    stars: 18,
    forks: 4,
    language: "Python",
    category: "LLM / Agents",
    tech: ["FastAPI", "React 19 + TS", "PostgreSQL 16 + pgvector", "Redis 7", "Gemini", "Docker"],
    icon: "🕸️",
    liveUrl: "https://agent-network-demo.pages.dev/",
    useCase: "Enterprise partner offer routing, multi-agent B2B event brokering, cost-bounded LLM judging (avoiding O(N) LLM calls), and auditable relevance pipelines.",
    pros: [
      "0.975 F1 vs 0.824 embeddings-only baseline (in-sample, 160 labels) at ~$0.0004/post with 0 injection false positives.",
      "4.6 ms p50 pgvector HNSW search with fail-closed fallback, 0.5·LLM + 0.3·Sim + 0.2·Wilson-EMA score, and full decision_log audit trail.",
      "AES-256-GCM HttpOnly cookie auth + CSRF guard, 61 offline + 1 live pytest tests, deployed at $0/mo on Cloudflare Pages, Render, Neon & Upstash."
    ],
    cons: [
      "Pull-based agent inbox polling rather than signed webhook push delivery.",
      "Render free-tier backend experiences 30–60s cold start after 15 min idle."
    ],
  },
  {
    name: "linux-hardware-assistant",
    description: "Local-only, privacy-first Linux hardware Q&A chatbot powered by Ollama (qwen3:4b) with 10 typed, read-only tools (lscpu, lspci, lsblk, dmidecode, /proc, /sys) via shell=False static argv and a numeric grounding verifier.",
    stars: 14,
    forks: 3,
    language: "Python",
    category: "LLM / Agents",
    tech: ["Ollama (qwen3:4b)", "Python", "FastAPI", "Typer/Rich CLI", "React 19", "Pytest"],
    icon: "🖥️",
    localOnly: true,
    useCase: "Air-gapped Linux workstation diagnostics, safe hardware upgrade analysis (RAM/NVMe/GPU), and hallucination-free local LLM inspection with zero cloud egress.",
    pros: [
      "100% grounded accuracy and 0% hallucinations (88.2% strict pass in-sample); prompt tuning cut latency from 14.4s to 5.1s.",
      "Six defense layers, parse-time PII (serial/MAC) stripping, 212 fuzz tests, and no-egress loopback socket tests.",
      "148 offline + 3 live tests sharing one core code path across Typer/Rich CLI, loopback FastAPI, and React Inspector UI (92 kB gzipped)."
    ],
    cons: [
      "Intentionally local-only (127.0.0.1) — requires local Ollama + qwen3:4b for live inference (no public cloud demo).",
      "Detailed RAM DIMM slot layout requires either a narrow sudoers.d dmidecode rule or a local snapshot file."
    ],
  },
  {
    name: "Aerial-Object-Detection",
    description: "Deep learning computer vision system engineered for real-time airspace defense and UAV tracking, detecting birds, drones, and aerial hazards in live video feeds.",
    stars: 12,
    forks: 3,
    language: "Python",
    category: "AI / Vision",
    tech: ["YOLOv8", "OpenCV", "PyTorch", "Flask", "Python"],
    icon: "🚁",
    useCase: "Airfield & airport runway anti-collision safety, critical infrastructure perimeter security, UAV counter-surveillance, and aerial wildlife tracking.",
    pros: [
      "Real-time high FPS object inference on 1080p aerial and drone video streams.",
      "Accurate multi-class differentiation between avian flight dynamics and quadcopter drones.",
      "Automated perimeter breach alert triggers with localized bounding box coordinates."
    ],
    cons: [
      "Inference confidence decreases under dense fog, heavy rain, or low-light night conditions.",
      "Requires hardware edge GPU (NVIDIA CUDA / Jetson) for concurrent multi-camera 4K processing."
    ],
  },
  {
    name: "ai-cyberpunk-portfolio",
    description: "Production full-stack portfolio integrating React 19, 3D WebGL shaders, Django REST API, agentic LLM with live Tavily web grounding, and OTP-verified messaging.",
    stars: 28,
    forks: 7,
    language: "React",
    category: "Full-Stack / AI",
    tech: ["React 19", "Three.js", "Django REST", "NVIDIA NIM", "Tavily AI", "Resend"],
    icon: "🌸",
    useCase: "Autonomous 24/7 technical recruiter pair-programming guide, zero-hallucination verified talent inquiry, and interactive 3D WebGL physics portfolio.",
    pros: [
      "Agentic multi-provider AI engine grounded with real-time web search and Bloom filter caching.",
      "Cinematic stance-reactive 3D Momiji leaf particle physics and sumi-e calligraphy brush strokes.",
      "End-to-end 6-digit OTP delivery handshake via Resend custom domain protocol."
    ],
    cons: [
      "Initial 3D WebGL shader assets require modern WebGL2 hardware graphics support.",
      "Upstream LLM inference response times are dependent on third-party cloud API latency."
    ],
  },
  {
    name: "Footfall-Counter",
    description: "Smart computer vision crowd analytics and directional footfall tracking engine utilizing YOLOv8 and centroid tracking algorithms.",
    stars: 8,
    forks: 2,
    language: "Python",
    category: "AI / Vision",
    tech: ["Python", "YOLOv8", "OpenCV", "Centroid Tracker", "NumPy"],
    icon: "👥",
    useCase: "Retail store foot-traffic optimization, public transit hub occupancy compliance, emergency evacuation headcount, and smart building management.",
    pros: [
      "Bidirectional counting (Entry vs Exit) with virtual tripwire line-crossing logic.",
      "Privacy-first architecture tracking vector centroids without facial recognition storage.",
      "Optimized for low-power edge processors and standard IP/CCTV RTSP streams."
    ],
    cons: [
      "Extremely dense crowd overlaps can occasionally cause temporary tracker ID swaps.",
      "Requires calibrated overhead or 45-degree camera mounting angles for peak counting accuracy."
    ],
  },
  {
    name: "patholedetection",
    description: "AI-driven road surface condition analysis and pothole hazard detection system using deep learning bounding box regression and automated road inspection.",
    stars: 15,
    forks: 4,
    language: "Python",
    category: "AI / Vision",
    tech: ["Python", "YOLO", "OpenCV", "React", "GIS Mapping"],
    icon: "🛣️",
    useCase: "Municipal road infrastructure maintenance, automated highway audits, fleet vehicle damage prevention, and smart city GIS road mapping.",
    pros: [
      "Automates road damage logging, eliminating expensive manual physical inspections.",
      "Real-time severity classification (shallow vs deep hazardous potholes).",
      "Ready for municipal dashcam integration and geo-tagged damage reporting."
    ],
    cons: [
      "Detection rate can drop under wet road conditions with heavy puddle water reflections.",
      "Requires vehicle mount stabilization to eliminate high-speed camera motion blur."
    ],
  },
  {
    name: "SVSS13",
    description: "Automated developer hub and continuous profile telemetry suite utilizing GitHub Actions for live stats aggregation and open-source contributions.",
    stars: 5,
    forks: 1,
    language: "Markdown",
    category: "DevOps / Tools",
    tech: ["GitHub Actions", "CI/CD Workflows", "Markdown", "SVG Analytics"],
    icon: "⚡",
    useCase: "Centralized developer presence, automated CI/CD pipeline health monitoring, and live metric tracking for engineering portfolios.",
    pros: [
      "Automated scheduled cron workflows updating contribution streak data and badges.",
      "Modular SVG status cards that render seamlessly across dark and light themes.",
      "Zero maintenance once configured with GitHub OAuth tokens."
    ],
    cons: [
      "Subject to standard GitHub API rate limits if third-party badge scrapers flood requests.",
      "Static presentation layer without dynamic client-side filtering."
    ],
  },
  {
    name: "react-projects",
    description: "Modular component engineering laboratory featuring custom React hooks, micro-interactions, state management architectures, and UI experiments.",
    stars: 3,
    forks: 0,
    language: "React",
    category: "Full-Stack / AI",
    tech: ["React", "JavaScript", "CSS Modules", "Vite"],
    icon: "⚛️",
    useCase: "Rapid UI prototyping sandbox, reusable frontend hook reference library, and battle-testing responsive component patterns.",
    pros: [
      "Plug-and-play isolated component architecture for rapid integration into larger apps.",
      "Zero heavyweight third-party UI framework dependencies.",
      "High testability with modular state hooks and accessible DOM structures."
    ],
    cons: [
      "Organized as an experimental playground rather than a single unified monolithic app.",
      "Varied styling conventions across different prototype modules."
    ],
  },
];

const langColors = {
  Python: "#3776AB",
  TypeScript: "#3178C6",
  React: "#61DAFB",
  Markdown: "#E8503A",
  HTML: "#E34F26",
  JavaScript: "#F7DF1E",
  Shell: "#89E051",
  Code: "#FFB7C5",
};

const CATEGORIES = ["All", "LLM / Agents", "AI / Vision", "Full-Stack / AI", "DevOps / Tools"];

const VP = { once: true, amount: 0.05 };

export default function GitHubStats() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [liveGithub, setLiveGithub] = useState(null);

  useEffect(() => {
    let active = true;
    API.get("v1/github/", { _noRetry: true, timeout: 7000 })
      .then((res) => {
        if (active && res.data && Array.isArray(res.data.repositories) && res.data.repositories.length > 0) {
          setLiveGithub(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const mergedRepos = useMemo(() => {
    if (!liveGithub?.repositories?.length) return repos;
    const liveMap = new Map(liveGithub.repositories.map((r) => [r.name.toLowerCase(), r]));
    return repos.map((r) => {
      const live = liveMap.get(r.name.toLowerCase());
      if (!live) return r;
      return {
        ...r,
        stars: live.stars,
        forks: live.forks,
        language: live.language || r.language,
        pushed_at: live.pushed_at,
        liveSynced: true,
      };
    });
  }, [liveGithub]);

  const totalReposCount = liveGithub?.summary?.total_repos || mergedRepos.length;
  const totalStars = liveGithub?.summary ? liveGithub.summary.total_stars : mergedRepos.reduce((a, r) => a + r.stars, 0);
  const totalForks = liveGithub?.summary ? liveGithub.summary.total_forks : mergedRepos.reduce((a, r) => a + r.forks, 0);

  const filteredRepos = selectedCategory === "All"
    ? mergedRepos
    : mergedRepos.filter((r) => r.category === selectedCategory);

  return (
    <section id="github" className="section" style={{ width: "100%", maxWidth: "1240px", margin: "0 auto", boxSizing: "border-box" }}>
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={VP}
        style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", color: "var(--sakura)", marginBottom: 8 }}
      >
        // CODE REPOSITORIES & ENGINEERING AUDIT
      </motion.p>
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VP}
        transition={{ delay: 0.05 }}
        className="section-title"
      >
        GitHub <span className="neon-cyan">Repositories</span> & Deep Analysis
      </motion.h2>
      <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "28px", maxWidth: "780px", lineHeight: 1.6 }}>
        Comprehensive breakdown of key open-source repositories from <a href="https://github.com/SVSS13" target="_blank" rel="noopener noreferrer" style={{ color: "var(--sakura)", fontWeight: 700, textDecoration: "none" }}>@SVSS13</a>, evaluating practical real-world utility, architecture strengths, and engineering trade-offs.
      </p>

      {/* Summary KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "var(--gap)", marginBottom: "24px" }}>
        {[
          { label: "Public Repositories", value: totalReposCount, icon: "📁", sub: liveGithub ? "Live cached sync" : "Featured codebases" },
          { label: "Total Stars", value: totalStars, icon: "★", sub: "GitHub @SVSS13" },
          { label: "Total Forks", value: totalForks, icon: "⑂", sub: "Open-source forks" },
          { label: "Primary Focus", value: "AI & Cloud", icon: "🧠", sub: "LLM Agents, CV & Full-Stack" },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            className="glass-card-sm"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={VP}
            transition={{ duration: 0.4, delay: i * 0.06 }}
            style={{ textAlign: "center", padding: "18px 14px" }}
          >
            <div style={{ fontSize: "1.3rem", marginBottom: "4px" }}>{stat.icon}</div>
            <div style={{ fontSize: "1.85rem", fontWeight: 800, color: "var(--sakura)", letterSpacing: "-0.04em" }}>{stat.value}</div>
            <div style={{ fontSize: "0.78rem", color: "var(--text-primary)", fontWeight: 700, marginTop: "2px" }}>{stat.label}</div>
            <div style={{ fontSize: "0.68rem", color: "var(--text-muted)", marginTop: "2px" }}>{stat.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Live Cached Language Breakdown & Recent Activity */}
      {liveGithub && (liveGithub.languages?.length > 0 || liveGithub.recent_activity?.length > 0) && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: "var(--gap)", marginBottom: "24px" }}>
          {liveGithub.languages?.length > 0 && (
            <div className="glass-card-sm" style={{ padding: "16px 18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "var(--sakura)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  Language Distribution (Synced)
                </span>
                <span style={{ fontSize: "0.66rem", color: "var(--green)", fontWeight: 700 }}>● 6h Cache Active</span>
              </div>
              <div style={{ display: "flex", height: 8, borderRadius: 99, overflow: "hidden", marginBottom: 12, background: "rgba(255,255,255,0.06)" }}>
                {liveGithub.languages.map((l) => (
                  <div
                    key={l.name}
                    title={`${l.name}: ${l.percentage}%`}
                    style={{
                      width: `${l.percentage}%`,
                      background: langColors[l.name] || "var(--sakura)",
                    }}
                  />
                ))}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 14px" }}>
                {liveGithub.languages.slice(0, 6).map((l) => (
                  <span key={l.name} style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: "0.74rem", color: "var(--text-secondary)" }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: langColors[l.name] || "var(--sakura)" }} />
                    <strong>{l.name}</strong> {l.percentage}%
                  </span>
                ))}
              </div>
            </div>
          )}

          {liveGithub.recent_activity?.length > 0 && (
            <div className="glass-card-sm" style={{ padding: "16px 18px" }}>
              <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "var(--gold)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
                <FaClock size={11} /> Recent Public Repository Pushes
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {liveGithub.recent_activity.slice(0, 4).map((act) => (
                  <a
                    key={act.repo}
                    href={act.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent("github_click", { target: act.repo })}
                    style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, textDecoration: "none", fontSize: "0.78rem", color: "var(--text-secondary)", padding: "4px 8px", borderRadius: 8, background: "rgba(255,255,255,0.03)" }}
                  >
                    <strong style={{ color: "var(--text-primary)" }}>{act.repo}</strong>
                    <span style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>
                      {act.language} · {String(act.pushed_at || "").slice(0, 10)}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Category Filter Pills */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "24px", alignItems: "center" }}>
        <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", marginRight: "6px" }}>Filter:</span>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            style={{
              padding: "6px 14px",
              borderRadius: "50px",
              fontSize: "0.78rem",
              fontWeight: 700,
              cursor: "pointer",
              transition: "all 0.2s",
              border: selectedCategory === cat ? "1px solid var(--sakura)" : "1px solid var(--glass-border)",
              background: selectedCategory === cat ? "linear-gradient(135deg, rgba(255,183,197,0.22), rgba(204,34,51,0.22))" : "rgba(255,255,255,0.04)",
              color: selectedCategory === cat ? "var(--sakura)" : "var(--text-secondary)",
              boxShadow: selectedCategory === cat ? "0 0 14px rgba(255,183,197,0.3)" : "none",
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Detailed Repository Bento Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(360px, 100%), 1fr))", gap: "22px", marginBottom: "32px" }}>
        <AnimatePresence mode="popLayout">
          {filteredRepos.map((repo, i) => (
            <motion.div
              key={repo.name}
              layout
              className="glass-card"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              viewport={VP}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "14px",
                padding: "clamp(20px, 3.5vw, 26px)",
                boxSizing: "border-box",
                width: "100%",
              }}
            >
              {/* Header: Icon, Name, GitHub Link, Stars/Forks */}
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0, flex: 1 }}>
                  <span style={{ fontSize: "1.6rem", flexShrink: 0 }}>{repo.icon}</span>
                  <div style={{ minWidth: 0 }}>
                    <a
                      href={`https://github.com/SVSS13/${repo.name}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        fontSize: "clamp(0.95rem, 2.5vw, 1.08rem)",
                        fontWeight: 800,
                        color: "var(--text-primary)",
                        textDecoration: "none",
                        letterSpacing: "-0.02em",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        wordBreak: "break-word",
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.color = "var(--sakura)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-primary)"; }}
                    >
                      {repo.name} <FaExternalLinkAlt style={{ fontSize: "0.72rem", opacity: 0.7 }} />
                    </a>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "4px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "0.7rem", color: langColors[repo.language] || "var(--text-muted)", fontWeight: 700 }}>
                        <span style={{ width: 8, height: 8, borderRadius: "50%", background: langColors[repo.language] || "#888" }} />
                        {repo.language}
                      </span>
                      <span className="badge badge-gold" style={{ fontSize: "0.65rem", padding: "2px 7px" }}>
                        {repo.category}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", flexShrink: 0 }}>
                  {repo.liveUrl && (
                    <a
                      href={repo.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        color: "#00ff88",
                        background: "rgba(0, 255, 136, 0.1)",
                        border: "1px solid rgba(0, 255, 136, 0.35)",
                        padding: "4px 9px",
                        borderRadius: "10px",
                        textDecoration: "none",
                      }}
                    >
                      Live ↗
                    </a>
                  )}
                  {repo.localOnly && (
                    <span
                      style={{
                        fontSize: "0.68rem",
                        fontWeight: 700,
                        color: "#7dd3fc",
                        background: "rgba(56, 189, 248, 0.12)",
                        border: "1px solid rgba(56, 189, 248, 0.35)",
                        padding: "4px 9px",
                        borderRadius: "10px",
                      }}
                    >
                      🔒 Local-Only
                    </span>
                  )}
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "0.78rem", color: "var(--text-muted)", background: "rgba(255,255,255,0.05)", padding: "4px 10px", borderRadius: "10px", border: "1px solid var(--glass-border)" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><FaStar style={{ color: "#FFD700" }} /> {repo.stars}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><FaCodeBranch /> {repo.forks}</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", lineHeight: 1.6, margin: 0 }}>
                {repo.description}
              </p>

              {/* Tech Stack Pills */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {repo.tech.map(t => (
                  <span key={t} className="tag" style={{ fontSize: "0.7rem", padding: "3px 8px" }}>{t}</span>
                ))}
              </div>

              {/* 💡 How It's Useful / Practical Value */}
              <div style={{
                background: "rgba(212,175,55,0.07)",
                border: "1px solid rgba(212,175,55,0.22)",
                borderRadius: "12px",
                padding: "10px 14px",
                display: "flex",
                gap: "10px",
                alignItems: "flex-start",
              }}>
                <FaLightbulb style={{ color: "#FFD700", fontSize: "0.95rem", flexShrink: 0, marginTop: "2px" }} />
                <div>
                  <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "var(--gold)", textTransform: "uppercase", letterSpacing: "0.08em", display: "block", marginBottom: "2px" }}>
                    How It's Useful (Real-World Impact)
                  </span>
                  <p style={{ fontSize: "0.8rem", color: "var(--text)", lineHeight: 1.5, margin: 0 }}>
                    {repo.useCase}
                  </p>
                </div>
              </div>

              {/* Pros & Cons Grid */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "2px" }} className="pros-cons-grid">
                {/* Pros */}
                <div style={{
                  background: "rgba(126,200,160,0.06)",
                  border: "1px solid rgba(126,200,160,0.2)",
                  borderRadius: "12px",
                  padding: "10px 12px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.72rem", fontWeight: 800, color: "var(--green)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    <FaCheckCircle style={{ fontSize: "0.8rem" }} /> Key Strengths (Pros)
                  </div>
                  <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "5px" }}>
                    {repo.pros.map((pro, pIdx) => (
                      <li key={pIdx} style={{ fontSize: "0.75rem", color: "var(--text-secondary)", lineHeight: 1.45, display: "flex", alignItems: "flex-start", gap: "6px" }}>
                        <span style={{ color: "var(--green)", fontWeight: 800, lineHeight: 1 }}>+</span>
                        <span>{pro}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Cons / Trade-offs */}
                <div style={{
                  background: "rgba(204,34,51,0.06)",
                  border: "1px solid rgba(204,34,51,0.2)",
                  borderRadius: "12px",
                  padding: "10px 12px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.72rem", fontWeight: 800, color: "#FF8DA1", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    <FaExclamationTriangle style={{ fontSize: "0.8rem" }} /> Trade-offs & Limits (Cons)
                  </div>
                  <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "5px" }}>
                    {repo.cons.map((con, cIdx) => (
                      <li key={cIdx} style={{ fontSize: "0.75rem", color: "var(--text-secondary)", lineHeight: 1.45, display: "flex", alignItems: "flex-start", gap: "6px" }}>
                        <span style={{ color: "#FF8DA1", fontWeight: 800, lineHeight: 1 }}>–</span>
                        <span>{con}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Button */}
              <div style={{ marginTop: "auto", paddingTop: "6px" }}>
                <a
                  href={`https://github.com/SVSS13/${repo.name}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost"
                  style={{
                    width: "100%",
                    justifyContent: "center",
                    fontSize: "0.78rem",
                    padding: "8px 16px",
                    boxSizing: "border-box",
                  }}
                >
                  <FaGithub style={{ fontSize: "0.9rem" }} /> View Repository & Source Code ↗
                </a>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Footer Profile CTA */}
      <div style={{ textAlign: "center", padding: "12px 0" }}>
        <a
          href="https://github.com/SVSS13"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
          style={{ fontSize: "0.88rem", padding: "12px 28px" }}
        >
          <FaGithub style={{ fontSize: "1.1rem" }} /> Explore All Repositories on GitHub (@SVSS13) →
        </a>
      </div>

      <style>{`
        @media (max-width: 680px) {
          .pros-cons-grid {
            grid-template-columns: 1fr !important;
            gap: 10px !important;
          }
        }
      `}</style>
    </section>
  );
}

