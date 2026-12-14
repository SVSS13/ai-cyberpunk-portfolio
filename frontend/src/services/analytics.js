import API from "./api";

function detectDeviceCategory() {
  if (typeof window === "undefined") return "desktop";
  const ua = navigator.userAgent || "";
  if (/tablet|ipad|playbook|silk/i.test(ua)) return "tablet";
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua) || window.innerWidth < 768) {
    return "mobile";
  }
  return "desktop";
}

function getSafeReferrer() {
  try {
    if (!document.referrer) return "direct";
    const refUrl = new URL(document.referrer);
    if (refUrl.hostname === window.location.hostname) return "internal";
    return refUrl.hostname.slice(0, 120);
  } catch {
    return "direct";
  }
}

/**
 * Privacy-conscious first-party event tracking.
 * Never blocks UI interaction and fails silently if offline or waking.
 */
export function trackEvent(eventType, { path, target = "", metadata = {} } = {}) {
  try {
    const resolvedPath = path || (typeof window !== "undefined" ? window.location.pathname : "/");
    API.post(
      "v1/analytics/event/",
      {
        event_type: eventType,
        path: resolvedPath.slice(0, 200),
        target: String(target || "").slice(0, 200),
        referrer: getSafeReferrer(),
        device_category: detectDeviceCategory(),
        metadata,
      },
      { _noRetry: true, timeout: 6000 }
    ).catch(() => {});
  } catch {
    // Non-blocking analytics
  }
}
