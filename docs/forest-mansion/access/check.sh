#!/usr/bin/env bash
# Run in a clean game checkout. Use a fresh directory for the reports.
set -euo pipefail
r=$(dirname "$0")
s="$r/../stair"
d=${1:?pass an output folder}
mkdir -p "$d/bots"
export LEVEL=regular TIER=broke DETAIL=1
unset MODE STOCK_FROM LICK_VANS
p="$r/../audit/direction-probe.mjs"
for pair in northSouth diagonal eastWest; do
  k=$(echo "$pair" | tr '[:upper:]' '[:lower:]')
  for t in gallery porter pantry axis wardrobe access offset clerestory; do
    case $t in gallery) label=trim;; axis) label=bay;; clerestory) label=high;; *) label=$t;; esac
    node "$s/build.mjs" "$pair" "fm03-$label-$k" "$t"
  done
  if [[ ${2:-} == rounds ]]; then
    node "$p" "fm03-trim-$k" 6 >"$d/bots/$k.base"
    node --input-type=module -e 'import fs from "node:fs";console.log(JSON.stringify(fs.readFileSync(0,"utf8").trim().split("\n").map(JSON.parse)))' <"$d/bots/$k.base" >"$d/bots/$k.json"
  fi
  for v in access offset high; do
    tag=${v:0:1}
    name=fm03-$v-$k
    node "$s/verify.mjs" "$name"
    node "$r/../routes/carry.mjs" "$name" >"$d/$tag-$k.carry"
    node tools/maps/report.mjs "$name" "$d/$tag-$k" --check
    if [[ ${2:-} == rounds ]]; then
      STOCK_FROM="$d/bots/$k.json" node "$p" "$name" 6 >"$d/bots/$k.${tag}fixed"
      node "$p" "$name" 6 >"$d/bots/$k.${tag}live"
    fi
  done
done
node "$r/measure.mjs" fm03-{trim,porter,pantry}-{northsouth,diagonal,eastwest} >"$d/initial"
node "$r/drill.mjs" fm03-bay-{northsouth,diagonal,eastwest} >"$d/drill"
for v in access offset high;do
  node "$r/measure.mjs" fm03-"$v"-{northsouth,diagonal,eastwest} >"$d/$v.out"
  node "$r/drill.mjs" fm03-"$v"-{northsouth,diagonal,eastwest} >"$d/$v.drill"
done
node "$r/paths.mjs" fm03-trim-northsouth fm03-high-northsouth >"$d/routes.svg"
if [[ ${2:-} == rounds ]]; then node "$r/summary.mjs" "$d" >"$d/results.json"; fi
