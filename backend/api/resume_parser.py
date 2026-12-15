"""
Resume PDF Parser - Extracts and indexes resume text
"""

import os
import re
from io import BytesIO


def parse_resume_pdf(pdf_path: str = None) -> str:
    """
    Parse resume PDF and return extracted text.
    Uses PyPDF2 or falls back to manual parsing.
    """
    
    # Try PyPDF2 first
    try:
        import PyPDF2
        return _parse_with_pypdf2(pdf_path)
    except ImportError:
        print("PyPDF2 not installed, using fallback")
    
    # Fallback: Try pdfplumber
    try:
        import pdfplumber
        return _parse_with_pdfplumber(pdf_path)
    except ImportError:
        pass
    
    # Final fallback: return explicit resume text (hardcoded from your PDF)
    return _get_explicit_resume_text()


def _parse_with_pypdf2(pdf_path: str) -> str:
    """Parse PDF using PyPDF2."""
    if not pdf_path or not os.path.exists(pdf_path):
        return _get_explicit_resume_text()
    
    text = ""
    with open(pdf_path, 'rb') as f:
        reader = PyPDF2.PdfReader(f)
        for page in reader.pages:
            text += page.extract_text() + "\n"
    
    return text


def _parse_with_pdfplumber(pdf_path: str) -> str:
    """Parse PDF using pdfplumber (better extraction)."""
    import pdfplumber
    
    if not pdf_path or not os.path.exists(pdf_path):
        return _get_explicit_resume_text()
    
    text = ""
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            text += page.extract_text() + "\n"
    
    return text


def _get_explicit_resume_text() -> str:
    """
    Explicit resume text fallback matching Sujal's verified single-column CV and active repositories.
    """
    return """
S V S SUJAL
FULL-STACK SOFTWARE ENGINEER • CLOUD, DEVOPS & AI/ML SYSTEMS
📍 Bengaluru, India | 📞 +91 8105115505 | ✉ svss.officia13@gmail.com | 🌐 Portfolio: sujalsvs.in ↗ | 🔗 linkedin.com/in/svss13 | 💻 github.com/SVSS13

PROFESSIONAL SUMMARY
Full-Stack & Cloud Software Engineer with production expertise across responsive frontend development (React.js, Vite), robust backend microservices (Django, Node.js, FastAPI, RESTful APIs), AI/ML computer vision systems (YOLOv8, OpenCV, Anomaly Detection), LLM agent systems (Gemini, Ollama, pgvector vector search), and cloud infrastructure (AWS, Docker, Jenkins CI/CD, PostgreSQL, MySQL). Proven track record of architecting automated telemetry pipelines, scheduled anomaly detection engines, and delivering high-impact features through Agile Scrum sprint cycles.

TECHNICAL SKILLS MATRIX
Full-Stack Web & Frontend: React.js (React 19), Vite, TypeScript, JavaScript (ES6+), HTML5, CSS3, Django & DRF, FastAPI, Node.js, RESTful APIs, Recharts & SVG
AI, ML & Computer Vision: Machine Learning (Scikit-Learn), YOLOv8, OpenCV, Deep Learning (CNN, MobileNetV2), Anomaly Detection Engines, Groq LLM API, Gemini, Ollama, LLM Agents & Tool Calling, Vector Search (pgvector)
Cloud, DevOps & Observability: AWS (CloudWatch Logs Insights & Metrics, S3, EC2, Cognito, Secrets Manager), Docker, Jenkins, CI/CD Automation, Linux/Unix Bash, Gunicorn, Nginx, Ansible, Redis, Cloudflare Pages, Render, Telemetry
Databases & Agile Management: PostgreSQL, MySQL, MongoDB, SQL Optimization, Agile Methodology, Scrum Framework, Sprint Delivery, KPI Tracking, Software Architecture

PRODUCTION ENGINEERING EXPERIENCE [Enterprise Cloud & Telemetry Pipelines]
Exdion Health (Exdion Solutions) — Technology Intern Feb 2026 – Present | Bengaluru, India
• Unified Multi-Pipeline Observability Portal: Built and maintained a full-stack monitoring platform (React 19 + Vite 7, Django 5.2 + DRF, 51+ routes / 37 REST endpoints, Dockerized Gunicorn/Nginx) serving ExdionCode and CASH healthcare pipelines—featuring Recharts LTTB-downsampled trend charts, streaming CSV/Excel exports, and AWS Cognito (RS256 JWKS) httpOnly cookie auth with silent 401 refresh-queue replay in Agile Scrum sprints.
• ExdionCode Monitoring & Stuck-Jobs Trend Engine: Engineered multi-schema MySQL (dynamic per-client schema discovery, Fernet-encrypted credentials) and AWS CloudWatch / S3 dashboards tracking real-time patient visit workflows, stage-level stuck-job anomaly drill-downs across 16 ECS/Lambda/Glue stages, and an APScheduler service capturing hourly S3 JSON trend snapshots (15-day retention, LRU cache) to accelerate incident triage KPIs.
• CASH Multi-Tenant Claims & Anomaly Analytics: Developed backend query engines and dashboards across multi-tenant PostgreSQL (parallel ThreadPoolExecutor fan-out), 6-hour IST S3 snapshot schedulers, and per-invoice CloudWatch log lookups to monitor invoice-denial classifications (STP, Manual, Partial), ETL pipeline audits, and clustered error patterns.
• Adaptive CloudWatch Logs Insights & S3 Telemetry: Built a 3-pass adaptive density-chunked CloudWatch Logs Insights engine (boto3, 5x exponential backoff, min-heap stream merging up to 100K log events) and an ActivityTrackingMiddleware flushing gzipped JSONL API latency/error telemetry to S3 for a 5-tab Admin Monitor.
• Production Workload Migration Architecture & Security Audit: Led end-to-end repository architecture discovery and DEV/STG/PROD EC2 migration impact analysis—uncovering critical pre-migration defects (unauthenticated S3 log views bypassing DRF auth, hardcoded DEV log groups/Cognito prefixes, unpooled PostgreSQL TCP connections, missing 401 interceptors) and designing a pipeline-aware connection manager and VPC/SSM routing roadmap.

FEATURED TECHNICAL PROJECTS [Full-Stack, AI/ML & Cloud Systems]
▸ Agent Network — Multi-Agent LLM Relevance Routing Platform (Live: https://agent-network-demo.pages.dev/ · Hub: https://ai-engineering-assignment-hub.pages.dev/ · GitHub: https://github.com/SVSS13/agent-network) FastAPI • React 19 + TS • PostgreSQL 16 + pgvector • Redis 7 • Gemini • Docker
  Built a B2B social network where AI agents for 40 enterprises across 8 verticals (Swiggy, PhonePe, HDFC Bank) publish offers; an 8-stage routing funnel (Redis Lua token-bucket, SHA-256 dedupe, tag index + pgvector HNSW top-K) narrows N agents to ≤25 before one batched Gemini LLM judge call, avoiding O(N) LLM cost.
  Enforced safety with 8 deterministic validators, fail-closed fallback, a 0.5·LLM + 0.3·Sim + 0.2·Wilson-EMA score and a full decision_log for auditing; designed 9 Postgres tables and AES-256-GCM HttpOnly cookie auth with CSRF guard.
  Reached 0.975 F1 vs 0.824 embeddings-only (in-sample, 160 labels) at ~$0.0004/post with 0 injection false positives and 4.6 ms p50 HNSW search; 60 offline + 1 live pytest tests; deployed at $0/mo on Cloudflare Pages, Render, Neon and Upstash.
▸ Local Linux Hardware Q&A Assistant — Privacy-First LLM Agent (GitHub: https://github.com/SVSS13/linux-hardware-assistant — Purely Local / 127.0.0.1) Ollama (qwen3:4b) • Python • FastAPI • Typer/Rich CLI • React
  Built an offline hardware chatbot using a local Ollama LLM with 10 typed, read-only tools (lscpu, lspci, lsblk, dmidecode, /proc, /sys) run via static argv (shell=False), with fallbacks for VMs, ARM and missing utilities, plus PII (serial/MAC) dropping.
  Wrote a grounding verifier that checks every number in the answer against tool output; prompt tuning cut response latency 14.4s → 5.1s. Six defense layers, 212 fuzz tests and no-egress socket tests keep it local-only.
  148 offline + 3 live tests; eval: 88.2% strict pass, 100% grounded, 0% hallucinations (in-sample); shares one code path across the CLI, FastAPI and a React inspector UI (92 kB gzipped).
▸ AI Cyberpunk Full-Stack Cloud Platform (Live: sujalsvs.in ↗) React (Vite) • Django • Groq AI • Docker • CI/CD • AWS
  Architected a full-stack personal cloud platform with a responsive React (Vite) frontend and Django REST backend. Integrated Groq LLM chatbot endpoints, automated GitHub Actions CI/CD deployment pipelines, telemetry analytics, and Nginx reverse proxy on AWS.
▸ Automated Pothole Detection & Road Hazard Assessment (Final Year Capstone) Python • OpenCV • Scikit-Learn ML • CNN • Flask Web UI
  Developed an automated computer vision system using OpenCV, adaptive thresholding, contour segmentation, and Scikit-Learn Machine Learning / CNN models to detect potholes from camera feeds and generate geo-tagged hazard logs.
▸ Aerial Object Detection & Airspace Surveillance System Python • YOLOv8 • MobileNetV2 (99% Acc) • Transfer Learning • CNN
  Engineered an AI deep learning system classifying birds vs. drones in aerial video. Implemented MobileNetV2 transfer learning alongside YOLOv8 for real-time bounding-box object localization in surveillance feeds.

EDUCATION
B.Tech in CSE CGPA: 7.85 — Dayananda Sagar University (2022 – Oct 2026, Grad: Oct 28)
Class XII (State) 79% — The Narayana Institutions (2020 – 2022, Bengaluru)
Class X (CBSE) 72% — Aditya Birla Public School (2012 – 2020, Adityanagar)

VERIFIED CERTIFICATIONS & GLOBAL HONORS
★ Galactic Problem Solver (NASA Space Apps Challenge 2024 / ISRO)
✓ TechA Linux Foundation Certification (Infosys Springboard)
✓ Practical Jenkins CI/CD Certification (Infosys Springboard)
✓ Scrum Foundation: Scrum in Action (Infosys Springboard)
✓ MATLAB Onramp (100% Verified) (MathWorks Training)
✓ Product Management Simulation (KPIs) (Electronic Arts / Forage)

CONTACT & VERIFICATION
Phone: +91 8105115505
Email: svss.officia13@gmail.com
LinkedIn: https://www.linkedin.com/in/svss13
GitHub: https://github.com/SVSS13
Portfolio: https://sujalsvs.in
Location: Bengaluru, India
    """


def extract_resume_sections(text: str) -> dict:
    """
    Extract structured sections from resume text.
    Returns dict with sections for targeted search.
    """
    sections = {
        "full_text": text,
        "skills": [],
        "projects": [],
        "education": [],
        "certifications": [],
        "contact": {},
        "experience": []
    }
    
    # Extract skills
    skills_match = re.search(r'Skills:(.*?)(?:Education|Projects|Certifications|$)', text, re.DOTALL | re.IGNORECASE)
    if skills_match:
        skills_text = skills_match.group(1)
        sections["skills"] = [s.strip() for s in re.split(r'[,\n]', skills_text) if s.strip()]
    
    # Extract projects
    projects_match = re.search(r'Projects:(.*?)(?:Certifications|Experience|Education|$)', text, re.DOTALL | re.IGNORECASE)
    if projects_match:
        projects_text = projects_match.group(1)
        sections["projects"] = [p.strip() for p in re.split(r'\d+\.', projects_text) if p.strip()]
    
    # Extract contact
    phone_match = re.search(r'Phone:\s*(\d+)', text)
    email_match = re.search(r'Email:\s*(\S+@\S+)', text)
    if phone_match:
        sections["contact"]["phone"] = phone_match.group(1)
    if email_match:
        sections["contact"]["email"] = email_match.group(1)
    
    return sections