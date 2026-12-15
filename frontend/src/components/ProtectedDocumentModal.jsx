import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaLock,
  FaShieldAlt,
  FaTimes,
  FaSearchPlus,
  FaSearchMinus,
  FaUndo,
  FaEyeSlash,
  FaRedo,
  FaCrosshairs,
  FaBars,
} from "react-icons/fa";
import API from "../services/api";

/**
 * ProtectedDocumentModal
 *
 * Renders verified original academic marksheets, degree certificate & transcript
 * strictly in view-only mode on an HTML5 <canvas> with:
 * - Server-side Pillow PII redaction (DOB, parents' names, USN/Roll/Regn/SATS, QR/barcode)
 * - Server-baked Pillow diagonal watermark + session ID + IST timestamp
 * - Pixel-level Canvas Privacy Spotlight lens (90% of page stays blurred at all times,
 *   auto-blurs on mouse-leave or 2.8s idle to defeat single-shot phone photography)
 * - Zero download button / zero "Open in new tab" / zero raw image URL in DOM
 * - Scoped anti-screenshot & anti-print deterrence (ONLY active while open):
 *   - Blocks right-click, drag, copy, print (@media print blackout)
 *   - Blocks PrintScreen, Ctrl/Cmd+S/P/U/C, F12, DevTools & OS capture hotkeys
 *   - Focus-loss & visibility-change obsidian privacy curtain
 */
export default function ProtectedDocumentModal({ docItem, onClose }) {
  const canvasRef = useRef(null);
  const sharpCanvasRef = useRef(null);
  const blurredCanvasRef = useRef(null);
  const pointerRef = useRef(null); // { x, y } in canvas pixels, or null when blurred
  const idleTimerRef = useRef(null);
  const rafRef = useRef(null);

  const docList = docItem?.documents?.length
    ? docItem.documents
    : docItem?.docSlug
      ? [{ slug: docItem.docSlug, label: docItem.docLabel || docItem.title, icon: "📄" }]
      : [];

  const [activeSlug, setActiveSlug] = useState(
    docItem?.initialSlug || docList[0]?.slug || null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [comingSoonNote, setComingSoonNote] = useState(null);
  const [docMeta, setDocMeta] = useState(null);
  const [zoom, setZoom] = useState(1.0);
  const [lensMode, setLensMode] = useState("loupe"); // "loupe" | "band"
  const [isInspecting, setIsInspecting] = useState(false);
  const [curtainReason, setCurtainReason] = useState(null);
  const [securityToast, setSecurityToast] = useState(null);
  const [canvasReady, setCanvasReady] = useState(false);

  // Sync activeSlug whenever a different card or initialSlug is opened
  useEffect(() => {
    if (!docItem) {
      setActiveSlug(null);
      return;
    }
    const nextSlug =
      docItem.initialSlug ||
      docItem.documents?.[0]?.slug ||
      docItem.docSlug ||
      null;
    setActiveSlug(nextSlug);
    setZoom(1.0);
    setCurtainReason(null);
    pointerRef.current = null;
    setIsInspecting(false);
  }, [docItem]);

  const triggerSecurityWarning = useCallback((msg, activateCurtain = false) => {
    setSecurityToast(msg);
    if (activateCurtain) {
      setCurtainReason(msg);
    }
    window.clearTimeout(triggerSecurityWarning._timer);
    triggerSecurityWarning._timer = window.setTimeout(() => {
      setSecurityToast(null);
    }, 3200);
  }, []);

  const drawRoundedRectPath = (ctx, x, y, w, h, r) => {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  };

  /**
   * Paints the visible canvas:
   * - Full document drawn from pre-blurred offscreen buffer
   * - Only the active Privacy Spotlight window reveals pixels from sharp buffer
   */
  const renderSpotlightFrame = useCallback(
    (modeOverride = null) => {
      const canvas = canvasRef.current;
      const sharp = sharpCanvasRef.current;
      const blurred = blurredCanvasRef.current;
      if (!canvas || !sharp || !blurred) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // 1. Always paint the heavily blurred base layer
      ctx.drawImage(blurred, 0, 0, w, h);

      const pt = pointerRef.current;
      if (!pt) {
        return;
      }

      const activeMode = modeOverride || lensMode;
      const isLandscape = w > h;
      let boxW, boxH;
      if (activeMode === "band") {
        // Horizontal reading strip — ideal for wide marksheet/transcript rows
        boxW = Math.round(w * 0.84);
        boxH = Math.round(h * (isLandscape ? 0.19 : 0.135));
      } else {
        // Focused rectangular spotlight loupe
        boxW = Math.round(w * (isLandscape ? 0.46 : 0.54));
        boxH = Math.round(h * (isLandscape ? 0.30 : 0.20));
      }

      const clampedX = Math.max(boxW / 2, Math.min(w - boxW / 2, pt.x));
      const clampedY = Math.max(boxH / 2, Math.min(h - boxH / 2, pt.y));
      const rx = Math.round(clampedX - boxW / 2);
      const ry = Math.round(clampedY - boxH / 2);

      // 2. Clip and paint ONLY the spotlight window from the sharp buffer
      ctx.save();
      drawRoundedRectPath(ctx, rx, ry, boxW, boxH, 16);
      ctx.clip();
      ctx.drawImage(sharp, 0, 0, w, h);
      ctx.restore();

      // 3. Draw crisp Samurai gold lens frame & subtle corner guides
      ctx.save();
      drawRoundedRectPath(ctx, rx, ry, boxW, boxH, 16);
      ctx.strokeStyle = "rgba(255, 215, 0, 0.82)";
      ctx.lineWidth = Math.max(2, Math.round(w * 0.0025));
      ctx.shadowColor = "rgba(255, 215, 0, 0.45)";
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.restore();
    },
    [lensMode]
  );

  // Re-render spotlight immediately if user toggles between Loupe and Reading Band
  useEffect(() => {
    if (canvasReady) {
      renderSpotlightFrame(lensMode);
    }
  }, [lensMode, canvasReady, renderSpotlightFrame]);

  const clearCanvas = useCallback(() => {
    window.clearTimeout(idleTimerRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    pointerRef.current = null;
    setIsInspecting(false);

    for (const ref of [canvasRef, sharpCanvasRef, blurredCanvasRef]) {
      const c = ref.current;
      if (c) {
        const ctx = c.getContext("2d");
        if (ctx) ctx.clearRect(0, 0, c.width, c.height);
      }
    }
    sharpCanvasRef.current = null;
    blurredCanvasRef.current = null;
  }, []);

  const paintToCanvas = useCallback(
    (b64, mimeType, meta) => {
      const canvas = canvasRef.current;
      if (!canvas || !b64) return;

      const binary = window.atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: mimeType || "image/webp" });
      const objectUrl = URL.createObjectURL(blob);

      const img = new Image();
      img.onload = () => {
        try {
          const w = img.naturalWidth || meta.width || 1050;
          const h = img.naturalHeight || meta.height || 1500;
          canvas.width = w;
          canvas.height = h;

          // Build offscreen sharp buffer (never added to DOM)
          const sharp = document.createElement("canvas");
          sharp.width = w;
          sharp.height = h;
          const sCtx = sharp.getContext("2d");
          sCtx.drawImage(img, 0, 0, w, h);

          // Secondary subtle client-side protective overlay baked onto sharp pixels
          sCtx.save();
          sCtx.globalAlpha = 0.075;
          sCtx.fillStyle = "#ffffff";
          sCtx.font = `bold ${Math.max(16, Math.round(w * 0.021))}px sans-serif`;
          sCtx.translate(w / 2, h / 2);
          sCtx.rotate(-Math.PI / 6);
          const label = `VIEW ONLY • PII REDACTED • SUJALSVS.IN • #${meta.watermark_id || "VERIFIED"}`;
          for (let y = -h; y < h; y += 220) {
            sCtx.fillText(label, -w * 0.48, y);
          }
          sCtx.restore();

          // Build offscreen heavily blurred buffer (anti-full-page photo base)
          const blurred = document.createElement("canvas");
          blurred.width = w;
          blurred.height = h;
          const bCtx = blurred.getContext("2d");
          bCtx.filter = "blur(16px)";
          // Slightly overscan drawImage so blur edges stay opaque
          bCtx.drawImage(sharp, -18, -18, w + 36, h + 36);
          bCtx.filter = "none";
          bCtx.fillStyle = "rgba(10, 4, 7, 0.34)";
          bCtx.fillRect(0, 0, w, h);

          sharpCanvasRef.current = sharp;
          blurredCanvasRef.current = blurred;
          pointerRef.current = null;
          setIsInspecting(false);

          setCanvasReady(true);
          renderSpotlightFrame();
        } finally {
          URL.revokeObjectURL(objectUrl);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        setError("Failed to render protected document onto secure canvas.");
      };
      img.src = objectUrl;
    },
    [renderSpotlightFrame]
  );

  const scheduleBlurOnIdle = useCallback(() => {
    window.clearTimeout(idleTimerRef.current);
    // Auto-blur after 2.8s of pointer stillness (defeats stepping back with a phone camera)
    idleTimerRef.current = window.setTimeout(() => {
      pointerRef.current = null;
      setIsInspecting(false);
      renderSpotlightFrame();
    }, 2800);
  }, [renderSpotlightFrame]);

  const updateSpotlightFromEvent = useCallback(
    (clientX, clientY, isTouch = false) => {
      const canvas = canvasRef.current;
      if (!canvas || !sharpCanvasRef.current) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (clientX - rect.left) * scaleX;
      // Offset upward slightly on touch so the user's finger does not obscure text
      const yOffset = isTouch ? -rect.height * 0.06 : 0;
      const y = (clientY + yOffset - rect.top) * scaleY;

      pointerRef.current = { x, y };
      if (!isInspecting) setIsInspecting(true);

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        renderSpotlightFrame();
      });

      scheduleBlurOnIdle();
    },
    [isInspecting, renderSpotlightFrame, scheduleBlurOnIdle]
  );

  const hideSpotlight = useCallback(() => {
    window.clearTimeout(idleTimerRef.current);
    pointerRef.current = null;
    setIsInspecting(false);
    renderSpotlightFrame();
  }, [renderSpotlightFrame]);

  const fetchDocument = useCallback(
    async (slugToFetch) => {
      const slug = slugToFetch || activeSlug;
      if (!slug) return;
      setLoading(true);
      setError(null);
      setComingSoonNote(null);
      setCanvasReady(false);
      clearCanvas();

      try {
        const res = await API.post(`credentials/academic/${slug}/view/`);
        const data = res.data;
        setDocMeta({
          title: data.title,
          issuer: data.issuer,
          year: data.year,
          score: data.score,
          watermark_id: data.watermark_id,
          viewed_at: data.viewed_at,
          width: data.width,
          height: data.height,
        });
        setLoading(false);
        requestAnimationFrame(() => {
          paintToCanvas(data.image_b64, data.mime_type, data);
        });
      } catch (err) {
        setLoading(false);
        const status = err?.response?.status;
        const errData = err?.response?.data;
        if (status === 404 && errData?.coming_soon_note) {
          setComingSoonNote(errData.coming_soon_note);
        } else if (status === 429) {
          setError("Rate limit reached. Please wait a minute before viewing again.");
        } else {
          setError(
            errData?.error ||
              "Protected vault is waking up or unavailable right now. Please retry in a few seconds."
          );
        }
      }
    },
    [activeSlug, clearCanvas, paintToCanvas]
  );

  useEffect(() => {
    if (!docItem || !activeSlug) return;
    setZoom(1.0);
    fetchDocument(activeSlug);
    return () => {
      clearCanvas();
    };
  }, [docItem, activeSlug, fetchDocument, clearCanvas]);

  // Scoped anti-screenshot, anti-print, and focus-loss curtain guards
  // ONLY mounted while ProtectedDocumentModal is open!
  useEffect(() => {
    if (!docItem) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const styleEl = document.createElement("style");
    styleEl.setAttribute("data-protected-vault", "true");
    styleEl.textContent = `
      @media print {
        body * { visibility: hidden !important; }
        .protected-vault-print-shield,
        .protected-vault-print-shield * {
          visibility: visible !important;
          display: flex !important;
        }
      }
    `;
    document.head.appendChild(styleEl);

    const checkDockedDevTools = () => {
      const widthGap = window.outerWidth - window.innerWidth;
      const heightGap = window.outerHeight - window.innerHeight;
      if (widthGap > 200 || heightGap > 200) {
        hideSpotlight();
        setCurtainReason("Developer Tools detected — close DevTools and click to resume protected view.");
      }
    };

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }

      const k = (e.key || "").toLowerCase();
      const mod = e.ctrlKey || e.metaKey;

      const isPrintScreen = e.key === "PrintScreen" || e.code === "PrintScreen" || e.keyCode === 44;
      const isMacScreenshot = e.metaKey && e.shiftKey && ["3", "4", "5"].includes(k);
      const isWinSnip = e.metaKey && e.shiftKey && k === "s";
      const isBlockedMod =
        (mod && ["s", "p", "u", "c", "a"].includes(k)) ||
        (mod && e.shiftKey && ["s", "i", "j", "c"].includes(k)) ||
        e.key === "F12";

      if (isPrintScreen || isMacScreenshot || isWinSnip || isBlockedMod) {
        e.preventDefault();
        e.stopPropagation();
        hideSpotlight();
        if (isPrintScreen && navigator.clipboard?.writeText) {
          navigator.clipboard
            .writeText("Protected View-Only Credential (sujalsvs.in) — Screenshots & copying disabled.")
            .catch(() => {});
        }
        triggerSecurityWarning(
          "Protected Original — Screenshots, saving, printing & copying are disabled.",
          isPrintScreen || isMacScreenshot || isWinSnip || e.key === "F12" || (mod && e.shiftKey)
        );
      }
    };

    const onKeyUp = (e) => {
      if (e.key === "PrintScreen" || e.code === "PrintScreen" || e.keyCode === 44) {
        hideSpotlight();
        if (navigator.clipboard?.writeText) {
          navigator.clipboard
            .writeText("Protected View-Only Credential (sujalsvs.in) — Screenshots & copying disabled.")
            .catch(() => {});
        }
        triggerSecurityWarning(
          "Screenshot attempt detected — Protected canvas shielded.",
          true
        );
      }
    };

    const onWindowBlur = () => {
      hideSpotlight();
      setCurtainReason("Window lost focus — Protected original hidden for privacy. Click to resume.");
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        hideSpotlight();
        setCurtainReason("Tab hidden — Protected original shielded. Click to resume.");
      }
    };

    const onContextMenu = (e) => {
      e.preventDefault();
      triggerSecurityWarning("Right-click & Save As are disabled on original credentials.");
    };

    const onCopyOrCut = (e) => {
      e.preventDefault();
      triggerSecurityWarning("Copying is disabled on original credentials.");
    };

    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", onKeyUp, true);
    window.addEventListener("blur", onWindowBlur);
    window.addEventListener("resize", checkDockedDevTools);
    document.addEventListener("visibilitychange", onVisibilityChange);
    document.addEventListener("contextmenu", onContextMenu, true);
    document.addEventListener("copy", onCopyOrCut, true);
    document.addEventListener("cut", onCopyOrCut, true);

    checkDockedDevTools();

    return () => {
      document.body.style.overflow = prevOverflow;
      if (styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", onKeyUp, true);
      window.removeEventListener("blur", onWindowBlur);
      window.removeEventListener("resize", checkDockedDevTools);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.removeEventListener("contextmenu", onContextMenu, true);
      document.removeEventListener("copy", onCopyOrCut, true);
      document.removeEventListener("cut", onCopyOrCut, true);
    };
  }, [docItem, onClose, triggerSecurityWarning, hideSpotlight]);

  if (!docItem) return null;

  const modalContent = (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 99999,
          background: "rgba(5, 2, 4, 0.92)",
          backdropFilter: "blur(14px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "16px",
          userSelect: "none",
          WebkitUserSelect: "none",
          WebkitTouchCallout: "none",
        }}
      >
        {/* Print-only blackout shield */}
        <div
          className="protected-vault-print-shield"
          style={{
            display: "none",
            position: "fixed",
            inset: 0,
            background: "#000",
            color: "#FFD700",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1.4rem",
            fontWeight: 800,
            textAlign: "center",
            padding: 40,
            zIndex: 999999,
          }}
        >
          🔒 PROTECTED VIEW-ONLY ACADEMIC CREDENTIAL (SUJALSVS.IN) — PRINTING DISABLED
        </div>

        <motion.div
          initial={{ scale: 0.96, opacity: 0, y: 14 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 14 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => e.stopPropagation()}
          style={{
            width: "min(980px, 100%)",
            height: "min(92vh, 880px)",
            background: "linear-gradient(160deg, rgba(20, 7, 12, 0.98), rgba(9, 3, 6, 0.99))",
            border: "1px solid rgba(212, 175, 55, 0.42)",
            borderRadius: "18px",
            boxShadow: "0 28px 90px rgba(0, 0, 0, 0.85), 0 0 40px rgba(204, 34, 51, 0.2)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            position: "relative",
          }}
        >
          {/* Header Bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              padding: "14px 18px",
              borderBottom: "1px solid rgba(255, 183, 197, 0.16)",
              background: "rgba(255, 255, 255, 0.03)",
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
              {docItem.logo && (
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(212,175,55,0.3)",
                    padding: 4,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <img
                    src={docItem.logo}
                    alt={docItem.institute}
                    draggable={false}
                    style={{ width: "100%", height: "100%", objectFit: "contain" }}
                  />
                </div>
              )}
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      fontSize: "0.66rem",
                      fontWeight: 800,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: "#FFD700",
                      background: "rgba(255, 215, 0, 0.12)",
                      border: "1px solid rgba(255, 215, 0, 0.35)",
                      borderRadius: 99,
                      padding: "2px 9px",
                    }}
                  >
                    <FaLock size={9} /> Privacy Spotlight Vault
                  </span>
                  <h3
                    style={{
                      fontSize: "0.94rem",
                      fontWeight: 800,
                      color: "var(--text-primary)",
                      margin: 0,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {docMeta?.title || docItem.title}
                  </h3>
                </div>
                <p
                  style={{
                    fontSize: "0.74rem",
                    color: "var(--text-muted)",
                    margin: "3px 0 0",
                  }}
                >
                  {docMeta?.issuer || docItem.institute} · {docMeta?.score || docItem.score}
                  {docMeta?.watermark_id ? ` · Stamp #${docMeta.watermark_id}` : ""}
                </p>
              </div>
            </div>

            {/* Lens Mode, Zoom & Close Controls (Strictly NO Download / NO Open-Tab) */}
            <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
              {canvasReady && !curtainReason && (
                <>
                  <button
                    onClick={() => setLensMode((m) => (m === "loupe" ? "band" : "loupe"))}
                    className="btn-ghost"
                    style={{
                      padding: "6px 10px",
                      fontSize: "0.72rem",
                      borderColor: "rgba(255, 215, 0, 0.38)",
                      color: "#FFD700",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                    }}
                    title="Switch between Spotlight Loupe and Wide Row Reading Band"
                  >
                    {lensMode === "loupe" ? <FaCrosshairs /> : <FaBars />}
                    {lensMode === "loupe" ? "Spotlight" : "Wide Row"}
                  </button>
                  <button
                    onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
                    className="btn-ghost"
                    style={{ padding: "6px 9px", fontSize: "0.75rem" }}
                    title="Zoom Out"
                    aria-label="Zoom Out"
                  >
                    <FaSearchMinus />
                  </button>
                  <span
                    style={{
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      color: "var(--text-secondary)",
                      minWidth: 42,
                      textAlign: "center",
                    }}
                  >
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.15).toFixed(2)))}
                    className="btn-ghost"
                    style={{ padding: "6px 9px", fontSize: "0.75rem" }}
                    title="Zoom In"
                    aria-label="Zoom In"
                  >
                    <FaSearchPlus />
                  </button>
                  <button
                    onClick={() => setZoom(1.0)}
                    className="btn-ghost"
                    style={{ padding: "6px 9px", fontSize: "0.75rem" }}
                    title="Reset Zoom"
                    aria-label="Reset Zoom"
                  >
                    <FaUndo />
                  </button>
                </>
              )}
              <button
                onClick={onClose}
                style={{
                  background: "rgba(204, 34, 51, 0.2)",
                  border: "1px solid rgba(255, 183, 197, 0.3)",
                  color: "#fff",
                  borderRadius: 9,
                  padding: "6px 11px",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: "0.76rem",
                  fontWeight: 700,
                }}
                aria-label="Close protected viewer"
              >
                <FaTimes /> Close
              </button>
            </div>
          </div>

          {/* Document Switcher Tabs (e.g., B.Tech Degree Certificate + Official Transcript) */}
          {docList.length > 1 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "9px 18px",
                background: "rgba(255, 255, 255, 0.025)",
                borderBottom: "1px solid rgba(255, 183, 197, 0.14)",
                flexWrap: "wrap",
              }}
            >
              {docList.map((tab) => {
                const isActive = tab.slug === activeSlug;
                return (
                  <button
                    key={tab.slug}
                    onClick={() => {
                      if (tab.slug !== activeSlug) {
                        setActiveSlug(tab.slug);
                      }
                    }}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "6px 14px",
                      borderRadius: "9px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      transition: "all 0.18s ease",
                      background: isActive
                        ? "linear-gradient(135deg, rgba(255, 215, 0, 0.22), rgba(204, 34, 51, 0.26))"
                        : "rgba(255, 255, 255, 0.04)",
                      border: isActive
                        ? "1px solid rgba(255, 215, 0, 0.65)"
                        : "1px solid rgba(255, 183, 197, 0.18)",
                      color: isActive ? "#FFD700" : "var(--text-secondary)",
                      boxShadow: isActive ? "0 0 14px rgba(255, 215, 0, 0.16)" : "none",
                    }}
                  >
                    <span>{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Security Notice Strip */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
              padding: "7px 18px",
              background: "rgba(204, 34, 51, 0.11)",
              borderBottom: "1px solid rgba(204, 34, 51, 0.25)",
              fontSize: "0.72rem",
              color: "var(--sakura)",
              flexWrap: "wrap",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
              <FaShieldAlt />
              Sensitive IDs Redacted Server-Side · Move Cursor / Touch to Reveal Through Privacy Spotlight (Auto-Blurs When Idle)
            </span>
            {docMeta?.viewed_at && (
              <span style={{ color: "var(--text-muted)", fontFamily: "monospace", fontSize: "0.68rem" }}>
                Rendered: {docMeta.viewed_at}
              </span>
            )}
          </div>

          {/* Security Toast */}
          {securityToast && (
            <div
              style={{
                position: "absolute",
                top: 118,
                left: "50%",
                transform: "translateX(-50%)",
                zIndex: 50,
                background: "rgba(180, 20, 42, 0.96)",
                border: "1px solid #FFD700",
                color: "#fff",
                padding: "8px 16px",
                borderRadius: 99,
                fontSize: "0.76rem",
                fontWeight: 700,
                boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
                whiteSpace: "nowrap",
              }}
            >
              🛡️ {securityToast}
            </div>
          )}

          {/* Main Protected Canvas Viewport */}
          <div
            style={{
              flex: 1,
              overflow: "auto",
              position: "relative",
              display: "flex",
              alignItems: loading || error || comingSoonNote ? "center" : "flex-start",
              justifyContent: "center",
              padding: "20px",
              background:
                "radial-gradient(circle at top, rgba(204, 34, 51, 0.08), rgba(6, 2, 4, 0.98) 65%)",
            }}
          >
            {loading && (
              <div style={{ textAlign: "center", color: "var(--text-secondary)", padding: 28 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    border: "3px solid rgba(255, 215, 0, 0.2)",
                    borderTopColor: "#FFD700",
                    margin: "0 auto 14px",
                    animation: "spin 0.9s linear infinite",
                  }}
                />
                <p style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>
                  Redacting Sensitive IDs &amp; Watermarking Original…
                </p>
                <p style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                  Streaming view-only privacy canvas directly from private server vault.
                </p>
              </div>
            )}

            {!loading && comingSoonNote && (
              <div style={{ textAlign: "center", maxWidth: 440, padding: 28 }}>
                <div style={{ fontSize: "2.4rem", marginBottom: 10 }}>🎓</div>
                <h4 style={{ color: "var(--gold)", fontSize: "1.05rem", marginBottom: 8 }}>
                  Vault Ready — Pending Graduation
                </h4>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.86rem", lineHeight: 1.65 }}>
                  {comingSoonNote}
                </p>
              </div>
            )}

            {!loading && error && (
              <div style={{ textAlign: "center", maxWidth: 440, padding: 28 }}>
                <div style={{ fontSize: "2rem", marginBottom: 10 }}>🛡️</div>
                <p style={{ color: "var(--sakura)", fontSize: "0.88rem", lineHeight: 1.6, marginBottom: 16 }}>
                  {error}
                </p>
                <button
                  onClick={() => fetchDocument(activeSlug)}
                  className="btn-primary"
                  style={{ fontSize: "0.78rem", padding: "8px 16px" }}
                >
                  <FaRedo /> Retry Secure Load
                </button>
              </div>
            )}

            {/* Protected Canvas Container */}
            <div
              style={{
                display: !loading && !error && !comingSoonNote ? "inline-block" : "none",
                position: "relative",
                transform: `scale(${zoom})`,
                transformOrigin: "top center",
                transition: "transform 0.18s ease",
                filter: curtainReason ? "blur(36px)" : "none",
                opacity: curtainReason ? 0.04 : 1,
                borderRadius: 10,
                overflow: "hidden",
                boxShadow: "0 18px 60px rgba(0, 0, 0, 0.75)",
                border: "1px solid rgba(212, 175, 55, 0.3)",
              }}
            >
              <canvas
                ref={canvasRef}
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
                style={{
                  display: "block",
                  maxWidth: "min(820px, 86vw)",
                  height: "auto",
                  pointerEvents: "none",
                }}
              />
              {/* Interactive Privacy Spotlight shield over canvas */}
              <div
                onMouseMove={(e) => updateSpotlightFromEvent(e.clientX, e.clientY, false)}
                onMouseDown={(e) => updateSpotlightFromEvent(e.clientX, e.clientY, false)}
                onMouseLeave={hideSpotlight}
                onTouchStart={(e) => {
                  const t = e.touches?.[0];
                  if (t) updateSpotlightFromEvent(t.clientX, t.clientY, true);
                }}
                onTouchMove={(e) => {
                  const t = e.touches?.[0];
                  if (t) updateSpotlightFromEvent(t.clientX, t.clientY, true);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  triggerSecurityWarning("Right-click & downloading are disabled on original credentials.");
                }}
                onDragStart={(e) => e.preventDefault()}
                style={{
                  position: "absolute",
                  inset: 0,
                  zIndex: 5,
                  background: "transparent",
                  cursor: "crosshair",
                }}
              />

              {/* Idle Blurred Guidance Pill (disappears immediately when inspecting) */}
              {canvasReady && !isInspecting && !curtainReason && (
                <div
                  style={{
                    position: "absolute",
                    top: "24%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    zIndex: 8,
                    pointerEvents: "none",
                    background: "rgba(12, 4, 8, 0.92)",
                    border: "1px solid rgba(255, 215, 0, 0.65)",
                    borderRadius: 14,
                    padding: "12px 20px",
                    textAlign: "center",
                    boxShadow: "0 12px 40px rgba(0, 0, 0, 0.8)",
                    maxWidth: "86%",
                  }}
                >
                  <div style={{ color: "#FFD700", fontWeight: 800, fontSize: "0.84rem", marginBottom: 4 }}>
                    🔦 Privacy Spotlight Active
                  </div>
                  <div style={{ color: "var(--text-secondary)", fontSize: "0.74rem", lineHeight: 1.45 }}>
                    Move your cursor or touch across the document to inspect clearly. Full-page capture stays blurred.
                  </div>
                </div>
              )}
            </div>

            {/* Instant Focus-Loss / Anti-Screenshot Privacy Curtain */}
            {curtainReason && !loading && !error && !comingSoonNote && (
              <div
                onClick={() => {
                  const widthGap = window.outerWidth - window.innerWidth;
                  const heightGap = window.outerHeight - window.innerHeight;
                  if (widthGap > 200 || heightGap > 200) {
                    triggerSecurityWarning("Please close Developer Tools before resuming view.");
                    return;
                  }
                  setCurtainReason(null);
                }}
                style={{
                  position: "absolute",
                  inset: 0,
                  zIndex: 30,
                  background: "rgba(6, 2, 4, 0.97)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  padding: "28px",
                  cursor: "pointer",
                }}
              >
                <FaEyeSlash style={{ fontSize: "2.4rem", color: "#FFD700", marginBottom: 14 }} />
                <h4 style={{ color: "var(--text-primary)", fontSize: "1.05rem", marginBottom: 8 }}>
                  Protected Document Shielded
                </h4>
                <p
                  style={{
                    color: "var(--text-secondary)",
                    fontSize: "0.84rem",
                    maxWidth: 420,
                    lineHeight: 1.6,
                    marginBottom: 18,
                  }}
                >
                  {curtainReason}
                </p>
                <span className="btn-primary" style={{ fontSize: "0.78rem", padding: "8px 18px" }}>
                  Click Anywhere to Resume Viewing
                </span>
              </div>
            )}
          </div>
        </motion.div>

        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
