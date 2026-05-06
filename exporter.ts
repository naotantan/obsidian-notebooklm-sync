import * as fs from "fs";
import * as path from "path";
import { App, TFile } from "obsidian";
import type { BundleSpec } from "./aggregator";
import { convertToPlainText } from "./converter";
import type { NotebookLMSyncSettings } from "./settings";
import type { ExportState } from "./state";
import { detectGoogleDrivePath } from "./gdrive";

export interface ExportResult {
  bundleName: string;
  fileCount: number;
  wordCount: number;
  outputPath: string;
  skipped: boolean;
}

const WORD_LIMIT_WARN = 490_000;

export class Exporter {
  constructor(
    private app: App,
    private settings: NotebookLMSyncSettings
  ) {}

  async exportBundle(
    spec: BundleSpec,
    state: ExportState,
    mode: "full" | "diff"
  ): Promise<ExportResult> {
    const files = this.resolveFiles(spec);

    if (mode === "diff") {
      const prevMtimes = state.bundleFileMtimes[spec.name] ?? {};
      const hasChanges = files.some((f) => {
        const prev = prevMtimes[f.path];
        return prev === undefined || f.stat.mtime > prev;
      });
      if (!hasChanges) {
        return {
          bundleName: spec.name,
          fileCount: 0,
          wordCount: 0,
          outputPath: "",
          skipped: true,
        };
      }
    }

    const sections: string[] = [];
    let totalWords = 0;

    for (const file of files) {
      const raw = await this.app.vault.read(file);
      const converted = convertToPlainText(raw, file.name, this.settings);
      sections.push(converted);
      totalWords += converted.split(/\s+/).filter(Boolean).length;
    }

    if (totalWords > WORD_LIMIT_WARN) {
      console.warn(
        `[NotebookLM Sync] バンドル "${spec.name}" の語数 (${totalWords.toLocaleString()}) が ` +
          `500,000語上限に近づいています。バンドルの分割を検討してください。`
      );
    }

    const content = sections.join(this.settings.pageSeparator);
    const outputPath = await this.writeOutput(spec.name, content);

    state.bundleFileMtimes[spec.name] = Object.fromEntries(
      files.map((f) => [f.path, f.stat.mtime])
    );

    return {
      bundleName: spec.name,
      fileCount: files.length,
      wordCount: totalWords,
      outputPath,
      skipped: false,
    };
  }

  private resolveFiles(spec: BundleSpec): TFile[] {
    return this.app.vault
      .getMarkdownFiles()
      .filter((f) => {
        const inInclude = spec.includePaths.some(
          (p) => f.path.startsWith(p + "/") || f.path === p
        );
        if (!inInclude) return false;

        const inExclude =
          spec.excludePaths?.some(
            (p) => f.path.startsWith(p + "/") || f.path === p
          ) ?? false;
        if (inExclude) return false;

        const inGlobalExclude = this.settings.excludeFolders.some(
          (p) => f.path.startsWith(p + "/") || f.path === p
        );
        if (inGlobalExclude) return false;

        if (spec.filePrefix && !f.name.startsWith(spec.filePrefix))
          return false;

        return true;
      })
      .sort((a, b) => a.path.localeCompare(b.path));
  }

  private async writeOutput(
    bundleName: string,
    content: string
  ): Promise<string> {
    const outputDir = await detectGoogleDrivePath(this.settings);

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const outputFile = path.join(outputDir, `${bundleName}.txt`);
    fs.writeFileSync(outputFile, content, "utf8");
    return outputFile;
  }
}
