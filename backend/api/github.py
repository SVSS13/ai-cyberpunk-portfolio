"""
GitHub Synchronization & Cached Repository Service
Fetches public repositories and recent activity for SVSS13 with a 6-hour database cache
so GitHub APIs are never hit on every page load.
"""

import logging
from datetime import timedelta
from collections import Counter
import requests
from django.conf import settings
from django.utils import timezone

logger = logging.getLogger(__name__)

CACHE_TTL_HOURS = 6
FEATURED_REPO_NAMES = {
    "agent-network",
    "linux-hardware-assistant",
    "ai-cyberpunk-portfolio",
    "patholedetection",
    "Aerial-Object-Detection",
}


def _github_headers():
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "svs-sujal-portfolio-v2",
    }
    token = getattr(settings, "GITHUB_TOKEN", None)
    if token:
        headers["Authorization"] = f"Bearer {token}"
    return headers


def sync_github_repositories(username: str = None) -> list:
    """
    Fetch public repositories from GitHub API and upsert into GitHubRepoCache.
    Returns serialized list of repositories.
    """
    from .models import GitHubRepoCache

    user = username or getattr(settings, "GITHUB_USERNAME", "SVSS13")
    url = f"https://api.github.com/users/{user}/repos?per_page=100&sort=updated"

    try:
        response = requests.get(url, headers=_github_headers(), timeout=8)
        response.raise_for_status()
        data = response.json()
        if not isinstance(data, list):
            return []
    except Exception as err:
        logger.warning("GitHub sync warning for %s: %s", user, err)
        return []

    synced = []
    for repo in data:
        if repo.get("fork"):
            continue
        name = repo.get("name")
        if not name:
            continue
        obj, _ = GitHubRepoCache.objects.update_or_create(
            name=name,
            defaults={
                "html_url": repo.get("html_url") or f"https://github.com/{user}/{name}",
                "description": repo.get("description") or "",
                "language": repo.get("language") or "Code",
                "stars": int(repo.get("stargazers_count") or 0),
                "forks": int(repo.get("forks_count") or 0),
                "open_issues": int(repo.get("open_issues_count") or 0),
                "homepage": repo.get("homepage") or "",
                "topics": repo.get("topics") or [],
                "is_featured": name in FEATURED_REPO_NAMES,
                "pushed_at": repo.get("pushed_at") or "",
            },
        )
        synced.append(obj)

    return synced


def get_github_repos(username: str = None, force_sync: bool = False) -> list:
    """
    Legacy-compatible cached repository list for GET /api/github/.
    """
    from .models import GitHubRepoCache

    user = username or getattr(settings, "GITHUB_USERNAME", "SVSS13")
    cached_qs = GitHubRepoCache.objects.all()
    latest = cached_qs.order_by("-synced_at").first()
    is_stale = (
        force_sync
        or latest is None
        or (timezone.now() - latest.synced_at) > timedelta(hours=CACHE_TTL_HOURS)
    )

    if is_stale:
        sync_github_repositories(user)
        cached_qs = GitHubRepoCache.objects.all()

    return [
        {
            "repo_name": r.name,
            "repo_url": r.html_url,
            "description": r.description,
            "language": r.language,
            "stars": r.stars,
            "forks": r.forks,
            "homepage": r.homepage,
            "is_featured": r.is_featured,
            "pushed_at": r.pushed_at,
        }
        for r in cached_qs
    ]


def get_github_dashboard(username: str = None, force_sync: bool = False) -> dict:
    """
    Structured cached GitHub payload for GET /api/v1/github/ including:
    - Public repositories (stars, forks, language, featured flags, pushed_at)
    - Aggregated language breakdown
    - Recent repository activity (sorted by pushed_at)
    """
    from .models import GitHubRepoCache

    user = username or getattr(settings, "GITHUB_USERNAME", "SVSS13")
    cached_qs = GitHubRepoCache.objects.all()
    latest = cached_qs.order_by("-synced_at").first()
    was_cached = True

    if force_sync or latest is None or (timezone.now() - latest.synced_at) > timedelta(hours=CACHE_TTL_HOURS):
        synced = sync_github_repositories(user)
        if synced:
            was_cached = False
        cached_qs = GitHubRepoCache.objects.all()
        latest = cached_qs.order_by("-synced_at").first()

    repos = [
        {
            "name": r.name,
            "html_url": r.html_url,
            "description": r.description,
            "language": r.language,
            "stars": r.stars,
            "forks": r.forks,
            "open_issues": r.open_issues,
            "homepage": r.homepage,
            "topics": r.topics or [],
            "is_featured": r.is_featured,
            "pushed_at": r.pushed_at,
        }
        for r in cached_qs
    ]

    lang_counts = Counter(r["language"] for r in repos if r["language"])
    total_repos = len(repos)
    languages = [
        {
            "name": lang,
            "count": count,
            "percentage": round((count / total_repos) * 100, 1) if total_repos else 0,
        }
        for lang, count in lang_counts.most_common(8)
    ]

    recent_activity = sorted(
        [
            {
                "repo": r["name"],
                "url": r["html_url"],
                "language": r["language"],
                "pushed_at": r["pushed_at"],
                "description": r["description"],
            }
            for r in repos
            if r["pushed_at"]
        ],
        key=lambda x: x["pushed_at"],
        reverse=True,
    )[:6]

    return {
        "username": user,
        "profile_url": f"https://github.com/{user}",
        "cached": was_cached,
        "synced_at": latest.synced_at.isoformat() if latest else None,
        "summary": {
            "total_repos": total_repos,
            "total_stars": sum(r["stars"] for r in repos),
            "total_forks": sum(r["forks"] for r in repos),
            "featured_count": sum(1 for r in repos if r["is_featured"]),
        },
        "languages": languages,
        "recent_activity": recent_activity,
        "repositories": repos,
    }
