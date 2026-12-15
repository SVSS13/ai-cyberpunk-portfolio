import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaSearch,
  FaCompass,
  FaCode,
  FaBookOpen,
  FaDownload,
  FaGithub,
  FaLinkedin,
  FaUserTie,
  FaChartLine,
  FaBolt,
  FaEnvelope,
  FaFilePdf,
  FaTimes,
} from "react-icons/fa";
import { PROJECTS_DATA } from "../data/projectsData";
import { INITIAL_BLOG_POSTS } from "../data/blogData";
import { useFileInspector } from "../context/FileInspectorContext";
import { useStance, STANCES } from "../context/StanceContext";
import { useRecruiterMode } from "../context/RecruiterModeContext";
import { trackEvent } from "../services/analytics";
import resumePdf from "../assets/resume.pdf";

const SKILLS_INDEX = [
  "React.js (React 19) & Vite",
  "TypeScript & JavaScript (ES6+)",
  "Recharts & SVG Visualizations",
  "Django & Django REST Framework (DRF)",
  "FastAPI & Python",
  "PostgreSQL 16 (Multi-Tenant) & pgvector HNSW",
  "MySQL (Multi-Schema) & Redis 7",
  "Gemini & Ollama (qwen3:4b) LLM Agents",
  "YOLOv8, OpenCV & MobileNetV2",
  "AWS CloudWatch Logs Insights, S3, EC2, Cognito & Secrets Manager",
  "Gunicorn, Nginx, Docker, Jenkins & GitHub Actions CI/CD",
  "Linux / Unix Bash & Ansible",
  "Cloudflare Pages, Vercel & Render",
];

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const lastFocusedRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { openFile, openAtsModal } = useFileInspector();
  const { setStanceId } = useStance();
  const { recruiterMode, toggleRecruiterMode } = useRecruiterMode();

  const closePalette = () => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
    setTimeout(() => lastFocusedRef.current?.focus?.(), 0);
  };

  const openPalette = () => {
    lastFocusedRef.current = document.activeElement;
    setOpen(true);
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          if (!prev) lastFocusedRef.current = document.activeElement;
          return !prev;
        });
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        closePalette();
      }
    };
    const onCustomOpen = () => openPalette();

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-palette", onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-palette", onCustomOpen);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const navigateToSection = (sectionId) => {
    closePalette();
    if (location.pathname !== "/") {
      navigate(`/#${sectionId}`);
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      }, 150);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const triggerDownloadCv = () => {
    closePalette();
    trackEvent("cv_download", { target: "command_palette" });
    const link = document.createElement("a");
    link.href = resumePdf || "/resume.pdf";
    link.download = "SVS_Sujal_CV.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const allItems = useMemo(() => {
    const navItems = [
      { id: "nav-about", group: "Navigate", label: "About SVS Sujal", hint: "#about", icon: <FaCompass />, action: () => navigateToSection("about") },
      { id: "nav-skills", group: "Navigate", label: "Skills & Technologies", hint: "#skills", icon: <FaCompass />, action: () => navigateToSection("skills") },
      { id: "nav-projects", group: "Navigate", label: "Featured Projects Explorer", hint: "#projects", icon: <FaCompass />, action: () => navigateToSection("projects") },
      { id: "nav-experience", group: "Navigate", label: "Experience & Timeline", hint: "#experience", icon: <FaCompass />, action: () => navigateToSection("experience") },
      { id: "nav-blog", group: "Navigate", label: "Engineering Blog", hint: "/blog", icon: <FaBookOpen />, action: () => { closePalette(); navigate("/blog"); } },
      { id: "nav-github", group: "Navigate", label: "GitHub Repositories (@SVSS13)", hint: "#github", icon: <FaGithub />, action: () => navigateToSection("github") },
      { id: "nav-resume", group: "Navigate", label: "CV & Credentials", hint: "#resume", icon: <FaFilePdf />, action: () => navigateToSection("resume") },
      { id: "nav-contact", group: "Navigate", label: "Contact Gateway (OTP Verified)", hint: "#contact", icon: <FaEnvelope />, action: () => { trackEvent("contact_click", { target: "command_palette" }); navigateToSection("contact"); } },
      { id: "nav-analytics", group: "Navigate", label: "Portfolio Analytics Dashboard (Admin)", hint: "/analytics", icon: <FaChartLine />, action: () => { closePalette(); navigate("/analytics"); } },
    ];

    const actionItems = [
      { id: "act-cv-download", group: "Quick Actions", label: "Download Updated CV (PDF)", hint: "SVS_Sujal_CV.pdf", icon: <FaDownload />, action: triggerDownloadCv },
      { id: "act-cv-inspect", group: "Quick Actions", label: "Inspect CV in Fullscreen Viewer", hint: "PDF.js Canvas", icon: <FaFilePdf />, action: () => { closePalette(); openFile("cv"); } },
      { id: "act-ats", group: "Quick Actions", label: "Run Live Neural ATS CV Audit", hint: "ATS Score", icon: <FaBolt />, action: () => { closePalette(); openAtsModal(); } },
      {
        id: "act-recruiter",
        group: "Quick Actions",
        label: recruiterMode ? "Exit Recruiter Mode (Full Samurai View)" : "Enable Recruiter Mode (Focused Executive View)",
        hint: recruiterMode ? "ON" : "OFF",
        icon: <FaUserTie />,
        action: () => { toggleRecruiterMode(); closePalette(); if (location.pathname !== "/") navigate("/"); },
      },
      {
        id: "act-github-ext",
        group: "Quick Actions",
        label: "Open GitHub Profile (github.com/SVSS13)",
        hint: "External ↗",
        icon: <FaGithub />,
        action: () => { trackEvent("github_click", { target: "profile_cmd" }); window.open("https://github.com/SVSS13", "_blank", "noopener,noreferrer"); closePalette(); },
      },
      {
        id: "act-linkedin-ext",
        group: "Quick Actions",
        label: "Open LinkedIn Profile (linkedin.com/in/svss13)",
        hint: "External ↗",
        icon: <FaLinkedin />,
        action: () => { window.open("https://www.linkedin.com/in/svss13", "_blank", "noopener,noreferrer"); closePalette(); },
      },
    ];

    const projectItems = PROJECTS_DATA.map((p) => ({
      id: `proj-${p.slug}`,
      group: "Projects & Case Studies",
      label: p.title,
      hint: p.category,
      keywords: `${p.subtitle} ${p.tech.join(" ")} ${p.summary}`,
      icon: <FaCode />,
      action: () => {
        closePalette();
        navigate(`/projects/${p.slug}`);
      },
    }));

    const blogItems = INITIAL_BLOG_POSTS.map((post) => ({
      id: `blog-${post.slug}`,
      group: "Engineering Blog",
      label: post.title,
      hint: `${post.reading_time_minutes} min read`,
      keywords: `${post.category} ${post.tags.join(" ")} ${post.excerpt}`,
      icon: <FaBookOpen />,
      action: () => {
        closePalette();
        navigate(`/blog/${post.slug}`);
      },
    }));

    const skillItems = SKILLS_INDEX.map((s) => ({
      id: `skill-${s}`,
      group: "Skills & Tech",
      label: s,
      hint: "Jump to Skills",
      icon: <FaBolt />,
      action: () => navigateToSection("skills"),
    }));

    const stanceItems = Object.values(STANCES).map((st) => ({
      id: `stance-${st.id}`,
      group: "Tsushima Stances",
      label: `Switch to ${st.name} (${st.kanji})`,
      hint: st.sub,
      icon: <span>{st.kanji}</span>,
      action: () => {
        setStanceId(st.id);
        closePalette();
      },
    }));

    return [...actionItems, ...navItems, ...projectItems, ...blogItems, ...skillItems, ...stanceItems];
  }, [recruiterMode, location.pathname]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 14);
    const tokens = q.split(/\s+/);
    return allItems.filter((item) => {
      const haystack = `${item.label} ${item.group} ${item.hint || ""} ${item.keywords || ""}`.toLowerCase();
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [query, allItems]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleInputKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (filteredItems.length ? (prev + 1) % filteredItems.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (filteredItems.length ? (prev - 1 + filteredItems.length) % filteredItems.length : 0));
    } else if (e.key === "Enter" && filteredItems[activeIndex]) {
      e.preventDefault();
      filteredItems[activeIndex].action();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Global Command Palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={closePalette}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 10050,
            background: "rgba(5, 2, 4, 0.78)",
            backdropFilter: "blur(12px)",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
            padding: "min(12vh, 96px) 16px 24px",
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(640px, 100%)",
              maxHeight: "76vh",
              display: "flex",
              flexDirection: "column",
              background: "rgba(14, 5, 10, 0.96)",
              border: "1px solid rgba(255, 183, 197, 0.28)",
              borderRadius: 18,
              boxShadow: "0 24px 80px rgba(0, 0, 0, 0.85), 0 0 40px rgba(204, 34, 51, 0.22)",
              overflow: "hidden",
            }}
          >
            {/* Search Input Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "14px 18px",
                borderBottom: "1px solid var(--glass-border)",
                background: "rgba(255, 183, 197, 0.03)",
              }}
            >
              <FaSearch style={{ color: "var(--sakura)", fontSize: "0.95rem", flexShrink: 0 }} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Search projects, skills, blog posts, stances, or actions..."
                aria-label="Command search input"
                style={{
                  flex: 1,
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: "var(--text-primary)",
                  fontSize: "0.94rem",
                  fontFamily: "inherit",
                }}
              />
              <button
                onClick={closePalette}
                aria-label="Close Command Palette"
                style={{
                  background: "rgba(255, 255, 255, 0.06)",
                  border: "1px solid var(--glass-border)",
                  borderRadius: 6,
                  padding: "3px 8px",
                  color: "var(--text-muted)",
                  fontSize: "0.68rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                ESC <FaTimes size={9} />
              </button>
            </div>

            {/* Results List */}
            <div
              role="listbox"
              aria-label="Command suggestions"
              style={{
                overflowY: "auto",
                padding: "8px 10px 12px",
                display: "flex",
                flexDirection: "column",
                gap: 3,
              }}
            >
              {filteredItems.length === 0 ? (
                <div style={{ padding: "28px 16px", textAlign: "center", color: "var(--text-muted)", fontSize: "0.86rem" }}>
                  No matching commands, projects, skills, or articles for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                filteredItems.map((item, idx) => {
                  const showGroupHeader = idx === 0 || filteredItems[idx - 1].group !== item.group;
                  const isActive = idx === activeIndex;
                  return (
                    <div key={item.id}>
                      {showGroupHeader && (
                        <div
                          style={{
                            fontSize: "0.65rem",
                            fontWeight: 800,
                            letterSpacing: "0.12em",
                            textTransform: "uppercase",
                            color: "var(--text-muted)",
                            padding: "8px 10px 4px",
                          }}
                        >
                          {item.group}
                        </div>
                      )}
                      <button
                        role="option"
                        aria-selected={isActive}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={item.action}
                        style={{
                          width: "100%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 12,
                          padding: "9px 12px",
                          borderRadius: 10,
                          border: isActive ? "1px solid rgba(255, 183, 197, 0.35)" : "1px solid transparent",
                          background: isActive
                            ? "linear-gradient(90deg, rgba(204, 34, 51, 0.28), rgba(255, 183, 197, 0.1))"
                            : "transparent",
                          color: isActive ? "#fff" : "var(--text-secondary)",
                          cursor: "pointer",
                          textAlign: "left",
                          transition: "all 0.12s ease",
                        }}
                      >
                        <span style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                          <span style={{ color: isActive ? "var(--sakura)" : "var(--text-muted)", fontSize: "0.85rem", flexShrink: 0 }}>
                            {item.icon}
                          </span>
                          <span style={{ fontSize: "0.86rem", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {item.label}
                          </span>
                        </span>
                        {item.hint && (
                          <span
                            style={{
                              fontSize: "0.68rem",
                              fontWeight: 700,
                              color: isActive ? "var(--gold)" : "var(--text-muted)",
                              background: "rgba(255, 255, 255, 0.05)",
                              padding: "2px 8px",
                              borderRadius: 6,
                              flexShrink: 0,
                            }}
                          >
                            {item.hint}
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Hints */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "8px 16px",
                borderTop: "1px solid var(--glass-border)",
                background: "rgba(8, 3, 6, 0.9)",
                fontSize: "0.68rem",
                color: "var(--text-muted)",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              <span>↑↓ Navigate · ↵ Select · ESC Close</span>
              <span style={{ color: "var(--sakura)", fontWeight: 700 }}>Samurai Engineering Command Centre</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
