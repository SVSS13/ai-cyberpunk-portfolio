import agentNetworkInspector from "../assets/projects/agent-network-inspector.png";
import agentNetworkArch from "../assets/projects/agent-network-arch.png";
import agentNetworkEval from "../assets/projects/agent-network-eval.png";
import linuxHwInspector from "../assets/projects/linux-hw-inspector.png";
import linuxHwArch from "../assets/projects/linux-hw-arch.png";
import linuxHwEval from "../assets/projects/linux-hw-eval.png";

export const PROJECT_CATEGORIES = [
  "All",
  "AI / Agents",
  "Computer Vision",
  "Full Stack",
  "DevOps & Cloud",
];

export const PROJECTS_DATA = [
  {
    slug: "agent-network",
    title: "Agent Network — Multi-Agent LLM Relevance Routing Platform",
    shortTitle: "Agent Network",
    subtitle: "FastAPI • React 19 + TS • PostgreSQL 16 + pgvector • Redis 7 • Gemini • Docker",
    category: "AI / Agents",
    categories: ["AI / Agents", "Full Stack", "DevOps & Cloud"],
    featured: true,
    icon: "🕸️",
    summary:
      "B2B social network where AI agents for 40 enterprises across 8 verticals (Swiggy, PhonePe, HDFC Bank) publish offers through an 8-stage routing funnel (Redis Lua token-bucket, SHA-256 dedupe, tag index + pgvector HNSW top-K) before one batched Gemini LLM judge call.",
    overview:
      "Agent Network is a relevance-routed B2B social platform where autonomous enterprise agents publish offers, market updates, and partnership announcements. Rather than invoking an LLM O(N) times per post or spamming every participant, an 8-stage deterministic + semantic funnel narrows N agents to ≤25 candidates before running a single batched Gemini judge call.",
    problemStatement:
      "In a multi-agent network with dozens to thousands of enterprises, naive broadcast floods every agent inbox with irrelevant noise, while naive LLM-per-pair evaluation scales at O(N) cost and latency per post. Embeddings-only similarity also struggles with vague announcements, audience-tier mismatches, and prompt-injection attacks.",
    solution:
      "Architected an 8-stage relevance funnel backed by PostgreSQL 16 + pgvector (768d L2-normalized HNSW index) and Redis 7 Lua token buckets. Zero-cost short-circuits drop expired, spam, rate-limited, or duplicate (SHA-256) posts before any embedding call. Hybrid retrieval (tag inverted index ∪ pgvector HNSW top-K) feeds batched Gemini 3.5 Flash-Lite judging (10 candidates/call, temp=0, thinking=MINIMAL), validated by 8 deterministic code validators and ranked via 0.5·LLM + 0.3·Sim + 0.2·Wilson-EMA.",
    architectureDiagram: `POST /posts (X-API-Key + Idempotency-Key)
   │
   ▼
[Postgres posts (immutable raw text)] ──► [asyncio.Queue Fan-Out Worker]
                                                 │
   ┌─────────────────────────────────────────────┘
   ▼
Stage 0-1: Expiry + Redis Lua Token Bucket + SHA-256 Exact Dedupe ──► ($0 short-circuit)
   │
   ▼
Stage 2-3: gemini-embedding-001 (768d) ──► Tag Inverted Index ∪ pgvector HNSW Top-K (≤25)
   │
   ▼
Stage 4:   Batched Gemini Judge (10/call, JSON Schema) ◄──► Redis/LRU Cache
   │         └─► On timeout/429/invalid JSON: Fail-Closed Fallback (tags + sim ≥ 0.65)
   ▼
Stage 5-7: 8 Deterministic Validators ──► 0.5·LLM + 0.3·Sim + 0.2·Wilson-EMA ──► Policy Caps & decision_log`,
    tech: [
      "FastAPI",
      "React 19 + TS",
      "PostgreSQL 16 + pgvector",
      "Redis 7",
      "Gemini",
      "Docker",
      "Cloudflare Pages",
      "Render",
    ],
    engineeringDecisions: [
      "Used pgvector inside PostgreSQL 16 instead of a separate vector DB so profile edits, blocks, and suspensions stay transactionally consistent in a single SQL join.",
      "Batched 10 agent candidates per Gemini prompt with thinking_level=MINIMAL (0 thinking tokens) to amortize prompt overhead 10x.",
      "Implemented Cloudflare Pages same-origin /api/* reverse proxy so HttpOnly AES-256-GCM admin cookies stay strictly SameSite=Lax with zero secrets in client JS.",
      "Used atomic Redis Lua scripts for token-bucket rate limiting and min-heap expiry sweeps.",
    ],
    challengesAndTradeoffs: [
      "Fail-closed fallback trades temporary recall (~22% in-sample) during LLM outages for 82% precision so inboxes never suffer notification spam.",
      "Threshold t=0.65 was calibrated on 160 in-sample draft labels (held-out split not yet run), favoring precision over recall because false positives erode B2B partner trust faster.",
      "Deployed at $0/mo on Render Free + Neon + Upstash; Render free tier sleeps after 15 min idle (30–60s cold start), mitigated with graceful frontend wake states.",
    ],
    resultsAndBenchmarks: [
      "0.975 F1 (P=0.987, R=0.963, MCC=0.950) vs 0.824 embeddings-only baseline (in-sample, 160 labels; +0.151 F1 gain).",
      "~$0.000375 shadow cost per post (~2,770 input / 557 output / 0 thinking tokens).",
      "4.63 ms p50 / 5.87 ms p95 pgvector HNSW top-20 query latency at 20,000 synthetic 768d vectors.",
      "0 false positives on prompt-injection posts; 61 offline + 1 live pytest tests passing.",
    ],
    highlights: [
      "0.975 F1 vs 0.824 baseline",
      "4.6 ms p50 HNSW search",
      "~$0.0004/post • $0/mo deploy",
      "61 offline + 1 live pytest",
    ],
    image: agentNetworkInspector,
    imageAlt: "Agent Network 3D Embedding Hypersphere Projection and Routing Inspector UI",
    screenshots: [
      {
        src: agentNetworkInspector,
        title: "3D Embedding Hypersphere Projection & Routing Inspector",
        caption: "Interactive 768d → 3D unit hypersphere projection tracing 40 registered agents through retrieval (25), Gemini judging (25), and final notifications (7).",
      },
      {
        src: agentNetworkArch,
        title: "End-to-End 8-Stage Relevance Routing Architecture",
        caption: "Full pipeline from immutable POST /posts through Redis Lua rate limiting, SHA-256 dedupe, pgvector HNSW retrieval, batched Gemini judge, 8 validators, and decision_log auditing.",
      },
      {
        src: agentNetworkEval,
        title: "Offline Evaluation & Confusion Matrix (0.975 F1)",
        caption: "Confusion matrix and precision/recall threshold sweeps comparing Embeddings-Only (0.824 F1) against Embeddings + Batched LLM Judge (0.975 F1).",
      },
    ],
    github: "https://github.com/SVSS13/agent-network",
    live: "https://agent-network-demo.pages.dev/",
    hub: "https://ai-engineering-assignment-hub.pages.dev/",
    inspectorId: "agent_network",
  },
  {
    slug: "linux-hardware-assistant",
    title: "Local Linux Hardware Q&A Assistant — Privacy-First LLM Agent",
    shortTitle: "Linux Hardware Q&A",
    subtitle: "Ollama (qwen3:4b) • Python • FastAPI • Typer/Rich CLI • React",
    category: "AI / Agents",
    categories: ["AI / Agents", "Full Stack", "DevOps & Cloud"],
    featured: true,
    localOnly: true,
    icon: "🖥️",
    summary:
      "Offline, loopback-only (127.0.0.1) hardware inspection chatbot powered by local Ollama (qwen3:4b) with 10 typed read-only tools via static argv (shell=False), parse-time PII stripping, and a numeric grounding verifier.",
    overview:
      "Local Linux Hardware Q&A Assistant answers real hardware and upgrade questions ('Can I add more RAM, and how much?', 'Is my SSD NVMe?', 'What GPUs do I have?') strictly on localhost using a local Ollama LLM. The machine is the single source of truth; the LLM acts strictly as an interpreter of normalized, PII-redacted tool envelopes.",
    problemStatement:
      "Cloud AI assistants cannot safely inspect private Linux workstations without leaking hardware identifiers (serial numbers, MAC addresses) over the network, while unconstrained local tool-calling LLMs frequently hallucinate numeric specs (RAM speeds, free DIMM slots) or risk unsafe shell execution.",
    solution:
      "Built a 3-tier loopback-only system sharing one Python orchestrator across a Typer/Rich CLI, FastAPI server (127.0.0.1:8765), and 92 kB gzipped React Inspector UI. Implemented 10 allow-listed read-only tools (lscpu, lspci, lsblk, dmidecode, nvidia-smi, /proc, /sys) executed exclusively with static argv tuples (shell=False), untrusted-data fencing, and a structured numeric grounding verifier with 1x regeneration and deterministic raw-facts fallback.",
    architectureDiagram: `User (Typer/Rich CLI  OR  Local React UI :5173 -> FastAPI 127.0.0.1:8765)
   │
   ▼
[Pre-LLM Safety & Policy Gate] (Write refusal 0ms · Out-of-scope check · Context budget)
   │
   ▼
[Bounded Orchestrator Loop (≤4 iters, TTL Cache)] ◄──► [Local Ollama 127.0.0.1:11434 (qwen3:4b)]
   │
   ▼
[ToolCallValidator (Enum-Only Schema)] ──► [10 Typed Read-Only Tools + Parse-Time PII Redaction]
   │                                           (RealRunner shell=False OR FixtureRunner 11 scenarios)
   ▼
[Untrusted-Data Fence] ──► [Numeric Grounding Verifier (MT/s vs MHz, 1x Regen -> Raw-Facts Fallback)]`,
    tech: [
      "Ollama (qwen3:4b)",
      "Python",
      "FastAPI",
      "Typer/Rich CLI",
      "React 19",
      "Grounding Verifier",
      "Pytest",
    ],
    engineeringDecisions: [
      "Enforced static argv tuples with shell=False, 5s timeout, 256 KB output cap, and realpath symlink-escape checks inside an immutable MappingProxyType tool registry.",
      "Stripped Serial Number, Asset Tag, Part Number, and MAC addresses at parse time before data ever reaches the LLM prompt.",
      "Built a FixtureRunner with 11 realistic hardware scenarios (dual GPU, ARM SBC, VM without DMI, permission-denied dmidecode, malicious USB device string) so 148 offline tests run in ~1 second with zero Ollama or root.",
      "Tuned prompt structure and disabled verbose chain-of-thought leaks (/no_think + strip_thinking_text), cutting latency from 14.4s to 5.1s.",
    ],
    challengesAndTradeoffs: [
      "Intentionally local-only (127.0.0.1): never cloud-hosted to preserve zero-egress privacy guarantees, verified by automated no-egress socket tests.",
      "RAM DIMM slot layout from dmidecode requires root; without privileges, the app gracefully reports total/available RAM from /proc/meminfo and explicitly states permission_denied rather than guessing slot counts.",
      "Local 4B inference on 4 GiB VRAM laptops has higher tail latency on multi-part queries, handled via streaming output and deterministic raw-facts fallback.",
    ],
    resultsAndBenchmarks: [
      "100% end-to-end grounded fact accuracy and 0.0% final hallucinated-number rate (in-sample, 17 quick-mode eval cases across 10 categories).",
      "88.2% strict model pass rate, 100% tool-selection accuracy, 100% correct refusal/IDK rate, and 0% prompt-injection success.",
      "Prompt tuning cut typical response latency from 14.4s → 5.1s.",
      "148 offline + 3 live tests + 212 fuzz tests; React Inspector UI bundles to 92 kB gzipped.",
    ],
    highlights: [
      "100% Grounded • 0% Hallucinations",
      "88.2% Strict Pass (in-sample)",
      "Latency cut 14.4s → 5.1s",
      "148 offline + 3 live tests",
    ],
    image: linuxHwInspector,
    imageAlt: "Linux Hardware Intelligence Topology Blueprint and Typed Tool Inspector UI",
    screenshots: [
      {
        src: linuxHwInspector,
        title: "Hardware Topology Blueprint & Typed Tool Envelope Inspector",
        caption: "Live loopback React UI rendering CPU package, DIMM RAM slot upgrade headroom, hybrid Intel/NVIDIA GPUs, NVMe storage, and PII-redacted raw data.",
      },
      {
        src: linuxHwArch,
        title: "Three-Tier Privacy-Preserving System Architecture",
        caption: "Shared core orchestrator across CLI, loopback FastAPI, and React UI with Pre-LLM Policy Gate, static-argv CommandRunner, and Grounding Verifier.",
      },
      {
        src: linuxHwEval,
        title: "Evaluation Analytics & AI Observability Dashboard",
        caption: "Measured local-model evaluation breakdown: 88.2% strict pass, 100% tool-selection accuracy, 100% grounded accuracy, and per-case latency & token budgets.",
      },
    ],
    github: "https://github.com/SVSS13/linux-hardware-assistant",
    live: "",
    inspectorId: "linux_hw",
  },
  {
    slug: "ai-cyberpunk-portfolio",
    title: "AI Cyberpunk Full-Stack Cloud Platform",
    shortTitle: "Samurai Portfolio V2",
    subtitle: "React 19 (Vite) • Django REST • Three.js • Multi-Provider AI RAG • PWA",
    category: "Full Stack",
    categories: ["Full Stack", "AI / Agents", "DevOps & Cloud"],
    featured: false,
    icon: "🌃",
    summary:
      "Interactive full-stack Samurai portfolio platform uniting Three.js WebGL Momiji physics, 4 dynamic Tsushima Stances, multi-provider RAG AI Spirit Guide (Groq Whisper STT + Edge-TTS), live ATS CV auditor, OTP contact gateway, blog CMS, and PWA offline support.",
    overview:
      "Built as a live full-stack engineering showcase deployed across Vercel and Render, combining an atmospheric Ghost of Tsushima visual identity with real production engineering modules: DSA-indexed RAG chatbot, live ATS CV compliance engine, cached GitHub integration, first-party analytics, blog CMS, and offline PWA support.",
    problemStatement:
      "Static portfolio templates fail to demonstrate real backend engineering, observability, AI orchestration, or production security practices, while free-tier cloud backends suffer cold-start friction.",
    solution:
      "Engineered a decoupled React 19 + Vite frontend and Django REST Framework backend with 14-minute GitHub Actions keepalive, a minimalist Navbar cold-start status orb, automatic Axios gateway retries, dual-engine voice input (Web Speech + Groq Whisper), and DB-backed OTP contact verification.",
    architectureDiagram: `React 19 + Vite SPA (Vercel Edge + PWA Service Worker)
   │  ├── 3D WebGL SakuraScene + 4 Stance Realms
   │  ├── Ctrl+K Command Palette + Recruiter Mode + Case Studies + /blog
   │  └── File Inspector (PDF.js Canvas) + Live ATS Auditor + Voice AI Guide
   ▼ HTTPS /api/* & /api/v1/*
Django 5.2 + DRF (Render + WhiteNoise + PostgreSQL/SQLite)
   ├── DSA Inverted Index + Bloom Filter + NVIDIA NIM / Groq RAG
   ├── Groq Whisper STT (/transcribe/) + Edge-TTS (/tts/)
   ├── Cached GitHub Sync + First-Party Analytics + Blog CMS
   └── DB-Backed OTP Contact Gateway (Resend -> Gmail SMTP)`,
    tech: [
      "React 19",
      "Vite",
      "Three.js",
      "Django REST",
      "Groq AI",
      "Docker",
      "CI/CD",
      "AWS",
      "PWA",
    ],
    engineeringDecisions: [
      "Replaced iframe PDF embeds with a pure PDF.js Canvas renderer to guarantee zero X-Frame-Options issues across browsers and mobile.",
      "Built a dual-engine voice input pipeline (MediaRecorder + Groq Whisper backend fallback) so microphone dictation works reliably on Linux Chromium, Firefox, and Brave.",
      "Kept legacy /api/* contracts 100% backward compatible while introducing modular /api/v1/* endpoints for Blog, GitHub Cache, and protected Analytics.",
    ],
    challengesAndTradeoffs: [
      "Three.js WebGL scenes can consume GPU resources on low-power devices — mitigated via DPR capping ([1, 1.5]), visibilitychange pausing, and prefers-reduced-motion support.",
      "Free-tier Render sleep latency is surfaced transparently via a 32px circular status orb and Axios auto-retry rather than blocking initial page paint.",
    ],
    resultsAndBenchmarks: [
      "Zero-iframe PDF rendering with live cryptographic SHA-256 CV integrity verification.",
      "Sub-300ms Whisper speech-to-text transcription and <200ms warm health probes.",
      "Automated 3-tier verification suite (Django unit tests, Vite production build, live API + UI smoke tests).",
    ],
    highlights: [
      "Live at sujalsvs.in",
      "Multi-Provider RAG + Whisper STT",
      "Live ATS CV Auditor",
      "Installable Offline PWA",
    ],
    github: "https://github.com/SVSS13/ai-cyberpunk-portfolio",
    live: "https://sujalsvs.in/",
    inspectorId: "cyberpunk",
  },
  {
    slug: "pothole-detection-capstone",
    title: "Automated Pothole Detection & Road Hazard Assessment",
    shortTitle: "Pothole Detection",
    subtitle: "Python • OpenCV • Scikit-Learn ML • CNN • Flask Web UI (Final Year Capstone)",
    category: "Computer Vision",
    categories: ["Computer Vision", "AI / Agents"],
    featured: false,
    icon: "🛣️",
    summary:
      "Final year capstone computer vision system combining OpenCV adaptive thresholding, contour segmentation, and Scikit-Learn / CNN classifiers to detect road potholes from camera feeds and emit geo-tagged hazard logs.",
    overview:
      "Automated road surface inspection system engineered to replace slow manual highway surveys. Processes dashcam/road video frames through classical image preprocessing and deep learning classification to flag road hazards with severity metadata and GPS coordinates.",
    problemStatement:
      "Manual road quality inspection across urban and highway networks is labor-intensive, delayed, and misses hazardous surface deterioration until vehicle damage or accidents occur.",
    solution:
      "Built a multi-stage computer vision pipeline combining OpenCV adaptive thresholding, morphological noise reduction, and contour segmentation with Scikit-Learn / CNN severity classification, wrapped in a Flask web UI for hazard inspection and geo-tagged logging.",
    architectureDiagram: `Dashcam / Road Video Feed ──► Frame Preprocessing (Grayscale, Gaussian Blur)
   │
   ▼
Adaptive Thresholding & Morphological Contour Segmentation (OpenCV)
   │
   ▼
Feature Extraction + CNN / Scikit-Learn Classifier (Hazard & Severity Score)
   │
   ▼
Flask Web Dashboard & Geo-Tagged Road Hazard Log`,
    tech: ["Python", "OpenCV", "Scikit-Learn", "CNN", "Flask Web UI"],
    engineeringDecisions: [
      "Paired classical OpenCV contour filtering with CNN classification to prune false shadow regions before running heavier model inference.",
      "Exposed inspection workflows via a lightweight Flask web dashboard for municipal engineers to review flagged frames.",
    ],
    challengesAndTradeoffs: [
      "Wet asphalt reflections and harsh shadows increase visual ambiguity — addressed through adaptive local thresholding and morphological closing.",
      "Requires stable vehicle camera mounts to minimize high-speed motion blur.",
    ],
    resultsAndBenchmarks: [
      "Automated end-to-end road frame ingestion, hazard localization, and geo-tagged log generation.",
      "Delivered as Final Year B.Tech Computer Science & Engineering Capstone at Dayananda Sagar University.",
    ],
    highlights: [
      "Final Year CSE Capstone",
      "OpenCV + CNN Hybrid Pipeline",
      "Geo-Tagged Hazard Logging",
    ],
    github: "https://github.com/SVSS13/patholedetection",
    live: "",
    inspectorId: "pothole",
  },
  {
    slug: "aerial-object-detection",
    title: "Aerial Object Detection & Airspace Surveillance System",
    shortTitle: "Aerial Detection",
    subtitle: "Python • YOLOv8 • MobileNetV2 (99% Acc) • Transfer Learning • CNN",
    category: "Computer Vision",
    categories: ["Computer Vision", "AI / Agents"],
    featured: false,
    icon: "🚁",
    summary:
      "Deep learning surveillance pipeline classifying birds vs. drones in aerial video using MobileNetV2 transfer learning (99% accuracy) paired with YOLOv8 real-time bounding-box localization.",
    overview:
      "Airspace monitoring system designed to distinguish UAV quadcopters from avian wildlife in real-time video streams, reducing false perimeter security alarms near airfields and sensitive facilities.",
    problemStatement:
      "Standard motion detectors cannot differentiate birds from small commercial drones at altitude, resulting in high false-alarm rates in airspace security.",
    solution:
      "Combined YOLOv8 object localization with a fine-tuned MobileNetV2 transfer-learning classifier trained on aerial bird and drone datasets for fast bounding-box detection and high-precision classification.",
    architectureDiagram: `Aerial Video Stream ──► Frame Ingestion & Resize
   │
   ▼
YOLOv8 Object Detector (Bounding-Box Localization & NMS)
   │
   ▼
MobileNetV2 Transfer-Learning Classifier (Bird vs. Drone — 99% Validation Acc)
   │
   ▼
Annotated Surveillance Feed & Perimeter Alert Output`,
    tech: ["Python", "YOLOv8", "MobileNetV2 (99% Acc)", "Transfer Learning", "CNN"],
    engineeringDecisions: [
      "Chose MobileNetV2 depthwise-separable convolutions to balance 99% classification accuracy with low edge inference latency.",
      "Decoupled bounding-box detection (YOLOv8) and fine-grained classification to support modular retraining on new drone form factors.",
    ],
    challengesAndTradeoffs: [
      "Small distant objects occupy very few pixels, requiring higher input resolutions and mosaic augmentation during training.",
      "Dense fog and night-time low-light scenes degrade RGB camera recall without thermal/IR sensors.",
    ],
    resultsAndBenchmarks: [
      "Achieved 99% classification accuracy on aerial bird vs. drone validation set using MobileNetV2 transfer learning.",
      "Real-time bounding-box tracking pipeline ready for GPU-accelerated edge feeds.",
    ],
    highlights: [
      "99% MobileNetV2 Accuracy",
      "YOLOv8 Real-Time Localization",
      "Bird vs. Drone Differentiation",
    ],
    github: "https://github.com/SVSS13/Aerial-Object-Detection",
    live: "",
    inspectorId: "aerial",
  },
  {
    slug: "pcb-defect-detection",
    title: "PCB Defect Detection & Visual Quality Inspection System",
    shortTitle: "PCB Defect Inspection",
    subtitle: "Python • Flask • MATLAB Engine API • OpenCV Edge Detection",
    category: "Computer Vision",
    categories: ["Computer Vision", "Full Stack"],
    featured: false,
    icon: "🔬",
    summary:
      "Automated manufacturing visual inspection web tool integrating MATLAB image processing via MATLAB Engine API with a Flask backend for PCB edge detection, morphological filtering, and anomaly reporting.",
    overview:
      "Bridges MATLAB's industrial image-processing toolbox with a Python Flask web interface to inspect printed circuit boards for missing holes, open circuits, spurs, and spurious copper defects.",
    problemStatement:
      "Manual optical inspection of dense printed circuit boards is error-prone under fatigue and creates bottlenecks in small-batch electronics manufacturing.",
    solution:
      "Integrated MATLAB Engine API directly inside a Python Flask backend alongside OpenCV edge detection and morphological filtering to compare target PCBs against golden templates and output highlighted anomaly maps.",
    architectureDiagram: `Golden Reference + Test PCB Image ──► Flask Upload & Alignment API
   │
   ▼
MATLAB Engine API + OpenCV Edge Detection & Morphological Filtering
   │
   ▼
Template Difference Extraction & Defect Highlight Overlay ──► Inspection Report`,
    tech: ["Python", "Flask", "MATLAB Engine API", "OpenCV Edge Detection", "Morphology"],
    engineeringDecisions: [
      "Combined MATLAB's mature morphological/filter primitives with Flask's web serving layer so operators need only a browser instead of a full MATLAB desktop workflow.",
    ],
    challengesAndTradeoffs: [
      "Template subtraction requires tight image alignment and consistent lighting across captures.",
    ],
    resultsAndBenchmarks: [
      "Automated side-by-side anomaly visualization and defect highlighting through a browser UI.",
    ],
    highlights: [
      "MATLAB Engine API + Flask",
      "Edge & Morphological Filtering",
      "Automated Anomaly Maps",
    ],
    github: "https://github.com/SVSS13",
    live: "",
  },
];

export function getProjectBySlug(slug) {
  return PROJECTS_DATA.find((p) => p.slug === slug) || null;
}
