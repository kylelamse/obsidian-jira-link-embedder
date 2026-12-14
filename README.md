# Jira Link Embedder

Paste a Jira issue key like `AGILE-2345` into a note and it becomes
`[AGILE-2345](https://yourcompany.atlassian.net/browse/AGILE-2345)`.

- Only converts when the **entire clipboard** is a single issue key; other pastes are untouched.
- Command **Convert selected issue key to Jira link** for text already in a note.
- Settings: URL template (`{key}` placeholder, or a bare base URL) and an on/off toggle for paste conversion.

## Install (manual)
```bash
npm install && npm run build
```
Copy `main.js` and `manifest.json` into `<vault>/.obsidian/plugins/jira-link-embedder/`, enable it, then set your Jira URL in the plugin settings.

## Develop
`npm run dev` (watch) · `npm test` (unit tests for key parsing/formatting)
