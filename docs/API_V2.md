# Portfolio V2 — Samurai Engineering Edition API Reference

All legacy `/api/*` routes remain 100% backward compatible. Portfolio V2 introduces versioned `/api/v1/*` endpoints:

## Public Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health/` | Health check & service metadata |
| `GET` | `/api/v1/projects/` | Featured engineering projects (DB or canonical fallback) |
| `GET` | `/api/v1/blog/` | List published Engineering Blog articles (`?category=` & `?q=`) |
| `GET` | `/api/v1/blog/<slug>/` | Retrieve single Engineering Blog article by slug |
| `GET` | `/api/v1/github/` | Cached (6h TTL) GitHub repository sync, language stats & recent pushes for `SVSS13` |
| `POST` | `/api/v1/assistant/` | RAG AI Spirit Guide returning `reply`, `links` (verified citations), `sources`, `confidence` |
| `POST` | `/api/v1/contact/send-otp/` | DB-backed 6-digit OTP dispatch with 60s resend cooldown & 10m expiry |
| `POST` | `/api/v1/contact/verify-and-send/` | Verify OTP, forward email & persist verified `ContactSubmission` in Django Admin |
| `POST` | `/api/v1/analytics/event/` | First-party privacy-conscious event ingestion (`page_view`, `project_view`, `cv_download`, `contact_click`, `contact_submit`, `blog_view`, `github_click`) with salted SHA-256 visitor hash |

## Protected Admin Endpoints

| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/analytics/dashboard/` | Django `is_staff` session OR `X-Analytics-Key: <ANALYTICS_ADMIN_KEY>` | 30-day KPIs, 14-day daily visits, popular pages/projects, referrals, device categories |
| `GET` | `/api/v1/github/?refresh=1` | Django `is_staff` | Forces an immediate GitHub cache refresh |

## Management Commands

```bash
# Refresh cached GitHub repositories on a schedule (e.g. Render Cron Job)
python manage.py sync_github
```

## Production Environment Checklist

- **Render (Backend):** Set `DATABASE_URL` (PostgreSQL), `SECRET_KEY`, `ANALYTICS_ADMIN_KEY`, `GROQ_API_KEY`, `NVIDIA_API_KEY`, `GITHUB_TOKEN`, `RESEND_API_KEY`, `TAVILY_API_KEY`.
- **Vercel (Frontend):** Set `VITE_API_URL=https://svs-sujal-portfolio.onrender.com/api/`.
