#!/usr/bin/env bash
set -eu
out=${1:?use a fresh results directory}
pair=${2:?eastwest, northsouth or diagonal}
seeds=${3:-10}
mkdir -p "$out"
r=$(dirname "$0")
p="$r/../audit/direction-probe.mjs"
export LEVEL=regular TIER=broke DETAIL=1
unset LICK_VANS MODE STOCK_FROM
a=fm03-stair-$pair
b=fm03-gallery-$pair
node "$p" "$a" "$seeds" > "$out/$pair-base.ndjson"
node "$r/transfer.mjs" "$out/$pair-base.ndjson" "$a" "$b" > "$out/$pair-shared.json"
STOCK_FROM="$out/$pair-shared.json" node "$p" "$b" "$seeds" > "$out/$pair-fixed.ndjson"
node "$p" "$b" "$seeds" > "$out/$pair-live.ndjson"
if [ "$pair" = eastwest ]; then
  c=fm03-cabinet-eastwest
  STOCK_FROM="$out/$pair-shared.json" node "$p" "$c" "$seeds" > "$out/$pair-cabinet-fixed.ndjson"
  node "$p" "$c" "$seeds" > "$out/$pair-cabinet-live.ndjson"
fi
