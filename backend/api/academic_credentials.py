"""
Protected View-Only Academic Credentials Loader & Server-Side Watermarking Engine.

Reads original marksheets and future degree certificates strictly from private
runtime storage (Render Secret Files at /etc/secrets/ or local gitignored
backend/private_credentials/) — NEVER committed to GitHub and NEVER exposed
under static/ or media/.

Every view request bakes an anti-forgery diagonal watermark and timestamp into
the image pixels server-side using Pillow before returning an inline payload
for HTML5 <canvas> rendering.
"""

import base64
import hashlib
import io
import logging
import os
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

from django.conf import settings
from PIL import Image, ImageDraw, ImageFont

IST = timezone(timedelta(hours=5, minutes=30))

logger = logging.getLogger(__name__)

# Registry of supported academic credentials.
# Managed via Render Secret Files (/etc/secrets/*.b64) or local gitignored private_credentials/.
ACADEMIC_DOCUMENTS = {
    "btech-degree": {
        "slug": "btech-degree",
        "stem": "btech_degree",
        "env_key": "ACADEMIC_CRED_BTECH_DEGREE_B64",
        "title": "B.Tech in Computer Science & Engineering — Official Degree Certificate",
        "short_label": "Degree Certificate",
        "issuer": "Dayananda Sagar University (DSU), Bengaluru",
        "year": "Conferred 28 Oct 2026 (2022 – 2026)",
        "score": "CGPA: 7.85 · First Class with Distinction",
        "coming_soon_note": "Original B.Tech Degree Certificate (Dayananda Sagar University).",
    },
    "btech-transcript": {
        "slug": "btech-transcript",
        "stem": "btech_transcript",
        "env_key": "ACADEMIC_CRED_BTECH_TRANSCRIPT_B64",
        "title": "B.Tech in Computer Science & Engineering — Official Transcript (Sem I–VIII)",
        "short_label": "Official Transcript (Sem I–VIII)",
        "issuer": "Dayananda Sagar University (DSU), Bengaluru",
        "year": "Oct 2022 – Jun 2026 · 8 Semesters",
        "score": "CGPA: 7.85 · VIII Sem SGPA: 10.00 · Distinction",
        "coming_soon_note": "Official 8-Semester B.Tech Transcript (Dayananda Sagar University).",
    },
    "class-12": {
        "slug": "class-12",
        "stem": "class12_marksheet",
        "env_key": "ACADEMIC_CRED_CLASS12_B64",
        "title": "Class XII (II PUC) — Official Pre-University Marks Certificate",
        "short_label": "Original Class XII Marksheet",
        "issuer": "Government of Karnataka — Dept. of Pre-University Education",
        "year": "April 2022 · Narayana PU College, Bengaluru",
        "score": "474 / 600 (79% · First Class)",
        "coming_soon_note": "Verified Karnataka II PUC original certificate.",
    },
    "class-10": {
        "slug": "class-10",
        "stem": "class10_marksheet",
        "env_key": "ACADEMIC_CRED_CLASS10_B64",
        "title": "Class X (CBSE) — Official Marks Statement cum Certificate",
        "short_label": "Original Class X Marksheet",
        "issuer": "Central Board of Secondary Education (CBSE), Delhi",
        "year": "2020 · The Aditya Birla Public School, Adityanagar",
        "score": "72% (Pass)",
        "coming_soon_note": "Verified CBSE Class X original certificate.",
    },
}

SUPPORTED_EXTENSIONS = (".b64", ".webp", ".jpg", ".jpeg", ".png")

# Normalized (x1, y1, x2, y2, label) server-side PII redaction rectangles per document.
# Applied via Pillow BEFORE pixels ever leave the server so sensitive government IDs,
# DOB, parents' names, and QR/barcodes are never transmitted in any form.
PII_REDACTION_BOXES = {
    "btech-degree": [
        # USN: ENG22CS0426 (keeps 'bearing USN:' visible)
        (0.493, 0.313, 0.608, 0.340, "USN PROTECTED"),
    ],
    "btech-transcript": [
        # University Seat No.: ENG22CS0426
        (0.214, 0.181, 0.345, 0.200, "USN PROTECTED"),
    ],
    "class-12": [
        # Top-left certificate serial no (172936)
        (0.088, 0.068, 0.242, 0.098, "PROTECTED"),
        # Top-right SATS No
        (0.770, 0.048, 0.935, 0.068, "PROTECTED"),
        # Left QR code
        (0.095, 0.130, 0.214, 0.214, "QR HIDDEN"),
        # Mother's Name value
        (0.210, 0.382, 0.390, 0.405, "PROTECTED"),
        # Father's Name value
        (0.210, 0.420, 0.415, 0.443, "PROTECTED"),
        # Top-right Register No value
        (0.790, 0.378, 0.925, 0.408, "PROTECTED"),
        # Barcode under Register No
        (0.695, 0.417, 0.922, 0.451, "BARCODE HIDDEN"),
        # Register No column inside marks table (all 6 rows)
        (0.285, 0.502, 0.365, 0.708, "REG NO"),
        # Bottom-center micro serial no (072936)
        (0.456, 0.802, 0.555, 0.822, "PROTECTED"),
    ],
    "class-10": [
        # Top-edge micro batch code (4001658)
        (0.155, 0.000, 0.228, 0.014, ""),
        # Top-left S.No. (0321659)
        (0.220, 0.046, 0.358, 0.075, "PROTECTED"),
        # Top-right Regn.No.
        (0.785, 0.047, 0.960, 0.072, "PROTECTED"),
        # Roll No.
        (0.168, 0.316, 0.282, 0.338, "PROTECTED"),
        # Mother's Name
        (0.218, 0.350, 0.352, 0.372, "PROTECTED"),
        # Father's / Guardian's Name
        (0.310, 0.388, 0.480, 0.412, "PROTECTED"),
        # Date of Birth (digits + words)
        (0.198, 0.422, 0.625, 0.444, "DOB PROTECTED"),
    ],
}


def _apply_pii_redactions(base: Image.Image, slug: str) -> Image.Image:
    """Mask sensitive identity fields server-side before watermarking/encoding."""
    boxes = PII_REDACTION_BOXES.get(slug)
    if not boxes:
        return base

    w, h = base.size
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    for x1_r, y1_r, x2_r, y2_r, label in boxes:
        x1, y1 = int(w * x1_r), int(h * y1_r)
        x2, y2 = int(w * x2_r), int(h * y2_r)
        box_w = max(1, x2 - x1)
        box_h = max(1, y2 - y1)

        # Solid obsidian shield with subtle gold border
        draw.rounded_rectangle(
            [(x1, y1), (x2, y2)],
            radius=min(6, box_h // 4),
            fill=(16, 8, 12, 255),
            outline=(212, 175, 55, 220),
            width=max(1, min(2, box_h // 14)),
        )

        # Centered label only when box has enough room
        if box_w >= 48 and box_h >= 16:
            lbl_size = max(9, min(14, int(box_h * 0.46)))
            lbl_font = _load_font(lbl_size)
            tb = draw.textbbox((0, 0), label, font=lbl_font)
            tw, th = tb[2] - tb[0], tb[3] - tb[1]
            if tw <= box_w - 6 and th <= box_h - 4:
                draw.text(
                    (x1 + (box_w - tw) // 2, y1 + (box_h - th) // 2 - 1),
                    label,
                    font=lbl_font,
                    fill=(255, 215, 140, 235),
                )

    return Image.alpha_composite(base, overlay)


def _candidate_directories() -> list[Path]:
    """Return ordered list of private directories to search for secret files."""
    dirs: list[Path] = []
    custom_dir = os.getenv("ACADEMIC_CREDENTIALS_DIR", "").strip()
    if custom_dir:
        dirs.append(Path(custom_dir))

    # Render Secret Files default mount directory
    dirs.append(Path("/etc/secrets"))

    # Local gitignored development vault
    dirs.append(Path(settings.BASE_DIR) / "private_credentials")
    return dirs


def _locate_document_source(meta: dict) -> tuple[str, str | Path] | None:
    """Locate a private credential in secret files or env var without exposing paths."""
    stem = meta["stem"]
    for directory in _candidate_directories():
        if not directory.is_dir():
            continue
        for ext in SUPPORTED_EXTENSIONS:
            candidate = directory / f"{stem}{ext}"
            if candidate.is_file() and candidate.stat().st_size > 0:
                return ("file", candidate)

    env_val = os.getenv(meta["env_key"], "").strip()
    if env_val:
        return ("env", env_val)

    return None


def _load_raw_image_bytes(source_type: str, source_value: str | Path) -> bytes:
    """Decode raw image bytes from either a .b64 secret file, raw image file, or env var."""
    if source_type == "env":
        return base64.b64decode("".join(str(source_value).split()))

    path = Path(source_value)
    if path.suffix.lower() == ".b64":
        raw_text = path.read_text(encoding="utf-8")
        cleaned = "".join(raw_text.split())
        return base64.b64decode(cleaned)

    return path.read_bytes()


def _load_font(size: int):
    """Load a crisp scalable font with safe fallback across minimal Linux containers."""
    for font_path in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/TTF/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ):
        if os.path.isfile(font_path):
            try:
                return ImageFont.truetype(font_path, size=size)
            except Exception:
                pass
    try:
        return ImageFont.load_default(size=size)
    except TypeError:
        return ImageFont.load_default()


def _bake_watermark(raw_bytes: bytes, slug: str, viewer_fingerprint: str) -> tuple[bytes, int, int, str, str]:
    """
    Open the original document image in memory, bake a repeating diagonal
    anti-forgery watermark plus unique IST session stamp directly into the
    pixels, and return compressed WebP bytes.
    """
    now_ist = datetime.now(IST)
    timestamp_str = now_ist.strftime("%Y-%m-%d %H:%M IST")
    watermark_id = hashlib.sha256(
        f"{slug}:{viewer_fingerprint}:{int(time.time())}".encode("utf-8")
    ).hexdigest()[:8].upper()

    with Image.open(io.BytesIO(raw_bytes)) as src:
        base = src.convert("RGBA")

    # Apply server-side PII redaction masks before diagonal watermarking
    base = _apply_pii_redactions(base, slug)

    w, h = base.size

    # Build oversized transparent watermark layer, then rotate -32 deg and crop to base size
    diag = int((w**2 + h**2) ** 0.5) + 200
    wm_layer = Image.new("RGBA", (diag, diag), (0, 0, 0, 0))
    draw = ImageDraw.Draw(wm_layer)

    font_size = max(18, int(w * 0.022))
    font = _load_font(font_size)
    wm_text = f"VERIFIED ORIGINAL  •  S V S SUJAL  •  SUJALSVS.IN  •  VIEW ONLY (#{watermark_id})"

    bbox = draw.textbbox((0, 0), wm_text, font=font)
    text_w = (bbox[2] - bbox[0]) + 110
    text_h = (bbox[3] - bbox[1]) + 135

    row_idx = 0
    y = 0
    while y < diag:
        x_offset = (row_idx % 2) * (text_w // 2)
        x = -x_offset
        while x < diag:
            # Subtle light outline + crimson tint so watermark stays visible on both light & dark ink
            draw.text((x + 1, y + 1), wm_text, font=font, fill=(255, 255, 255, 58))
            draw.text((x, y), wm_text, font=font, fill=(165, 20, 42, 62))
            x += text_w
        y += text_h
        row_idx += 1

    rotated = wm_layer.rotate(32, resample=Image.Resampling.BICUBIC, expand=False)
    left = (rotated.width - w) // 2
    top = (rotated.height - h) // 2
    cropped_wm = rotated.crop((left, top, left + w, top + h))

    composed = Image.alpha_composite(base, cropped_wm)

    # Add a slim bottom verification ribbon directly into the image
    ribbon_h = max(32, int(h * 0.026))
    ribbon_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    rdraw = ImageDraw.Draw(ribbon_layer)
    rdraw.rectangle([(0, h - ribbon_h), (w, h)], fill=(12, 4, 8, 215))
    ribbon_font = _load_font(max(12, int(ribbon_h * 0.36)))
    ribbon_text = f"PROTECTED VIEW-ONLY  |  S V S SUJAL  |  SUJALSVS.IN  |  {timestamp_str}  |  #{watermark_id}"
    rb = rdraw.textbbox((0, 0), ribbon_text, font=ribbon_font)
    rx = max(12, (w - (rb[2] - rb[0])) // 2)
    ry = h - ribbon_h + max(4, (ribbon_h - (rb[3] - rb[1])) // 2 - 2)
    rdraw.text((rx, ry), ribbon_text, font=ribbon_font, fill=(255, 215, 160, 235))

    final_img = Image.alpha_composite(composed, ribbon_layer).convert("RGB")
    out = io.BytesIO()
    final_img.save(out, format="WEBP", quality=80, method=4)
    return out.getvalue(), w, h, watermark_id, timestamp_str


def get_academic_documents_status() -> dict:
    """Return availability status and public metadata for all academic credentials."""
    documents = {}
    for slug, meta in ACADEMIC_DOCUMENTS.items():
        available = _locate_document_source(meta) is not None
        documents[slug] = {
            "slug": slug,
            "available": available,
            "title": meta["title"],
            "short_label": meta["short_label"],
            "issuer": meta["issuer"],
            "year": meta["year"],
            "score": meta["score"],
            "coming_soon_note": meta["coming_soon_note"],
        }
    return documents


def get_watermarked_academic_document(slug: str, viewer_fingerprint: str = "anon") -> dict | None:
    """
    Load and watermark a protected academic document by slug.
    Returns None if slug is unknown or secret file is not configured yet.
    """
    meta = ACADEMIC_DOCUMENTS.get(slug)
    if not meta:
        return None

    located = _locate_document_source(meta)
    if not located:
        return None

    source_type, source_value = located
    raw_bytes = _load_raw_image_bytes(source_type, source_value)
    wm_bytes, width, height, watermark_id, timestamp_str = _bake_watermark(
        raw_bytes, slug, viewer_fingerprint
    )

    return {
        "slug": slug,
        "title": meta["title"],
        "short_label": meta["short_label"],
        "issuer": meta["issuer"],
        "year": meta["year"],
        "score": meta["score"],
        "mime_type": "image/webp",
        "width": width,
        "height": height,
        "watermark_id": watermark_id,
        "viewed_at": timestamp_str,
        "image_b64": base64.b64encode(wm_bytes).decode("ascii"),
    }
