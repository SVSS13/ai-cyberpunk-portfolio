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
} from "react-icons/fa";
import API from "../services/api";

/**
 * ProtectedDocumentModal
 *
 * Renders verified original academic marksheets & future degree certificates
 * strictly in view-only mode on an HTML5 <canvas> with:
 * - Zero download button / zero "Open in new tab" / zero raw image URL in DOM
 * - Server-baked Pillow diagonal watermark + session ID + IST timestamp
 * - Scoped anti-screenshot & anti-print deterrence (ONLY active while open):
 *   - Blocks right-click, drag, copy, print (@media print blackout)
 *   - Blocks PrintScreen, Ctrl/Cmd+S/P/U/C, F12, DevTools & OS capture hotkeys
 *   - Focus-loss & visibility-change obsidian privacy curtain
 */
export default function ProtectedDocumentModal({ docItem, onClose }) {
  const canvasRef = useRef(null);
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

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, []);

  const paintToCanvas = useCallback((b64, mimeType, meta) => {
    const canvas = canvasRef.current;
    if (!canvas || !b64) return;

    // Decode into an in-memory Blob -> ObjectURL, paint onto <canvas>, and
    // immediately revoke the ObjectURL so no retrievable asset URL stays in DOM.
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
        canvas.width = img.naturalWidth || meta.width || 1050;
        canvas.height = img.naturalHeight || meta.height || 1500;
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        // Secondary subtle client-side protective overlay baked onto canvas pixels
        ctx.save();
        ctx.globalAlpha = 0.08;
        ctx.fillStyle = "#ffffff";
        ctx.font = `bold ${Math.max(16, Math.round(canvas.width * 0.022))}px sans-serif`;
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(-Math.PI / 6);
        const label = `VIEW ONLY • NO SCREENSHOTS • SUJALSVS.IN • #${meta.watermark_id || "VERIFIED"}`;
        for (let y = -canvas.height; y < canvas.height; y += 220) {
          ctx.fillText(label, -canvas.width * 0.48, y);
        }
        ctx.restore();

        setCanvasReady(true);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setError("Failed to render protected document onto secure canvas.");
    };
    img.src = objectUrl;
  }, []);

  const fetchDocument = useCallback(async (slugToFetch) => {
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
      // Paint on next animation frame after canvas mounts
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
  }, [activeSlug, clearCanvas, paintToCanvas]);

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

    // Inject print-blackout stylesheet exclusively while viewing protected original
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

      // PrintScreen / Snipping / Save / Print / Copy / DevTools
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
      setCurtainReason("Window lost focus — Protected original hidden for privacy. Click to resume.");
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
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
  }, [docItem, onClose, triggerSecurityWarning]);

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
                    <FaLock size={9} /> View-Only Vault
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

            {/* Zoom & Close Controls (Strictly NO Download / NO Open-Tab button) */}
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              {canvasReady && !curtainReason && (
                <>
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
              Protected Original Record · Server-Watermarked · Downloads, Printing &amp; Screenshots Restricted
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
                top: 108,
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
                  Decrypting &amp; Watermarking Original Credential…
                </p>
                <p style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                  Streaming view-only canvas directly from private server vault.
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
              {/* Transparent interaction shield over canvas to block Save-Image/drag */}
              <div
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
                }}
              />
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
