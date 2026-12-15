import { motion } from "framer-motion";

const timelineEntries = [
  {
    icon: "☁️",
    period: "Feb 2026 – Present",
    location: "Bengaluru, India",
    title: "Technology Intern — Exdion Health (Exdion Solutions)",
    subtitle: "Enterprise Cloud Observability, Healthcare AI & Data Telemetry Pipelines",
    isCurrent: true,
    responsibilities: [
      "Unified Multi-Pipeline Observability Portal: Built and maintained a full-stack monitoring platform (React 19 + Vite 7, Django 5.2 + DRF, 51+ routes / 37 REST endpoints, Dockerized Gunicorn/Nginx) serving ExdionCode and CASH healthcare pipelines — featuring Recharts LTTB-downsampled trend charts, streaming CSV/Excel exports, and AWS Cognito (RS256 JWKS) httpOnly cookie auth with silent 401 refresh-queue replay in Agile Scrum sprints.",
      "ExdionCode Monitoring & Stuck-Jobs Trend Engine: Engineered multi-schema MySQL (dynamic per-client schema discovery, Fernet-encrypted credentials) and AWS CloudWatch / S3 dashboards tracking real-time patient visit workflows, stage-level stuck-job anomaly drill-downs across 16 ECS/Lambda/Glue stages, and an APScheduler service capturing hourly S3 JSON trend snapshots (15-day retention, LRU cache) to accelerate incident triage KPIs.",
      "CASH Multi-Tenant Claims & Anomaly Analytics: Developed backend query engines and dashboards across multi-tenant PostgreSQL (parallel ThreadPoolExecutor fan-out), 6-hour IST S3 snapshot schedulers, and per-invoice CloudWatch log lookups to monitor invoice-denial classifications (STP, Manual, Partial), ETL pipeline audits, and clustered error patterns.",
      "Adaptive CloudWatch Logs Insights & S3 Telemetry: Built a 3-pass adaptive density-chunked CloudWatch Logs Insights engine (boto3, 5x exponential backoff, min-heap stream merging up to 100K log events) and an ActivityTrackingMiddleware flushing gzipped JSONL API latency/error telemetry to S3 for a 5-tab Admin Monitor.",
      "Production Workload Migration Architecture & Security Audit: Led end-to-end repository architecture discovery and DEV/STG/PROD EC2 migration impact analysis — uncovering critical pre-migration defects (unauthenticated S3 log views bypassing DRF auth, hardcoded DEV log groups/Cognito prefixes, unpooled PostgreSQL TCP connections, missing 401 interceptors) and designing a pipeline-aware connection manager and VPC/SSM routing roadmap.",
    ],
    achievements: [
      "51+ routes / 37 REST endpoints across a unified ExdionCode + CASH observability portal",
      "3-pass adaptive CloudWatch Logs Insights engine merging up to 100K log events",
      "Hourly (ExdionCode) and 6-hour IST (CASH) S3 snapshot schedulers for trend analytics",
    ],
    tags: ["React 19", "Vite 7", "Django 5.2 + DRF", "AWS Cognito", "CloudWatch Logs Insights", "AWS S3", "MySQL", "PostgreSQL", "APScheduler", "Recharts", "Docker", "Gunicorn / Nginx"],
  },
  {
    icon: "🕸️",
    period: "2025 – 2026",
    location: "Bengaluru, India",
    title: "AI Systems & Multi-Agent Architecture",
    subtitle: "LLM Relevance Routing, Local Model Grounding & Vector Search",
    responsibilities: [
      "Built Agent Network: an 8-stage B2B LLM routing funnel across 40 enterprise agents using FastAPI, PostgreSQL 16 + pgvector HNSW, Redis Lua token buckets, and batched Gemini judging.",
      "Engineered Local Linux Hardware Q&A Assistant: a privacy-first, loopback-only Ollama (qwen3:4b) agent with 10 static-argv read-only tools, parse-time PII stripping, and a numeric grounding verifier.",
    ],
    achievements: [
      "0.975 F1 vs 0.824 baseline at ~$0.0004/post & 4.6 ms p50 HNSW search (Agent Network)",
      "100% grounded accuracy, 0% hallucinations, 148 offline + 3 live tests (Linux Hardware Assistant)",
    ],
    tags: ["FastAPI", "PostgreSQL + pgvector", "Gemini", "Ollama", "Redis", "React 19", "Docker", "Cloudflare Pages"],
  },
  {
    icon: "🧠",
    period: "2024 – 2026",
    location: "Dayananda Sagar University",
    title: "Computer Vision, Deep Learning & DevOps Engineering",
    subtitle: "YOLOv8, OpenCV, MATLAB Engine & CI/CD Automation",
    responsibilities: [
      "Led Final Year Capstone building an automated pothole detection & geo-tagged road hazard system using OpenCV, Scikit-Learn ML, CNN models, and Flask.",
      "Engineered an aerial bird vs. drone surveillance classifier pairing YOLOv8 bounding-box localization with MobileNetV2 transfer learning.",
      "Implemented CI/CD pipelines with Docker, Jenkins, GitHub Actions, Ansible, and Nginx reverse proxy across Linux environments.",
    ],
    achievements: [
      "99% MobileNetV2 validation accuracy on aerial bird vs. drone classification",
      "NASA Space Apps Challenge 2024 Galactic Problem Solver",
    ],
    tags: ["YOLOv8", "OpenCV", "MobileNetV2", "MATLAB Engine", "Jenkins", "GitHub Actions", "Ansible", "Linux Bash"],
  },
];

const VP = { once: true, amount: 0.05 };

export default function Experience() {
  return (
    <section id="experience" className="section">
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={VP}
        style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", color: "var(--sakura)", marginBottom: 8 }}
      >
        // PRODUCTION TIMELINE & MASTERY
      </motion.p>
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VP}
        transition={{ delay: 0.05 }}
        className="section-title"
      >
        Experience & <span className="neon-violet">Timeline</span>
      </motion.h2>
      <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: 28, maxWidth: 740, lineHeight: 1.65 }}>
        Production engineering experience across healthcare cloud observability, LLM agent orchestration, computer vision, and DevOps automation.
      </p>

      {/* Vertical Samurai Timeline */}
      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: "20px", paddingLeft: "clamp(14px, 2.5vw, 28px)" }}>
        {/* Glowing Crimson Timeline Rail */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "6px",
            top: "14px",
            bottom: "14px",
            width: "2px",
            background: "linear-gradient(180deg, var(--sakura), var(--crimson), rgba(212, 175, 55, 0.35))",
          }}
        />

        {timelineEntries.map((exp, i) => (
          <motion.div
            key={exp.title}
            className="glass-card"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={VP}
            transition={{ duration: 0.45, delay: i * 0.08 }}
            style={{
              position: "relative",
              overflow: "visible",
              border: exp.isCurrent ? "1px solid rgba(255, 183, 197, 0.32)" : undefined,
            }}
          >
            {/* Timeline Node Dot */}
            <span
              aria-hidden="true"
              style={{
                position: "absolute",
                left: "calc(-1 * clamp(14px, 2.5vw, 28px) + 1px)",
                top: "28px",
                width: 12,
                height: 12,
                borderRadius: "50%",
                background: exp.isCurrent ? "var(--green)" : "var(--sakura)",
                boxShadow: exp.isCurrent ? "0 0 12px var(--green)" : "0 0 12px var(--sakura)",
                border: "2px solid var(--bg)",
              }}
            />

            <div style={{ display: "flex", gap: "clamp(12px, 3vw, 20px)", alignItems: "flex-start", flexWrap: "wrap" }}>
              <div
                style={{
                  flexShrink: 0,
                  width: "48px",
                  height: "48px",
                  borderRadius: "14px",
                  background: "rgba(204,34,51,0.16)",
                  border: "1px solid rgba(255,183,197,0.3)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.4rem",
                }}
              >
                {exp.icon}
              </div>

              <div style={{ flex: 1, minWidth: "min(100%, 260px)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", marginBottom: "6px", flexWrap: "wrap" }}>
                  <div>
                    <h3 style={{ fontSize: "1.08rem", fontWeight: 800, color: "var(--text-primary)", margin: 0 }}>
                      {exp.title}
                    </h3>
                    <span style={{ fontSize: "0.78rem", color: "var(--sakura)", fontWeight: 600 }}>
                      {exp.subtitle}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                    {exp.isCurrent && <span className="badge badge-green">Current</span>}
                    <span className="badge badge-gold">{exp.period}</span>
                  </div>
                </div>

                {/* Responsibilities */}
                <ul style={{ margin: "12px 0", paddingLeft: "18px", display: "flex", flexDirection: "column", gap: 6, color: "var(--text-secondary)", fontSize: "0.86rem", lineHeight: 1.65 }}>
                  {exp.responsibilities.map((r, idx) => (
                    <li key={idx}>{r}</li>
                  ))}
                </ul>

                {/* Key Achievements */}
                {exp.achievements && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
                    {exp.achievements.map((a) => (
                      <span
                        key={a}
                        style={{
                          fontSize: "0.73rem",
                          fontWeight: 700,
                          padding: "4px 10px",
                          borderRadius: 8,
                          background: "rgba(126, 200, 160, 0.09)",
                          border: "1px solid rgba(126, 200, 160, 0.25)",
                          color: "var(--green)",
                        }}
                      >
                        ★ {a}
                      </span>
                    ))}
                  </div>
                )}

                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {exp.tags.map((t) => (
                    <span key={t} className="tag">{t}</span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
