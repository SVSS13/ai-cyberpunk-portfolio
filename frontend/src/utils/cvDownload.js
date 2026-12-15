import resumePdf from "../assets/resume.pdf";
import API from "../services/api";
import { trackEvent } from "../services/analytics";

/**
 * Builds a cross-platform-safe timestamped CV filename:
 * SVS_SUJAL_CV_YYYY-MM-DD_HH-mm-ss.pdf
 */
export function getCvDownloadFilename(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  const yyyy = date.getFullYear();
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const min = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  return `SVS_SUJAL_CV_${yyyy}-${mm}-${dd}_${hh}-${min}-${ss}.pdf`;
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
