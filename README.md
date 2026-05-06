# obsidian-notebooklm-sync

**日本語** | [English](#english) | [中文](#中文)

---

## 概要

Obsidian の Wiki ページを Google NotebookLM のソースとして自動エクスポートする Obsidian プラグインです。

- Vault 内の Markdown ファイルをフォルダ単位で集約し、TXT ファイルに変換
- Google Drive に自動書き出し（言語を問わず `マイドライブ` / `My Drive` を自動検出）
- フルエクスポート / mtime ベースの差分エクスポートに対応

NotebookLM の制約（ソース上限 50 件・1 件あたり 500,000 語）に対し、ページをバンドル単位に集約することで解決しています。

## インストール

```bash
git clone https://github.com/naotantan/obsidian-notebooklm-sync.git
cd obsidian-notebooklm-sync
npm install
bash install.sh
```

Obsidian を開いて **設定 → コミュニティプラグイン → notebooklm-sync を有効化** するだけです。

## 更新

コードを変更したあとは以下の 1 コマンドでビルド＋Vault へのコピーが完了します。

```bash
npm run deploy
```

## コマンド

| コマンド | 内容 |
|---------|------|
| NotebookLM: フルエクスポート（全ページ） | 全バンドルを変換・書き出し |
| NotebookLM: 差分エクスポート（前回以降の更新のみ） | 変更のあったバンドルのみ再書き出し |
| NotebookLM: 出力フォルダを開く | Google Drive の出力先を Finder で開く |

## 設定

| 項目 | デフォルト | 説明 |
|------|-----------|------|
| 出力サブフォルダ | `NotebookLM/wiki-export` | My Drive 内の相対パス |
| Google アカウント | （空） | 複数アカウント時のみ指定 |
| 手動パス | （空） | 自動検出が失敗した場合のみ指定 |
| Wiki ルートフォルダ | `wiki` | Vault 内の相対パス |
| 除外フォルダ | `wiki/projects/outputs` | カンマ区切りで複数指定可 |

## バンドルのカスタマイズ

`aggregator.ts` の `getDefaultBundles()` を編集してバンドル構成を変更できます。新しい月が来たら 1 行追加するだけです。

```typescript
{
  name: "wiki-projects-2026-06",
  includePaths: [`${wikiRoot}/projects`],
  excludePaths: [`${wikiRoot}/projects/outputs`],
  filePrefix: "2026-06",
},
```

編集後は `npm run deploy` で反映されます。

---

<a name="english"></a>

## English

### Overview

An Obsidian plugin that automatically exports your Wiki pages to Google Drive as TXT files for use as Google NotebookLM sources.

- Aggregates Markdown files by folder into TXT bundles
- Auto-detects `My Drive` (or localized equivalent) on Google Drive for Desktop
- Supports full export and mtime-based incremental export

Solves NotebookLM's constraints (50 sources max, 500,000 words per source) by aggregating pages into bundles.

### Installation

```bash
git clone https://github.com/naotantan/obsidian-notebooklm-sync.git
cd obsidian-notebooklm-sync
npm install
bash install.sh
```

Then open Obsidian → **Settings → Community Plugins → Enable notebooklm-sync**.

### Updating

After modifying the code, build and deploy in one command:

```bash
npm run deploy
```

### Commands

| Command | Description |
|---------|-------------|
| NotebookLM: Full Export (all pages) | Convert and export all bundles |
| NotebookLM: Incremental Export | Re-export only changed bundles |
| NotebookLM: Open Output Folder | Open the Google Drive output folder in Finder |

### Settings

| Setting | Default | Description |
|---------|---------|-------------|
| Output Subfolder | `NotebookLM/wiki-export` | Relative path inside My Drive |
| Google Account | (empty) | Specify only when using multiple accounts |
| Manual Path | (empty) | Override when auto-detection fails |
| Wiki Root Folder | `wiki` | Relative path inside your Vault |
| Exclude Folders | `wiki/projects/outputs` | Comma-separated list |

### Customizing Bundles

Edit `getDefaultBundles()` in `aggregator.ts` to change the bundle configuration. To add a new month, just add one entry:

```typescript
{
  name: "wiki-projects-2026-06",
  includePaths: [`${wikiRoot}/projects`],
  excludePaths: [`${wikiRoot}/projects/outputs`],
  filePrefix: "2026-06",
},
```

Then run `npm run deploy` to apply.

### Requirements

- macOS only (`isDesktopOnly: true` — uses Node.js `fs`/`path`/`os` modules)
- Google Drive for Desktop installed (Stream mode)
- Obsidian 1.4.5+

---

<a name="中文"></a>

## 中文

### 概述

这是一个 Obsidian 插件，可将 Wiki 页面自动导出为 TXT 文件，保存至 Google Drive，用作 Google NotebookLM 的信息来源。

- 按文件夹将 Markdown 文件集合成 TXT 包
- 自动检测 Google Drive 的"我的云端硬盘"（支持各语言版本，如 `My Drive`、`マイドライブ` 等）
- 支持完整导出和基于 mtime 的增量导出

通过将页面聚合为包的方式，解决了 NotebookLM 的限制（最多 50 个来源，每个来源最多 500,000 字）。

### 安装

```bash
git clone https://github.com/naotantan/obsidian-notebooklm-sync.git
cd obsidian-notebooklm-sync
npm install
bash install.sh
```

打开 Obsidian，进入 **设置 → 第三方插件 → 启用 notebooklm-sync** 即可。

### 更新

修改代码后，一条命令即可完成构建和部署：

```bash
npm run deploy
```

### 命令

| 命令 | 说明 |
|------|------|
| NotebookLM: 完整导出（全部页面） | 转换并导出所有包 |
| NotebookLM: 增量导出 | 仅重新导出有变更的包 |
| NotebookLM: 打开输出文件夹 | 在 Finder 中打开 Google Drive 输出目录 |

### 设置

| 设置项 | 默认值 | 说明 |
|--------|--------|------|
| 输出子文件夹 | `NotebookLM/wiki-export` | 我的云端硬盘内的相对路径 |
| Google 账号 | （空） | 仅在使用多个账号时填写 |
| 手动路径 | （空） | 自动检测失败时填写 |
| Wiki 根目录 | `wiki` | Vault 内的相对路径 |
| 排除文件夹 | `wiki/projects/outputs` | 多个路径用逗号分隔 |

### 自定义包配置

编辑 `aggregator.ts` 中的 `getDefaultBundles()` 可修改包配置。新增月份时只需添加一条记录：

```typescript
{
  name: "wiki-projects-2026-06",
  includePaths: [`${wikiRoot}/projects`],
  excludePaths: [`${wikiRoot}/projects/outputs`],
  filePrefix: "2026-06",
},
```

编辑后运行 `npm run deploy` 即可生效。

### 系统要求

- 仅支持 macOS（`isDesktopOnly: true`，使用了 Node.js 的 `fs`/`path`/`os` 模块）
- 需安装 Google Drive for Desktop（流式传输模式）
- Obsidian 1.4.5+

---

## License

MIT
