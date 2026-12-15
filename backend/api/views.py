"""
Portfolio API Views
===================
Production API endpoints for projects, GitHub integration, AI Spirit Guide,
OTP-authenticated contact gateway, visitor analytics, and Neural Samurai TTS.
"""

import io
import re
import asyncio
import logging
from django.http import HttpResponse
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import (
    Project,
    Visitor,
    ResumeDownload,
    ChatSession,
    ChatMessage,
    BlogPost,
    AnalyticsEvent,
    ContactSubmission,
)
from .serializers import (
    ProjectSerializer,
    VisitorSerializer,
    BlogPostSerializer,
    AnalyticsEventSerializer,
)
from .github import get_github_repos, get_github_dashboard
from .ai_engine import generate_ai_response, initialize_agent, send_email_action
from .email_verifier import verify_email_address
from .email_utils import send_contact_email
from .otp_service import request_email_otp, verify_otp_and_forward_message
from .ats_engine import calculate_ats_score

logger = logging.getLogger(__name__)

# Initialize AI agent on first import (server startup)
try:
    initialize_agent()
except Exception as init_err:
    logger.warning("AI Agent initialization warning: %s", init_err)


# =========================
# HEALTH / HOME
# =========================
@api_view(['GET'])
def home(request):
    """Health check and service status."""
    return Response({
        "message": "Backend Running",
        "status": "online",
        "service": "Sujal's Tsushima Portfolio API",
        "agent": "DSA-Optimized Agent v2.0"
    })


# =========================
# PROJECTS
# =========================
DEFAULT_PROJECTS = [
    {
        "id": 1,
        "title": "Agent Network — Multi-Agent LLM Relevance Routing Platform",
        "description": "B2B social network where AI agents for 40 enterprises across 8 verticals publish offers through an 8-stage routing funnel (Redis Lua token-bucket, SHA-256 dedupe, tag index + pgvector HNSW top-K, batched Gemini judge) with 8 deterministic safety validators, 0.975 F1 vs 0.824 baseline at ~$0.0004/post, and 4.6 ms p50 HNSW search.",
        "tech": "FastAPI, React 19 + TS, PostgreSQL 16 + pgvector, Redis 7, Gemini, Docker",
        "github": "https://github.com/SVSS13/agent-network",
        "demo": "https://agent-network-demo.pages.dev/",
        "category": "LLM / Agents",
    },
    {
        "id": 2,
        "title": "Local Linux Hardware Q&A Assistant — Privacy-First LLM Agent",
        "description": "Offline, loopback-only (127.0.0.1) hardware chatbot using local Ollama (qwen3:4b) with 10 typed read-only tools (lscpu, lspci, lsblk, dmidecode, /proc, /sys) via static argv (shell=False), parse-time PII stripping, numeric grounding verifier (100% grounded, 0% hallucinations, 88.2% strict pass), 212 fuzz tests, and 148 offline + 3 live tests.",
        "tech": "Ollama (qwen3:4b), Python, FastAPI, Typer/Rich CLI, React",
        "github": "https://github.com/SVSS13/linux-hardware-assistant",
        "demo": "",
        "category": "LLM / Agents",
    },
    {
        "id": 3,
        "title": "AI Cyberpunk Full-Stack Cloud Platform",
        "description": "Full-stack personal cloud platform with React (Vite) frontend, Django REST backend, Groq LLM chatbot endpoints, automated GitHub Actions CI/CD deployment pipelines, telemetry analytics, and Nginx reverse proxy on AWS.",
        "tech": "React (Vite), Django, Groq AI, Docker, CI/CD, AWS",
        "github": "https://github.com/SVSS13/ai-cyberpunk-portfolio",
        "demo": "https://sujalsvs.in/",
        "category": "Fullstack",
    },
    {
        "id": 4,
        "title": "Automated Pothole Detection & Road Hazard Assessment",
        "description": "Automated computer vision system using OpenCV, adaptive thresholding, contour segmentation, and Scikit-Learn ML / CNN models to detect potholes from camera feeds and generate geo-tagged hazard logs.",
        "tech": "Python, OpenCV, Scikit-Learn ML, CNN, Flask Web UI",
        "github": "https://github.com/SVSS13/patholedetection",
        "demo": "",
        "category": "AI / Vision",
    },
    {
        "id": 5,
        "title": "Aerial Object Detection & Airspace Surveillance System",
        "description": "AI deep learning system classifying birds vs. drones in aerial video using MobileNetV2 transfer learning (99% accuracy) alongside YOLOv8 for real-time bounding-box localization.",
        "tech": "Python, YOLOv8, MobileNetV2 (99% Acc), Transfer Learning, CNN",
        "github": "https://github.com/SVSS13/Aerial-Object-Detection",
        "demo": "",
        "category": "AI / Vision",
    },
]


@api_view(['GET'])
def projects(request):
    """Retrieve all featured engineering projects."""
    data = Project.objects.all().order_by('-created_at')
    if not data.exists():
        return Response(DEFAULT_PROJECTS)
    serializer = ProjectSerializer(data, many=True)
    return Response(serializer.data)


# =========================
# GITHUB INTEGRATION
# =========================
@api_view(['GET'])
def github_repos(request):
    """Fetch live public repositories for SVSS13."""
    repos = get_github_repos("SVSS13")
    return Response(repos)


# =========================
# AI CHATBOT (SPIRIT GUIDE)
# =========================
@api_view(['POST'])
def chatbot(request):
    """
    Handles visitor queries via multi-provider agentic AI with real-time web grounding.
    """
    message = request.data.get("message", "").strip()
    session_id = request.META.get("REMOTE_ADDR", "default")

    if not message:
        return Response({
            "reply": "Greetings, traveler. Ask me anything about Sujal's skills, battle experience, projects, or code repositories."
        })

    try:
        result = generate_ai_response(message, session_id)
    except Exception as err:
        logger.error("Chatbot generation error: %s", err)
        return Response({
            "reply": "I am Sujal's AI Spirit Guide. Feel free to explore his projects, review verified skills, or send a transmission via the contact form!",
            "confidence": 0.8,
            "sources": ["portfolio_static"],
            "tools_used": ["fallback"],
            "intent": "general"
        })

    # Check if visitor requested direct email contact with email provided
    msg_lower = message.lower()
    wants_contact = any(word in msg_lower for word in ["email", "send", "contact", "reach", "hire", "message"])
    email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', message)
    visitor_email = email_match.group(0) if email_match else None

    if wants_contact and visitor_email and visitor_email.lower() != "svss.officia13@gmail.com":
        try:
            email_result = send_email_action(visitor_email, message)
            if email_result.get("success"):
                result["answer"] += f"\n\n✅ {email_result['message']}"
                result.setdefault("tools_used", []).append("send_email")
            else:
                result["answer"] += "\n\n⚠️ Could not deliver transmission. You can reach Sujal directly at svss.officia13@gmail.com."
        except Exception as email_err:
            logger.error("Chatbot email action error: %s", email_err)

    return Response({
        "reply": result.get("answer", ""),
        "confidence": result.get("confidence", 0.95),
        "sources": result.get("sources", []),
        "links": result.get("links", []),
        "tools_used": result.get("tools_used", []),
        "intent": result.get("intent", "general")
    })


# =========================
# CONTACT & OTP GATEWAY
# =========================
@api_view(['POST'])
def contact_send_otp(request):
    """
    Validates recipient email and dispatches a 6-digit Shinobi Jutsu OTP.
    """
    name = request.data.get("name", "").strip()
    email = request.data.get("email", "").strip()

    if not name:
        return Response({"error": "Name is required."}, status=400)
    if not email:
        return Response({"error": "Email address is required."}, status=400)

    res = request_email_otp(name, email)
    if len(res) == 3:
        success, msg, meta = res
    else:
        success, msg = res
        meta = {}

    if not success:
        payload = {"error": msg}
        if meta.get("cooldown_remaining"):
            payload["cooldown_remaining"] = meta["cooldown_remaining"]
        return Response(payload, status=429 if meta.get("cooldown_remaining") else 400)

    return Response({
        "success": True,
        "message": msg,
        "expires_in": meta.get("expires_in", 600),
        "cooldown_remaining": meta.get("cooldown_remaining", 60),
        "delivery_status": meta.get("delivery_status", "sent"),
    })


@api_view(['POST'])
def contact_verify_and_send(request):
    """
    Validates 6-digit OTP and delivers message to Sujal's primary terminal.
    """
    name = request.data.get("name", "").strip()
    email = request.data.get("email", "").strip()
    message = request.data.get("message", "").strip()
    otp = request.data.get("otp", "").strip()

    if not name:
        return Response({"error": "Name is required."}, status=400)
    if not email:
        return Response({"error": "Email address is required."}, status=400)
    if not message:
        return Response({"error": "Message is required."}, status=400)
    if not otp:
        return Response({"error": "6-digit verification code is required."}, status=400)

    success, msg = verify_otp_and_forward_message(name, email, message, otp)
    if not success:
        return Response({"error": msg}, status=400)

    try:
        AnalyticsEvent.objects.create(
            event_type="contact_submit",
            path="/#contact",
            target="otp_verified",
            referrer="internal",
            device_category="desktop",
        )
    except Exception:
        pass

    return Response({"success": True, "verified": True, "message": msg})


@api_view(['POST'])
def contact(request):
    """Unified contact entry point (supports direct verification handshake or OTP delivery)."""
    name = request.data.get("name", "").strip()
    email = request.data.get("email", "").strip()
    message = request.data.get("message", "").strip()
    otp = request.data.get("otp", "").strip()

    if not name:
        return Response({"error": "Name is required."}, status=400)
    if not email:
        return Response({"error": "Email address is required."}, status=400)
    if not message and not otp:
        return Response({"error": "Message is required."}, status=400)

    # 1. OTP Verification Flow
    if otp:
        success, msg = verify_otp_and_forward_message(name, email, message, otp)
        if not success:
            return Response({"error": msg}, status=400)
        return Response({"success": True, "verified": True, "message": msg})

    # 2. Direct Transmission Flow (Fallback / Direct API)
    try:
        is_valid, err_msg, suggestion = verify_email_address(email)
        if not is_valid:
            return Response({"error": err_msg, "suggestion": suggestion}, status=400)

        send_contact_email(name, email, message)
        return Response({
            "success": "Message sent successfully! Thank you for reaching out.",
            "verified": True
        })
    except Exception as err:
        logger.error("Contact submission error: %s", err)
        return Response({"error": "Failed to deliver message."}, status=500)


# =========================
# VISITOR & RESUME METRICS
# =========================
@api_view(['POST'])
def track_visitor(request):
    """Track unique visitor telemetry."""
    ip = request.META.get('REMOTE_ADDR')
    Visitor.objects.create(ip_address=ip)
    return Response({"tracked": True})


@api_view(['POST'])
def resume_download(request):
    """Track verified resume PDF downloads."""
    ResumeDownload.objects.create()
    return Response({"downloaded": True})


@api_view(['GET', 'POST'])
def resume_ats_score(request):
    """
    Real-Time AI Resume ATS Score & Compliance Analyzer.
    Evaluates current active CV, cryptographic integrity, and optional job descriptions against enterprise ATS benchmarks.
    """
    try:
        custom_text = request.data.get("resume_text", None) if request.method == "POST" else None
        job_description = request.data.get("job_description", None) if request.method == "POST" else None
        data = calculate_ats_score(resume_text=custom_text, job_description=job_description)
        return Response(data)
    except Exception as err:
        logger.error("ATS calculation error: %s", err)
        return Response({"error": "Failed to compute ATS score."}, status=500)


@api_view(['GET'])
def analytics(request):
    """Portfolio engagement metrics and visitor summary."""
    try:
        latest_visitors = Visitor.objects.order_by('-visited_at')[:5]
        visitor_serializer = VisitorSerializer(latest_visitors, many=True)

        return Response({
            "total_projects": Project.objects.count(),
            "total_visitors": Visitor.objects.count(),
            "total_resume_downloads": ResumeDownload.objects.count(),
            "total_chat_sessions": ChatSession.objects.count(),
            "total_chat_messages": ChatMessage.objects.count(),
            "latest_visitors": visitor_serializer.data,
        })
    except Exception as err:
        logger.error("Analytics retrieval error: %s", err)
        return Response({"error": "Failed to load analytics."}, status=500)


# =========================
# SAMURAI TEXT-TO-SPEECH (TTS)
# =========================
SAMURAI_PERSONAS = {
    'ronin': {
        'voice': 'en-GB-RyanNeural',
        'pitch': '-15Hz',
        'rate': '-6%',
    },
}


async def _generate_edge_audio(text: str, persona: str = 'ronin') -> bytes:
    """Generate audio via Microsoft Neural Edge-TTS."""
    import edge_tts
    cfg = SAMURAI_PERSONAS.get(persona, SAMURAI_PERSONAS['ronin'])
    communicate = edge_tts.Communicate(
        text=text,
        voice=cfg['voice'],
        pitch=cfg['pitch'],
        rate=cfg['rate'],
    )
    buf = io.BytesIO()
    async for chunk in communicate.stream():
        if chunk['type'] == 'audio':
            buf.write(chunk['data'])
    buf.seek(0)
    return buf.read()


@api_view(['GET', 'POST'])
def tts_voice(request):
    """Neural text-to-speech audio stream for Samurai Spirit Guide."""
    text = request.data.get("text") if request.method == 'POST' else request.GET.get("text", "")
    persona = request.data.get("persona") if request.method == 'POST' else request.GET.get("persona", "ronin")

    if not text:
        text = "I am the spirit of the blade. Standing ready on the fields of Tsushima."

    clean_text = re.sub(r'[*_#`\[\]()<>]', '', text).strip()
    if not clean_text:
        clean_text = "I am listening."
    if len(clean_text) > 400:
        clean_text = clean_text[:400] + "..."

    # 1. Primary: Microsoft Neural Edge-TTS
    try:
        audio_bytes = asyncio.run(_generate_edge_audio(clean_text, persona))
        if audio_bytes and len(audio_bytes) > 500:
            return HttpResponse(audio_bytes, content_type="audio/mpeg")
    except Exception as edge_err:
        logger.warning("Edge-TTS fallback engaged: %s", edge_err)

    # 2. Fallback: Google TTS
    try:
        from gtts import gTTS
        tts = gTTS(text=clean_text, lang='en', tld='co.jp')
        buf = io.BytesIO()
        tts.write_to_fp(buf)
        buf.seek(0)
        return HttpResponse(buf.read(), content_type="audio/mpeg")
    except Exception as gtts_err:
        logger.error("TTS voice generation error: %s", gtts_err)
        return HttpResponse("Audio generation error", status=500)


# =========================
# AUDIO / VOICE TRANSCRIPTION (WHISPER)
# =========================
@api_view(['POST'])
def transcribe_audio(request):
    """
    Neural speech-to-text transcription endpoint powered by Groq Whisper (whisper-large-v3-turbo).
    Provides bulletproof fallback for browsers without Web Speech API or encountering network speech errors.
    """
    audio_file = request.FILES.get('audio') or request.FILES.get('file')
    if not audio_file:
        return Response({"error": "No audio file provided.", "status": "error"}, status=400)

    import os
    from django.conf import settings
    groq_api_key = getattr(settings, 'GROQ_API_KEY', os.getenv('GROQ_API_KEY'))
    if not groq_api_key:
        return Response({"error": "Speech transcription service is currently not configured.", "status": "error"}, status=503)

    try:
        from groq import Groq
        client = Groq(api_key=groq_api_key)

        file_bytes = audio_file.read()
        if len(file_bytes) < 100:
            return Response({"error": "Audio recording too short or empty.", "status": "error"}, status=400)

        file_name = audio_file.name or 'recording.webm'
        if '.' not in file_name:
            file_name = f"{file_name}.webm"

        audio_buffer = io.BytesIO(file_bytes)
        audio_buffer.name = file_name

        transcription = client.audio.transcriptions.create(
            file=audio_buffer,
            model="whisper-large-v3-turbo",
            response_format="json",
            temperature=0.0
        )

        transcript = transcription.text.strip()
        return Response({
            "status": "success",
            "text": transcript,
            "transcript": transcript
        })
    except Exception as err:
        logger.error("Audio transcription error: %s", err)
        return Response({"error": f"Failed to transcribe audio: {str(err)}", "status": "error"}, status=500)


# =========================================================
# PORTFOLIO V2 — VERSIONED MODULAR ENDPOINTS (/api/v1/*)
# =========================================================

DEFAULT_BLOG_POSTS = [
    {
        "slug": "building-8-stage-multi-agent-llm-relevance-router",
        "title": "Building an 8-Stage Multi-Agent LLM Relevance Router with pgvector & Gemini",
        "excerpt": "How I avoided O(N) LLM costs across 40 enterprise agents using Redis Lua token buckets, SHA-256 dedupe, pgvector HNSW retrieval, batched Gemini judging, and 8 deterministic safety validators — reaching 0.975 F1 at ~$0.0004/post.",
        "content": "## Architecture\nAn 8-stage routing funnel narrows 40 enterprise agents to <=25 via tag index UNION pgvector HNSW before one batched Gemini LLM judge call.\n\n## Results\nReached 0.975 F1 vs 0.824 embeddings-only baseline (in-sample, 160 labels) at ~$0.000375/post and 4.63 ms p50 HNSW query latency.",
        "category": "AI / LLM Systems",
        "tags": ["FastAPI", "PostgreSQL", "pgvector", "Gemini", "Redis"],
        "reading_time_minutes": 7,
        "featured": True,
        "published": True,
        "related_project_slug": "agent-network",
        "seo_description": "8-stage multi-agent LLM relevance routing with pgvector HNSW and Gemini.",
        "published_at": "2026-12-13",
    },
    {
        "slug": "grounding-local-ollama-linux-hardware-agent",
        "title": "Grounding a Local-Only Ollama Hardware Agent with Zero Hallucinations",
        "excerpt": "Designing a privacy-first Linux hardware Q&A assistant on 127.0.0.1 using static-argv read-only tools (shell=False), parse-time PII redaction, and a numeric grounding verifier.",
        "content": "## Core Principle\nThe machine is ground truth; the LLM is strictly an interpreter of typed tool envelopes.\n\n## Measured Evaluation\n88.2% strict pass, 100% grounded accuracy, 0% hallucinations (in-sample) with 148 offline + 3 live tests and 212 fuzz tests.",
        "category": "Local AI & Safety",
        "tags": ["Ollama", "Python", "Linux", "FastAPI", "Security"],
        "reading_time_minutes": 6,
        "featured": True,
        "published": True,
        "related_project_slug": "linux-hardware-assistant",
        "seo_description": "Privacy-first local Linux hardware Q&A chatbot powered by Ollama qwen3:4b.",
        "published_at": "2026-12-14",
    },
    {
        "slug": "cloud-observability-anomaly-detection-aws-cloudwatch",
        "title": "Production Pipeline Observability: 10-Minute Anomaly Detection with AWS CloudWatch & SQL",
        "excerpt": "Lessons from engineering automated healthcare batch-job telemetry dashboards, scheduled stall detectors, and stuck-job trend diagnostics combining MySQL, PostgreSQL, and AWS CloudWatch Logs.",
        "content": "## Correlating SQL State & CloudWatch Logs\nScheduled 10-minute checks compare relational pipeline status against CloudWatch heartbeats to proactively detect silent stalls.",
        "category": "Cloud & Observability",
        "tags": ["AWS CloudWatch", "MySQL", "PostgreSQL", "Observability"],
        "reading_time_minutes": 5,
        "featured": False,
        "published": True,
        "related_project_slug": "ai-cyberpunk-portfolio",
        "seo_description": "Automated batch pipeline anomaly detection with AWS CloudWatch and SQL.",
        "published_at": "2026-11-28",
    },
]


@api_view(['GET'])
def v1_blog_list(request):
    """List published engineering blog posts with optional category and search query filters."""
    category = (request.GET.get("category") or "").strip()
    query = (request.GET.get("q") or "").strip().lower()

    qs = BlogPost.objects.filter(published=True)
    if qs.exists():
        if category and category.lower() != "all":
            qs = qs.filter(category__iexact=category)
        posts = BlogPostSerializer(qs, many=True).data
    else:
        posts = list(DEFAULT_BLOG_POSTS)
        if category and category.lower() != "all":
            posts = [p for p in posts if p["category"].lower() == category.lower()]

    if query:
        posts = [
            p for p in posts
            if query in f"{p.get('title', '')} {p.get('excerpt', '')} {' '.join(p.get('tags') or [])}".lower()
        ]

    return Response(posts)


@api_view(['GET'])
def v1_blog_detail(request, slug):
    """Retrieve a single published engineering blog post by slug."""
    post = BlogPost.objects.filter(slug=slug, published=True).first()
    if post:
        return Response(BlogPostSerializer(post).data)

    for fallback in DEFAULT_BLOG_POSTS:
        if fallback["slug"] == slug:
            return Response(fallback)

    return Response({"error": "Article not found."}, status=404)


@api_view(['GET'])
def v1_github_dashboard(request):
    """Cached GitHub integration endpoint (6h TTL) with repos, languages, and recent activity."""
    force = request.GET.get("refresh") == "1" and bool(request.user and request.user.is_staff)
    data = get_github_dashboard(force_sync=force)
    return Response(data)


@api_view(['POST'])
def v1_analytics_event(request):
    """
    Privacy-conscious first-party analytics ingestion.
    Hashes IP with SECRET_KEY salt (never stores raw IP PII in AnalyticsEvent).
    """
    import hashlib
    from django.conf import settings

    serializer = AnalyticsEventSerializer(data=request.data)
    if not serializer.is_valid():
        return Response({"error": "Invalid analytics payload.", "details": serializer.errors}, status=400)

    raw_ip = request.META.get("HTTP_X_FORWARDED_FOR", request.META.get("REMOTE_ADDR", ""))
    ip_part = raw_ip.split(",")[0].strip() if raw_ip else "anon"
    salt = getattr(settings, "SECRET_KEY", "portfolio-salt") or "portfolio-salt"
    visitor_hash = hashlib.sha256(f"{salt}:{ip_part}".encode("utf-8")).hexdigest()[:24]

    serializer.save(visitor_hash=visitor_hash)
    return Response({"recorded": True}, status=201)


def _is_analytics_admin(request) -> bool:
    import hmac
    from django.conf import settings

    if getattr(request, "user", None) and request.user.is_authenticated and request.user.is_staff:
        return True

    configured_key = (getattr(settings, "ANALYTICS_ADMIN_KEY", "") or "").strip()
    provided_key = (
        request.headers.get("X-Analytics-Key")
        or request.GET.get("key")
        or ""
    ).strip()

    if configured_key and provided_key:
        return hmac.compare_digest(configured_key, provided_key)

    return False


@api_view(['GET'])
def v1_analytics_dashboard(request):
    """
    Protected admin analytics dashboard aggregating:
    - Daily & monthly visits
    - Popular pages & popular projects
    - CV downloads & contact conversions
    - Referral sources & device categories
    """
    if not _is_analytics_admin(request):
        return Response(
            {"error": "Admin authentication required. Provide X-Analytics-Key or sign in as Django staff."},
            status=403,
        )

    from datetime import timedelta
    from django.utils import timezone
    from django.db.models import Count
    from django.db.models.functions import TruncDate

    now = timezone.now()
    last_30d = now - timedelta(days=30)
    last_14d = now - timedelta(days=14)

    events_30d = AnalyticsEvent.objects.filter(created_at__gte=last_30d)
    total_page_views = events_30d.filter(event_type="page_view").count() + Visitor.objects.filter(visited_at__gte=last_30d).count()
    total_project_views = events_30d.filter(event_type="project_view").count()
    total_blog_views = events_30d.filter(event_type="blog_view").count()
    total_cv_downloads = events_30d.filter(event_type="cv_download").count() + ResumeDownload.objects.filter(downloaded_at__gte=last_30d).count()
    total_contact_clicks = events_30d.filter(event_type="contact_click").count()
    total_contact_submits = events_30d.filter(event_type="contact_submit").count() + ContactSubmission.objects.filter(created_at__gte=last_30d).count()
    total_github_clicks = events_30d.filter(event_type="github_click").count()

    daily_qs = (
        AnalyticsEvent.objects.filter(created_at__gte=last_14d, event_type="page_view")
        .annotate(day=TruncDate("created_at"))
        .values("day")
        .annotate(count=Count("id"))
        .order_by("day")
    )
    daily_visits = [{"date": str(row["day"]), "visits": row["count"]} for row in daily_qs]

    popular_pages = list(
        events_30d.filter(event_type="page_view")
        .values("path")
        .annotate(count=Count("id"))
        .order_by("-count")[:8]
    )
    popular_projects = list(
        events_30d.filter(event_type="project_view")
        .exclude(target="")
        .values("target")
        .annotate(count=Count("id"))
        .order_by("-count")[:8]
    )
    referrals = list(
        events_30d.values("referrer")
        .annotate(count=Count("id"))
        .order_by("-count")[:8]
    )
    devices = list(
        events_30d.values("device_category")
        .annotate(count=Count("id"))
        .order_by("-count")
    )

    conversion_rate = round((total_contact_submits / max(1, total_page_views)) * 100, 2)

    return Response({
        "period": "last_30_days",
        "summary": {
            "total_visits": total_page_views,
            "unique_visitors_30d": events_30d.exclude(visitor_hash="").values("visitor_hash").distinct().count(),
            "project_views": total_project_views,
            "blog_views": total_blog_views,
            "cv_downloads": total_cv_downloads,
            "contact_clicks": total_contact_clicks,
            "contact_submissions": total_contact_submits,
            "github_clicks": total_github_clicks,
            "contact_conversion_pct": conversion_rate,
        },
        "daily_visits": daily_visits,
        "popular_pages": popular_pages,
        "popular_projects": popular_projects,
        "referrals": referrals,
        "devices": devices,
    })


# =========================
# PROTECTED VIEW-ONLY ACADEMIC CREDENTIALS
# =========================
_ACADEMIC_VIEW_RATE_LIMIT = {}
_ACADEMIC_VIEW_MAX_PER_MIN = 20


def _academic_rate_limited(client_ip: str) -> bool:
    import time
    now = time.time()
    window = [t for t in _ACADEMIC_VIEW_RATE_LIMIT.get(client_ip, []) if now - t < 60]
    if len(window) >= _ACADEMIC_VIEW_MAX_PER_MIN:
        _ACADEMIC_VIEW_RATE_LIMIT[client_ip] = window
        return True
    window.append(now)
    _ACADEMIC_VIEW_RATE_LIMIT[client_ip] = window
    return False


@api_view(['GET'])
def academic_credentials_status(request):
    """Return availability status and public metadata for academic credentials."""
    from .academic_credentials import get_academic_documents_status

    response = Response({"documents": get_academic_documents_status()})
    response["Cache-Control"] = "no-store, private"
    return response


@api_view(['POST'])
def academic_credential_view(request, slug):
    """
    Return a server-watermarked, view-only canvas payload for an academic
    marksheet or degree certificate loaded strictly from private runtime secrets.
    """
    from .academic_credentials import ACADEMIC_DOCUMENTS, get_watermarked_academic_document

    client_ip = (
        request.META.get('HTTP_X_FORWARDED_FOR', '').split(',')[0].strip()
        or request.META.get('REMOTE_ADDR', 'unknown')
    )
    if _academic_rate_limited(client_ip):
        return Response(
            {"error": "Too many document view requests. Please wait a minute and try again."},
            status=429,
        )

    if slug not in ACADEMIC_DOCUMENTS:
        return Response({"error": "Document not found."}, status=404)

    try:
        ua = request.META.get("HTTP_USER_AGENT", "")[:80]
        payload = get_watermarked_academic_document(slug, viewer_fingerprint=f"{client_ip}:{ua}")
        if not payload:
            meta = ACADEMIC_DOCUMENTS[slug]
            return Response(
                {
                    "error": "Document not yet published.",
                    "available": False,
                    "coming_soon_note": meta["coming_soon_note"],
                },
                status=404,
            )

        response = Response(payload)
        response["Cache-Control"] = "no-store, no-cache, must-revalidate, private, max-age=0"
        response["Pragma"] = "no-cache"
        response["Expires"] = "0"
        response["X-Robots-Tag"] = "noindex, nofollow, noarchive"
        response["Content-Disposition"] = "inline"
        response["X-Content-Type-Options"] = "nosniff"
        return response
    except Exception as err:
        logger.error("Protected academic credential render error (%s): %s", slug, err)
        return Response({"error": "Unable to render protected document right now."}, status=500)



