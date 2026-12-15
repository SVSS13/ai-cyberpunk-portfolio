import resumePdf from "../assets/resume.pdf";
import API from "../services/api";
import { trackEvent } from "../services/analytics";

/**
 * Builds a cross-platform-safe IST (Asia/Kolkata) timestamped CV filename:
 * SVS_SUJAL_CV_YYYY-MM-DD_HH-mm-ss_IST.pdf
 */
export function getCvDownloadFilename(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  })
    .formatToParts(date)
    .reduce((acc, part) => {
      if (part.type !== "literal") acc[part.type] = part.value;
      return acc;
    }, {});

  const hh = parts.hour === "24" ? "00" : parts.hour;
  return `SVS_SUJAL_CV_${parts.year}-${parts.month}-${parts.day}_${hh}-${parts.minute}-${parts.second}_IST.pdf`;
}

export function getCvUrl() {
  return resumePdf || "/cv.pdf";
}

/**
 * Triggers a browser download of the latest CV PDF named with
 * the SVS_SUJAL_CV_DateTime format and records analytics + backend metrics.
 */
export async function downloadCv({ source = "portfolio", trackBackend = true } = {}) {
  const filename = getCvDownloadFilename();
  trackEvent("cv_download", { target: source, filename });

  if (trackBackend) {
    try {
      await API.post("resume-download/");
    } catch (err) {
      console.warn("Resume tracking error:", err);
    }
  }

  const link = document.createElement("a");
  link.href = getCvUrl();
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return filename;
}
