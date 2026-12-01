#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

JOBS=${1:-6}
echo "🎬 Parallel capture with $JOBS threads..."

capture_one() {
  local spec="$1"
  local name
  name=$(basename "$spec" .spec.ts)
  echo "⏳ [$name] capturing..."
  if NARRATION_MODE=capture npx playwright test "$spec" --reporter=line 2>&1 | tail -5; then
    echo "✅ [$name] capture done"
  else
    echo "❌ [$name] capture FAILED"
    return 1
  fi
}

pids=()
specs=(playwright/modul-*.spec.ts)
running=0

for spec in "${specs[@]}"; do
  while (( running >= JOBS )); do
    wait -n 2>/dev/null || true
    running=$((running - 1))
  done
  capture_one "$spec" &
  pids+=($!)
  running=$((running + 1))
done

failed=0
for pid in "${pids[@]}"; do
  wait "$pid" || failed=$((failed + 1))
done

echo ""
echo "📊 Capture complete: $((${#specs[@]} - failed))/${#specs[@]} succeeded"
if (( failed > 0 )); then
  echo "⚠️  $failed module(s) failed"
  exit 1
fi

echo ""
echo "🎬 Rendering all modules..."
node scripts/render-narration.mjs --all
echo "🏁 All done!"
