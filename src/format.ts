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
