# 全6両のモデル（Phase 2.5）

A4編成。1号車が長野方、6号車が名古屋方。

| 号車 | 車両 | 高精細 `_high.glb` | 三角形 | Web用 `_web.glb` | 三角形 |
|---|---|---|---:|---|---:|
| 1 | クロ383-4 | `383-4_kuro_nagano_high.glb` | 613,342 | `383-4_kuro_nagano_web.glb` | 386,754 |
| 2 | モハ383-4 | — | 467,082 | `383-4_moha_web.glb` | 302,443 |
| 3 | サハ383-4 | — | 441,636 | `383-4_saha_web.glb` | 279,459 |
| 4 | モハ383-104 | — | 479,552 | `383-104_moha_web.glb` | 307,346 |
| 5 | サハ383-104 | — | 449,757 | `383-104_saha_web.glb` | 288,375 |
| 6 | クモハ383-4 | `383-4_kumoha_nagoya_high.glb` | 668,217 | `383-4_kumoha_nagoya_web.glb` | 402,079 |

ほかに、両先頭車の編集用Blenderマスター（`*_master.blend`、画像は内蔵）と、前頭の曲面を測った格子点（`*_face-grid.json`）がある。

2〜5号車の高精細版は、容量を抑えるために入れていない。次の手順で作れる。

```
NO=2 node qa/phase21/F/shoot.mjs --site site --js qa/phase25/F/export.mjs --out exports/phase25
node tools/web_glb.mjs exports/phase25/383-4_moha_high.glb exports/phase25/383-4_moha_web.glb
```

`NO` は号車。`NO=2,3` のように続けて書ける。Web用の変換には、`tools/web_glb.mjs` の先頭に書いたnpmパッケージが要る。

- 単位はm。原点は、前後の連結面の真ん中でレールの上面。+X が長野、+Y が上、+Z が長野を向いて右（Blender内ではZが上）。
- 扉は閉じ、パンタグラフは上げた、静止した状態。動く部分と、ガラスや灯具の特別な光り方は `site/` の3D展示が正しい。
- 幌と、2両にまたがるケーブルやホースは、どちらの車両にも属さないので入っていない。連結部の全体は3D展示で見られる。
- 寸法は写真からの推定で、図面値ではない。根拠は `docs/phase25/REFERENCE_CATALOG.md`、残る差は `KNOWN_ISSUES.md`。
- JRマークは東海旅客鉄道の登録商標。公式のモデルではない。
- マスターは Blender 5.3 で作成。Phase 2.1のモデルは `exports/phase21/` にそのまま残してある。
