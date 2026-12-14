import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaSearch, FaClock, FaArrowLeft, FaArrowRight } from "react-icons/fa";
import API from "../services/api";
import { INITIAL_BLOG_POSTS, BLOG_CATEGORIES } from "../data/blogData";
import useDocumentMeta from "../hooks/useDocumentMeta";

export default function BlogListPage() {
  const [posts, setPosts] = useState(INITIAL_BLOG_POSTS);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  useDocumentMeta({
    title: "Engineering Blog",
    description:
      "Deep-dive engineering articles by SVS Sujal covering Multi-Agent LLM Routing, Local Ollama Grounding, AWS CloudWatch Observability, and Full-Stack Architecture.",
    path: "/blog",
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    let active = true;
    API.get("v1/blog/", { _noRetry: true, timeout: 7000 })
      .then((res) => {
        if (active && Array.isArray(res.data) && res.data.length > 0) {
          setPosts(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const dyn = new Set(BLOG_CATEGORIES);
    posts.forEach((p) => p.category && dyn.add(p.category));
    return Array.from(dyn);
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (!q) return true;
      const hay = `${p.title} ${p.excerpt} ${p.category} ${(p.tags || []).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [posts, category, query]);

  return (
    <main id="main-content" className="section" style={{ paddingTop: 100, minHeight: "85vh" }}>
      <div style={{ marginBottom: 18 }}>
        <Link to="/" className="btn-ghost" style={{ fontSize: "0.78rem", padding: "7px 14px" }}>
          <FaArrowLeft size={11} /> Back to Portfolio
        </Link>
      </div>

      <p style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", color: "var(--sakura)", marginBottom: 8 }}>
        // ENGINEERING BLOG · ARCHITECTURE & POSTMORTEMS
      </p>
      <h1 className="section-title">
        Engineering <span className="neon-gold">Articles</span>
      </h1>
      <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem", maxWidth: 700, marginBottom: 26, lineHeight: 1.65 }}>
        Technical write-ups on LLM agent systems, local model grounding, cloud observability pipelines, and full-stack engineering — managed via Django Admin CMS.
      </p>

      {/* Filters & Search */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 26 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {categories.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                style={{
                  padding: "6px 14px",
                  borderRadius: 50,
                  fontSize: "0.76rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  border: active ? "1px solid var(--sakura)" : "1px solid var(--glass-border)",
                  background: active
                    ? "linear-gradient(135deg, rgba(204,34,51,0.38), rgba(255,183,197,0.18))"
                    : "rgba(255,255,255,0.04)",
                  color: active ? "#fff" : "var(--text-secondary)",
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div style={{ position: "relative", minWidth: "min(280px, 100%)", flex: "0 1 300px" }}>
          <FaSearch style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", fontSize: "0.78rem" }} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles, tags, architecture..."
            aria-label="Search blog articles"
            className="bento-input"
            style={{ padding: "8px 12px 8px 34px", fontSize: "0.82rem", borderRadius: 50 }}
          />
        </div>
      </div>

      {/* Articles Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(340px, 100%), 1fr))", gap: "var(--gap)" }}>
        {filtered.map((post, idx) => (
          <motion.article
            key={post.slug}
            className="glass-card"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: idx * 0.05 }}
            style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}
          >
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
                <span className="badge badge-gold">{post.category}</span>
                <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <FaClock size={10} /> {post.reading_time_minutes || 5} min read · {post.published_at}
                </span>
              </div>
              <Link to={`/blog/${post.slug}`} style={{ textDecoration: "none" }}>
                <h2 style={{ fontSize: "1.12rem", fontWeight: 800, color: "var(--text-primary)", lineHeight: 1.38, marginBottom: 10 }}>
                  {post.title}
                </h2>
              </Link>
              <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)", lineHeight: 1.7 }}>
                {post.excerpt}
              </p>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {(post.tags || []).slice(0, 4).map((tag) => (
                  <span key={tag} className="tag" style={{ fontSize: "0.68rem", padding: "2px 8px" }}>
                    {tag}
                  </span>
                ))}
              </div>
              <Link to={`/blog/${post.slug}`} style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--sakura)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 5 }}>
                Read Article <FaArrowRight size={10} />
              </Link>
            </div>
          </motion.article>
        ))}
      </div>
    </main>
  );
}
