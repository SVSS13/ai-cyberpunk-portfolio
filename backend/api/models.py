from django.db import models


class Project(models.Model):

    title = models.CharField(max_length=200)

    description = models.TextField()

    tech = models.CharField(max_length=200)

    github = models.URLField()

    demo = models.URLField(blank=True)

    image = models.ImageField(
        upload_to='projects/'
    )

    category = models.CharField(max_length=100)

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):

        return self.title


class Visitor(models.Model):

    ip_address = models.CharField(
        max_length=100
    )

    visited_at = models.DateTimeField(
        auto_now_add=True
    )


class ResumeDownload(models.Model):

    downloaded_at = models.DateTimeField(
        auto_now_add=True
    )


# =========================
# AI CHAT MEMORY
# =========================

class ChatSession(models.Model):

    session_id = models.CharField(
        max_length=255,
        unique=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):

        return self.session_id


class ChatMessage(models.Model):

    session = models.ForeignKey(
        ChatSession,
        on_delete=models.CASCADE,
        related_name="messages"
    )

    role = models.CharField(
        max_length=20
    )

    content = models.TextField()

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):

        return f"{self.role} - {self.created_at}"


# =========================
# ENGINEERING BLOG CMS
# =========================

class BlogPost(models.Model):
    title = models.CharField(max_length=240)
    slug = models.SlugField(max_length=240, unique=True)
    excerpt = models.TextField()
    content = models.TextField()
    category = models.CharField(max_length=100, default="AI / LLM Systems")
    tags = models.JSONField(default=list, blank=True)
    reading_time_minutes = models.PositiveIntegerField(default=5)
    featured = models.BooleanField(default=False)
    published = models.BooleanField(default=True)
    related_project_slug = models.CharField(max_length=120, blank=True, default="")
    seo_description = models.CharField(max_length=320, blank=True, default="")
    published_at = models.DateField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-featured", "-published_at", "-id"]

    def __str__(self):
        return self.title


# =========================
# CACHED GITHUB SYNC
# =========================

class GitHubRepoCache(models.Model):
    name = models.CharField(max_length=200, unique=True)
    html_url = models.URLField()
    description = models.TextField(blank=True, default="")
    language = models.CharField(max_length=80, blank=True, default="Code")
    stars = models.PositiveIntegerField(default=0)
    forks = models.PositiveIntegerField(default=0)
    open_issues = models.PositiveIntegerField(default=0)
    homepage = models.URLField(blank=True, default="")
    topics = models.JSONField(default=list, blank=True)
    is_featured = models.BooleanField(default=False)
    pushed_at = models.CharField(max_length=64, blank=True, default="")
    synced_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_featured", "-stars", "name"]

    def __str__(self):
        return f"{self.name} ({self.stars}★)"


# =========================
# FIRST-PARTY ANALYTICS
# =========================

class AnalyticsEvent(models.Model):
    EVENT_TYPES = [
        ("page_view", "Page View"),
        ("project_view", "Project View"),
        ("cv_download", "CV Download"),
        ("contact_click", "Contact Click"),
        ("contact_submit", "Contact Submission"),
        ("blog_view", "Blog View"),
        ("github_click", "GitHub Click"),
    ]

    event_type = models.CharField(max_length=40, choices=EVENT_TYPES, db_index=True)
    path = models.CharField(max_length=255, default="/", db_index=True)
    target = models.CharField(max_length=255, blank=True, default="", db_index=True)
    referrer = models.CharField(max_length=255, blank=True, default="direct")
    device_category = models.CharField(max_length=20, default="desktop")
    visitor_hash = models.CharField(max_length=64, blank=True, default="", db_index=True)
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.event_type} ({self.path})"


# =========================
# CONTACT OTP & SUBMISSIONS
# =========================

class ContactOTP(models.Model):
    email = models.EmailField(unique=True, db_index=True)
    name = models.CharField(max_length=150, blank=True, default="")
    otp_hash = models.CharField(max_length=128)
    expires_at = models.DateTimeField()
    attempts = models.PositiveSmallIntegerField(default=0)
    last_sent_at = models.DateTimeField()
    request_count = models.PositiveSmallIntegerField(default=1)
    window_started_at = models.DateTimeField()

    def __str__(self):
        return f"OTP({self.email})"


class ContactSubmission(models.Model):
    name = models.CharField(max_length=150)
    email = models.EmailField()
    message = models.TextField()
    verified = models.BooleanField(default=True)
    delivery_status = models.CharField(max_length=40, default="delivered")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} <{self.email}> ({self.delivery_status})"