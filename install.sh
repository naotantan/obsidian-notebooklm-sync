#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

# --- Vault パス自動検出 ---
VAULT=""
CANDIDATES=(
  "$HOME/Documents/ObsidianVault"
  "$HOME/ObsidianVault"
  "$HOME/Documents/Obsidian"
  "$HOME/Obsidian"
)
for c in "${CANDIDATES[@]}"; do
  if [[ -d "$c/.obsidian" ]]; then
    VAULT="$c"
    break
  fi
done

if [[ -z "$VAULT" ]]; then
  echo "❌ Obsidian Vault が見つかりません。"
  echo "   以下のいずれかに Vault を配置してください:"
  for c in "${CANDIDATES[@]}"; do echo "     $c"; done
  echo "   または VAULT 変数を指定して再実行: VAULT=/path/to/vault bash install.sh"
  exit 1
fi

PLUGIN_DIR="$VAULT/.obsidian/plugins/notebooklm-sync"
mkdir -p "$PLUGIN_DIR"
cp "$SCRIPT_DIR/main.js" "$SCRIPT_DIR/manifest.json" "$PLUGIN_DIR/"

echo "✅ インストール完了: $PLUGIN_DIR"
echo ""
echo "次のステップ:"
echo "  1. Obsidian を開く"
echo "  2. 設定 → コミュニティプラグイン → 「notebooklm-sync」を有効化"
echo "  3. コマンドパレット（Cmd+P）→「NotebookLM: フルエクスポート」を実行"
