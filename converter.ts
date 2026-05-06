import type { NotebookLMSyncSettings } from "./settings";

const FRONTMATTER_RE = /^\s*---\s*\r?\n[\s\S]*?\r?\n---\s*\r?\n/;
const FENCE_RE = /^(```|~~~)[^\n]*\n([\s\S]*?)\n\1\s*$/gm;
const EMBED_RE = /!\[\[[^\]]+\]\]/g;
const WIKILINK_RE = /\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]/g;
const HASHTAG_RE = /(?<=\s|^)#([^\s#\][()\n]+)/gm;
const CALLOUT_RE = /^> \[!([a-zA-Z]+)\][+-]?\s*(.*)\n((?:> .*\n?)*)/gm;

export function convertToPlainText(
  markdown: string,
  filename: string,
  settings: Pick<
    NotebookLMSyncSettings,
    | "stripFrontmatter"
    | "flattenWikilinks"
    | "stripHashTags"
    | "includeFilenameAsHeading"
  >
): string {
  let text = markdown;

  // 1. フロントマター除去
  if (settings.stripFrontmatter) {
    text = text.replace(FRONTMATTER_RE, "");
  }

  // 2. コードフェンスをプレースホルダーに退避
  const placeholders = new Map<string, string>();
  let idx = 0;
  text = text.replace(FENCE_RE, (_match, _fence, body) => {
    const key = `\x00PH_${idx++}\x00`;
    placeholders.set(key, body.trimEnd());
    return key;
  });

  // 3. embed ![[...]] 除去
  text = text.replace(EMBED_RE, "");

  // 4. wikilink 展開
  if (settings.flattenWikilinks) {
    text = text.replace(WIKILINK_RE, (_match, target, display) => {
      return (display ?? target).trim();
    });
  }

  // 5. #タグ除去（見出し # heading は保持）
  if (settings.stripHashTags) {
    text = text.replace(HASHTAG_RE, "");
  }

  // 6. Callout 変換: > [!NOTE] title\n> body → [NOTE] title\nbody
  text = text.replace(
    CALLOUT_RE,
    (_match, type: string, title: string, bodyLines: string) => {
      const body = bodyLines
        .split("\n")
        .map((l: string) => l.replace(/^> ?/, ""))
        .join("\n")
        .trim();
      const header = title
        ? `[${type.toUpperCase()}] ${title}`
        : `[${type.toUpperCase()}]`;
      return `${header}\n${body}\n`;
    }
  );

  // 7. コードフェンス復元（インデント4スペース）
  for (const [key, body] of placeholders) {
    const indented = body
      .split("\n")
      .map((l) => "    " + l)
      .join("\n");
    text = text.replace(key, indented);
  }

  // 8. ファイル名を先頭見出しとして付与
  if (settings.includeFilenameAsHeading) {
    const stem = filename.replace(/\.md$/, "");
    text = `# ${stem}\n\n${text.trim()}`;
  }

  return text.trim();
}
