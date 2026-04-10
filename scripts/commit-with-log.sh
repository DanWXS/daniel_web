#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
README_FILE="$ROOT_DIR/README.md"

if ! git -C "$ROOT_DIR" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Error: $ROOT_DIR is not a git repository."
  exit 1
fi

if [ "$#" -lt 1 ]; then
  echo "Usage: ./scripts/commit-with-log.sh \"commit message\""
  exit 1
fi

COMMIT_MESSAGE="$1"

if [ -z "$(git -C "$ROOT_DIR" diff --cached --name-status)" ]; then
  echo "Error: no staged changes found. Please run git add first."
  exit 1
fi

TIMESTAMP="$(date '+%Y-%m-%d %H:%M:%S %z')"
BRANCH_NAME="$(git -C "$ROOT_DIR" branch --show-current 2>/dev/null || echo "unknown")"
CHANGED_FILES="$(git -C "$ROOT_DIR" diff --cached --name-status)"

printf -v LOG_ENTRY '### %s\n\n- 时间：`%s`\n- 分支：`%s`\n- 提交说明：`%s`\n- 变更文件：\n' \
  "$TIMESTAMP" \
  "$TIMESTAMP" \
  "$BRANCH_NAME" \
  "$COMMIT_MESSAGE"

while IFS=$'\t' read -r status path; do
  [ -n "${path:-}" ] || continue
  printf -v LOG_ENTRY '%s- `%s` `%s`\n' "$LOG_ENTRY" "$status" "$path"
done <<< "$CHANGED_FILES"

printf -v LOG_ENTRY '%s\n' "$LOG_ENTRY"

python3 - "$README_FILE" "$LOG_ENTRY" <<'PY'
from pathlib import Path
import sys

readme_path = Path(sys.argv[1])
entry = sys.argv[2]
start_marker = "<!-- commit-log:start -->"
end_marker = "<!-- commit-log:end -->"

content = readme_path.read_text(encoding="utf-8")
start = content.find(start_marker)
end = content.find(end_marker)

if start == -1 or end == -1 or start > end:
    raise SystemExit("README markers for commit log were not found.")

start_content = content[: start + len(start_marker)]
middle_content = content[start + len(start_marker) : end].strip()
end_content = content[end:]

placeholder_header = "### 待开始"
if middle_content.startswith(placeholder_header):
    new_middle = "\n\n" + entry.rstrip() + "\n\n"
else:
    new_middle = "\n\n" + entry.rstrip() + "\n\n" + middle_content + "\n\n"

readme_path.write_text(start_content + new_middle + end_content, encoding="utf-8")
PY

git -C "$ROOT_DIR" add README.md
git -C "$ROOT_DIR" commit -m "$COMMIT_MESSAGE"
