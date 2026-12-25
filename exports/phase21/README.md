# 両先頭車のモデル（Phase 2.1 最終版）

| ファイル | 内容 | 三角形の数 |
|---|---|---:|
| `383-4_kuro_nagano_high.glb` | 長野方 クロ383-4、高精細 | 568,380 |
| `383-4_kuro_nagano_web.glb` | 同、Web向け軽量版 | 371,820 |
| `383-4_kuro_nagano_master.blend` | 同、編集用Blenderマスター（画像は内蔵） | |
| `383-4_kumoha_nagoya_high.glb` | 名古屋方 クモハ383-4、高精細 | 595,124 |
| `383-4_kumoha_nagoya_web.glb` | 同、Web向け軽量版 | 366,102 |
| `383-4_kumoha_nagoya_master.blend` | 同、編集用Blenderマスター（画像は内蔵） | |
| `*_face-grid.json` | 前頭の曲面を測った格子点（マスターの編集用曲面の元） | |

- 単位はm。原点は、前後の連結面の真ん中でレールの上面。+X が長野、+Y が上、+Z が長野を向いて右（Blender内ではZが上）。
- 動く部分（方向幕、扉、パンタグラフ、振子）と、ガラスや灯具の特別な光り方は `site/` の3D展示が正しい。ここにあるのは静止した状態。
- 寸法は写真からの推定で、図面値ではない。
- マスターは Blender 5.3 で作成。書き出し直す手順は `docs/phase21/RECOVERY.md`。
