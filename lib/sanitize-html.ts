/**
 * Sanitise HTML rich text before rendering via dangerouslySetInnerHTML.
 * Uses DOMPurify (server + client safe via isomorphic-dompurify).
 * Allows standard rich text tags only — strips scripts, iframes, event handlers.
 */

import DOMPurify from "isomorphic-dompurify";

const ALLOWED_TAGS = [
  "p", "br", "strong", "b", "em", "i", "u", "s",
  "ul", "ol", "li",
  "h1", "h2", "h3", "h4",
  "blockquote",
  "a",
  "span", "div",
];

const ALLOWED_ATTR = ["href", "target", "rel", "class"];

export function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    FORCE_BODY: false,
  });
}
