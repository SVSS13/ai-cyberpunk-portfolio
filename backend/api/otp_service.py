"""
Email OTP Verification Service (V2 — DB-Backed with Resend Cooldown & Admin Logging)
Generates, hashes, emails, and validates 6-digit OTP verification codes using ContactOTP
and persists verified messages in ContactSubmission for Django Admin management.
"""

import os
import hashlib
import hmac
import secrets
import smtplib
import logging
from datetime import timedelta
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from django.conf import settings
from django.utils import timezone
from .email_verifier import verify_email_address

logger = logging.getLogger(__name__)

OTP_EXPIRY_SECONDS = 600          # 10 minutes
OTP_RESEND_COOLDOWN_SECONDS = 60  # 60 seconds between resends
OTP_MAX_REQUESTS_WINDOW = 4       # max 4 OTP requests per 10 minutes
OTP_MAX_ATTEMPTS = 3              # max 3 verification attempts


def generate_otp() -> str:
    """Generate a 6-digit cryptographic OTP."""
    return str(secrets.randbelow(900000) + 100000)


def _hash_otp(email: str, otp: str) -> str:
    secret = (getattr(settings, "SECRET_KEY", None) or "portfolio-otp-salt").encode("utf-8")
    payload = f"{email.strip().lower()}:{otp.strip()}".encode("utf-8")
    return hmac.new(secret, payload, hashlib.sha256).hexdigest()


def send_verification_email(to_email: str, subject: str, html_body: str, plain_text: str = "") -> bool:
    """Send email with multi-provider fallback (Resend API -> Gmail SMTP)."""
    errors = []

    # 1. Try Resend API
    resend_key = getattr(settings, "RESEND_API_KEY", os.getenv("RESEND_API_KEY"))
    if resend_key:
        try:
            import resend
            resend.api_key = resend_key
            from_sender = getattr(
                settings,
                "RESEND_FROM_EMAIL",
                os.getenv("RESEND_FROM_EMAIL", "Sujal's Portfolio <verify@sujalsvs.in>"),
            )
            resend.Emails.send({
                "from": from_sender,
                "to": [to_email],
                "subject": subject,
                "html": html_body,
            })
            return True
        except Exception as e:
            errors.append(f"Resend: {e}")

    # 2. Try Gmail SMTP
    user = getattr(settings, "EMAIL_HOST_USER", os.getenv("EMAIL_HOST_USER", "svss.officia13@gmail.com"))
    password = getattr(settings, "EMAIL_HOST_PASSWORD", os.getenv("EMAIL_HOST_PASSWORD"))
    if user and password:
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = f"Sujal's Portfolio <{user}>"
            msg["To"] = to_email
            if plain_text:
                msg.attach(MIMEText(plain_text, "plain"))
            if html_body:
                msg.attach(MIMEText(html_body, "html"))

            server = smtplib.SMTP("smtp.gmail.com", 587, timeout=10)
            server.starttls()
            server.login(user, password)
            server.sendmail(user, [to_email], msg.as_string())
            server.quit()
            return True
        except Exception as e:
            errors.append(f"SMTP: {e}")

    logger.warning("Email dispatch failed for %s: %s", to_email, errors)
    return False


def request_email_otp(name: str, email: str):
    """
    Validates email, enforces resend cooldown & rate limiting via ContactOTP,
    and sends a 6-digit OTP code to the visitor's inbox.
    Returns (success: bool, message: str, meta: dict) or compatible 2-tuple via helper.
    """
    from .models import ContactOTP

    is_valid, msg, _suggestion = verify_email_address(email)
    if not is_valid:
        return False, msg, {"cooldown_remaining": 0}

    email_clean = email.strip().lower()
    now = timezone.now()
    existing = ContactOTP.objects.filter(email=email_clean).first()

    if existing:
        # Enforce 60s resend cooldown
        elapsed_since_last = (now - existing.last_sent_at).total_seconds()
        if elapsed_since_last < OTP_RESEND_COOLDOWN_SECONDS:
            wait_sec = int(OTP_RESEND_COOLDOWN_SECONDS - elapsed_since_last) + 1
            return (
                False,
                f"Please wait {wait_sec}s before requesting another verification code.",
                {"cooldown_remaining": wait_sec},
            )

        # Enforce 4 requests per 10-minute rolling window
        if (now - existing.window_started_at).total_seconds() < OTP_EXPIRY_SECONDS:
            if existing.request_count >= OTP_MAX_REQUESTS_WINDOW:
                return (
                    False,
                    "Too many OTP requests. Please wait a few minutes before trying again.",
                    {"cooldown_remaining": 120},
                )
            new_count = existing.request_count + 1
            new_window = existing.window_started_at
        else:
            new_count = 1
            new_window = now
    else:
        new_count = 1
        new_window = now

    otp = generate_otp()
    otp_hash = _hash_otp(email_clean, otp)

    subject = f"⚡ {otp} - Samurai Verification Seal (sujalsvs.in)"
    avatar_url = "https://raw.githubusercontent.com/SVSS13/ai-cyberpunk-portfolio/main/frontend/src/assets/profile.png"
    html_content = f"""
    <div style="background-color: #080306; padding: 32px 16px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 560px; margin: 0 auto; background: #12060c; border: 1px solid rgba(255,183,197,0.28); border-radius: 18px; overflow: hidden;">
            <tr>
                <td style="background: linear-gradient(135deg, #2b070b 0%, #12060c 100%); padding: 28px 24px; text-align: center; border-bottom: 1px solid rgba(255,183,197,0.18);">
                    <img src="{avatar_url}" alt="SVS Sujal" width="64" height="64" style="width: 64px; height: 64px; border-radius: 50%; object-fit: cover; border: 2px solid #FFB7C5; display: inline-block; margin-bottom: 12px;" />
                    <h1 style="margin: 0; color: #F5E6D3; font-size: 22px; font-weight: 900;">VERIFICATION SEAL</h1>
                    <p style="margin: 6px 0 0; color: #FFB7C5; font-size: 13px;">S V S Sujal • Portfolio Contact Gateway (sujalsvs.in)</p>
                </td>
            </tr>
            <tr>
                <td style="padding: 28px;">
                    <p style="margin: 0 0 14px; color: #F5E6D3; font-size: 15px;">Greetings, <strong>{name.strip()}</strong>,</p>
                    <p style="margin: 0 0 22px; color: #e2c8be; font-size: 14px; line-height: 1.6;">Use this 6-digit verification code to deliver your verified message directly to Sujal:</p>
                    <div style="background: rgba(204,34,51,0.14); border: 2px solid #FFB7C5; border-radius: 14px; padding: 22px 16px; text-align: center; margin: 18px 0;">
                        <div style="font-family: monospace; font-size: 36px; font-weight: 900; letter-spacing: 0.25em; color: #FFB7C5;">{otp}</div>
                        <p style="margin: 10px 0 0; color: #D4AF37; font-size: 12px; font-weight: 700;">Expires in 10 minutes</p>
                    </div>
                </td>
            </tr>
        </table>
    </div>
    """

    delivered = send_verification_email(
        to_email=email_clean,
        subject=subject,
        html_body=html_content,
        plain_text=f"Your verification code for sujalsvs.in is: {otp} (expires in 10 minutes).",
    )

    if not delivered:
        return (
            False,
            "Email delivery service is temporarily unavailable. Please email svss.officia13@gmail.com directly.",
            {"cooldown_remaining": 0, "delivery_status": "failed"},
        )

    ContactOTP.objects.update_or_create(
        email=email_clean,
        defaults={
            "name": name.strip(),
            "otp_hash": otp_hash,
            "expires_at": now + timedelta(seconds=OTP_EXPIRY_SECONDS),
            "attempts": 0,
            "last_sent_at": now,
            "request_count": new_count,
            "window_started_at": new_window,
        },
    )

    return (
        True,
        f"A 6-digit verification code was sent to {email_clean}.",
        {
            "expires_in": OTP_EXPIRY_SECONDS,
            "cooldown_remaining": OTP_RESEND_COOLDOWN_SECONDS,
            "delivery_status": "sent",
        },
    )


def verify_otp_and_forward_message(name: str, email: str, message: str, user_otp: str):
    """
    Validates user OTP code against ContactOTP. If valid, forwards the message to Sujal's inbox
    and logs a ContactSubmission record in Django Admin.
    """
    from .models import ContactOTP, ContactSubmission

    email_clean = email.strip().lower()
    user_otp_clean = str(user_otp).strip()
    record = ContactOTP.objects.filter(email=email_clean).first()

    if not record:
        return False, "No active verification code found for this email. Please request a new code."

    if timezone.now() > record.expires_at:
        record.delete()
        return False, "Verification code has expired. Please request a new code."

    if record.attempts >= OTP_MAX_ATTEMPTS:
        record.delete()
        return False, "Too many incorrect attempts. Please request a new verification code."

    expected_hash = record.otp_hash
    provided_hash = _hash_otp(email_clean, user_otp_clean)

    if not hmac.compare_digest(expected_hash, provided_hash):
        record.attempts += 1
        record.save(update_fields=["attempts"])
        left = OTP_MAX_ATTEMPTS - record.attempts
        if left <= 0:
            record.delete()
            return False, "Maximum attempts reached. Please request a new verification code."
        return False, f"Invalid verification code. {left} attempt(s) remaining."

    # OTP verified — consume token immediately
    record.delete()

    target_owner = os.getenv("OWNER_EMAIL", "svss.officia13@gmail.com")
    subject = f"⚔️ [Verified Portfolio Message] from {name.strip()}"
    html_owner = f"""
    <div style="background: #080306; color: #F5E6D3; padding: 24px; font-family: sans-serif; border-radius: 12px;">
        <h2 style="color: #FFB7C5; margin-top: 0;">Verified Transmission from sujalsvs.in</h2>
        <p><strong>From:</strong> {name.strip()} ({email_clean})</p>
        <p><strong>Message:</strong></p>
        <div style="background: #14070d; border-left: 3px solid #CC2233; padding: 14px; border-radius: 6px; white-space: pre-wrap;">{message.strip()}</div>
    </div>
    """

    forwarded = send_verification_email(
        to_email=target_owner,
        subject=subject,
        html_body=html_owner,
        plain_text=f"From: {name.strip()} <{email_clean}>\n\n{message.strip()}",
    )

    ContactSubmission.objects.create(
        name=name.strip(),
        email=email_clean,
        message=message.strip(),
        verified=True,
        delivery_status="delivered" if forwarded else "stored_pending_email",
    )

    if forwarded:
        return True, "Your email has been verified and your message was delivered to Sujal!"
    return True, "Your email was verified and your message was securely saved for Sujal!"
