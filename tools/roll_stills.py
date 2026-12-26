"""Puts the frames of qa/phase21/F/rollshots.mjs into the exhibit (site/roll-archive), 443 x 257.
   python3 tools/roll_stills.py DIR"""
import sys
from pathlib import Path
from PIL import Image
out=Path(__file__).resolve().parents[1]/'site/roll-archive';n=0
for p in sorted(Path(sys.argv[1]).glob('*-[0-9][0-9].png')):
    if (out/(p.stem+'.webp')).exists():Image.open(p).convert('RGB').resize((443,257),Image.LANCZOS).save(out/(p.stem+'.webp'),quality=88,method=5);n+=1
print(n)
