#!/bin/bash
# 真夜中の「しなの」の撮影: tools/night/shoot.sh [幅x高さ] [サンプル数]
# 作業物は SNOW_WORK（既定 tools/snow/work、git対象外）。
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd);REPO=$(cd "$HERE/../.." && pwd);SNOW=$REPO/tools/snow
SIZE=${1:-2880x1920};SPP=${2:-36}
export SNOW_WORK=${SNOW_WORK:-$SNOW/work};W=$SNOW_WORK;D=$W/night;mkdir -p "$W"/{sim,out} "$D/glb"
PY=$W/venv/bin/python
[ -x "$PY" ]||{ uv venv --python 3.13 "$W/venv";uv pip install --python "$PY" bpy==5.3.1 numpy scipy pillow; }
[ -f "$D/glb/nagano_6.glb" ]||(cd "$REPO"&&RADIUS=320 CANT=105 SPEED=95 TIME=night DIRN=nagano node qa/phase21/F/shoot.mjs --site site --js tools/rain/export_curve.mjs --out "$D/glb")
[ -f "$D/train_nagano.blend" ]||SNOW_WORK=$D "$PY" "$SNOW/import_train.py" nagano
"$PY" "$HERE/night_scene.py" --size "$SIZE" --spp "$SPP" --out "$W/out/night"
"$PY" "$HERE/finish_night.py" "$W/out/night" "$W/out/383_midnight_curve.jpg" "$(cat "$HERE/grade.json")" "$SIZE"
echo "$W/out/383_midnight_curve.jpg"
