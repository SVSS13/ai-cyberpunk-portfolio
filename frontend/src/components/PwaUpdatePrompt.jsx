import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function PwaUpdatePrompt() {
  const [waitingWorker, setWaitingWorker] = useState(null);
  const [installEvent, setInstallEvent] = useState(null);
  const [dismissedInstall, setDismissedInstall] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallEvent(e);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    if ("serviceWorker" in navigator && import.meta.env.PROD) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          if (reg.waiting) setWaitingWorker(reg.waiting);
          reg.addEventListener("updatefound", () => {
            const newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener("statechange", () => {
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                setWaitingWorker(newWorker);
              }
            });
          });
        })
        .catch(() => {});
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  const applyUpdate = () => {
    if (!waitingWorker) return;
    waitingWorker.postMessage({ type: "SKIP_WAITING" });
    setWaitingWorker(null);
    window.location.reload();
  };

  const triggerInstall = async () => {
    if (!installEvent) return;
    installEvent.prompt();
    try {
      await installEvent.userChoice;
    } catch {}
    setInstallEvent(null);
  };

  return (
    <AnimatePresence>
      {waitingWorker && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          style={{
            position: "fixed",
            bottom: 24,
            left: 24,
            zIndex: 9950,
            background: "rgba(14, 5, 10, 0.96)",
            border: "1px solid var(--sakura)",
            borderRadius: 14,
            padding: "10px 14px",
            display: "flex",
            alignItems: "center",
            gap: 10,
            boxShadow: "0 12px 36px rgba(0,0,0,0.75)",
          }}
        >
          <span style={{ fontSize: "0.78rem", color: "var(--text-primary)", fontWeight: 600 }}>
            New Portfolio V2 update ready.
          </span>
          <button onClick={applyUpdate} className="btn-primary" style={{ padding: "5px 12px", fontSize: "0.72rem" }}>
            Reload
          </button>
        </motion.div>
      )}

      {!waitingWorker && installEvent && !dismissedInstall && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          style={{
            position: "fixed",
            bottom: 24,
            left: 24,
            zIndex: 9940,
            background: "rgba(14, 5, 10, 0.94)",
            border: "1px solid rgba(212, 175, 55, 0.45)",
            borderRadius: 14,
            padding: "9px 14px",
            display: "flex",
            alignItems: "center",
            gap: 10,
            boxShadow: "0 12px 32px rgba(0,0,0,0.7)",
          }}
        >
          <span style={{ fontSize: "0.76rem", color: "var(--text-secondary)", fontWeight: 600 }}>
            📲 Install Portfolio (Offline CV Ready)
          </span>
          <button onClick={triggerInstall} className="btn-primary" style={{ padding: "4px 11px", fontSize: "0.7rem" }}>
            Install
          </button>
          <button
            onClick={() => setDismissedInstall(true)}
            aria-label="Dismiss install prompt"
            style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: "0.8rem" }}
          >
            ✕
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
