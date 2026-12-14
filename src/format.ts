/** A whole string that is exactly one Jira issue key, e.g. AGILE-2345. */
const ISSUE_KEY = /^[A-Za-z][A-Za-z0-9_]+-\d+$/;

/** Returns the normalized (upper-case) key if `text` is a single issue key, else null. */
export function parseIssueKey(text: string): string | null {
  const trimmed = text.trim();
  return ISSUE_KEY.test(trimmed) ? trimmed.toUpperCase() : null;
}

/** Build `[KEY](url)` from a URL template containing `{key}`. */
export function formatLink(key: string, template: string): string {
  const url = template.includes("{key}")
    ? template.replace(/\{key\}/g, key)
    : template.replace(/\/+$/, "") + "/" + key;
  return `[${key}](${url})`;
}

/**
 * Link every issue key inside longer text. Skips existing Markdown links,
 * URLs and inline code. In-text keys must be upper-case, and if `projects`
 * is non-empty only those project prefixes are linked (avoids UTF-8, ISO-8601...).
 */
export function linkKeysInText(text: string, template: string, projects: string[] = []): string {
  const allow = new Set(projects.map((p) => p.trim().toUpperCase()).filter(Boolean));
  const re = /(\[[^\]\n]*\]\([^)\n]*\)|https?:\/\/\S+|`[^`\n]*`)|(?<![A-Za-z0-9_-])([A-Z][A-Z0-9_]+-\d+)(?![A-Za-z0-9_-])/g;
  return text.replace(re, (m, skip, key) => {
    if (skip || !key) return m;
    if (allow.size && !allow.has(key.slice(0, key.lastIndexOf("-")))) return m;
    return formatLink(key, template);
  });
}

/**
 * Called when a "terminator" char (space, punctuation) is typed. `before` is the line
 * text up to the cursor. Returns the key just typed and where it starts, or null if
 * the key is absent, inside inline code / a link / a URL, or not an allowed project.
 */
export function keyBeforeCursor(before: string, projects: string[] = []): { start: number; key: string } | null {
  const m = /(?<![A-Za-z0-9_\-\/.=?&#:])([A-Z][A-Z0-9_]+-\d+)$/.exec(before);
  if (!m) return null;
  const start = m.index;
  const head = before.slice(0, start);
  if ((head.match(/`/g) ?? []).length % 2 === 1) return null; // inline code
  if (head.lastIndexOf("[") > head.lastIndexOf("]")) return null; // inside [link text
  if (/\]\([^)]*$/.test(head)) return null; // inside (link url
  if (/\S*:\/\/\S*$/.test(head)) return null; // inside a bare URL
  const allow = projects.map((p) => p.trim().toUpperCase()).filter(Boolean);
  const key = m[1];
  if (allow.length && !allow.includes(key.slice(0, key.lastIndexOf("-")))) return null;
  return { start, key };
}

/** Characters that finish a word and trigger conversion while typing. */
export const TYPING_TERMINATOR = /^[\s.,;:!?)]$/;
