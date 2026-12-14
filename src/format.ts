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
