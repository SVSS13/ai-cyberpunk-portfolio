from rest_framework import serializers
from .models import (
    Project,
    Visitor,
    ResumeDownload,
    ChatSession,
    ChatMessage,
    BlogPost,
    GitHubRepoCache,
    AnalyticsEvent,
    ContactSubmission,
)


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = "__all__"


class VisitorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Visitor
        fields = "__all__"


class ResumeDownloadSerializer(serializers.ModelSerializer):
    class Meta:
        model = ResumeDownload
        fields = "__all__"


class ChatSessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatSession
        fields = "__all__"


class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = "__all__"


class BlogPostSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlogPost
        fields = [
            "id",
            "title",
            "slug",
            "excerpt",
            "content",
            "category",
            "tags",
            "reading_time_minutes",
            "featured",
            "published",
            "related_project_slug",
            "seo_description",
            "published_at",
            "updated_at",
        ]


class GitHubRepoCacheSerializer(serializers.ModelSerializer):
    class Meta:
        model = GitHubRepoCache
        fields = [
            "name",
            "html_url",
            "description",
            "language",
            "stars",
            "forks",
            "open_issues",
            "homepage",
            "topics",
            "is_featured",
            "pushed_at",
            "synced_at",
        ]


class AnalyticsEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = AnalyticsEvent
        fields = ["event_type", "path", "target", "referrer", "device_category", "metadata"]


class ContactSubmissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactSubmission
        fields = ["id", "name", "email", "message", "verified", "delivery_status", "created_at"]
