# Jira Link Embedder

Paste a Jira issue key like `AGILE-2345` into a note and it becomes
`[AGILE-2345](https://yourcompany.atlassian.net/browse/AGILE-2345)`.

- A lone key on the clipboard becomes a link. Longer pasted text has every upper-case key linked (existing links, URLs and inline code are skipped); restrict this with the optional project-keys setting.
- Typing a key then a space or punctuation links it live (toggle in settings; skips code, links and URLs).
- Command **Convert selected issue key to Jira link** for text already in a note.
- Settings: URL template (`{key}` placeholder, or a bare base URL) and an on/off toggle for paste conversion.

## Install (manual)
```bash
npm install && npm run build
```
Copy `main.js` and `manifest.json` into `<vault>/.obsidian/plugins/jira-link-embedder/`, enable it, then set your Jira URL in the plugin settings.

## Develop
`npm run dev` (watch) · `npm test` (unit tests for key parsing/formatting)

## Release
Bump `version` in `manifest.json`, `package.json` and `versions.json`, commit, then:
```bash
git tag 0.2.0 && git push origin 0.2.0
```
The GitHub Action builds and publishes a release with `main.js` and `manifest.json` attached. Tags have no `v` prefix.

## License
MIT
