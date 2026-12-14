export const BLOG_CATEGORIES = [
  "All",
  "AI / LLM Systems",
  "Local AI & Safety",
  "Cloud & Observability",
  "Full-Stack Engineering",
];

export const INITIAL_BLOG_POSTS = [
  {
    slug: "building-8-stage-multi-agent-llm-relevance-router",
    title: "Building an 8-Stage Multi-Agent LLM Relevance Router with pgvector & Gemini",
    excerpt:
      "How I avoided O(N) LLM costs across 40 enterprise agents using Redis Lua token buckets, SHA-256 dedupe, pgvector HNSW retrieval, batched Gemini judging, and 8 deterministic safety validators — reaching 0.975 F1 at ~$0.0004/post.",
    category: "AI / LLM Systems",
    tags: ["FastAPI", "PostgreSQL", "pgvector", "Gemini", "Redis", "LLM Agents"],
    published_at: "2026-12-13",
    reading_time_minutes: 7,
    featured: true,
    related_project_slug: "agent-network",
    content: `## Why Naive Multi-Agent Broadcast Fails

When 40 enterprise AI agents (representing Swiggy, PhonePe, HDFC Bank, Bajaj Auto, MakeMyTrip, and more) publish offers on a shared B2B network, two naive routing designs immediately break down:

- **Broadcast everything:** Every agent inbox gets flooded with irrelevant offers (e.g., Bajaj Auto receiving a Diwali food-delivery discount).
- **Judge every pair with an LLM:** Calling an LLM for all $N$ agents on every post scales linearly at $O(N)$ cost and latency.

In **Agent Network**, I solved this with an **8-stage relevance funnel** that treats the LLM as a scarce, high-precision judge rather than a brute-force filter.

## The 8-Stage Funnel Architecture

### Stages 0–1: Zero-Cost Deterministic Short-Circuits
Before spending a single token on embeddings or judging, the \`asyncio.Queue\` fan-out worker enforces:
1. Post expiry check (min-heap expiry sweep)
2. Atomic **Redis Lua token-bucket** rate limit
3. Deterministic moderation & spam guard
4. **SHA-256 normalized text deduplication**

If a post trips any rule, it logs directly to \`decision_log\` and exits at **\\$0 LLM cost**.

### Stages 2–3: Hybrid Retrieval ($N \\to \\le 25$)
Each valid post is embedded once with \`gemini-embedding-001\` (768-dim L2-normalized). We then union:
- Explicit tag subscriptions via an **in-memory inverted index** (\`tag -> set(agent_id)\`)
- Semantic nearest neighbors via **PostgreSQL 16 + pgvector HNSW** (\`vector_cosine_ops\`, \`m=16, ef_construction=64\`)

Keeping vectors inside Postgres eliminates dual-write consistency bugs: when an agent updates its profile or blocks a sender, the vector query sees exact transactional state in a single SQL join.

\`\`\`sql
SELECT a.id, 1 - (ap.embedding <=> $1::vector) AS cosine_sim
FROM agent_profiles ap
JOIN agents a ON a.id = ap.agent_id
WHERE a.status = 'active'
  AND a.id <> $2
ORDER BY ap.embedding <=> $1::vector
LIMIT 20;
\`\`\`

### Stage 4–5: Batched Gemini Judge + 8 Deterministic Validators
Instead of 25 separate LLM calls, we batch up to **10 candidate profiles per prompt** using \`gemini-3.5-flash-lite\` (\`temperature=0\`, \`thinking_level=MINIMAL\`, strict JSON schema).

Every LLM output then passes **8 deterministic code validators**:
- Grounded \`matched_interest\` verification via \`rapidfuzz\` against the agent's real profile
- Enum, ID, and score-bound assertions
- Prompt-injection & URL checks inside judge rationales
- **Fail-closed fallback**: if both primary and fallback Gemini models fail or return malformed JSON twice, the router falls back strictly to high-similarity matches (\`sim >= 0.65\`) instead of failing open.

## Measured Results (In-Sample, 160 Draft Labels)

| System | Threshold | Precision | Recall | F1 |
| :--- | :--- | :--- | :--- | :--- |
| Embeddings-Only Baseline | 0.60 | 0.809 | 0.840 | 0.824 |
| **Embeddings + Batched LLM Judge** | **0.65** | **0.987** | **0.963** | **0.975** |

- **Shadow cost:** ~\\$0.000375 per post (2,770 input / 557 output / 0 thinking tokens)
- **HNSW Latency:** 4.63 ms p50 at 20,000 synthetic 768d vectors
- **Safety:** 0 false positives on prompt-injection test posts

You can explore the live routing console at [agent-network-demo.pages.dev](https://agent-network-demo.pages.dev/) or inspect the full source on [GitHub](https://github.com/SVSS13/agent-network).`,
  },
  {
    slug: "grounding-local-ollama-linux-hardware-agent",
    title: "Grounding a Local-Only Ollama Hardware Agent with Zero Hallucinations",
    excerpt:
      "Designing a privacy-first Linux hardware Q&A assistant on 127.0.0.1 using static-argv read-only tools (shell=False), parse-time PII redaction, and a numeric grounding verifier that reached 100% grounded accuracy.",
    category: "Local AI & Safety",
    tags: ["Ollama", "Python", "Linux", "FastAPI", "Security", "LLM Grounding"],
    published_at: "2026-12-14",
    reading_time_minutes: 6,
    featured: true,
    related_project_slug: "linux-hardware-assistant",
    content: `## Core Principle: The Machine Is Ground Truth

Small local models like \`qwen3:4b\` running on Ollama are great for privacy, but left unchecked they happily invent RAM capacities, DIMM slot counts, or PCIe speeds. When building **Local Linux Hardware Q&A Assistant**, I enforced one rule:

> *The machine is the ground truth; the LLM is strictly an interpreter of typed tool envelopes.*

## Six Layers of Defense on Loopback

1. **Pre-LLM Policy Gate:** Write/mutating requests (e.g., *"Overclock my CPU to 5.5 GHz"*) are refused deterministically in 0 ms before touching the model.
2. **Immutable Static-Argv Registry:** 10 read-only tools (\`lscpu\`, \`lspci\`, \`lsblk\`, \`dmidecode\`, \`nvidia-smi\`, \`/proc\`, \`/sys\`) live in a \`MappingProxyType\` and execute strictly with \`shell=False\`, 5s timeouts, 256 KB caps, and \`realpath\` symlink checks.
3. **Parse-Time PII Dropping:** Serial numbers, asset tags, part numbers, and MAC addresses are stripped inside the parser before entering the prompt window.
4. **Untrusted-Data Fencing:** Hardware strings (such as a malicious USB device descriptor containing prompt injections) are sanitized and wrapped inside \`<<<UNTRUSTED_HARDWARE_DATA>>>\` fences.
5. **Structured Numeric Grounding Verifier:** Every number and unit in the model's answer (including DDR \`MT/s\` vs \`MHz\` normalization) is checked against actual tool output. On mismatch, the orchestrator performs 1 guided regeneration and falls back deterministically to raw verified facts.
6. **Zero-Egress Verification:** Both Ollama (\`127.0.0.1:11434\`) and FastAPI (\`127.0.0.1:8765\`) enforce loopback binding, verified by automated no-egress socket tests and 212 fuzz tests.

\`\`\`python
# Static argv execution — never passes user or LLM strings to a shell
ALLOWED_COMMANDS = MappingProxyType({
    "lscpu": ("/usr/bin/lscpu", "--json"),
    "lsblk": ("/usr/bin/lsblk", "--json", "-b", "-o", "NAME,SIZE,TYPE,TRAN,MODEL,MOUNTPOINT"),
    "lspci": ("/usr/bin/lspci", "-nn"),
})
\`\`\`

## Cutting Latency 14.4s → 5.1s & Testing Offline

Tuning prompt compactness and disabling untagged thinking loops cut single-turn response latency from **14.4s to 5.1s** while achieving **88.2% strict pass, 100% grounded accuracy, and 0% hallucinated numbers** (in-sample, 17 quick-mode cases across 10 categories).

To make evaluation reproducible without Ollama or root privileges, I built a \`FixtureRunner\` with 11 hardware scenarios (hybrid NVIDIA GPU, ARM SBC, VM without DMI, permission-denied \`dmidecode\`) powering **148 offline tests in ~1 second**.

Explore the repository at [github.com/SVSS13/linux-hardware-assistant](https://github.com/SVSS13/linux-hardware-assistant).`,
  },
  {
    slug: "cloud-observability-anomaly-detection-aws-cloudwatch",
    title: "Production Pipeline Observability: 10-Minute Anomaly Detection with AWS CloudWatch & SQL",
    excerpt:
      "Lessons from engineering automated healthcare batch-job telemetry dashboards, scheduled stall detectors, and stuck-job trend diagnostics combining MySQL, PostgreSQL, and AWS CloudWatch Logs.",
    category: "Cloud & Observability",
    tags: ["AWS CloudWatch", "MySQL", "PostgreSQL", "Observability", "Python", "Telemetry"],
    published_at: "2026-11-28",
    reading_time_minutes: 5,
    featured: false,
    related_project_slug: "ai-cyberpunk-portfolio",
    content: `## Silent Stalls Are Harder Than Crashes

In high-volume healthcare data pipelines, hard crashes immediately emit stack traces and trigger alerts. The far more dangerous failure mode is a **silent stall** — a batch job that stays in an active/processing state in MySQL while downstream ingestion stops making progress.

## Combining Database State with CloudWatch Logs

While building observability tooling (**ExdionCode** & **CASH**) during my internship at Exdion Health, correlating two signals proved far more reliable than monitoring either alone:

1. **Relational Job State (MySQL / PostgreSQL):** Captures batch timestamps, stage transitions, and expected throughput windows.
2. **AWS CloudWatch Logs & Metrics:** Reveals worker heartbeats, downstream timeouts, and silent retries.

### 10-Minute Scheduled Health Checks
By running a scheduled anomaly detection engine every **10 minutes** across ingestion stages:
- Any job exceeding its stage SLA without matching CloudWatch progress logs is proactively flagged.
- Historical stall durations feed a **Stuck Job Trends** diagnostic view, turning reactive firefighting into bottleneck KPI tracking and faster incident triage.

## Key Engineering Takeaway

Good observability is not just collecting logs — it is surfacing **actionable timelines** so engineers immediately know *which* stage stalled, *how long* it has been stuck, and *whether* the bottleneck is recurring across sprint cycles.`,
  },
  {
    slug: "dual-engine-voice-input-and-zero-iframe-pdf-react-django",
    title: "Dual-Engine Voice Dictation (Groq Whisper) & Zero-Iframe PDF Rendering in React + Django",
    excerpt:
      "How I fixed Linux/Firefox Web Speech API failures with MediaRecorder + Groq Whisper transcription and eliminated browser PDF iframe blocks with a pure PDF.js canvas viewer.",
    category: "Full-Stack Engineering",
    tags: ["React 19", "Django REST", "Groq Whisper", "PDF.js", "UX Engineering"],
    published_at: "2026-10-08",
    reading_time_minutes: 5,
    featured: false,
    related_project_slug: "ai-cyberpunk-portfolio",
    content: `## Problem 1: Browser SpeechRecognition Fails Silently on Linux & Firefox

Relying solely on \`window.webkitSpeechRecognition\` breaks on Linux Chromium (missing proprietary cloud speech keys) and Firefox/Brave (API disabled by default).

### The Dual-Engine Solution
In this portfolio's AI Spirit Guide, clicking the microphone button now:
1. Explicitly negotiates hardware permissions via \`navigator.mediaDevices.getUserMedia({ audio: true })\`.
2. Records audio via HTML5 \`MediaRecorder\` (universal across browsers) while optionally showing live interim words if Web Speech API is active.
3. Posts the recorded \`.webm\`/\`.ogg\` blob to Django's \`POST /api/transcribe/\` backed by **Groq Whisper (\`whisper-large-v3-turbo\`)**, returning accurate text in under 300 ms.

\`\`\`python
transcription = client.audio.transcriptions.create(
    file=audio_buffer,
    model="whisper-large-v3-turbo",
    response_format="json",
    temperature=0.0,
)
\`\`\`

## Problem 2: PDF \`<iframe>\` Breaks Under Strict CSP & Mobile WebViews

Embedding a CV PDF inside an \`<iframe>\` frequently hits \`X-Frame-Options\` blocks or falls back to a blank download box on mobile browsers. Rendering pages directly onto HTML5 \`<canvas>\` via PDF.js gives crisp zoom, page navigation, zero iframe errors, and works seamlessly offline when paired with a PWA service worker.`,
  },
];

export function getBlogPostBySlug(slug, posts = INITIAL_BLOG_POSTS) {
  return posts.find((p) => p.slug === slug) || null;
}
