#!/usr/bin/env bash
# Six unused seeds from the same sequence. The game code stays unchanged.
set -euo pipefail
r=$(dirname "$0")
d=${1:?results folder}
mkdir -p "$d"
export MODE=2v2 TIER=broke LEVEL=regular DETAIL=1
unset STOCK_FROM LICK_VANS
for first in 6 8 10;do
  sed "s/116037 + 19021 \* k/116037 + 19021 * ($first + k)/" "$r/../audit/direction-probe.mjs" >"$d/test-$first.mjs"
  run_pair() {
    node "$d/test-$1.mjs" fm03-trim-eastwest 2 >"$d/$1-base"
    printf '[%s]\n' "$(cat "$d/$1-base")" >"$d/$1.json"
    STOCK_FROM="$d/$1.json" node "$d/test-$1.mjs" fm03-high-eastwest 2 >"$d/$1-replay"
  }
  run_pair "$first" &
  node "$d/test-$first.mjs" fm03-high-eastwest 2 >"$d/$first-natural" &
done
wait
node "$r/holdout.mjs" "$d" >"$d/holdout.json"
