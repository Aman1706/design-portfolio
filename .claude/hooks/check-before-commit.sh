#!/usr/bin/env bash
# PreToolUse hook (Bash): before Claude runs `git commit`, run the repo's fast checks.
# Exit 2 blocks the commit and hands the output back to Claude to fix. Any other command passes through.
set -uo pipefail

command=$(jq -r '.tool_input.command // empty')
grep -Eq '(^|[;&|[:space:]])git[[:space:]](.*[[:space:]])?commit([[:space:]]|$)' <<<"$command" || exit 0

cd "${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel)}" || exit 0

failed=0
for check in lint format:check lint:classes; do
  if ! output=$(npm run --silent "$check" 2>&1); then
    printf '`npm run %s` failed:\n%s\n\n' "$check" "$output" >&2
    failed=1
  fi
done

if [ "$failed" -ne 0 ]; then
  echo "Commit blocked: fix the issues above (npm run format / npm run lint:classes -- --fix), then commit again." >&2
  exit 2
fi
exit 0
