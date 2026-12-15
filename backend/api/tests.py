from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from unittest.mock import patch
from .models import Project, Visitor, ResumeDownload, ChatSession, ChatMessage


class ApiEndpointsTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()

        # Create sample project
        self.project = Project.objects.create(
            title="Cyberpunk Portfolio",
            description="Personal AI-driven portfolio",
            tech="React, Django, Tailwind",
            github="https://github.com/SVSS13/ai-cyberpunk-portfolio",
            demo="https://svs-sujal-portfolio.vercel.app",
            category="Fullstack",
        )

    def test_home_endpoint(self):
        """Verify GET /api/ returns 200 and expected status keys."""
        response = self.client.get('/api/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("message", response.data)
        self.assertIn("agent", response.data)

    def test_projects_endpoint(self):
        """Verify GET /api/projects/ returns list of projects."""
        response = self.client.get('/api/projects/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsInstance(response.data, list)
        self.assertGreaterEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['title'], "Cyberpunk Portfolio")

    @patch('api.views.get_github_repos')
    def test_github_endpoint(self, mock_repos):
        """Verify GET /api/github/ returns repository list."""
        mock_repos.return_value = [
            {"name": "test-repo", "stars": 5, "forks": 1, "language": "Python"}
        ]
        response = self.client.get('/api/github/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsInstance(response.data, list)
        self.assertEqual(len(response.data), 1)

    @patch('api.views.generate_ai_response')
    def test_chatbot_endpoint(self, mock_ai):
        """Verify POST /api/chatbot/ returns AI response."""
        mock_ai.return_value = {
            "answer": "Hello! I am Sujal's AI assistant.",
            "confidence": 0.95,
            "sources": ["portfolio"],
            "tools_used": ["dsa_search"],
            "intent": "greeting"
        }
        response = self.client.post('/api/chatbot/', {"message": "Hello"}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("reply", response.data)
        self.assertEqual(response.data["reply"], "Hello! I am Sujal's AI assistant.")

    @patch('api.views.send_contact_email')
    def test_contact_endpoint_success(self, mock_send):
        """Verify POST /api/contact/ with valid payload."""
        payload = {
            "name": "Jane Doe",
            "email": "jane@example.com",
            "message": "Interested in collaborating!"
        }
        response = self.client.post('/api/contact/', payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("success", response.data)
        mock_send.assert_called_once_with("Jane Doe", "jane@example.com", "Interested in collaborating!")

    def test_contact_endpoint_validation_error(self):
        """Verify POST /api/contact/ returns 400 when required fields are missing."""
        response = self.client.post('/api/contact/', {"name": "Incomplete"}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("error", response.data)

    def test_track_visitor_endpoint(self):
        """Verify POST /api/track/ creates a Visitor entry."""
        initial_count = Visitor.objects.count()
        response = self.client.post('/api/track/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data.get("tracked"), True)
        self.assertEqual(Visitor.objects.count(), initial_count + 1)

    def test_resume_download_endpoint(self):
        """Verify POST /api/resume-download/ tracks download event."""
        initial_count = ResumeDownload.objects.count()
        response = self.client.post('/api/resume-download/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data.get("downloaded"), True)
        self.assertEqual(ResumeDownload.objects.count(), initial_count + 1)

    def test_analytics_endpoint(self):
        """Verify GET /api/analytics/ returns metrics aggregates."""
        response = self.client.get('/api/analytics/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("total_projects", response.data)
        self.assertIn("total_visitors", response.data)
        self.assertIn("total_resume_downloads", response.data)
        self.assertIn("total_chat_sessions", response.data)
        self.assertIn("total_chat_messages", response.data)
        self.assertIn("latest_visitors", response.data)

    def test_admin_login_endpoint(self):
        """Verify GET /admin/login/ returns 200."""
        response = self.client.get('/admin/login/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_resume_ats_score_endpoint(self):
        """Verify GET /api/resume-ats-score/ returns ATS metrics."""
        response = self.client.get('/api/resume-ats-score/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("overall_score", response.data)
        self.assertIn("grade", response.data)
        self.assertIn("category_breakdown", response.data)
        self.assertGreaterEqual(response.data["overall_score"], 80)

    def test_transcribe_endpoint_missing_file(self):
        """Verify POST /api/transcribe/ returns 400 when audio file is missing."""
        response = self.client.post('/api/transcribe/')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("error", response.data)

    @patch('groq.Groq')
    def test_transcribe_endpoint_success(self, mock_groq_class):
        """Verify POST /api/transcribe/ transcribes audio successfully."""
        from django.core.files.uploadedfile import SimpleUploadedFile
        from unittest.mock import MagicMock

        mock_client = MagicMock()
        mock_groq_class.return_value = mock_client
        mock_transcription = MagicMock()
        mock_transcription.text = "Hello Sujal this is a voice test"
        mock_client.audio.transcriptions.create.return_value = mock_transcription

        dummy_audio = SimpleUploadedFile("voice.webm", b"RIFF" + b"\x00" * 300, content_type="audio/webm")
        response = self.client.post('/api/transcribe/', {"audio": dummy_audio}, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("transcript", response.data)
        self.assertEqual(response.data["transcript"], "Hello Sujal this is a voice test")

    def test_v1_blog_list_and_detail(self):
        """Verify GET /api/v1/blog/ and /api/v1/blog/<slug>/ with DB BlogPost CMS."""
        from .models import BlogPost

        BlogPost.objects.create(
            title="Test Samurai Architecture",
            slug="test-samurai-architecture",
            excerpt="Deep dive into testing.",
            content="## Overview\nTest body content.",
            category="AI / LLM Systems",
            tags=["Django", "pgvector"],
            reading_time_minutes=4,
            published=True,
        )
        list_res = self.client.get('/api/v1/blog/?category=AI%20/%20LLM%20Systems&q=Samurai')
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_res.data), 1)
        self.assertEqual(list_res.data[0]["slug"], "test-samurai-architecture")

        detail_res = self.client.get('/api/v1/blog/test-samurai-architecture/')
        self.assertEqual(detail_res.status_code, status.HTTP_200_OK)
        self.assertEqual(detail_res.data["title"], "Test Samurai Architecture")

        missing_res = self.client.get('/api/v1/blog/does-not-exist/')
        self.assertEqual(missing_res.status_code, status.HTTP_404_NOT_FOUND)

    @patch('api.github.requests.get')
    def test_v1_github_cached_sync(self, mock_get):
        """Verify GET /api/v1/github/ caches GitHub API responses and computes language stats."""
        from unittest.mock import MagicMock

        mock_resp = MagicMock()
        mock_resp.raise_for_status.return_value = None
        mock_resp.json.return_value = [
            {
                "name": "agent-network",
                "html_url": "https://github.com/SVSS13/agent-network",
                "description": "Multi-agent router",
                "language": "Python",
                "stargazers_count": 10,
                "forks_count": 2,
                "open_issues_count": 0,
                "fork": False,
                "pushed_at": "2026-12-14T10:00:00Z",
            }
        ]
        mock_get.return_value = mock_resp

        res1 = self.client.get('/api/v1/github/')
        self.assertEqual(res1.status_code, status.HTTP_200_OK)
        self.assertEqual(res1.data["summary"]["total_repos"], 1)
        self.assertEqual(res1.data["languages"][0]["name"], "Python")

        # Second call should serve from GitHubRepoCache without hitting GitHub API again
        res2 = self.client.get('/api/v1/github/')
        self.assertEqual(res2.status_code, status.HTTP_200_OK)
        self.assertTrue(res2.data["cached"])
        mock_get.assert_called_once()

    def test_v1_analytics_event_and_admin_protection(self):
        """Verify analytics event ingestion and admin auth guard on dashboard."""
        from django.test import override_settings
        from .models import AnalyticsEvent

        ev_res = self.client.post(
            '/api/v1/analytics/event/',
            {
                "event_type": "project_view",
                "path": "/projects/agent-network",
                "target": "agent-network",
                "referrer": "github.com",
                "device_category": "desktop",
            },
            format='json',
        )
        self.assertEqual(ev_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(AnalyticsEvent.objects.count(), 1)

        with override_settings(ANALYTICS_ADMIN_KEY="secret-test-key"):
            unauth = self.client.get('/api/v1/analytics/dashboard/')
            self.assertEqual(unauth.status_code, status.HTTP_403_FORBIDDEN)

            auth = self.client.get('/api/v1/analytics/dashboard/', HTTP_X_ANALYTICS_KEY="secret-test-key")
            self.assertEqual(auth.status_code, status.HTTP_200_OK)
            self.assertEqual(auth.data["summary"]["project_views"], 1)
            self.assertEqual(auth.data["popular_projects"][0]["target"], "agent-network")

    @patch('api.otp_service.send_verification_email', return_value=True)
    @patch('api.otp_service.verify_email_address', return_value=(True, "OK", None))
    @patch('api.otp_service.generate_otp', return_value="654321")
    def test_v1_contact_otp_cooldown_and_submission(self, _mock_otp, _mock_verify, _mock_send):
        """Verify DB-backed OTP resend cooldown, verification, and ContactSubmission persistence."""
        from .models import ContactSubmission

        res1 = self.client.post(
            '/api/v1/contact/send-otp/',
            {"name": "Recruiter", "email": "recruiter@example.com"},
            format='json',
        )
        self.assertEqual(res1.status_code, status.HTTP_200_OK)
        self.assertTrue(res1.data["success"])
        self.assertEqual(res1.data["cooldown_remaining"], 60)

        # Immediate resend must be blocked by 60s cooldown
        res_cooldown = self.client.post(
            '/api/v1/contact/send-otp/',
            {"name": "Recruiter", "email": "recruiter@example.com"},
            format='json',
        )
        self.assertEqual(res_cooldown.status_code, status.HTTP_429_TOO_MANY_REQUESTS)

        # Verify OTP & deliver message
        res_verify = self.client.post(
            '/api/v1/contact/verify-and-send/',
            {
                "name": "Recruiter",
                "email": "recruiter@example.com",
                "message": "Would love to schedule an interview.",
                "otp": "654321",
            },
            format='json',
        )
        self.assertEqual(res_verify.status_code, status.HTTP_200_OK)
        self.assertTrue(res_verify.data["verified"])
        self.assertEqual(ContactSubmission.objects.count(), 1)

    @patch('api.views.generate_ai_response')
    def test_v1_assistant_returns_links(self, mock_ai):
        """Verify POST /api/v1/assistant/ returns grounded reply and citation links."""
        mock_ai.return_value = {
            "answer": "Agent Network achieves 0.975 F1 using pgvector and Gemini.",
            "confidence": 0.96,
            "sources": ["portfolio"],
            "links": [{"label": "Agent Network Case Study", "url": "/projects/agent-network", "internal": True}],
            "tools_used": ["dsa_search"],
            "intent": "compound_query",
        }
        res = self.client.post('/api/v1/assistant/', {"message": "Tell me about Agent Network"}, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data["links"]), 1)
        self.assertEqual(res.data["links"][0]["url"], "/projects/agent-network")

    def test_academic_credentials_status_and_watermarked_view(self):
        """Verify protected academic credentials status & server-watermarked view endpoint."""
        import base64
        import io
        import tempfile
        from pathlib import Path
        from PIL import Image

        # Build a synthetic test image in a temp secret directory (no real PII needed)
        with tempfile.TemporaryDirectory() as tmpdir:
            buf = io.BytesIO()
            Image.new("RGB", (600, 800), color=(240, 235, 220)).save(buf, format="WEBP")
            sample_b64 = base64.b64encode(buf.getvalue()).decode("ascii")
            (Path(tmpdir) / "class10_marksheet.b64").write_text(sample_b64, encoding="utf-8")
            (Path(tmpdir) / "btech_degree.b64").write_text(sample_b64, encoding="utf-8")
            (Path(tmpdir) / "btech_transcript.b64").write_text(sample_b64, encoding="utf-8")

            with patch.dict("os.environ", {"ACADEMIC_CREDENTIALS_DIR": tmpdir}):
                status_res = self.client.get('/api/credentials/academic/status/')
                self.assertEqual(status_res.status_code, status.HTTP_200_OK)
                docs = status_res.data["documents"]
                self.assertTrue(docs["class-10"]["available"])
                self.assertTrue(docs["btech-degree"]["available"])
                self.assertTrue(docs["btech-transcript"]["available"])

                # View endpoint returns watermarked WebP payload with strict no-store headers
                for slug in ("class-10", "btech-degree", "btech-transcript"):
                    view_res = self.client.post(f'/api/credentials/academic/{slug}/view/')
                    self.assertEqual(view_res.status_code, status.HTTP_200_OK)
                    self.assertEqual(view_res.data["mime_type"], "image/webp")
                    self.assertTrue(view_res.data["viewed_at"].endswith("IST"))
                    self.assertTrue(len(view_res.data["image_b64"]) > 100)
                    self.assertIn("no-store", view_res["Cache-Control"])
                    self.assertIn("noindex", view_res["X-Robots-Tag"])
                    # Verify server-side PII redaction masked the target pixel region
                    rendered = Image.open(io.BytesIO(base64.b64decode(view_res.data["image_b64"]))).convert("RGB")
                    if slug == "btech-degree":
                        px = rendered.getpixel((int(600 * 0.55), int(800 * 0.325)))
                        self.assertLess(sum(px), 180)

                # GET must be rejected (POST-only view)
                get_res = self.client.get('/api/credentials/academic/class-10/view/')
                self.assertEqual(get_res.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

                # Unknown slug returns 404
                bad_res = self.client.post('/api/credentials/academic/unknown-doc/view/')
                self.assertEqual(bad_res.status_code, status.HTTP_404_NOT_FOUND)



