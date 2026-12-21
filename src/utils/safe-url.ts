const UNSAFE_SCHEME_RE = /^(?:javascript|vbscript|data|file|filesystem|blob):/iu;
const ALLOWED_SCHEME_RE = /^(?:https?|mailto|tel):/iu;
const SCHEME_RE = /^([a-z][a-z0-9+.-]*):/iu;

function compactForSchemeCheck(value: string): string {
  let compact = "";
  for (const char of value) {
    const code = char.charCodeAt(0);
    if (code > 0x20 && code !== 0x7f) {
      compact += char;
    }
  }
  return compact;
}

/**
 * Returns a safe href string or undefined for control-character obfuscated or
 * dangerous schemes (javascript/vbscript/data/file/filesystem/blob). Unknown
 * custom schemes are also rejected; http(s), mailto, tel, and relative URLs pass.
 */
export function sanitizeHref(href: string | undefined): string | undefined {
  if (href === undefined) {
    return undefined;
  }
  const compact = compactForSchemeCheck(href);
  if (UNSAFE_SCHEME_RE.test(compact)) {
    return undefined;
  }
  const schemeMatch = compact.match(SCHEME_RE);
  if (schemeMatch) {
    const scheme = `${schemeMatch[1]?.toLowerCase() ?? ""}:`;
    if (!ALLOWED_SCHEME_RE.test(scheme)) {
      return undefined;
    }
  }
  return href;
}
