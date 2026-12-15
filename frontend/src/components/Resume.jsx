import { useState } from "react";
import { motion } from "framer-motion";
import resumePdf from "../assets/resume.pdf";
import API from "../services/api";
import { useFileInspector } from "../context/FileInspectorContext";
import { trackEvent } from "../services/analytics";
import { FaEye, FaDownload, FaBolt, FaCheckCircle } from "react-icons/fa";

const VP = { once: true, amount: 0.05 };

const RESUME_VARIANTS = [
  {
    id: "fullstack",
    label: "Full-Stack Software Engineer",
    icon: "🌐",
    focusSummary:
      "End-to-end product engineering across React 19 (Vite, TypeScript), Django REST, FastAPI, PostgreSQL/MySQL, Redis, and CI/CD pipelines.",
    highlightedSkills: ["React.js (React 19) & Vite", "TypeScript / ES6+", "Django & DRF", "FastAPI", "Recharts & SVG", "Docker & CI/CD"],
    keyProof: [
      "Agent Network: FastAPI + React 19 + TS + PostgreSQL 16 + Redis 7 deployed at $0/mo",
      "Unified Multi-Pipeline Observability Portal: React 19 + Vite 7 + Django 5.2/DRF (51+ routes / 37 REST endpoints) with Recharts LTTB charts & Cognito cookie auth",
      "Exdion Health: 3-pass adaptive CloudWatch Logs Insights engine & hourly/6-hour S3 trend snapshot schedulers",
      "Portfolio V2: React 19 + Three.js + Django REST + PWA + OTP contact gateway",
    ],
    downloadFilename: "SVS_Sujal_FullStack_CV.pdf",
  },
  {
    id: "backend_cloud",
    label: "Backend / Cloud Engineer",
    icon: "☁️",
    focusSummary:
      "Resilient backend APIs, scheduled anomaly detection, AWS CloudWatch observability, PostgreSQL/MySQL optimization, Docker, Jenkins, and Linux systems.",
    highlightedSkills: ["AWS CloudWatch Logs Insights & S3", "Cognito & Secrets Manager", "PostgreSQL + pgvector", "Redis Lua Rate Limits", "FastAPI / Django REST", "Docker, Gunicorn & Jenkins"],
    keyProof: [
      "Exdion Health: DEV/STG/PROD EC2 migration audit, 16-stage stuck-job drill-downs & multi-tenant PostgreSQL (CASH) claims analytics",
      "Agent Network: 8-stage async fan-out funnel, AES-256-GCM cookies, 4.6 ms p50 HNSW search",
      "Certified: TechA Linux Foundation (QR Verified) & Practical Jenkins CI/CD (Infosys Springboard)",
    ],
    downloadFilename: "SVS_Sujal_Backend_Cloud_CV.pdf",
  },
  {
    id: "ai_ml",
    label: "AI / ML Engineer",
    icon: "🧠",
    focusSummary:
      "Production LLM agent routing, local Ollama grounding & safety verification, pgvector semantic retrieval, YOLOv8/OpenCV computer vision, and MobileNetV2.",
    highlightedSkills: ["Gemini & Ollama (qwen3:4b)", "LLM Agents & Tool Calling", "pgvector HNSW", "Grounding Verifiers", "YOLOv8 & OpenCV", "MobileNetV2 / CNN"],
    keyProof: [
      "Agent Network: 0.975 F1 vs 0.824 embeddings baseline at ~$0.0004/post, 0 injection FPs",
      "Local Linux Hardware Q&A: 100% grounded, 0% hallucinations, 148 offline + 3 live tests",
      "Aerial Object Detection (99% MobileNetV2 accuracy) & Pothole Detection Capstone",
    ],
    downloadFilename: "SVS_Sujal_AI_ML_CV.pdf",
  },
];

export default function Resume() {
  const { openFile, openAtsModal, openCertificate } = useFileInspector();
  const [selectedVariantId, setSelectedVariantId] = useState("fullstack");

  const activeVariant = RESUME_VARIANTS.find((v) => v.id === selectedVariantId) || RESUME_VARIANTS[0];

  const handleDownload = async (filename = "SVS_Sujal_CV.pdf") => {
    trackEvent("cv_download", { target: selectedVariantId });
    try {
      await API.post("resume-download/");
    } catch (e) {
      console.warn("Resume tracking error:", e);
    }
    const downloadUrl = resumePdf || "/resume.pdf";
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = filename;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section id="resume" className="section">
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={VP}
        style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", color: "var(--sakura)", marginBottom: 8 }}
      >
        // CREDENTIALS & CV
      </motion.p>
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VP}
        transition={{ delay: 0.05 }}
        className="section-title"
      >
        CV & <span className="neon-gold">Credentials</span>
      </motion.h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "var(--gap)" }}>
        {[
          {
            value: "98/100",
            label: "ATS Score (Verified A+)",
            icon: "⚡",
            badge: "Top 1%",
            highlight: true,
            action: openAtsModal,
          },
          { value: "20+", label: "Technical Skills", icon: "⚙" },
          { value: "6+", label: "Major Projects", icon: "🚀" },
          { value: "6", label: "Verified Accreditations", icon: "🛡️", action: () => openCertificate?.("infosys-linux-bash") },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            className="glass-card"
            onClick={s.action ? s.action : undefined}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VP}
            transition={{ duration: 0.4, delay: i * 0.08 }}
            style={{
              textAlign: "center",
              padding: "28px 20px",
              cursor: s.action ? "pointer" : "default",
              position: "relative",
              border: s.highlight ? "1px solid rgba(255, 215, 0, 0.35)" : undefined,
              background: s.highlight ? "rgba(255, 215, 0, 0.04)" : undefined,
            }}
          >
            {s.badge && (
              <span
                style={{
                  position: "absolute",
                  top: 12,
                  right: 12,
                  background: "rgba(255,215,0,0.15)",
                  color: "var(--gold)",
                  border: "1px solid rgba(255,215,0,0.3)",
                  fontSize: "0.65rem",
                  fontWeight: 800,
                  padding: "2px 8px",
                  borderRadius: "100px",
                  letterSpacing: "0.05em",
                }}
              >
                {s.badge}
              </span>
            )}
            <div style={{ fontSize: "1.7rem", marginBottom: "8px" }}>{s.icon}</div>
            <div style={{ fontSize: "2.2rem", fontWeight: 900, letterSpacing: "-0.06em", color: s.highlight ? "var(--gold)" : "var(--sakura)" }}>
              {s.value}
            </div>
            <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginTop: "4px", fontWeight: 600 }}>
              {s.label}
              {s.highlight && (
                <span style={{ display: "block", fontSize: "0.68rem", color: "var(--gold)", marginTop: "4px" }}>
                  Click to Run Live ATS Audit →
                </span>
              )}
            </div>
          </motion.div>
        ))}

        {/* Multi-Variant Role-Focused Resume Card */}
        <motion.div
          className="glass-card"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VP}
          transition={{ duration: 0.5, delay: 0.25 }}
          style={{
            gridColumn: "1 / -1",
            display: "flex",
            flexDirection: "column",
            gap: "18px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 14 }}>
            <div>
              <p style={{ fontSize: "0.74rem", fontWeight: 700, letterSpacing: "0.1em", color: "var(--sakura)", textTransform: "uppercase", marginBottom: "6px" }}>
                Role-Tailored Resume Lens & Live ATS Verification
              </p>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "4px" }}>
                Select Target Track to Preview Highlights & Download Verified CV
              </h3>
            </div>

            {/* Variant Switcher */}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} role="tablist" aria-label="Resume role focus">
              {RESUME_VARIANTS.map((v) => {
                const active = v.id === selectedVariantId;
                return (
                  <button
                    key={v.id}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedVariantId(v.id)}
                    style={{
                      padding: "7px 14px",
                      borderRadius: 50,
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      border: active ? "1px solid var(--gold)" : "1px solid var(--glass-border)",
                      background: active ? "rgba(212, 175, 55, 0.18)" : "rgba(255,255,255,0.04)",
                      color: active ? "var(--gold)" : "var(--text-secondary)",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <span>{v.icon}</span>
                    <span>{v.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Track Preview */}
          <div style={{ background: "rgba(255, 255, 255, 0.03)", border: "1px solid var(--glass-border)", borderRadius: 14, padding: "16px 18px" }}>
            <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", lineHeight: 1.68, marginBottom: 12 }}>
              <strong style={{ color: "var(--text-primary)" }}>{activeVariant.label}:</strong> {activeVariant.focusSummary}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
              {activeVariant.highlightedSkills.map((sk) => (
                <span key={sk} className="tag">{sk}</span>
              ))}
            </div>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 7, fontSize: "0.84rem", color: "var(--text-secondary)" }}>
              {activeVariant.keyProof.map((kp) => (
                <li key={kp} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                  <FaCheckCircle style={{ color: "var(--green)", marginTop: 3, flexShrink: 0 }} />
                  <span>{kp}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Action Buttons */}
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
            <button
              className="btn-primary"
              onClick={openAtsModal}
              style={{
                flexShrink: 0,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)",
                color: "#000",
                fontWeight: 800,
                boxShadow: "0 0 15px rgba(255, 215, 0, 0.35)",
              }}
            >
              <FaBolt /> Run Live ATS Audit
            </button>
            <button
              className="btn-ghost"
              onClick={() => openFile("cv")}
              style={{ flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <FaEye /> Inspect Full Screen
            </button>
            <button
              className="btn-ghost"
              onClick={() => handleDownload(activeVariant.downloadFilename)}
              style={{ flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 6, borderColor: "rgba(126,200,160,0.4)", color: "var(--green)" }}
            >
              <FaDownload /> Download CV ({activeVariant.label.split(" ")[0]} Copy)
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
