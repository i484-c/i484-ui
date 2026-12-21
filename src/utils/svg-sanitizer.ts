import DOMPurify from "dompurify";

/**
 * Strict allow/forbid profile for inline SVG art.
 *
 * DOMPurify handles namespace confusion, mutation XSS and URL-scheme filtering;
 * the extra pass below namespaces local IDs and strips any non-fragment href /
 * url(...) reference so untrusted SVG strings cannot pull in external resources
 * or smuggle event handlers / styles.
 */
const PURIFY_CONFIG = {
  USE_PROFILES: { svg: true, svgFilters: true },
  FORBID_TAGS: [
    "script",
    "style",
    "foreignObject",
    "iframe",
    "object",
    "embed",
    "animate",
    "set",
    "animateTransform",
    "animateMotion",
    "animateColor",
    "discard",
    "audio",
    "video",
    "canvas",
    "form",
    "input",
    "button",
    "textarea",
    "select",
    "option",
    "meta",
    "link",
    "base",
    "a",
  ],
  FORBID_ATTR: ["style", "src", "srcset", "action", "formaction", "xlink:actuate", "form"],
  ALLOW_DATA_ATTR: false,
  RETURN_DOM_FRAGMENT: true,
} as const;

interface PurifierLike {
  sanitize: (input: string, config?: Record<string, unknown>) => unknown;
}

function resolvePurifier(): PurifierLike | null {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return null;
  }
  const candidate = DOMPurify as unknown;
  if (typeof candidate === "function") {
    // DOMPurify's default export is a factory when no global window exists yet.
    return (candidate as (win: Window) => PurifierLike)(window);
  }
  return candidate as PurifierLike;
}

const SAFE_PREFIX_RE = /[^a-zA-Z0-9_-]/gu;
const LOCAL_URL_RE = /url\(\s*(['"]?)([^)'"]*)\1\s*\)/giu;
const DANGEROUS_SCHEME_RE = /^\s*(?:javascript|vbscript|data)\s*:/iu;

function rewriteLocalRefs(
  svg: Element,
  idMap: ReadonlyMap<string, string>,
  allElements: readonly Element[],
): void {
  for (const el of allElements) {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const value = attr.value;
      if (DANGEROUS_SCHEME_RE.test(value)) {
        el.removeAttribute(attr.name);
        continue;
      }
      if (name === "id") {
        const mapped = idMap.get(value);
        if (mapped) {
          el.setAttribute("id", mapped);
        } else {
          el.removeAttribute("id");
        }
        continue;
      }
      if (name === "href" || name === "xlink:href") {
        if (value.startsWith("#")) {
          const mapped = idMap.get(value.slice(1));
          if (mapped) {
            attr.value = `#${mapped}`;
          } else {
            el.removeAttribute(attr.name);
          }
        } else {
          // Only same-document fragment references are permitted.
          el.removeAttribute(attr.name);
        }
        continue;
      }
      if (name === "aria-labelledby" || name === "aria-describedby") {
        attr.value = value
          .split(/\s+/u)
          .map((id) => idMap.get(id) ?? id)
          .filter(Boolean)
          .join(" ");
        continue;
      }
      if (value.includes("url(")) {
        attr.value = value.replace(LOCAL_URL_RE, (_match, quote: string, url: string) => {
          if (url.startsWith("#")) {
            const mapped = idMap.get(url.slice(1));
            if (mapped) {
              return `url(${quote}#${mapped}${quote})`;
            }
          }
          return "none";
        });
      }
    }
  }
  svg.setAttribute("data-i484-sanitized", "true");
}

/**
 * Sanitize inline SVG markup and namespace all internal IDs with a unique prefix
 * so multiple identical SVGs can safely coexist in Light DOM without ID collisions.
 *
 * In non-DOM environments (SSR) this returns an empty string; `<I484Art>` defers
 * inline expansion until after mount for that reason.
 */
export function prepareI484ArtSvg(rawSvg: string, idPrefix: string): string {
  if (typeof rawSvg !== "string" || rawSvg.length === 0) {
    return "";
  }
  const purifier = resolvePurifier();
  if (!purifier) {
    return "";
  }

  let fragment: DocumentFragment;
  try {
    const result = purifier.sanitize(rawSvg, PURIFY_CONFIG as Record<string, unknown>);
    if (
      !result ||
      typeof result !== "object" ||
      typeof (result as DocumentFragment).querySelector !== "function"
    ) {
      return "";
    }
    fragment = result as DocumentFragment;
  } catch {
    return "";
  }

  const svg = fragment.querySelector("svg");
  if (!svg) {
    return "";
  }

  const safePrefix = (idPrefix || "i484-art").replace(SAFE_PREFIX_RE, "") || "i484-art";
  const idMap = new Map<string, string>();
  const allElements: Element[] = [svg, ...Array.from(svg.querySelectorAll("*"))];

  for (const el of allElements) {
    const oldId = el.getAttribute("id");
    if (!oldId) {
      continue;
    }
    const localPart = oldId.replace(SAFE_PREFIX_RE, "") || "id";
    let nextId = `${safePrefix}-${localPart}`;
    if (idMap.has(oldId)) {
      continue;
    }
    if (Array.from(idMap.values()).includes(nextId)) {
      nextId = `${nextId}-${idMap.size}`;
    }
    idMap.set(oldId, nextId);
  }

  rewriteLocalRefs(svg, idMap, allElements);

  try {
    return new XMLSerializer().serializeToString(svg);
  } catch {
    return "";
  }
}
