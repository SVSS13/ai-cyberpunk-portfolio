from django.core.management.base import BaseCommand
from api.github import sync_github_repositories


class Command(BaseCommand):
    help = "Synchronize public GitHub repositories for SVSS13 into the local cache table."

    def add_arguments(self, parser):
        parser.add_argument("--username", type=str, default=None, help="GitHub username to sync")

    def handle(self, *args, **options):
        synced = sync_github_repositories(username=options.get("username"))
        self.stdout.write(self.style.SUCCESS(f"Synchronized {len(synced)} repositories into GitHubRepoCache."))
