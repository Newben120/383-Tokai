# 起動と再開の手順（Phase 2.1 完了時点）

## 起動
1. リポジトリのブランチ `claude/upbeat-edison-721by5` を取得する。
2. `python3 start-local.py` を実行し、表示されたアドレスをブラウザで開く。CPU互換描画は `?render=cpu` を付ける。
3. 続きの作業は `main` 以外のブランチで行う。`main` に入れた `site/` の変更は、そのまま公開サイト（https://newben120.github.io/383-Tokai/ ）へ反映される。

改善前のモデルは `git checkout ec8d467 -- site` で見られる（戻す時は `git checkout HEAD -- site`）。Phase 1の原本（復旧ZIP）には手を加えていない。

## ファイルの照合
`python3 tools/status21.py --check` で、全ファイルを `STATUS.json` の SHA-256 と比べる。変更した後は `python3 tools/status21.py` で更新する。

## 作り直す手順
| 作るもの | 手順 |
|---|---|
| 固定18視点 | `node qa/phase21/F/shoot.mjs --only 1-front,6-front --out DIR --size 1280x900`（視点は `qa/phase21/E/cameras.json`、CPU描画は `--cpu`） |
| 回帰検査 | `PART=inside`（ほかに `rolls`、`controls`、`geometry`）を付けて `OUT=x.json node qa/phase21/F/shoot.mjs --js qa/phase21/F/regress.mjs --out DIR [--cpu]`。最後の行が `RESULT OK` なら合格 |
| 起動検査 | `node qa/phase21/F/hosting.mjs DIR` |
| GLB | `NO=1`（6号車は `NO=6`）を付けて `node qa/phase21/F/shoot.mjs --js qa/phase21/F/export.mjs --out exports/phase21` |
| Web用GLB | `node tools/web_glb.mjs 入力_high.glb 出力_web.glb` |
| Blenderマスターとレンダ | `python tools/blender_master.py exports/phase21 1 [視点名,…] --samples 64 --size 1600x1000 --out DIR`（Blender 5.3 の Python モジュール `bpy` が必要） |
| 風景写真 | `python tools/photo.py`。指定の値は `docs/phase21/photos/README.md` |
| 写真との重ね合わせ | `qa/phase21/R/overlay.mjs` と `qa/phase21/R/photogrammetry/cams1f.json`・`cams6.json`。灯具は `LIT='a5:tail,a9:tail,h9:head,s2:off,s7:off,a6:head,a101:head,a205:tail,a7:head'` |
| 三者比較 | `tools/three_way.py`（結果は `docs/phase21/compare/`） |
| アルバム・比較ページ・スプラッシュ | `qa/phase21/F/gallery.mjs`（`--only album` と `--only compare`）→ `tools/gallery_pages.py` |
| 方向幕の記録 | `qa/phase21/F/rollshots.mjs` |

## 注意
- 実車写真77枚は、容量と利用条件のため同梱していない。`qa/phase21/R/work/catalog.json` のURLから取り直せる（番号は並び順。Commonsの待ち時間の指定を守る）。
- `qa/phase21/R/work/` のスクリプトは作業フォルダーの絶対パスを含む。使う前に書き換える。
- 審査をやり直す時の説明文は `qa/phase21/R/review1/BRIEF.md`。
