#!/bin/bash
# 雪中写真の撮影: tools/snow/shoot.sh [A|B|AB] [本番の幅x高さ] [サンプル数]
# A=長野方 / B=名古屋方。作業物は SNOW_WORK（既定 tools/snow/work、git対象外）へ置く。
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd);REPO=$(cd "$HERE/../.." && pwd)
SHOTS=${1:-AB};SIZE=${2:-2880x1556};SPP=${3:-36}
export SNOW_WORK=${SNOW_WORK:-$HERE/work};W=$SNOW_WORK;mkdir -p "$W"/{glb,sim,out}
PY=$W/venv/bin/python
[ -x "$PY" ]||{ uv venv --python 3.13 "$W/venv";uv pip install --python "$PY" bpy==5.3.1 numpy scipy pillow; }
for n in plume sky;do [ -x "$W/sim/$n" ]||g++ -O3 -march=native -ffast-math -fopenmp "$HERE/$n.cpp" -o "$W/sim/$n";done
GRADE='{"ex":0.77,"con":1.30,"sat":1.15,"bloom":0.05,"streak":STREAK,"grain":0.006,"shadow":[0.82,0.99,1.16],"high":[1.03,1.0,0.95],"vig":0.36}'
for k in A B;do
 [[ $SHOTS == *$k* ]]||continue
 if [ $k = A ];then d=nagano;seed=3;streak=0.006;sky="-150 29 .455 6";else d=nagoya;seed=7;streak=0;sky="128 30 .49 6";fi
 [ -f "$W/glb/${d}_6.glb" ]||(cd "$REPO"&&DIRN=$d node qa/phase21/F/shoot.mjs --site site --js "$HERE/export.mjs" --out "$W/glb")
 [ -f "$W/train_$d.blend" ]||"$PY" "$HERE/import_train.py" $d
 [ -f "$W/sim/h${seed}_far.bin" ]||"$W/sim/plume" $seed 130 "$W/sim/h$seed"
 [ -f "$W/sim/sky$k.f32" ]||"$W/sim/sky" 4096 $sky "$W/sim/sky$k.f32"
 "$PY" "$HERE/scene.py" --shot $k --spp "$SPP" --grid 1 --size "$SIZE" --exr --out "$W/out/$k.exr"
 "$PY" "$HERE/grade.py" "$W/out/$k.exr" "$W/out/383_snow_$d.jpg" "${GRADE/STREAK/$streak}"
done
