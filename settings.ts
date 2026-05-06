import { App, PluginSettingTab, Setting } from "obsidian";
import type NotebookLMSyncPlugin from "./main";

export interface NotebookLMSyncSettings {
  googleDriveOutputSubfolder: string;
  googleDriveAccountEmail: string;
  googleDriveOverridePath: string;
  wikiRootFolder: string;
  excludeFolders: string[];
  stripFrontmatter: boolean;
  flattenWikilinks: boolean;
  stripHashTags: boolean;
  includeFilenameAsHeading: boolean;
  pageSeparator: string;
  showNoticeOnComplete: boolean;
}

export const DEFAULT_SETTINGS: NotebookLMSyncSettings = {
  googleDriveOutputSubfolder: "NotebookLM/wiki-export",
  googleDriveAccountEmail: "",
  googleDriveOverridePath: "",
  wikiRootFolder: "wiki",
  excludeFolders: ["wiki/projects/outputs"],
  stripFrontmatter: true,
  flattenWikilinks: true,
  stripHashTags: true,
  includeFilenameAsHeading: true,
  pageSeparator: "\n\n---\n\n",
  showNoticeOnComplete: true,
};

export class NotebookLMSyncSettingTab extends PluginSettingTab {
  plugin: NotebookLMSyncPlugin;

  constructor(app: App, plugin: NotebookLMSyncPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "NotebookLM Sync 設定" });

    containerEl.createEl("h3", { text: "Google Drive" });

    new Setting(containerEl)
      .setName("出力サブフォルダ")
      .setDesc("My Drive 内の相対パス（例: NotebookLM/wiki-export）")
      .addText((t) =>
        t
          .setPlaceholder("NotebookLM/wiki-export")
          .setValue(this.plugin.settings.googleDriveOutputSubfolder)
          .onChange(async (v) => {
            this.plugin.settings.googleDriveOutputSubfolder = v;
            await this.plugin.savePluginData();
          })
      );

    new Setting(containerEl)
      .setName("Google アカウント（任意）")
      .setDesc("複数アカウントがある場合のみ指定（例: you@gmail.com）")
      .addText((t) =>
        t
          .setPlaceholder("自動検出")
          .setValue(this.plugin.settings.googleDriveAccountEmail)
          .onChange(async (v) => {
            this.plugin.settings.googleDriveAccountEmail = v;
            await this.plugin.savePluginData();
          })
      );

    new Setting(containerEl)
      .setName("手動パス（上書き）")
      .setDesc(
        "自動検出が失敗した場合のみ。出力先のフルパスを指定してください。"
      )
      .addText((t) =>
        t
          .setPlaceholder(
            "/Users/you/Library/CloudStorage/GoogleDrive-.../My Drive/NotebookLM"
          )
          .setValue(this.plugin.settings.googleDriveOverridePath)
          .onChange(async (v) => {
            this.plugin.settings.googleDriveOverridePath = v;
            await this.plugin.savePluginData();
          })
      );

    containerEl.createEl("h3", { text: "Wiki" });

    new Setting(containerEl)
      .setName("Wiki ルートフォルダ")
      .setDesc("Vault 内の相対パス（例: wiki）")
      .addText((t) =>
        t
          .setPlaceholder("wiki")
          .setValue(this.plugin.settings.wikiRootFolder)
          .onChange(async (v) => {
            this.plugin.settings.wikiRootFolder = v;
            await this.plugin.savePluginData();
          })
      );

    new Setting(containerEl)
      .setName("除外フォルダ")
      .setDesc("カンマ区切りで複数指定可（例: wiki/projects/outputs,wiki/attachments）")
      .addText((t) =>
        t
          .setPlaceholder("wiki/projects/outputs")
          .setValue(this.plugin.settings.excludeFolders.join(","))
          .onChange(async (v) => {
            this.plugin.settings.excludeFolders = v
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean);
            await this.plugin.savePluginData();
          })
      );

    containerEl.createEl("h3", { text: "変換オプション" });

    new Setting(containerEl)
      .setName("YAML フロントマター除去")
      .addToggle((t) =>
        t
          .setValue(this.plugin.settings.stripFrontmatter)
          .onChange(async (v) => {
            this.plugin.settings.stripFrontmatter = v;
            await this.plugin.savePluginData();
          })
      );

    new Setting(containerEl)
      .setName("[[wikilinks]] をプレーンテキストに変換")
      .addToggle((t) =>
        t
          .setValue(this.plugin.settings.flattenWikilinks)
          .onChange(async (v) => {
            this.plugin.settings.flattenWikilinks = v;
            await this.plugin.savePluginData();
          })
      );

    new Setting(containerEl)
      .setName("#タグ を除去")
      .addToggle((t) =>
        t
          .setValue(this.plugin.settings.stripHashTags)
          .onChange(async (v) => {
            this.plugin.settings.stripHashTags = v;
            await this.plugin.savePluginData();
          })
      );

    new Setting(containerEl)
      .setName("ファイル名を先頭見出しとして挿入")
      .addToggle((t) =>
        t
          .setValue(this.plugin.settings.includeFilenameAsHeading)
          .onChange(async (v) => {
            this.plugin.settings.includeFilenameAsHeading = v;
            await this.plugin.savePluginData();
          })
      );

    new Setting(containerEl)
      .setName("ページ区切り文字")
      .setDesc("複数ページを1ファイルに結合する際の区切り")
      .addText((t) =>
        t
          .setValue(this.plugin.settings.pageSeparator)
          .onChange(async (v) => {
            this.plugin.settings.pageSeparator = v;
            await this.plugin.savePluginData();
          })
      );

    new Setting(containerEl)
      .setName("完了時に通知を表示")
      .addToggle((t) =>
        t
          .setValue(this.plugin.settings.showNoticeOnComplete)
          .onChange(async (v) => {
            this.plugin.settings.showNoticeOnComplete = v;
            await this.plugin.savePluginData();
          })
      );

    containerEl.createEl("h3", { text: "エクスポート状態" });

    const lastFull = this.plugin.state.lastFullExportAt
      ? new Date(this.plugin.state.lastFullExportAt).toLocaleString("ja-JP")
      : "未実行";
    const lastDiff = this.plugin.state.lastDiffExportAt
      ? new Date(this.plugin.state.lastDiffExportAt).toLocaleString("ja-JP")
      : "未実行";

    containerEl.createEl("p", { text: `最終フルエクスポート: ${lastFull}` });
    containerEl.createEl("p", { text: `最終差分エクスポート: ${lastDiff}` });
  }
}
