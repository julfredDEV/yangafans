import { useEffect } from "react";

interface MetaTagsOptions {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: "website" | "profile";
  noIndex?: boolean;
}

function setMeta(property: string, content: string, useProperty = true) {
  const attr = useProperty ? "property" : "name";
  let el = document.querySelector(`meta[${attr}="${property}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, property);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function useMetaTags({ title, description, image, url, type = "website", noIndex }: MetaTagsOptions) {
  useEffect(() => {
    const fullTitle = title ? `${title} — Yangafans` : "Yangafans";
    const siteUrl = url || window.location.href;

    // Page title
    document.title = fullTitle;

    // Standard meta
    if (description) setMeta("description", description, false);
    
    // Robots indexing
    if (noIndex) {
      setMeta("robots", "noindex, nofollow", false);
    } else {
      setMeta("robots", "index, follow", false);
    }

    // Open Graph (for WhatsApp, Facebook, etc.)
    setMeta("og:title", fullTitle);
    setMeta("og:type", type);
    setMeta("og:url", siteUrl);
    if (description) setMeta("og:description", description);
    if (image) setMeta("og:image", image);
    if (image) setMeta("og:image:width", "1200");
    if (image) setMeta("og:image:height", "630");

    // Twitter Card
    setMeta("twitter:card", image ? "summary_large_image" : "summary", false);
    setMeta("twitter:title", fullTitle, false);
    if (description) setMeta("twitter:description", description, false);
    if (image) setMeta("twitter:image", image, false);

    // Cleanup: reset to defaults when component unmounts
    return () => {
      document.title = "Yangafans — Contenus privés. Créateurs africains.";
      setMeta("og:title", "Yangafans - Contenus privés. Créateurs africains. Mobile Money.");
      setMeta("og:type", "website");
      setMeta("og:url", window.location.origin);
      setMeta("og:description", "La plateforme #1 des créateurs africains. Monétisez votre contenu exclusif en quelques clics.");
    };
  }, [title, description, image, url, type, noIndex]);
}
