#!/bin/bash
# 快晴の383系と211系の撮影: tools/meet/shoot.sh <211-5000-Tokaiの場所> [幅x高さ] [サンプル数] [細かさ 1=本番 2以上=試し撮り]
# 作業物は SNOW_WORK（既定 tools/snow/work、git対象外）。211系のリポジトリは読むだけで変更しない。
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd);REPO=$(cd "$HERE/../.." && pwd);SNOW=$REPO/tools/snow
SRC=${1:?211-5000-Tokai のフォルダを指定してください};SIZE=${2:-2880x1920};SPP=${3:-48};GRID=${4:-1}
export SNOW_WORK=${SNOW_WORK:-$SNOW/work};W=$SNOW_WORK;mkdir -p "$W"/{glb,out,meet}
PY=$W/venv/bin/python
[ -x "$PY" ]||{ uv venv --python 3.13 "$W/venv";uv pip install --python "$PY" bpy==5.3.1 numpy scipy pillow; }
SRC=$(cd "$SRC" && pwd);cd "$REPO"
[ -f "$W/glb/nagoya_6.glb" ]||DIRN=nagoya node qa/phase21/F/shoot.mjs --site site --js tools/snow/export.mjs --out "$W/glb"
[ -f "$W/train_nagoya.blend" ]||"$PY" "$SNOW/import_train.py" nagoya
# 奥の5両: 半径300m・カント95mm・90km/hの曲線で振り子が動作した姿勢
C=$W/meet/curve;mkdir -p "$C/glb"
[ -f "$C/glb/nagoya_6.glb" ]||RADIUS=300 CANT=95 SPEED=90 DIRN=nagoya node qa/phase21/F/shoot.mjs --site site --js tools/rain/export_curve.mjs --out "$C/glb"
[ -f "$C/train_nagoya.blend" ]||SNOW_WORK=$C "$PY" "$SNOW/import_train.py" nagoya
[ -f "$W/meet/train_211.blend" ]||"$PY" "$HERE/import_211.py" "$SRC" "$W/meet/train_211.blend"
"$PY" "$HERE/meet_scene.py" --size "$SIZE" --spp "$SPP" --grid "$GRID" --out "$W/out/meet"
"$PY" "$HERE/finish_meet.py" "$W/out/meet" "$W/out/383_211_sunny.jpg" "$HERE/grade.json"
echo "$W/out/383_211_sunny.jpg"
