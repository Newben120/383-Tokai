#!/bin/bash
# 朝の土砂降り・すれ違いの撮影: tools/rush/shoot.sh [幅x高さ] [サンプル数] [細かさ 1=本番 2以上=試し撮り]
# 作業物は SNOW_WORK（既定 tools/snow/work、git対象外）。
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd);REPO=$(cd "$HERE/../.." && pwd);SNOW=$REPO/tools/snow
SIZE=${1:-2880x1920};SPP=${2:-36};GRID=${3:-1}
export SNOW_WORK=${SNOW_WORK:-$SNOW/work};W=$SNOW_WORK;D=$W/rush;mkdir -p "$W"/{glb,sim,out} "$D/glb"
PY=$W/venv/bin/python
[ -x "$PY" ]||{ uv venv --python 3.13 "$W/venv";uv pip install --python "$PY" bpy==5.3.1 numpy scipy pillow; }
cd "$REPO"
# しなの 名古屋行き（名古屋へ向かう編成）
[ -f "$W/glb/nagoya_6.glb" ]||DIRN=nagoya node qa/phase21/F/shoot.mjs --site site --js tools/snow/export.mjs --out "$W/glb"
[ -f "$W/train_nagoya.blend" ]||"$PY" "$SNOW/import_train.py" nagoya
# 回送（長野へ向かう編成）: 前面・側面とも幕の1番
[ -f "$D/glb/nagano_6.glb" ]||SIDE=1 FRONT=1 DIRN=nagano node qa/phase21/F/shoot.mjs --site site --js tools/snow/export.mjs --out "$D/glb"
[ -f "$D/train_nagano.blend" ]||SNOW_WORK=$D "$PY" "$SNOW/import_train.py" nagano
"$PY" "$HERE/rush_scene.py" --size "$SIZE" --spp "$SPP" --grid "$GRID" --out "$W/out/rush"
"$PY" "$HERE/finish_rush.py" "$W/out/rush" "$W/out/383_downpour_passing.jpg" "$HERE/grade.json" "$SIZE"
echo "$W/out/383_downpour_passing.jpg"
