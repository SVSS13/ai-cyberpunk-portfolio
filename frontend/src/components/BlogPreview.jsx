import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaClock, FaArrowRight } from "react-icons/fa";
import API from "../services/api";
import { INITIAL_BLOG_POSTS } from "../data/blogData";

const VP = { once: true, amount: 0.05 };

export default function BlogPreview() {
  const [posts, setPosts] = useState(INITIAL_BLOG_POSTS.slice(0, 3));

  useEffect(() => {
    let active = true;
    API.get("v1/blog/", { _noRetry: true, timeout: 6000 })
      .then((res) => {
        if (active && Array.isArray(res.data) && res.data.length > 0) {
          setPosts(res.data.slice(0, 3));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="blog" className="section">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
        <div>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={VP}
            style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", color: "var(--sakura)", marginBottom: 8 }}
          >
            // ENGINEERING BLOG & FIELD NOTES
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VP}
            className="section-title"
          >
            Latest <span className="neon-gold">Articles</span>
          </motion.h2>
        </div>

        <Link to="/blog" className="btn-ghost" style={{ fontSize: "0.8rem", padding: "8px 18px" }}>
          View All Articles <FaArrowRight size={11} />
        </Link>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(310px, 100%), 1fr))", gap: "var(--gap)" }}>
        {posts.map((post, i) => (
          <motion.article
            key={post.slug}
            className="glass-card"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VP}
            transition={{ duration: 0.45, delay: i * 0.08 }}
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
                <h3 style={{ fontSize: "1.04rem", fontWeight: 800, color: "var(--text-primary)", lineHeight: 1.4, marginBottom: 8 }}>
                  {post.title}
                </h3>
              </Link>

              <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.68 }}>
                {post.excerpt}
              </p>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, paddingTop: 10, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {(post.tags || []).slice(0, 3).map((tag) => (
                  <span key={tag} className="tag" style={{ fontSize: "0.68rem", padding: "2px 8px" }}>
                    {tag}
                  </span>
                ))}
              </div>
              <Link
                to={`/blog/${post.slug}`}
                style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--sakura)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 5 }}
              >
                Read <FaArrowRight size={10} />
              </Link>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
