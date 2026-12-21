import { useEffect } from "react";
import { site } from "@/content/site";

const defaultTitle = `${site.name} — ${site.tagline}`;

/** Sets the tab title and meta description for the current page. */
export function usePageMeta(title?: string, description: string = site.description) {
  useEffect(() => {
    document.title = title ? `${title} · ${site.name}` : defaultTitle;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);
}
