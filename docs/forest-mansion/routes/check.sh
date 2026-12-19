#!/usr/bin/env bash
# From the project root in a clean worktree. Preview exports stay available to play.
set -eu
r=$(dirname "$0")
s="$r/../stair"
out=${1:?pass a fresh directory for reports}
mkdir -p "$out"
for pair in northSouth diagonal eastWest; do
  k=$(echo "$pair" | tr '[:upper:]' '[:lower:]')
  node "$s/build.mjs" "$pair"
  node "$s/build.mjs" "$pair" "fm03-gallery-$k" gallery
  node "$s/build.mjs" "$pair" "fm03-inset-$k" inset
  node "$s/verify.mjs" "fm03-gallery-$k"
  node "$r/carry.mjs" "fm03-gallery-$k" > "$out/$k-carry.json"
  node tools/maps/report.mjs "fm03-gallery-$k" "$out/gal-$k" --check
done
for trial in west east bunk; do
  node "$s/build.mjs" northSouth "fm03-r-$trial" "$trial"
done
node "$s/build.mjs" eastWest fm03-r-keys keys
node "$s/build.mjs" eastWest fm03-cabinet-eastwest cabinet
node "$s/verify.mjs" fm03-cabinet-eastwest
node tools/maps/report.mjs fm03-cabinet-eastwest "$out/cab" --check
node tools/maps/report.mjs fm03-r-bunk "$out/bunk" --check
node "$r/measure.mjs" > "$out/measure.json"
if [ "${2:-}" = rounds ]; then
  for k in northsouth diagonal eastwest; do
    bash "$r/rounds.sh" "$out/sweep" "$k" 10
  done
  node "$r/score.mjs" "$out/sweep" > "$out/results.json"
fi
