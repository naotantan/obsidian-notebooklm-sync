import { Notice, Plugin } from "obsidian";
import {
  NotebookLMSyncSettings,
  DEFAULT_SETTINGS,
  NotebookLMSyncSettingTab,
} from "./settings";
import { ExportState, DEFAULT_STATE } from "./state";
import { getDefaultBundles } from "./aggregator";
import { Exporter, ExportResult } from "./exporter";
import { detectGoogleDrivePath } from "./gdrive";

interface PluginData {
  settings: NotebookLMSyncSettings;
  state: ExportState;
}

export default class NotebookLMSyncPlugin extends Plugin {
  settings: NotebookLMSyncSettings = DEFAULT_SETTINGS;
  state: ExportState = DEFAULT_STATE;

  async onload() {
    await this.loadPluginData();
    this.addSettingTab(new NotebookLMSyncSettingTab(this.app, this));

    this.addCommand({
      id: "export-full",
      name: "NotebookLM: フルエクスポート（全ページ）",
      callback: () => this.runExport("full"),
    });

    this.addCommand({
      id: "export-diff",
      name: "NotebookLM: 差分エクスポート（前回以降の更新のみ）",
      callback: () => this.runExport("diff"),
    });

    this.addCommand({
      id: "open-output-folder",
      name: "NotebookLM: 出力フォルダを開く",
      callback: () => this.openOutputFolder(),
    });
  }

  async runExport(mode: "full" | "diff") {
    const exporter = new Exporter(this.app, this.settings);
    const bundles = getDefaultBundles(this.settings.wikiRootFolder);

    new Notice(
      `NotebookLM エクスポート開始（${mode === "full" ? "フル" : "差分"}）...`
    );

    const results: ExportResult[] = [];
    for (const spec of bundles) {
      try {
        const result = await exporter.exportBundle(spec, this.state, mode);
        results.push(result);
        if (!result.skipped) {
          console.log(
            `[NotebookLM Sync] ${spec.name}: ${result.fileCount}ページ / ${result.wordCount.toLocaleString()}語 → ${result.outputPath}`
          );
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        new Notice(`❌ エラー: ${spec.name}\n${msg}`);
        console.error(`[NotebookLM Sync] ${spec.name} エラー:`, e);
      }
    }

    const now = new Date().toISOString();
    if (mode === "full") this.state.lastFullExportAt = now;
    else this.state.lastDiffExportAt = now;
    await this.savePluginData();

    if (this.settings.showNoticeOnComplete) {
      const exported = results.filter((r) => !r.skipped);
      const skipped = results.filter((r) => r.skipped);
      const totalFiles = exported.reduce((s, r) => s + r.fileCount, 0);
      const totalWords = exported.reduce((s, r) => s + r.wordCount, 0);
      new Notice(
        `✅ エクスポート完了\n` +
          `  更新: ${exported.length} バンドル（${totalFiles}ページ / ${totalWords.toLocaleString()}語）\n` +
          `  スキップ: ${skipped.length} バンドル（変更なし）`
      );
    }
  }

  private async openOutputFolder() {
    try {
      const gdrivePath = await detectGoogleDrivePath(this.settings);
      const { exec } = require("child_process") as typeof import("child_process");
      exec(`open "${gdrivePath}"`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      new Notice(`フォルダを開けませんでした:\n${msg}`);
    }
  }

  async loadPluginData() {
    const data = (await this.loadData()) as PluginData | null;
    this.settings = Object.assign({}, DEFAULT_SETTINGS, data?.settings ?? {});
    this.state = Object.assign({}, DEFAULT_STATE, data?.state ?? {});
  }

  async savePluginData() {
    const data: PluginData = { settings: this.settings, state: this.state };
    await this.saveData(data);
  }
}
