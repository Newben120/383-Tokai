# 写真2枚（依頼者の希望で制作）
最終モデルを Blender の Cycles で描いた風景写真。景色（山、木、砕石、架線柱、空）は撮影用に作った架空のもので、実在の場所ではない。

| ファイル | 内容 |
|---|---|
| `nagano-morning.jpg` | 長野方 クロ383-4。紅葉の山を背に、朝の低い光 |
| `nagoya-dusk.jpg` | 名古屋方 クモハ383-4。夕焼けの中で前照灯と車内灯が点いた場面 |

中間車も最終モデル（`qa/phase21/F/export.mjs` を `NO=2`〜`NO=5` で書き出した高精細GLB）を使った。長野方だけ、描いた後に彩度を1.22倍、明暗差を少し強くした（形や部品には手を加えていない）。`--mid` にはそのGLB（`car2_high.glb`〜`car5_high.glb`）を置いたフォルダーを渡す。

```
python tools/photo.py exports/phase21/383-4_kuro_nagano_master.blend 1 nagano-morning.png --mid DIR --mood golden --size 2400x1600 --samples 72 --span 63 --mastx 7 --eye 54,0.95,8.6 --aim 2.2,2.25,.45 --fov 10.0 --sun 40,13 --ev .45 --sunpower 6.5 --sky .11 --haze .3
python tools/photo.py exports/phase21/383-4_kumoha_nagoya_master.blend 6 nagoya-dusk.png --mid DIR --mood dusk --size 2400x1600 --samples 72 --mast 1 --span 56 --mastx 8 --eye 44,.85,-6.8 --aim 3.0,2.42,-.35 --fov 11.7 --sun 150,-2 --ev 2.7 --cabin 30 --glare .35 --spread .4 --threshold 2 --beam 500 --lamps 6
```
