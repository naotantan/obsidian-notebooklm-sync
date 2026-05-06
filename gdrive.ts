import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import type { NotebookLMSyncSettings } from "./settings";

export async function detectGoogleDrivePath(
  settings: Pick<
    NotebookLMSyncSettings,
    | "googleDriveOverridePath"
    | "googleDriveAccountEmail"
    | "googleDriveOutputSubfolder"
  >
): Promise<string> {
  if (settings.googleDriveOverridePath) {
    return settings.googleDriveOverridePath;
  }

  const cloudStorage = path.join(os.homedir(), "Library", "CloudStorage");
  let driveBases: string[] = [];

  if (settings.googleDriveAccountEmail) {
    const candidate = path.join(
      cloudStorage,
      `GoogleDrive-${settings.googleDriveAccountEmail}`
    );
    if (existsSync(candidate)) {
      driveBases = [candidate];
    }
  }

  if (driveBases.length === 0) {
    try {
      driveBases = fs
        .readdirSync(cloudStorage)
        .filter((d) => d.startsWith("GoogleDrive-"))
        .map((d) => path.join(cloudStorage, d));
    } catch {
      driveBases = [];
    }
  }

  if (driveBases.length === 0) {
    throw new Error(
      "Google Drive が見つかりません。\n" +
        "設定で「手動パス」を指定するか、Google Drive for Desktop をインストールしてください。"
    );
  }

  for (const base of driveBases) {
    const myDrive = findMyDrive(base);
    if (myDrive) {
      return path.join(myDrive, settings.googleDriveOutputSubfolder);
    }
  }

  return path.join(driveBases[0], settings.googleDriveOutputSubfolder);
}

// Google Drive Desktop が "Computers" フォルダに使う各言語の名前
// My Drive の名前は言語ごとに異なるため、これを除外した残りを My Drive として扱う
const COMPUTERS_FOLDER_NAMES = new Set([
  "Computers",        // English
  "その他のパソコン",  // Japanese
  "Ordinateurs",      // French
  "Computer",         // German
  "Computadoras",     // Spanish
  "내 컴퓨터",         // Korean
  "电脑",             // Chinese Simplified
  "電腦",             // Chinese Traditional
]);

function findMyDrive(base: string): string | null {
  try {
    const entries = fs.readdirSync(base, { withFileTypes: true });
    for (const entry of entries) {
      // macOS は NFD でファイル名を保存するため NFC に正規化して比較
      const normalizedName = entry.name.normalize("NFC");
      if (
        entry.isDirectory() &&
        !normalizedName.startsWith(".") &&
        !COMPUTERS_FOLDER_NAMES.has(normalizedName)
      ) {
        return path.join(base, entry.name);
      }
    }
  } catch {
    // 仮想FSへのアクセス失敗はスキップ
  }
  return null;
}

function existsSync(p: string): boolean {
  try {
    fs.accessSync(p);
    return true;
  } catch {
    return false;
  }
}
