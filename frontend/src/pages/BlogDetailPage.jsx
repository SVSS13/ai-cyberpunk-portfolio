import { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { FaArrowLeft, FaClock, FaCopy, FaCheck, FaListUl } from "react-icons/fa";
import API from "../services/api";
import { INITIAL_BLOG_POSTS, getBlogPostBySlug } from "../data/blogData";
import useDocumentMeta from "../hooks/useDocumentMeta";
import { trackEvent } from "../services/analytics";

function slugifyHeading(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function CodeBlock({ children, className }) {
  const [copied, setCopied] = useState(false);
  const raw = String(children || "").replace(/\n$/, "");
  const isBlock = Boolean(className) || raw.includes("\n");

  if (!isBlock) {
    return <code>{children}</code>;
  }

  const lang = (className || "").replace("language-", "") || "code";

  const copyCode = () => {
    navigator.clipboard?.writeText(raw);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div style={{ position: "relative", margin: "1.2em 0" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "6px 14px",
          background: "rgba(255, 183, 197, 0.08)",
          border: "1px solid var(--glass-border)",
          borderBottom: "none",
          borderRadius: "12px 12px 0 0",
          fontSize: "0.7rem",
          fontWeight: 700,
          color: "var(--sakura)",
          textTransform: "uppercase",
        }}
      >
        <span>{lang}</span>
        <button
          onClick={copyCode}
          style={{
            background: "transparent",
            border: "none",
            color: copied ? "var(--green)" : "var(--text-secondary)",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            fontSize: "0.7rem",
            fontWeight: 700,
          }}
        >
          {copied ? <FaCheck size={10} /> : <FaCopy size={10} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre style={{ margin: 0, borderRadius: "0 0 12px 12px" }}>
        <code>{raw}</code>
      </pre>
    </div>
  );
}

export default function BlogDetailPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(() => getBlogPostBySlug(slug));
  const [allPosts, setAllPosts] = useState(INITIAL_BLOG_POSTS);

  useDocumentMeta({
    title: post ? post.title : "Article Not Found",
    description: post?.excerpt || "Engineering blog article by SVS Sujal.",
    path: `/blog/${slug}`,
    type: "article",
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setPost(getBlogPostBySlug(slug));
    let active = true;

    API.get(`v1/blog/${slug}/`, { _noRetry: true, timeout: 7000 })
      .then((res) => {
        if (active && res.data?.slug) {
          setPost(res.data);
        }
      })
      .catch(() => {});

    API.get("v1/blog/", { _noRetry: true, timeout: 7000 })
      .then((res) => {
        if (active && Array.isArray(res.data) && res.data.length > 0) {
          setAllPosts(res.data);
        }
      })
      .catch(() => {});

    trackEvent("blog_view", { path: `/blog/${slug}`, target: slug });

    return () => {
      active = false;
    };
  }, [slug]);

  const headings = useMemo(() => {
    if (!post?.content) return [];
    const lines = post.content.split("\n");
    return lines
      .filter((l) => /^#{2,3}\s+/.test(l))
      .map((l) => {
        const level = l.startsWith("###") ? 3 : 2;
        const text = l.replace(/^#{2,3}\s+/, "").trim();
        return { level, text, id: slugifyHeading(text) };
      });
  }, [post]);

  const related = useMemo(() => {
    if (!post) return [];
    return allPosts.filter((p) => p.slug !== post.slug).slice(0, 2);
  }, [post, allPosts]);

  if (!post) {
    return (
      <main id="main-content" className="section" style={{ paddingTop: 110, minHeight: "75vh" }}>
        <div className="glass-card" style={{ textAlign: "center", padding: "48px 24px" }}>
          <h1 className="section-title">Article Not Found</h1>
          <Link to="/blog" className="btn-primary" style={{ marginTop: 14 }}>
            <FaArrowLeft /> Back to Engineering Blog
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main id="main-content" className="section" style={{ paddingTop: 100, minHeight: "85vh" }}>
      <div style={{ marginBottom: 18 }}>
        <Link to="/blog" className="btn-ghost" style={{ fontSize: "0.78rem", padding: "7px 14px" }}>
          <FaArrowLeft size={11} /> All Articles
        </Link>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(220px, 270px)", gap: 22, alignItems: "start" }} className="blog-detail-grid">
        {/* Main Article Content */}
        <article className="glass-card" style={{ padding: "clamp(20px, 4vw, 36px)" }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginBottom: 14 }}>
            <span className="badge badge-gold">{post.category}</span>
            <span style={{ fontSize: "0.76rem", color: "var(--text-muted)", display: "inline-flex", alignItems: "center", gap: 5 }}>
              <FaClock size={11} /> {post.reading_time_minutes || 5} min read · {post.published_at}
            </span>
          </div>

          <h1 style={{ fontSize: "clamp(1.5rem, 3.6vw, 2.25rem)", fontWeight: 900, letterSpacing: "-0.03em", lineHeight: 1.22, color: "var(--text-primary)", marginBottom: 14 }}>
            {post.title}
          </h1>

          <p style={{ fontSize: "0.95rem", color: "var(--text-secondary)", lineHeight: 1.7, marginBottom: 18 }}>
            {post.excerpt}
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 24, paddingBottom: 18, borderBottom: "1px solid var(--glass-border)" }}>
            {(post.tags || []).map((t) => (
              <span key={t} className="tag">{t}</span>
            ))}
          </div>

          <div className="markdown-prose">
            <ReactMarkdown
              components={{
                h2: ({ children }) => <h2 id={slugifyHeading(children)}>{children}</h2>,
                h3: ({ children }) => <h3 id={slugifyHeading(children)}>{children}</h3>,
                code: ({ children, className }) => <CodeBlock className={className}>{children}</CodeBlock>,
              }}
            >
              {post.content}
            </ReactMarkdown>
          </div>

          {post.related_project_slug && (
            <div style={{ marginTop: 28, padding: 18, borderRadius: 14, background: "rgba(255, 183, 197, 0.06)", border: "1px solid rgba(255, 183, 197, 0.25)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
              <div>
                <div style={{ fontSize: "0.7rem", fontWeight: 800, color: "var(--sakura)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                  Related Case Study
                </div>
                <div style={{ fontSize: "0.94rem", fontWeight: 700, color: "var(--text-primary)", marginTop: 2 }}>
                  Inspect full architecture, diagrams & benchmarks
                </div>
              </div>
              <Link to={`/projects/${post.related_project_slug}`} className="btn-primary" style={{ fontSize: "0.78rem", padding: "8px 16px" }}>
                Open Case Study →
              </Link>
            </div>
          )}
        </article>

        {/* Sticky Sidebar: Table of Contents & Related Articles */}
        <aside style={{ display: "flex", flexDirection: "column", gap: 16, position: "sticky", top: 84 }}>
          {headings.length > 0 && (
            <div className="glass-card-sm" style={{ padding: "16px 18px" }}>
              <div style={{ fontSize: "0.72rem", fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--sakura)", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
                <FaListUl /> On This Page
              </div>
              <nav aria-label="Table of contents" style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {headings.map((h) => (
                  <a
                    key={h.id}
                    href={`#${h.id}`}
                    style={{
                      fontSize: h.level === 3 ? "0.76rem" : "0.8rem",
                      paddingLeft: h.level === 3 ? 12 : 0,
                      color: "var(--text-secondary)",
                      textDecoration: "none",
                      lineHeight: 1.45,
                    }}
                  >
                    {h.text}
                  </a>
                ))}
              </nav>
            </div>
          )}

          {related.length > 0 && (
            <div className="glass-card-sm" style={{ padding: "16px 18px" }}>
              <div style={{ fontSize: "0.72rem", fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--gold)", marginBottom: 10 }}>
                Related Articles
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {related.map((r) => (
                  <Link key={r.slug} to={`/blog/${r.slug}`} style={{ textDecoration: "none" }}>
                    <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.4 }}>{r.title}</div>
                    <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: 3 }}>
                      {r.reading_time_minutes || 5} min read · {r.category}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .blog-detail-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </main>
  );
}
