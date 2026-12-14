import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaArrowLeft, FaLock, FaSync, FaSignOutAlt, FaChartArea } from "react-icons/fa";
import API from "../services/api";
import useDocumentMeta from "../hooks/useDocumentMeta";

function DailySparkline({ data = [] }) {
  if (!data.length) {
    return (
      <div style={{ padding: "28px 16px", textAlign: "center", color: "var(--text-muted)", fontSize: "0.82rem" }}>
        No daily visit events recorded yet. Navigate across portfolio pages to generate live telemetry.
      </div>
    );
  }

  const width = 620;
  const height = 160;
  const pad = 22;
  const maxVal = Math.max(1, ...data.map((d) => d.visits));
  const points = data.map((d, idx) => {
    const x = data.length === 1 ? width / 2 : pad + (idx / (data.length - 1)) * (width - pad * 2);
    const y = height - pad - (d.visits / maxVal) * (height - pad * 2);
    return { x, y, ...d };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height - pad} L ${points[0].x.toFixed(1)} ${height - pad} Z`;

  return (
    <div style={{ width: "100%", overflowX: "auto" }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="Daily Visits Trend">
        <defs>
          <linearGradient id="samuraiArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#CC2233" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#CC2233" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#samuraiArea)" />
        <path d={linePath} fill="none" stroke="#FFB7C5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p) => (
          <g key={p.date}>
            <circle cx={p.x} cy={p.y} r="4" fill="#D4AF37" stroke="#080306" strokeWidth="1.5" />
            <title>{`${p.date}: ${p.visits} visits`}</title>
          </g>
        ))}
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "var(--text-muted)", marginTop: 4 }}>
        <span>{data[0]?.date}</span>
        <span>Peak: {maxVal} visits/day</span>
        <span>{data[data.length - 1]?.date}</span>
      </div>
    </div>
  );
}

export default function AnalyticsDashboardPage() {
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem("portfolio-analytics-key") || "");
  const [inputKey, setInputKey] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useDocumentMeta({
    title: "Portfolio Insights (Admin Analytics)",
    description: "Private first-party analytics dashboard for sujalsvs.in.",
    path: "/analytics",
  });

  const fetchDashboard = async (keyToUse) => {
    setLoading(true);
    setError("");
    try {
      const headers = keyToUse ? { "X-Analytics-Key": keyToUse } : {};
      const res = await API.get("v1/analytics/dashboard/", { headers, _noRetry: true });
      setData(res.data);
      if (keyToUse) {
        sessionStorage.setItem("portfolio-analytics-key", keyToUse);
        setAdminKey(keyToUse);
      }
    } catch (err) {
      setData(null);
      if (err.response?.status === 403) {
        setError("Authentication required. Enter your ANALYTICS_ADMIN_KEY (or log in via Django Admin).");
      } else {
        setError(err.response?.data?.error || "Unable to load analytics right now.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    fetchDashboard(adminKey);
  }, []);

  const handleSignIn = (e) => {
    e.preventDefault();
    if (!inputKey.trim()) return;
    fetchDashboard(inputKey.trim());
    setInputKey("");
  };

  const handleSignOut = () => {
    sessionStorage.removeItem("portfolio-analytics-key");
    setAdminKey("");
    setData(null);
    setError("");
  };

  const summary = data?.summary || {};

  return (
    <main id="main-content" className="section" style={{ paddingTop: 100, minHeight: "85vh" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
        <Link to="/" className="btn-ghost" style={{ fontSize: "0.78rem", padding: "7px 14px" }}>
          <FaArrowLeft size={11} /> Back to Portfolio
        </Link>

        {data && (
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => fetchDashboard(adminKey)} className="btn-ghost" style={{ fontSize: "0.76rem", padding: "7px 14px" }}>
              <FaSync size={11} /> Refresh
            </button>
            <button onClick={handleSignOut} className="btn-ghost" style={{ fontSize: "0.76rem", padding: "7px 14px", color: "#fca5a5" }}>
              <FaSignOutAlt size={11} /> Lock Dashboard
            </button>
          </div>
        )}
      </div>

      <p style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", color: "var(--sakura)", marginBottom: 8 }}>
        // FIRST-PARTY TELEMETRY · ADMIN PROTECTED
      </p>
      <h1 className="section-title">
        Portfolio <span className="neon-gold">Insights</span>
      </h1>

      {!data ? (
        <div className="glass-card" style={{ maxWidth: 520, marginTop: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <FaLock style={{ color: "var(--gold)" }} />
            <h2 style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--text-primary)", margin: 0 }}>
              Protected Admin Analytics Gate
            </h2>
          </div>
          <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", lineHeight: 1.65, marginBottom: 16 }}>
            Enter your configured <code style={{ color: "var(--sakura)" }}>ANALYTICS_ADMIN_KEY</code> to unlock first-party privacy-conscious telemetry (no third-party trackers or raw PII stored).
          </p>
          {error && (
            <div style={{ padding: "10px 12px", borderRadius: 10, background: "rgba(239,68,68,0.14)", border: "1px solid rgba(239,68,68,0.35)", color: "#fca5a5", fontSize: "0.8rem", marginBottom: 14 }}>
              {error}
            </div>
          )}
          <form onSubmit={handleSignIn} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input
              type="password"
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              placeholder="Enter ANALYTICS_ADMIN_KEY..."
              aria-label="Analytics Admin Key"
              className="bento-input"
              style={{ flex: 1, minWidth: 200 }}
            />
            <button type="submit" disabled={loading} className="btn-primary" style={{ fontSize: "0.82rem" }}>
              {loading ? "Verifying..." : "Unlock Insights"}
            </button>
          </form>
        </div>
      ) : (
        <>
          {/* KPI Summary Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: "var(--gap)", marginBottom: 22 }}>
            {[
              { label: "Total Visits (30d)", value: summary.total_visits ?? 0, sub: `${summary.unique_visitors_30d ?? 0} unique hashes`, color: "var(--sakura)" },
              { label: "Project Views", value: summary.project_views ?? 0, sub: "Case study opens", color: "var(--gold)" },
              { label: "CV Downloads", value: summary.cv_downloads ?? 0, sub: "PDF downloads", color: "var(--green)" },
              { label: "Contact Submissions", value: summary.contact_submissions ?? 0, sub: `${summary.contact_conversion_pct ?? 0}% conversion`, color: "#7dd3fc" },
              { label: "Blog Article Views", value: summary.blog_views ?? 0, sub: "Engineering reads", color: "var(--sakura)" },
              { label: "GitHub Clicks", value: summary.github_clicks ?? 0, sub: "Repository exits", color: "var(--gold)" },
            ].map((kpi) => (
              <div key={kpi.label} className="glass-card-sm" style={{ padding: "18px 16px" }}>
                <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {kpi.label}
                </div>
                <div style={{ fontSize: "2rem", fontWeight: 900, color: kpi.color, letterSpacing: "-0.04em", margin: "4px 0" }}>
                  {kpi.value}
                </div>
                <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)" }}>{kpi.sub}</div>
              </div>
            ))}
          </div>

          {/* Daily Visits Trend */}
          <div className="glass-card" style={{ marginBottom: 22 }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
              <FaChartArea style={{ color: "var(--sakura)" }} /> Daily Page Views (Last 14 Days)
            </h2>
            <DailySparkline data={data.daily_visits} />
          </div>

          {/* Breakdowns Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: "var(--gap)" }}>
            {[
              { title: "Popular Pages", rows: data.popular_pages, labelKey: "path" },
              { title: "Popular Projects", rows: data.popular_projects, labelKey: "target" },
              { title: "Referral Sources", rows: data.referrals, labelKey: "referrer" },
              { title: "Device Categories", rows: data.devices, labelKey: "device_category" },
            ].map((panel) => (
              <div key={panel.title} className="glass-card-sm" style={{ padding: 18 }}>
                <h3 style={{ fontSize: "0.86rem", fontWeight: 800, color: "var(--sakura)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
                  {panel.title}
                </h3>
                {(!panel.rows || panel.rows.length === 0) ? (
                  <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>No data recorded yet.</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {panel.rows.map((r, idx) => (
                      <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, fontSize: "0.82rem", padding: "6px 10px", borderRadius: 8, background: "rgba(255,255,255,0.03)" }}>
                        <span style={{ color: "var(--text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {r[panel.labelKey] || "unknown"}
                        </span>
                        <strong style={{ color: "var(--gold)" }}>{r.count}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
