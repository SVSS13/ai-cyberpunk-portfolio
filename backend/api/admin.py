from django.contrib import admin
from .models import (
    Project,
    Visitor,
    ResumeDownload,
    ChatSession,
    ChatMessage,
    BlogPost,
    GitHubRepoCache,
    AnalyticsEvent,
    ContactOTP,
    ContactSubmission,
)


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "tech", "created_at")
    search_fields = ("title", "tech", "category")
    list_filter = ("category", "created_at")


@admin.register(BlogPost)
class BlogPostAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "reading_time_minutes", "featured", "published", "published_at")
    list_filter = ("category", "published", "featured", "published_at")
    search_fields = ("title", "excerpt", "content", "category")
    prepopulated_fields = {"slug": ("title",)}


@admin.register(GitHubRepoCache)
class GitHubRepoCacheAdmin(admin.ModelAdmin):
    list_display = ("name", "language", "stars", "forks", "is_featured", "synced_at")
    list_filter = ("language", "is_featured")
    search_fields = ("name", "description")


@admin.register(AnalyticsEvent)
class AnalyticsEventAdmin(admin.ModelAdmin):
    list_display = ("event_type", "path", "target", "device_category", "referrer", "created_at")
    list_filter = ("event_type", "device_category", "created_at")
    search_fields = ("path", "target", "referrer")
    readonly_fields = ("created_at",)


@admin.register(ContactSubmission)
class ContactSubmissionAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "verified", "delivery_status", "created_at")
    list_filter = ("verified", "delivery_status", "created_at")
    search_fields = ("name", "email", "message")
    readonly_fields = ("created_at",)


@admin.register(ContactOTP)
class ContactOTPAdmin(admin.ModelAdmin):
    list_display = ("email", "attempts", "request_count", "expires_at", "last_sent_at")
    search_fields = ("email",)


@admin.register(Visitor)
class VisitorAdmin(admin.ModelAdmin):
    list_display = ("ip_address", "visited_at")
    search_fields = ("ip_address",)
    list_filter = ("visited_at",)


@admin.register(ResumeDownload)
class ResumeDownloadAdmin(admin.ModelAdmin):
    list_display = ("downloaded_at",)
    list_filter = ("downloaded_at",)


@admin.register(ChatSession)
class ChatSessionAdmin(admin.ModelAdmin):
    list_display = ("session_id", "created_at")
    search_fields = ("session_id",)
    list_filter = ("created_at",)


@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = ("session", "role", "created_at")
    list_filter = ("role", "created_at")
    search_fields = ("content",)
