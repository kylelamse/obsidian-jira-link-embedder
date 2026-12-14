import { App, Editor, Notice, Plugin, PluginSettingTab, Setting } from "obsidian";
import { formatLink, parseIssueKey } from "./format";

interface JiraLinkSettings {
  urlTemplate: string;
  autoConvertOnPaste: boolean;
}

const DEFAULT_SETTINGS: JiraLinkSettings = {
  urlTemplate: "https://yourcompany.atlassian.net/browse/{key}",
  autoConvertOnPaste: true,
};

export default class JiraLinkEmbedder extends Plugin {
  settings!: JiraLinkSettings;

  async onload() {
    await this.loadSettings();

    this.registerEvent(
      this.app.workspace.on("editor-paste", (evt: ClipboardEvent, editor: Editor) => {
        if (!this.settings.autoConvertOnPaste || evt.defaultPrevented) return;
        const key = parseIssueKey(evt.clipboardData?.getData("text/plain") ?? "");
        if (!key) return;
        evt.preventDefault();
        editor.replaceSelection(formatLink(key, this.settings.urlTemplate));
      })
    );

    this.addCommand({
      id: "convert-selection-to-jira-link",
      name: "Convert selected issue key to Jira link",
      editorCallback: (editor: Editor) => {
        const key = parseIssueKey(editor.getSelection());
        if (!key) {
          new Notice("Selection is not a Jira issue key (e.g. AGILE-2345).");
          return;
        }
        editor.replaceSelection(formatLink(key, this.settings.urlTemplate));
      },
    });

    this.addSettingTab(new JiraLinkSettingTab(this.app, this));
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}

class JiraLinkSettingTab extends PluginSettingTab {
  constructor(app: App, private plugin: JiraLinkEmbedder) {
    super(app, plugin);
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName("Jira URL template")
      .setDesc("Use {key} where the issue key goes. Jira Cloud is usually https://<company>.atlassian.net/browse/{key}. A bare base URL also works; the key is appended.")
      .addText((t) =>
        t
          .setPlaceholder(DEFAULT_SETTINGS.urlTemplate)
          .setValue(this.plugin.settings.urlTemplate)
          .onChange(async (v) => {
            this.plugin.settings.urlTemplate = v.trim() || DEFAULT_SETTINGS.urlTemplate;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Convert on paste")
      .setDesc("When the clipboard is just an issue key, paste it as a Markdown link.")
      .addToggle((t) =>
        t.setValue(this.plugin.settings.autoConvertOnPaste).onChange(async (v) => {
          this.plugin.settings.autoConvertOnPaste = v;
          await this.plugin.saveSettings();
        })
      );
  }
}
