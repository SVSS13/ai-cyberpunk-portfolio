"""
DSA-Based Search Engine for Portfolio Agent
Implements: Inverted Index, TF-IDF, Bloom Filter, Priority Queue
"""

import math
import hashlib
from collections import defaultdict
from functools import lru_cache
import heapq


# =========================================
# BLOOM FILTER - Quick membership check
# =========================================

class BloomFilter:
    """Probabilistic check if word is in your vocabulary."""
    
    def __init__(self, size=1000, hash_count=3):
        self.size = size
        self.hash_count = hash_count
        self.bit_array = [0] * size
    
    def _hashes(self, item):
        """Generate multiple hash positions."""
        for i in range(self.hash_count):
            yield (hash(item + str(i)) % self.size)
    
    def add(self, item):
        """Add item to filter."""
        for pos in self._hashes(item):
            self.bit_array[pos] = 1
    
    def check(self, item):
        """Check if item might be in set (no false negatives)."""
        return all(self.bit_array[pos] for pos in self._hashes(item))
    
    def add_many(self, items):
        """Add multiple items."""
        for item in items:
            self.add(item)


# =========================================
# INVERTED INDEX - Keyword -> Document mapping
# =========================================

class InvertedIndex:
    """Maps words to documents containing them."""
    
    def __init__(self):
        self.index = defaultdict(list)  # word -> [(doc_id, tf_score), ...]
        self.documents = {}  # doc_id -> full document
        self.doc_count = 0
    
    def add_document(self, doc_id, content, metadata=None):
        """
        Add document to index.
        content: string of text
        metadata: dict with url, source_type, etc.
        """
        words = self._tokenize(content)
        word_freq = defaultdict(int)
        
        for word in words:
            word_freq[word] += 1
        
        # Store document
        self.documents[doc_id] = {
            "content": content,
            "metadata": metadata or {},
            "word_count": len(words),
            "word_freq": dict(word_freq)
        }
        
        # Update index with TF scores
        for word, freq in word_freq.items():
            tf = freq / len(words) if words else 0
            self.index[word].append((doc_id, tf))
        
        self.doc_count += 1
    
    def search(self, query, top_k=5):
        """
        Search index for query.
        Returns ranked results using TF-IDF scoring.
        """
        query_words = self._tokenize(query)
        
        if not query_words:
            return []
        
        # Score documents
        doc_scores = defaultdict(float)
        
        for word in query_words:
            if word not in self.index:
                continue
            
            # IDF: log(total_docs / docs_with_word)
            idf = math.log(self.doc_count / len(self.index[word]))
            
            for doc_id, tf in self.index[word]:
                # TF-IDF score
                doc_scores[doc_id] += tf * idf
        
        # Rank by score using Priority Queue (heapq)
        ranked = []
        for doc_id, score in doc_scores.items():
            # Use negative score for max-heap behavior
            heapq.heappush(ranked, (-score, doc_id))
        
        # Extract top_k
        results = []
        for _ in range(min(top_k, len(ranked))):
            neg_score, doc_id = heapq.heappop(ranked)
            doc = self.documents[doc_id]
            results.append({
                "doc_id": doc_id,
                "score": -neg_score,
                "title": doc["metadata"].get("title", "Unknown"),
                "content": doc["content"][:300],
                "url": doc["metadata"].get("url"),
                "source_type": doc["metadata"].get("source_type", "portfolio")
            })
        
        return results
    
    def _tokenize(self, text):
        """Simple tokenizer - lowercase, remove punctuation, split."""
        text = text.lower()
        # Keep only alphanumeric and spaces
        cleaned = ''.join(c if c.isalnum() or c.isspace() else ' ' for c in text)
        # Split and filter short words
        return [w for w in cleaned.split() if len(w) > 2]


# =========================================
# GLOBAL SEARCH ENGINE INSTANCE
# =========================================

_search_engine = None
_bloom_filter = None


def get_search_engine():
    """Get or create search engine singleton."""
    global _search_engine
    if _search_engine is None:
        _search_engine = InvertedIndex()
    return _search_engine


def get_bloom_filter():
    """Get or create bloom filter singleton."""
    global _bloom_filter
    if _bloom_filter is None:
        _bloom_filter = BloomFilter(size=2000, hash_count=5)
    return _bloom_filter


# =========================================
# INDEX BUILDERS
# =========================================

def index_portfolio_projects():
    """Index all portfolio projects from database safely."""
    try:
        from .models import Project
        engine = get_search_engine()
        
        projects = Project.objects.all()
        for p in projects:
            content = f"{p.title} {p.description} {p.tech} {p.category}"
            engine.add_document(
                doc_id=f"project_{p.id}",
                content=content,
                metadata={
                    "title": p.title,
                    "url": p.github or p.demo,
                    "source_type": "portfolio"
                }
            )
    except Exception:
        # Table might not exist yet during initial migrate
        pass


def index_resume_text(resume_text: str):
    """Index resume text."""
    engine = get_search_engine()
    
    engine.add_document(
        doc_id="resume",
        content=resume_text,
        metadata={
            "title": "Sujal's Resume",
            "url": None,
            "source_type": "resume"
        }
    )


def index_explicit_data():
    """Index explicit data about you (skills, contact, etc.)."""
    engine = get_search_engine()
    bloom = get_bloom_filter()
    
    # Your explicit profile data
    explicit_data = [
        {
            "doc_id": "profile_skills",
            "content": """
                S V S Sujal skills: Python, Java, C, R, TypeScript, JavaScript programming languages.
                Web development: React.js (React 19), Vite, TypeScript, Django & Django REST Framework (DRF), FastAPI, Node.js, HTML5, CSS3, RESTful APIs, Recharts & SVG.
                AI, ML & LLM Agents: Gemini, Ollama (qwen3:4b), Groq LLM API, LLM Agents & Tool Calling, Vector Search (pgvector HNSW), Grounding Verifiers, YOLOv8, OpenCV, Scikit-Learn, Deep Learning (CNN, MobileNetV2), Anomaly Detection Engines, MATLAB.
                DevOps & Cloud: AWS (CloudWatch Logs Insights & Metrics, S3, EC2, Cognito, Secrets Manager), Docker, Jenkins, GitHub Actions, CI/CD Automation, Linux/Unix Bash, Gunicorn, Nginx, Ansible, Redis, Cloudflare Pages, Render, Telemetry.
                Databases: PostgreSQL (pgvector), MySQL, MongoDB, SQL Optimization.
                Agile: Scrum, XP, Lean, Kanban, KPI Tracking, Software Architecture.
                Languages: Telugu, English, Kannada, Hindi (fluent), Japanese (intermediate).
            """,
            "metadata": {
                "title": "Skills & Expertise",
                "source_type": "resume"
            }
        },
        {
            "doc_id": "profile_contact",
            "content": """
                S V S Sujal contact information and verified web profiles:
                Phone: 8105115505 (+91 8105115505)
                Email: svss.officia13@gmail.com
                Location: Bengaluru, India
                Website / Portfolio: https://sujalsvs.in (sujalsvs.in)
                LinkedIn: https://www.linkedin.com/in/svss13 (svss13)
                GitHub: https://github.com/SVSS13 (SVSS13)
                Instagram: https://www.instagram.com/mr_svss_/ (@mr_svss_)
            """,
            "metadata": {
                "title": "Contact Information",
                "source_type": "resume"
            }
        },
        {
            "doc_id": "profile_education",
            "content": """
                S V S Sujal education:
                Dayananda Sagar University - Bachelor's in Computer Science & Engineering (2022-2026, Grad: Oct 28, 2026), CGPA 7.85.
                The Narayana Institutions - Class XII Senior Secondary (State Board), 79% (2020-2022).
                Aditya Birla Public School - Class X Secondary (CBSE), 72% (2012-2020).
            """,
            "metadata": {
                "title": "Education",
                "source_type": "resume"
            }
        },
        {
            "doc_id": "profile_experience",
            "content": """
                S V S Sujal experience and certifications:
                Technology Intern at Exdion Health (Exdion Solutions), Bengaluru (Feb 2026 - Present):
                - Unified Multi-Pipeline Observability Portal: React 19 + Vite 7, Django 5.2 + DRF, 51+ routes / 37 REST endpoints, Dockerized Gunicorn/Nginx, Recharts LTTB-downsampled trend charts, streaming CSV/Excel exports, AWS Cognito (RS256 JWKS) httpOnly cookie auth with silent 401 refresh-queue replay.
                - ExdionCode Monitoring & Stuck-Jobs Trend Engine: multi-schema MySQL (dynamic per-client schema discovery, Fernet-encrypted credentials), AWS CloudWatch / S3 dashboards, stuck-job anomaly drill-downs across 16 ECS/Lambda/Glue stages, APScheduler hourly S3 JSON trend snapshots (15-day retention, LRU cache).
                - CASH Multi-Tenant Claims & Anomaly Analytics: multi-tenant PostgreSQL with parallel ThreadPoolExecutor fan-out, 6-hour IST S3 snapshot schedulers, per-invoice CloudWatch log lookups for invoice-denial classifications (STP, Manual, Partial), ETL pipeline audits, clustered error patterns.
                - Adaptive CloudWatch Logs Insights & S3 Telemetry: 3-pass adaptive density-chunked Logs Insights engine (boto3, 5x exponential backoff, min-heap stream merging up to 100K log events) and ActivityTrackingMiddleware flushing gzipped JSONL API latency/error telemetry to S3 for a 5-tab Admin Monitor.
                - Production Workload Migration Architecture & Security Audit: DEV/STG/PROD EC2 migration impact analysis, pre-migration defect discovery (unauthenticated S3 log views bypassing DRF auth, hardcoded DEV log groups/Cognito prefixes, unpooled PostgreSQL TCP connections, missing 401 interceptors), pipeline-aware connection manager and VPC/SSM routing roadmap.
                
                Certifications: Galactic Problem Solver (NASA Space Apps Challenge 2024), TechA Linux Foundation Certification (Infosys Springboard - Linux Bash Scripting & Shell Programming with QR verification at https://verify.onwingspan.com), Practical Jenkins CI/CD Certification (Infosys Springboard), Scrum Foundation: Scrum in Action (Infosys Springboard), MATLAB Onramp 100% Verified (MathWorks Training - Image Processing with MATLAB & Onramp), Product Management Simulation (Electronic Arts / Forage).
                Skills: Cloud Observability, AWS CloudWatch Logs Insights, AWS S3, Cognito, Secrets Manager, Anomaly Detection, Python, SQL, Docker, Gunicorn, Jenkins, AI Engineering, Computer Vision, Full-Stack Development, Agile/Scrum.
            """,
            "metadata": {
                "title": "Experience & Certifications",
                "source_type": "resume"
            }
        },
        {
            "doc_id": "profile_projects",
            "content": """
                S V S Sujal projects:
                1. Agent Network — Multi-Agent LLM Relevance Routing Platform (Live: https://agent-network-demo.pages.dev/ | Hub: https://ai-engineering-assignment-hub.pages.dev/ | GitHub: https://github.com/SVSS13/agent-network) - FastAPI, React 19 + TS, PostgreSQL 16 + pgvector HNSW, Redis 7 Lua token-bucket, batched Gemini LLM judge, 8 deterministic validators, fail-closed fallback, 0.975 F1 vs 0.824 baseline at ~$0.0004/post, 4.6 ms p50 HNSW search, 61 offline + 1 live pytest tests, $0/mo deployment on Cloudflare Pages, Render, Neon & Upstash.
                2. Local Linux Hardware Q&A Assistant — Privacy-First LLM Agent (GitHub: https://github.com/SVSS13/linux-hardware-assistant | Intentionally Local-Only 127.0.0.1) - Ollama (qwen3:4b), Python, FastAPI, Typer/Rich CLI, React inspector UI, 10 typed read-only tools (lscpu, lspci, lsblk, dmidecode, /proc, /sys) via shell=False static argv, PII stripping, numeric grounding verifier (100% grounded, 0% hallucinations, 88.2% strict pass in-sample), 212 fuzz tests, 148 offline + 3 live tests.
                3. AI Cyberpunk Full-Stack Cloud Platform (Live: https://sujalsvs.in) - React (Vite), Django REST, Groq AI LLM chatbot, automated GitHub Actions CI/CD deployment pipelines, telemetry analytics dashboard, Nginx on AWS.
                4. Automated Pothole Detection & Road Hazard Assessment (Final Year Capstone) - Python, OpenCV, Computer Vision, Scikit-Learn ML / CNN, Flask, real-time detection and geo-tagged hazard logs.
                5. Aerial Object Detection & Airspace Surveillance System - Python, YOLOv8, MobileNetV2 (99% Accuracy), Transfer Learning, CNN.
                6. PCB Defect Detection & Visual Quality Inspection System - Python, Flask, MATLAB Engine API, OpenCV, edge detection, morphological filtering.
            """,
            "metadata": {
                "title": "Projects Summary",
                "source_type": "resume"
            }
        }
    ]
    
    for item in explicit_data:
        engine.add_document(
            doc_id=item["doc_id"],
            content=item["content"],
            metadata=item["metadata"]
        )
        
        # Add to bloom filter for quick checks
        words = engine._tokenize(item["content"])
        bloom.add_many(words)
    
    # Add your identifiers to bloom filter
    identifiers = ["svss", "svss13", "sujal", "svs", "s.v.s", "mr_svss_", "sujal-svss"]
    bloom.add_many(identifiers)


def index_blog_posts():
    """Index published BlogPost entries from the database into the RAG inverted index."""
    try:
        from .models import BlogPost
        engine = get_search_engine()
        posts = BlogPost.objects.filter(published=True)
        for post in posts:
            content = f"{post.title} {post.excerpt} {post.category} {' '.join(post.tags or [])} {post.content[:800]}"
            engine.add_document(
                doc_id=f"blog_{post.slug}",
                content=content,
                metadata={
                    "title": post.title,
                    "url": f"/blog/{post.slug}",
                    "source_type": "blog",
                },
            )
    except Exception:
        pass


def build_complete_index(resume_text: str = None):
    """
    Build complete search index.
    Call this once at server startup.
    """
    index_explicit_data()
    index_portfolio_projects()
    index_blog_posts()
    
    if resume_text:
        index_resume_text(resume_text)
    
    print(f"Search index built: {get_search_engine().doc_count} documents")


# =========================================
# SEARCH INTERFACE
# =========================================

@lru_cache(maxsize=128)
def cached_search(query: str, top_k: int = 5):
    """Cached search for frequent queries."""
    engine = get_search_engine()
    return engine.search(query, top_k)


def is_about_me(query: str) -> tuple:
    """
    Check if query is relevant to Sujal's portfolio.
    Always returns True for portfolio context queries.
    """
    bloom = get_bloom_filter()
    words = query.lower().split()
    
    # Check for strong identifiers or common portfolio terms
    portfolio_terms = [
        "svss", "svss13", "sujal", "s.v.s", "mr_svss_", "skills", "projects",
        "experience", "education", "degree", "college", "contact", "email",
        "phone", "resume", "github", "build", "cloud", "devops", "tech",
        "stack", "certifications", "classifier", "pcb", "informex", "ekart",
        "agent", "network", "pgvector", "ollama", "gemini", "redis", "hardware",
        "linux", "qwen", "fastapi", "cloudflare", "render", "grounding",
        "python", "django", "aws", "docker", "jenkins", "about", "who", "hi", "hello"
    ]
    
    for w in words:
        if any(term in w for term in portfolio_terms):
            return (True, 1.0)
    
    # Check bloom filter
    matches = sum(1 for w in words if bloom.check(w))
    if matches > 0:
        return (True, 0.9)
    
    # Default to True so assistant can always answer gracefully
    return (True, 0.75)