import { useEffect } from "react";

/** Names the browser tab, and describes the page to search engines. */
export const usePage = (title: string, description: string) => {
  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);
};
