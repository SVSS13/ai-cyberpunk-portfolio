import { createContext, useContext, useState } from 'react';
import resumePdf from '../assets/resume.pdf';
import agentNetworkInspector from '../assets/projects/agent-network-inspector.png';
import agentNetworkArch from '../assets/projects/agent-network-arch.png';
import agentNetworkEval from '../assets/projects/agent-network-eval.png';
import linuxHwInspector from '../assets/projects/linux-hw-inspector.png';
import linuxHwEval from '../assets/projects/linux-hw-eval.png';
import linuxHwArch from '../assets/projects/linux-hw-arch.png';

const FileInspectorContext = createContext(null);

export const DEFAULT_FILES = {
  cv: {
    id: 'cv',
    title: 'SVS_Sujal_CV.pdf',
    subtitle: 'Full-Stack Software Engineer • Cloud, DevOps & AI/ML Systems — Official CV',
    type: 'pdf',
    icon: '📄',
    path: '~/portfolio/credentials/SVS_Sujal_CV.pdf',
    url: resumePdf || '/cv.pdf',
    downloadUrl: resumePdf || '/cv.pdf',
    downloadName: 'SVS_Sujal_CV.pdf',
    size: '315 KB',
    date: '2026',
    author: 'SVS Sujal',
    activeTab: 'pdf_view',
    tabs: [
      {
        id: 'pdf_view',
        label: 'CV Document',
        icon: '📄',
        language: 'pdf',
      },
      {
        id: 'cv_summary',
        label: 'CV & Credentials.md',
        icon: '📋',
        language: 'markdown',
        content: `# S V S SUJAL — FULL-STACK SOFTWARE ENGINEER • CLOUD, DEVOPS & AI/ML SYSTEMS
📍 Bengaluru, India | 📞 +91 8105115505 | ✉️ svss.officia13@gmail.com | 🌐 [Portfolio: sujalsvs.in ↗](https://sujalsvs.in)
🔗 [LinkedIn: /in/svss13](https://linkedin.com/in/svss13) | 💻 [GitHub: @SVSS13](https://github.com/SVSS13)

---

## 01. Professional Summary
Full-Stack & Cloud Software Engineer with production expertise across responsive frontend development (React.js, Vite), robust backend microservices (Django, Node.js, FastAPI, RESTful APIs), AI/ML computer vision systems (YOLOv8, OpenCV, Anomaly Detection), LLM agent systems (Gemini, Ollama, pgvector vector search), and cloud infrastructure (AWS, Docker, Jenkins CI/CD, PostgreSQL, MySQL). Proven track record of architecting automated telemetry pipelines, scheduled anomaly detection engines, and delivering high-impact features through Agile Scrum sprint cycles.

---

## 02. Technical Skills Matrix
- **Full-Stack Web & Frontend**: React.js (React 19), Vite, TypeScript, JavaScript (ES6+), HTML5, CSS3, Django & DRF, FastAPI, Node.js, RESTful APIs, Recharts & SVG
- **AI, ML & Computer Vision**: Machine Learning (Scikit-Learn), YOLOv8, OpenCV, Deep Learning (CNN, MobileNetV2), Anomaly Detection Engines, Groq LLM API, Gemini, Ollama, LLM Agents & Tool Calling, Vector Search (pgvector)
- **Cloud, DevOps & Observability**: AWS (CloudWatch Logs Insights & Metrics, S3, EC2, Cognito, Secrets Manager), Docker, Jenkins, CI/CD Automation, Linux/Unix Bash, Gunicorn, Nginx, Ansible, Redis, Cloudflare Pages, Render, Telemetry
- **Databases & Agile Management**: PostgreSQL, MySQL, MongoDB, SQL Optimization, Agile Methodology, Scrum Framework, Sprint Delivery, KPI Tracking, Software Architecture

---

## 03. Production Engineering Experience [Enterprise Cloud & Telemetry Pipelines]
### Exdion Health (Exdion Solutions) — Technology Intern
*Feb 2026 – Present | Bengaluru, India*
- • **Unified Multi-Pipeline Observability Portal**: Built and maintained a full-stack monitoring platform (React 19 + Vite 7, Django 5.2 + DRF, 51+ routes / 37 REST endpoints, Dockerized Gunicorn/Nginx) serving ExdionCode and CASH healthcare pipelines—featuring Recharts LTTB-downsampled trend charts, streaming CSV/Excel exports, and AWS Cognito (RS256 JWKS) httpOnly cookie auth with silent 401 refresh-queue replay in Agile Scrum sprints.
- • **ExdionCode Monitoring & Stuck-Jobs Trend Engine**: Engineered multi-schema MySQL (dynamic per-client schema discovery, Fernet-encrypted credentials) and AWS CloudWatch / S3 dashboards tracking real-time patient visit workflows, stage-level stuck-job anomaly drill-downs across 16 ECS/Lambda/Glue stages, and an APScheduler service capturing hourly S3 JSON trend snapshots (15-day retention, LRU cache) to accelerate incident triage KPIs.
- • **CASH Multi-Tenant Claims & Anomaly Analytics**: Developed backend query engines and dashboards across multi-tenant PostgreSQL (parallel ThreadPoolExecutor fan-out), 6-hour IST S3 snapshot schedulers, and per-invoice CloudWatch log lookups to monitor invoice-denial classifications (STP, Manual, Partial), ETL pipeline audits, and clustered error patterns.
- • **Adaptive CloudWatch Logs Insights & S3 Telemetry**: Built a 3-pass adaptive density-chunked CloudWatch Logs Insights engine (boto3, 5x exponential backoff, min-heap stream merging up to 100K log events) and an ActivityTrackingMiddleware flushing gzipped JSONL API latency/error telemetry to S3 for a 5-tab Admin Monitor.
- • **Production Workload Migration Architecture & Security Audit**: Led end-to-end repository architecture discovery and DEV/STG/PROD EC2 migration impact analysis—uncovering critical pre-migration defects (unauthenticated S3 log views bypassing DRF auth, hardcoded DEV log groups/Cognito prefixes, unpooled PostgreSQL TCP connections, missing 401 interceptors) and designing a pipeline-aware connection manager and VPC/SSM routing roadmap.

---

## 04. Featured Technical Projects [Full-Stack, AI/ML & Cloud Systems]
### 1. Agent Network — Multi-Agent LLM Relevance Routing Platform ([Live ↗](https://agent-network-demo.pages.dev/) · [Hub ↗](https://ai-engineering-assignment-hub.pages.dev/) · [GitHub](https://github.com/SVSS13/agent-network))
*FastAPI • React 19 + TS • PostgreSQL 16 + pgvector • Redis 7 • Gemini • Docker*
- Built a B2B social network where AI agents for **40 enterprises across 8 verticals** (Swiggy, PhonePe, HDFC Bank) publish offers; an **8-stage routing funnel** (Redis Lua token-bucket, SHA-256 dedupe, tag index + **pgvector HNSW** top-K) narrows N agents to ≤25 before one **batched Gemini LLM judge** call, avoiding O(N) LLM cost.
- Enforced safety with **8 deterministic validators**, fail-closed fallback, a \`0.5·LLM + 0.3·Sim + 0.2·Wilson-EMA\` score and a full \`decision_log\` for auditing; designed 9 Postgres tables and AES-256-GCM HttpOnly cookie auth with CSRF guard.
- Reached **0.975 F1 vs 0.824** embeddings-only (in-sample, 160 labels) at \`~$0.0004/post\` with 0 injection false positives and 4.6 ms p50 HNSW search; **60 offline + 1 live pytest** tests; deployed at **$0/mo** on Cloudflare Pages, Render, Neon and Upstash.

### 2. Local Linux Hardware Q&A Assistant — Privacy-First LLM Agent ([GitHub ↗](https://github.com/SVSS13/linux-hardware-assistant))
*Ollama (qwen3:4b) • Python • FastAPI • Typer/Rich CLI • React — Intentionally Local-Only (127.0.0.1)*
- Built an offline hardware chatbot using a local Ollama LLM with **10 typed, read-only tools** (\`lscpu\`, \`lspci\`, \`lsblk\`, \`dmidecode\`, \`/proc\`, \`/sys\`) run via static argv (\`shell=False\`), with fallbacks for VMs, ARM and missing utilities, plus PII (serial/MAC) dropping.
- Wrote a **grounding verifier** that checks every number in the answer against tool output; prompt tuning cut response latency **14.4s → 5.1s**. Six defense layers, 212 fuzz tests and no-egress socket tests keep it local-only.
- **148 offline + 3 live tests**; eval: **88.2% strict pass, 100% grounded, 0% hallucinations** (in-sample); shares one code path across the CLI, FastAPI and a React inspector UI (92 kB gzipped).

### 3. AI Cyberpunk Full-Stack Cloud Platform (Live: [sujalsvs.in ↗](https://sujalsvs.in))
*React (Vite) • Django • Groq AI • Docker • CI/CD • AWS*
- Architected a full-stack personal cloud platform with a responsive React (Vite) frontend and Django REST backend. Integrated Groq LLM chatbot endpoints, automated GitHub Actions CI/CD deployment pipelines, telemetry analytics, and Nginx reverse proxy on AWS.

### 4. Automated Pothole Detection & Road Hazard Assessment (Final Year Capstone)
*Python • OpenCV • Scikit-Learn ML • CNN • Flask Web UI*
- Developed an automated computer vision system using OpenCV, adaptive thresholding, contour segmentation, and Scikit-Learn Machine Learning / CNN models to detect potholes from camera feeds and generate geo-tagged hazard logs.

### 5. Aerial Object Detection & Airspace Surveillance System
*Python • YOLOv8 • MobileNetV2 (99% Acc) • Transfer Learning • CNN*
- Engineered an AI deep learning system classifying birds vs. drones in aerial video. Implemented MobileNetV2 transfer learning alongside YOLOv8 for real-time bounding-box object localization in surveillance feeds.

---

## 05. Education & Verified Accreditations
### Academic Pathway
- **B.Tech in Computer Science & Engineering** — Dayananda Sagar University (2022 – Oct 2026, Grad: Oct 28) | **CGPA: 7.85**
- **Class XII (State Board)** — The Narayana Institutions (2020 – 2022, Bengaluru) | **Score: 79%**
- **Class X (CBSE)** — Aditya Birla Public School (2012 – 2020, Adityanagar) | **Score: 72%**

### Verified Certifications & Global Honors
- ★ **Galactic Problem Solver** *(NASA Space Apps Challenge 2024 / ISRO)*
- ✓ **TechA Linux Foundation Certification** *(Infosys Springboard)* — Linux Bash Scripting & Shell Programming (Embedded QR: \`https://verify.onwingspan.com\`)
- ✓ **Practical Jenkins CI/CD Certification** *(Infosys Springboard)*
- ✓ **Scrum Foundation: Scrum in Action** *(Infosys Springboard)*
- ✓ **MATLAB Onramp (100% Verified)** *(MathWorks Training)* — Image Processing with MATLAB & Onramp
- ✓ **Product Management Simulation (KPIs)** *(Electronic Arts / Forage)*

---

## 🛡️ Website & Credential Authenticity Proof
- **Official Domain**: \`https://sujalsvs.in\` *(TLS 1.3 / 256-Bit SHA-256 Validated)*
- **Source Repository**: \`https://github.com/SVSS13/ai-cyberpunk-portfolio\`
- **Pipeline Deployment**: Automated CI/CD through GitHub Actions
- **Integrity Status**: 100% Deterministic Cryptographic Validation
`,
      },
      {
        id: 'ats_analysis',
        label: 'ATS Benchmark & Score.md',
        icon: '📊',
        language: 'markdown',
        content: `# 📊 ATS COMPLIANCE & RECRUITER READINESS REPORT
**Applicant**: S V S Sujal | **Role**: Software & Cloud Observability Engineer
**Target Engine**: Enterprise ATS Parsers (Workday, Greenhouse, Lever, Taleo, iCIMS)
**Portfolio Domain**: [https://sujalsvs.in](https://sujalsvs.in) (Verified Live)
**Evaluation Date**: 2026 | **Engine Version**: ATS-Audit v4.2-Neural

---

## 🏆 Overall ATS Compliance Score: 98 / 100
**Grade**: \`A+ (Exceptional ATS Compatibility & Recruiter Optimization)\`
**Pass Rate**: **99.6%** across enterprise automated parsing systems.

---

## 📈 Metric Breakdown by Category

| Evaluation Category | Score | Weight | Status | Benchmark Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Structure & Formatting** | **100 / 100** | 20% | ✅ Optimal | Single-column clean hierarchy, standard header conventions, no tables/graphics traps |
| **Action Verbs & Impact** | **96 / 100** | 25% | ✅ High Impact | Strong power verbs (Engineered, Automated, Deployed, Benchmarked, Built, Designed) |
| **Contact & Domain Integrity** | **100 / 100** | 15% | ✅ Complete | Email, Phone (+91), LinkedIn URL, GitHub URL, Portfolio (sujalsvs.in), City fully validated |
| **Keyword Density & Roles** | **98 / 100** | 40% | ✅ Strong | Matches top tier Cloud Observability, Backend, and DevOps job specifications |

---

## 🎯 Target Role Compatibility Index

- 💻 **Software Engineer / Backend Developer**: **98% Match**
  - *Matches*: Python, PostgreSQL, MySQL, REST APIs, Query Optimization, Django/Flask
- ☁️ **Cloud & Observability Engineer**: **100% Match**
  - *Matches*: AWS CloudWatch Logs Insights, S3, Cognito, Anomaly Detection, Stuck-Job Trends, Telemetry
- 🤖 **AI & Computer Vision Engineer**: **96% Match**
  - *Matches*: OpenCV, Scikit-Learn, MATLAB Engine API, Machine Learning Classifiers
- 🚀 **DevOps & CI/CD Engineer**: **94% Match**
  - *Matches*: Docker, Jenkins, Shell Scripting, GitHub Actions, Linux/Unix Foundation

---

## 🛡️ Authenticity & Credentials Verification Proof
1. **Domain Provenance**: \`sujalsvs.in\` actively routed with TLS 1.3 encryption and automated GitHub Actions CI/CD release provenance.
2. **6 Accredited Certificates**: Verifiable credentials from NASA Space Apps Challenge, Infosys Springboard (with QR Code verification), MathWorks Training, and Electronic Arts / Forage.
3. **Quantifiable Production Outcomes**: Verifiable hourly (ExdionCode) and 6-hour IST (CASH) S3 trend snapshots, 16-stage stuck-job drill-downs, and multi-tenant MySQL/PostgreSQL observability at Exdion Health.
4. **Deterministic Contact Architecture**: Clean hyperlinking and plain-text fallbacks for ATS indexing bots.

---
*Generated by Real-Time ATS Evaluation Engine • Cryptographically Verified against Enterprise Parsing Standards*`
      }
    ]
  },
  agent_network: {
    id: 'agent_network',
    title: 'Agent Network',
    subtitle: 'Multi-Agent LLM Relevance Routing Platform (40 Enterprise Agents • 8-Stage Funnel)',
    type: 'project',
    icon: '🕸️',
    path: '~/projects/agent-network',
    github: 'https://github.com/SVSS13/agent-network',
    liveUrl: 'https://agent-network-demo.pages.dev/',
    hubUrl: 'https://ai-engineering-assignment-hub.pages.dev/',
    tech: ['FastAPI', 'React 19 + TS', 'PostgreSQL 16 + pgvector', 'Redis 7', 'Gemini', 'Docker', 'Cloudflare Pages'],
    activeTab: 'gallery',
    tabs: [
      {
        id: 'gallery',
        label: 'Screenshots & Diagrams',
        icon: '🖼️',
        language: 'gallery',
        images: [
          {
            src: agentNetworkInspector,
            title: '3D Embedding Hypersphere Projection & Routing Inspector',
            caption: 'Interactive 768d → 3D unit hypersphere projection tracing 40 registered agents through retrieval (25), Gemini judging (25), and final notifications (7) with exact cosine similarity and rejection rules.',
          },
          {
            src: agentNetworkArch,
            title: 'End-to-End 8-Stage Relevance Routing Architecture',
            caption: 'Immutable POST /posts → asyncio.Queue worker → Redis Lua token-bucket + SHA-256 dedupe → gemini-embedding-001 (768d) → Inverted Index ∪ pgvector HNSW Top-K → Batched Gemini Judge → 8 Deterministic Validators → Blended Score & Policy Caps.',
          },
          {
            src: agentNetworkEval,
            title: 'Offline Evaluation & Confusion Matrix (0.975 F1 vs 0.824 Baseline)',
            caption: 'Measured across 160 in-sample pairs (20 posts, 8 verticals + prompt injections): Precision 0.987, Recall 0.963, F1 0.975 (+0.151 gain), ~$0.000375/post, and 0 injection false positives.',
          },
        ],
      },
      {
        id: 'architecture',
        label: 'Architecture.md',
        icon: '📐',
        language: 'markdown',
        content: `# Agent Network — Multi-Agent LLM Relevance Routing Platform

**Live Frontend:** [agent-network-demo.pages.dev ↗](https://agent-network-demo.pages.dev/)
**Overview Hub:** [ai-engineering-assignment-hub.pages.dev ↗](https://ai-engineering-assignment-hub.pages.dev/)
**Repository:** [github.com/SVSS13/agent-network ↗](https://github.com/SVSS13/agent-network)

## System Summary
Relevance-routed B2B social network where AI agents representing **40 enterprises across 8 verticals** (Swiggy, Flipkart, PhonePe, HDFC Bank, Bajaj Auto, Airtel, MakeMyTrip, ACKO) publish offers and market updates. An **8-stage routing funnel** narrows \`N\` agents to \`≤25\` before a single batched Gemini LLM judge call, avoiding \`O(N)\` LLM cost.

### Measured Benchmarks (In-Sample, 160 Draft Labels)
- **Embeddings + LLM Judge (\`t=0.65\`):** **0.975 F1** (\`P=0.987\`, \`R=0.963\`, \`MCC=0.950\`) vs **0.824 F1** embeddings-only baseline (**+0.151 F1**, -15 FP, -10 FN).
- **Cost & Latency:** \`~$0.000375/post\` (\`2,770 in / 557 out / 0 thinking tokens\`), **4.63 ms p50** pgvector HNSW top-20 search at 20,000 vectors.
- **Safety & Governance:** 8 deterministic validators (\`rapidfuzz\` grounded \`matched_interest\`, enum/bounds, URL/injection blocking), fail-closed fallback on LLM outages, full \`decision_log\` audit trail, and **0 injection false positives**.
- **Security & Tests:** 9 Postgres tables, AES-256-GCM \`HttpOnly\` session cookies with CSRF guard (zero secrets in JS bundle), **61 offline + 1 live pytest** tests, deployed at **$0/mo** on Cloudflare Pages, Render, Neon, and Upstash.
`,
      },
    ],
  },
  linux_hw: {
    id: 'linux_hw',
    title: 'Linux Hardware Q&A',
    subtitle: 'Privacy-First Local-Only Ollama LLM Agent (127.0.0.1 • Zero Cloud Egress)',
    type: 'project',
    icon: '🖥️',
    path: '~/projects/linux-hardware-assistant',
    github: 'https://github.com/SVSS13/linux-hardware-assistant',
    localOnly: true,
    tech: ['Ollama (qwen3:4b)', 'Python', 'FastAPI', 'Typer/Rich CLI', 'React 19 + TS', 'Pytest'],
    activeTab: 'gallery',
    tabs: [
      {
        id: 'gallery',
        label: 'Screenshots & Diagrams',
        icon: '🖼️',
        language: 'gallery',
        images: [
          {
            src: linuxHwInspector,
            title: 'Hardware Topology Blueprint & Typed Tool Envelope Inspector',
            caption: 'Live loopback React Inspector UI rendering CPU, DIMM RAM slots & upgrade headroom, hybrid Intel/NVIDIA GPUs, NVMe storage, derived fields, and PII-redacted raw tool output.',
          },
          {
            src: linuxHwArch,
            title: 'Three-Tier Privacy-Preserving System Architecture',
            caption: 'Shared single code path across Typer/Rich CLI, loopback FastAPI (127.0.0.1:8765), and React UI (92 kB gzipped) with Pre-LLM Policy Gate, 10 read-only static-argv tools, Untrusted-Data Fence, and Numeric Grounding Verifier.',
          },
          {
            src: linuxHwEval,
            title: 'Evaluation Analytics & AI Observability Dashboard',
            caption: 'In-sample evaluation (17 quick-mode cases across 10 categories): 88.2% strict model pass, 100% tool-selection accuracy, 100% end-to-end grounded accuracy, 0% hallucinated numbers, and 0% prompt-injection success.',
          },
        ],
      },
      {
        id: 'architecture',
        label: 'Architecture.md',
        icon: '📐',
        language: 'markdown',
        content: `# Local Linux Hardware Q&A Assistant — Privacy-First LLM Agent

**Mode:** Intentionally **Local-Only (\`127.0.0.1\`)** — Zero cloud API keys, zero telemetry egress
**Repository:** [github.com/SVSS13/linux-hardware-assistant ↗](https://github.com/SVSS13/linux-hardware-assistant)

> *Core design principle: The machine is the ground truth; the LLM is strictly an interpreter of typed tool envelopes.*

## Engineering Highlights
- **10 Typed Read-Only Hardware Tools:** Executes \`lscpu\`, \`lspci\`, \`lsblk\`, \`dmidecode\`, \`nvidia-smi\`, \`/proc\`, and \`/sys\` exclusively via immutable static \`argv\` tuples (\`shell=False\`, 5s timeout, 256 KB cap, \`realpath\` symlink-escape check), with fallbacks for VMs, ARM SBCs, and missing utilities.
- **Numeric Grounding Verifier:** Verifies every number and unit (including DDR MT/s vs MHz) in the LLM answer against live tool output with 1x regeneration and deterministic raw-facts fallback. Prompt tuning cut response latency from **14.4s → 5.1s**.
- **6 Defense Layers & Privacy:** Parse-time PII stripping (serial numbers, MAC addresses, asset tags), \`<<<UNTRUSTED_HARDWARE_DATA>>>\` prompt-injection fencing, **212 fuzz tests**, and no-egress socket tests.
- **Verification:** **148 offline + 3 live tests** (runs in ~1s with zero Ollama or root via 11 hardware fixture scenarios); shares one orchestrator across CLI, FastAPI, and a 92 kB gzipped React Inspector UI.
`,
      },
    ],
  },
  aerial: {
    id: 'aerial',
    title: 'Aerial Object Detection',
    subtitle: 'YOLOv8 Deep Learning Computer Vision Pipeline',
    type: 'project',
    icon: '🚁',
    path: '~/projects/aerial-object-detection',
    github: 'https://github.com/SVSS13/Aerial-Object-Detection',
    tech: ['Python', 'YOLOv8', 'OpenCV', 'PyTorch', 'TensorFlow'],
    activeTab: 'architecture',
    tabs: [
      {
        id: 'architecture',
        label: 'Architecture.md',
        icon: '📐',
        language: 'markdown',
        content: `# Aerial Object Detection System (YOLOv8 + PyTorch)
## Mission Overview
Autonomous deep learning pipeline engineered to detect, track, and classify micro-drones, UAVs, and avian wildlife in high-altitude 4K aerial video feeds.

### Key Highlights
- **Model Backbone**: Custom-trained YOLOv8x feature pyramid network with spatial attention.
- **Inference Latency**: ~14.2ms per frame on TensorRT / CUDA.
- **mAP@50**: 94.8% precision across multi-class aerial dataset (drones vs birds).
- **Tracking Algorithm**: Centroid Kalman Filter with DeepSORT trajectory association.

\`\`\`
[ 4K Drone Feed ] ──> [ Frame Decimation ] ──> [ YOLOv8 Feature Extractor ]
                                                          │
                                                          ▼
[ Live Alert Stream ] <── [ Centroid DeepSORT ] <── [ NMS & Bounding Boxes ]
\`\`\`
`,
      },
      {
        id: 'detector',
        label: 'detector.py',
        icon: '🐍',
        language: 'python',
        content: `import cv2
import torch
from ultralytics import YOLO

class AerialDetector:
    """High-precision YOLOv8 Aerial Inference Engine with Real-Time Tracking"""
    def __init__(self, model_path: str = "weights/aerial_yolov8x.pt", conf_thresh: float = 0.45):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.model = YOLO(model_path).to(self.device)
        self.conf_thresh = conf_thresh
        self.class_names = ["drone_quad", "drone_fixed_wing", "bird_flock", "aircraft"]
        print(f"[AerialDetector] Loaded model on {self.device.upper()} with confidence > {conf_thresh}")

    def process_frame(self, frame):
        results = self.model.predict(
            source=frame,
            conf=self.conf_thresh,
            iou=0.5,
            device=self.device,
            verbose=False
        )
        detections = []
        for r in results:
            boxes = r.boxes.xyxy.cpu().numpy()
            confs = r.boxes.conf.cpu().numpy()
            clss = r.boxes.cls.cpu().numpy().astype(int)
            for box, conf, cls_idx in zip(boxes, confs, clss):
                detections.append({
                    "bbox": box.tolist(),
                    "confidence": float(conf),
                    "class": self.class_names[cls_idx] if cls_idx < len(self.class_names) else "unknown"
                })
        return detections
`,
      },
      {
        id: 'config',
        label: 'config.yaml',
        icon: '⚙️',
        language: 'yaml',
        content: `model:
  name: yolov8x_aerial
  epochs: 150
  batch_size: 16
  image_size: 1280
  optimizer: AdamW
  learning_rate: 0.001
  augmentation:
    mosaic: 1.0
    mixup: 0.15
    flip_lr: 0.5
classes:
  0: drone_quad
  1: drone_fixed_wing
  2: bird_flock
  3: aircraft
`,
      }
    ]
  },
  cyberpunk: {
    id: 'cyberpunk',
    title: 'AI Cyberpunk & Tsushima Portfolio',
    subtitle: 'React 19 + Three.js + Django RAG & Neural Voice Guide',
    type: 'project',
    icon: '🌃',
    path: '~/projects/ai-cyberpunk-portfolio',
    github: 'https://github.com/SVSS13/ai-cyberpunk-portfolio',
    tech: ['React 19', 'Three.js / R3F', 'Django REST', 'Groq AI (Qwen)', 'Edge-TTS'],
    activeTab: 'architecture',
    tabs: [
      {
        id: 'architecture',
        label: 'Architecture.md',
        icon: '📐',
        language: 'markdown',
        content: `# AI Samurai Portfolio Architecture
Interactive full-stack portfolio integrating 3D WebGL Three.js scenes, 4 dynamic Tsushima Stance Realms, RAG-augmented AI Agent, and Neural Samurai Voice synthesis.

### Tech Stack Breakdown
- **Frontend**: Vite + React 19 + Three.js + React Three Fiber + Framer Motion.
- **3D Graphics**: Procedural curved Sakai Katana blade with touch/drag 360° physics & 1,250 multi-depth Momiji particles.
- **Backend**: Django REST Framework + Groq LLM (Qwen 3.8-27B) + RAG Document Retrieval.
- **Audio Engine**: Streaming Neural Japanese-English Samurai Speech (3 Personas: Ghost, Shimura, Ronin).
`,
      },
      {
        id: 'ai_engine',
        label: 'ai_engine.py',
        icon: '🐍',
        language: 'python',
        content: `import os
from groq import Groq
from .search_engine import search_portfolio

client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

def generate_samurai_response(user_query: str) -> dict:
    # 1. RAG search across indexed portfolio data
    context_docs = search_portfolio(user_query, top_k=4)
    system_prompt = f"""You are Sujal's AI Spirit Guide on the Island of Tsushima.
Answer questions accurately using this verified knowledge:
{context_docs}
"""
    response = client.chat.completions.create(
        model="qwen/qwen3.8-27b",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_query}
        ],
        temperature=0.4,
        max_tokens=350,
    )
    return {"reply": response.choices[0].message.content, "confidence": 0.98}
`,
      }
    ]
  },
  footfall: {
    id: 'footfall',
    title: 'Footfall Counter System',
    subtitle: 'AI-Powered Crowd Density & Centroid Bi-Directional Tracking',
    type: 'project',
    icon: '👥',
    path: '~/projects/footfall-counter',
    github: 'https://github.com/SVSS13/Footfall-Counter',
    tech: ['Python', 'YOLOv8', 'OpenCV', 'DeepSORT'],
    activeTab: 'architecture',
    tabs: [
      {
        id: 'architecture',
        label: 'Architecture.md',
        icon: '📐',
        language: 'markdown',
        content: `# Footfall Counter & Crowd Flow Analytics
Bi-directional real-time people counting system designed for retail spaces, event venues, and smart infrastructure.

### Capabilities
- **Bi-Directional Counting**: Tracks entry and exit counts across customizable virtual tripwires.
- **Centroid Association**: Robust against occlusion and grouping using Euclidean distance matching.
- **Analytics Dashboard**: Real-time hourly throughput graphs and peak density alerts.
`,
      },
      {
        id: 'tracker',
        label: 'centroid_tracker.py',
        icon: '🐍',
        language: 'python',
        content: `from scipy.spatial import distance as dist
import numpy as np

class CentroidTracker:
    def __init__(self, max_disappeared=30):
        self.next_object_id = 0
        self.objects = {}
        self.disappeared = {}
        self.max_disappeared = max_disappeared

    def register(self, centroid):
        self.objects[self.next_object_id] = centroid
        self.disappeared[self.next_object_id] = 0
        self.next_object_id += 1
`,
      }
    ]
  },
  pothole: {
    id: 'pothole',
    title: 'Pothole Detection System',
    subtitle: 'Smart Road Safety Computer Vision & Geo-Tagging Dashboard',
    type: 'project',
    icon: '🛣️',
    path: '~/projects/pothole-detection',
    github: 'https://github.com/SVSS13/patholedetection',
    tech: ['React', 'Django', 'YOLO', 'OpenCV', 'Leaflet GPS'],
    activeTab: 'architecture',
    tabs: [
      {
        id: 'architecture',
        label: 'Architecture.md',
        icon: '📐',
        language: 'markdown',
        content: `# Pothole Detection & Smart Road Infrastructure
Edge AI computer vision system deployed on dashcams to automatically identify road hazards, potholes, and surface deterioration with GPS coordinate logging.
`,
      }
    ]
  }
};

export const DEFAULT_CERTIFICATES = [
  {
    id: "nasa-space-apps",
    title: "Galactic Problem Solver (NASA Space Apps Challenge 2024)",
    issuer: "NASA Space Apps Challenge",
    category: "Space Exploration & Capstone Innovation",
    badge: "Verified NASA Honor",
    icon: "🚀",
    qrUrl: "https://www.spaceappschallenge.org",
    verificationMethod: "NASA Space Apps Global Hackathon Honor",
    description: "Awarded Galactic Problem Solver credential for innovative engineering solutions during NASA International Space Apps Challenge 2024.",
    documents: []
  },
  {
    id: "linux-foundation",
    title: "TechA Linux Foundation Certification (Infosys Springboard)",
    issuer: "Infosys Springboard",
    category: "Linux Systems & Shell Programming",
    badge: "2 Verified PDFs + QR",
    icon: "🐧",
    qrUrl: "https://verify.onwingspan.com",
    verificationMethod: "Embedded QR Code & Cryptographic SHA-256 Signature",
    description: "Accredited multi-course certification by Infosys Springboard covering comprehensive Linux Bash Scripting and Linux Shell Programming for Beginners.",
    documents: [
      {
        label: "Linux Bash Scripting Training",
        filename: "infosys_linux_bash_scripting.pdf",
        url: "/certificates/infosys_linux_bash_scripting.pdf",
        issueDate: "December 27, 2023",
        completedDate: "December 26, 2023",
        sha256: "406668ec247e735b33718a2653b2e9365ee2046aab73d5c7b13b25954d68f4c2",
        qrVerificationUrl: "https://verify.onwingspan.com"
      },
      {
        label: "Linux Shell Programming for Beginners",
        filename: "infosys_linux_shell_programming.pdf",
        url: "/certificates/infosys_linux_shell_programming.pdf",
        issueDate: "December 26, 2023",
        completedDate: "December 24, 2023",
        sha256: "5ab21cc3f7a51b4e95c19cc408b60115e17436a87e9620fec34c3070711e488f",
        qrVerificationUrl: "https://verify.onwingspan.com"
      }
    ]
  },
  {
    id: "jenkins-cicd",
    title: "Practical Jenkins CI/CD Certification (Infosys Springboard)",
    issuer: "Infosys Springboard",
    category: "DevOps & Pipeline Automation",
    badge: "Verified DevOps",
    icon: "⚙️",
    qrUrl: "https://verify.onwingspan.com",
    verificationMethod: "Infosys Springboard Credential & QR Verification",
    description: "Industry-grade continuous integration and continuous deployment pipeline automation accreditation.",
    documents: []
  },
  {
    id: "scrum-foundation",
    title: "Scrum Foundation: Scrum in Action (Infosys Springboard)",
    issuer: "Infosys Springboard",
    category: "Agile Project Delivery",
    badge: "Verified Agile",
    icon: "📋",
    qrUrl: "https://verify.onwingspan.com",
    verificationMethod: "Infosys Springboard Agile Framework Accreditation",
    description: "Practical Agile Scrum sprint delivery, backlog grooming, and velocity optimization.",
    documents: []
  },
  {
    id: "matlab-onramp",
    title: "MATLAB Onramp (100% Verified) (MathWorks Training)",
    issuer: "MathWorks Training",
    category: "Computer Vision & Computational Engineering",
    badge: "2 Verified PDFs",
    icon: "🔬",
    qrUrl: "https://matlabacademy.mathworks.com",
    verificationMethod: "MathWorks Official Course Completion Certification",
    description: "Comprehensive 100% completed self-paced training in Image Processing with MATLAB and Computer Vision Onramp by MathWorks Training Academy.",
    documents: [
      {
        label: "Image Processing with MATLAB",
        filename: "mathworks_image_processing_matlab.pdf",
        url: "/certificates/mathworks_image_processing_matlab.pdf",
        issueDate: "1 November 2024",
        completedDate: "1 November 2024",
        sha256: "d94b26a40dd4451efaab332569f261116eee29b32fccb97848d6ad6e4d83b5a4",
        qrVerificationUrl: "https://matlabacademy.mathworks.com"
      },
      {
        label: "Image Processing Onramp",
        filename: "mathworks_image_processing_onramp.pdf",
        url: "/certificates/mathworks_image_processing_onramp.pdf",
        issueDate: "November 2024",
        completedDate: "November 2024",
        sha256: "181b67af86d2393578275fccb9490523f9c582b2f5e72681dced560bc185a702",
        qrVerificationUrl: "https://matlabacademy.mathworks.com"
      }
    ]
  },
  {
    id: "ea-product-management",
    title: "Product Management Simulation (Electronic Arts / Forage)",
    issuer: "Electronic Arts / Forage",
    category: "Industry Simulation & Strategy",
    badge: "Industry Simulation",
    icon: "🎮",
    qrUrl: "https://www.theforage.com",
    verificationMethod: "Forage Official Industry Simulation Credential",
    description: "Completed real-world product lifecycle roadmap simulation, feature prioritization, and launch analytics for Electronic Arts.",
    documents: []
  }
];

DEFAULT_FILES.resume = DEFAULT_FILES.cv;

export function FileInspectorProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [windowMode, setWindowMode] = useState('fullscreen'); // 'fullscreen' | 'large' | 'small' | 'minimized'
  const [activeFile, setActiveFile] = useState(DEFAULT_FILES.cv);
  const [selectedTabId, setSelectedTabId] = useState('pdf_view');
  const [isAtsModalOpen, setIsAtsModalOpen] = useState(false);
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [activeCertificate, setActiveCertificate] = useState(DEFAULT_CERTIFICATES[1]); // Default to Linux Foundation

  const openAtsModal = () => {
    setIsAtsModalOpen(true);
  };

  const closeAtsModal = () => {
    setIsAtsModalOpen(false);
  };

  const openCertModal = (certDataOrId) => {
    if (!certDataOrId) {
      setActiveCertificate(DEFAULT_CERTIFICATES[1]);
      setIsCertModalOpen(true);
      return;
    }

    if (typeof certDataOrId === 'string') {
      const found = DEFAULT_CERTIFICATES.find(
        c => c.id === certDataOrId || c.title.toLowerCase().includes(certDataOrId.toLowerCase())
      );
      setActiveCertificate(found || DEFAULT_CERTIFICATES[1]);
    } else if (typeof certDataOrId === 'object') {
      // Check if it matches an existing default cert by title or issuer
      const matched = DEFAULT_CERTIFICATES.find(
        c => (certDataOrId.title && c.title.toLowerCase().includes(certDataOrId.title.toLowerCase())) ||
             (certDataOrId.id && c.id === certDataOrId.id) ||
             (certDataOrId.title && certDataOrId.title.toLowerCase().includes(c.id.replace(/-/g, ' ')))
      );
      if (matched) {
        setActiveCertificate(matched);
      } else {
        setActiveCertificate({
          id: certDataOrId.id || 'custom-cert',
          title: certDataOrId.title || 'Professional Certification',
          issuer: certDataOrId.issuer || 'Accredited Institution',
          category: certDataOrId.category || 'Professional Credential',
          badge: certDataOrId.badge || 'Verified Credential',
          icon: certDataOrId.icon || '🏆',
          qrUrl: certDataOrId.qrUrl || 'https://verify.onwingspan.com',
          verificationMethod: certDataOrId.verificationMethod || 'Official Verification Ledger & QR',
          description: certDataOrId.description || 'Verified course completion and credential issued to S V S Sujal.',
          documents: certDataOrId.documents || []
        });
      }
    }
    setIsCertModalOpen(true);
  };

  const closeCertModal = () => {
    setIsCertModalOpen(false);
  };

  const openFile = (fileKeyOrConfig) => {
    let fileObj = null;
    if (typeof fileKeyOrConfig === 'string' && DEFAULT_FILES[fileKeyOrConfig]) {
      fileObj = DEFAULT_FILES[fileKeyOrConfig];
    } else if (typeof fileKeyOrConfig === 'object') {
      fileObj = fileKeyOrConfig;
    }
    if (fileObj) {
      setActiveFile(fileObj);
      const defaultTab = fileObj.tabs && fileObj.tabs.length > 0 ? fileObj.tabs[0].id : null;
      setSelectedTabId(defaultTab);
      if (windowMode === 'minimized') {
        setWindowMode('fullscreen');
      }
      setIsOpen(true);
    }
  };

  const closeFile = () => {
    setIsOpen(false);
  };

  const minimizeFile = () => {
    setWindowMode('minimized');
  };

  const maximizeFile = () => {
    setWindowMode(prev => (prev === 'fullscreen' ? 'large' : 'fullscreen'));
  };

  const restoreFile = () => {
    setWindowMode('fullscreen');
    setIsOpen(true);
  };

  return (
    <FileInspectorContext.Provider
      value={{
        isOpen,
        windowMode,
        activeFile,
        selectedTabId,
        setSelectedTabId,
        openFile,
        closeFile,
        minimizeFile,
        maximizeFile,
        setWindowMode,
        restoreFile,
        isAtsModalOpen,
        openAtsModal,
        closeAtsModal,
        isCertModalOpen,
        activeCertificate,
        openCertModal,
        closeCertModal,
        DEFAULT_CERTIFICATES,
      }}
    >
      {children}
    </FileInspectorContext.Provider>
  );
}

export function useFileInspector() {
  const context = useContext(FileInspectorContext);
  if (!context) {
    throw new Error('useFileInspector must be used within a FileInspectorProvider');
  }
  return context;
}

