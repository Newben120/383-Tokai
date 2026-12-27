#!/bin/bash
# 雨の写真の撮影: tools/rain/shoot.sh [A|B|AB] [幅x高さ] [サンプル数]
# A=長野方の流し撮り / B=名古屋方のカーブ（振り子）。作業物は SNOW_WORK（既定 tools/snow/work、git対象外）。
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd);REPO=$(cd "$HERE/../.." && pwd);SNOW=$REPO/tools/snow
SHOTS=${1:-AB};SIZE=${2:-2880x1920};SPP=${3:-40}
export SNOW_WORK=${SNOW_WORK:-$SNOW/work};W=$SNOW_WORK;mkdir -p "$W"/{glb,sim,out,curve/glb}
PY=$W/venv/bin/python
[ -x "$PY" ]||{ uv venv --python 3.13 "$W/venv";uv pip install --python "$PY" bpy==5.3.1 numpy scipy pillow; }
for k in A B;do
 [[ $SHOTS == *$k* ]]||continue
 if [ $k = A ];then name=nagano_pan;D=$W;js=$SNOW/export.mjs;else name=nagoya_curve;D=$W/curve;js=$HERE/export_curve.mjs;fi
 [ -f "$D/glb/nagano_6.glb" ]||(cd "$REPO"&&DIRN=nagano node qa/phase21/F/shoot.mjs --site site --js "$js" --out "$D/glb")
 [ -f "$D/train_nagano.blend" ]||SNOW_WORK=$D "$PY" "$SNOW/import_train.py" nagano
 "$PY" "$HERE/rain_scene.py" --shot $k --spp "$SPP" --grid 1 --size "$SIZE" --out "$W/out/rain_$k"
 "$PY" "$HERE/rainfall.py" "$W/out/rain_$k" "$W/out/383_rain_$name.jpg" "$(cat "$HERE/drops_$k.json")" "$(cat "$HERE/grade_$k.json")"
done
