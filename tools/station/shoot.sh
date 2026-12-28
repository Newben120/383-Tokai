#!/bin/bash
# 1997年・急行ちくまの写真の撮影: tools/station/shoot.sh [幅x高さ] [サンプル数]
# 作業物は SNOW_WORK（既定 tools/snow/work、git対象外）。
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd);REPO=$(cd "$HERE/../.." && pwd);SNOW=$REPO/tools/snow
SIZE=${1:-2536x2030};SPP=${2:-36}
export SNOW_WORK=${SNOW_WORK:-$SNOW/work};W=$SNOW_WORK;D=$W/chikuma;mkdir -p "$W/out" "$D/glb"
PY=$W/venv/bin/python
[ -x "$PY" ]||{ uv venv --python 3.13 "$W/venv";uv pip install --python "$PY" bpy==5.3.1 numpy scipy pillow; }
[ -f "$D/glb/nagano_6.glb" ]||(cd "$REPO"&&DIRN=nagano node qa/phase21/F/shoot.mjs --site site --js "$HERE/export_chikuma.mjs" --out "$D/glb")
[ -f "$D/train_nagano.blend" ]||SNOW_WORK=$D "$PY" "$SNOW/import_train.py" nagano
"$PY" "$HERE/station.py" --size "$SIZE" --spp "$SPP" --out "$W/out/chikuma"
"$PY" "$HERE/finish.py" "$W/out/chikuma" "$W/out/383_chikuma_1997.jpg" "$(cat "$HERE/grade.json")"
