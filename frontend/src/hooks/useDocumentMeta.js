import { useEffect } from "react";

const SITE_NAME = "SVS Sujal — Full-Stack, Cloud & AI Systems Engineer";
const BASE_URL = "https://sujalsvs.in";

function upsertMeta(attrName, attrValue, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export default function useDocumentMeta({ title, description, path = "/", type = "website" }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | SVS Sujal` : SITE_NAME;
    const desc =
      description ||
      "Production portfolio of SVS Sujal — Full-Stack Software Engineer specializing in React, Django, FastAPI, LLM Agents, pgvector, Computer Vision, AWS CloudWatch, and DevOps.";
    const canonicalUrl = `${BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

    document.title = fullTitle;
    upsertMeta("name", "description", desc);
    upsertMeta("property", "og:title", fullTitle);
    upsertMeta("property", "og:description", desc);
    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("name", "twitter:title", fullTitle);
    upsertMeta("name", "twitter:description", desc);
    upsertCanonical(canonicalUrl);
  }, [title, description, path, type]);
}
