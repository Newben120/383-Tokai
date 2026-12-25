# 再開手順（2026-12-25 15:23Z 中断時点）

中断理由：利用時間の制限が近いため、依頼者の指示で停止。Phase 2.1 は**未完成**。

## 状態
- ブランチ `claude/upbeat-edison-721by5`。`main` へは push しない（公開サイトが更新されるため）。作業途中で壊れたままの変更はない。
- 独立審査の1回目（修正前の版）：長野方 82/100、名古屋方 79/100、既存機能 3.5/5。報告は `qa/phase21/R/review1/`。
- 1回目の指摘は、下の「残している指摘」を除いて制作側で修正した。**2回目の審査は報告が出る前に止めた**ので、修正後の点数はない。

## 再開したら、この順に進める
1. 独立審査の2回目を最初から行う（長野方・名古屋方・機能の3担当。説明文は `qa/phase21/R/review1/BRIEF.md`、素材は最新の `site`・固定18視点・`docs/phase21/compare`）。両端90点以上、かつ重要な造形不一致なしになるまで、修正と再審査をくり返す。
2. 残りの検査：`regression.py`、`prints.mjs`、`hosting.mjs`。`regress.mjs` の inside・rolls・geometry は、尾灯の材質と屋根の継ぎ目を変えた後にはまだかけていない（controls は合格）。
3. GLB → Web用GLB → Blenderマスターを書き出し、`exports/phase21/` へ置く。手順は試して動いた（Web用は約8.5MBと8.9MB、マスターは約22MBずつ）。試した出力は作業フォルダーにあり、リポジトリには入れていない。
4. Cyclesの本番レンダ（1600×1000、96サンプル）。試し描きが暗かったので、露出を +0.45 にした（変更後は未確認）。
5. `gallery.mjs` と `tools/gallery_pages.py` で、アルバム・比較ページ・方向幕記録の「しなの」画像・スプラッシュを撮り直す（今は旧モデルのまま）。
6. `QA_REPORT.md` を作り、PROGRESS・KNOWN_ISSUES・STATUS.json を更新して完了報告。PROGRESS.md と STATUS.json は引き継ぎ時の古い内容のまま。

## 残している指摘
- 名古屋方スカート側面の後方にある四角いふた：A4にあるか確認できず、作っていない。
- 別ページの模型画像が旧モデルのまま（上の5で対応）。
- そのほかの未確認事項は `KNOWN_ISSUES.md`。

## 道具
- 撮影：`node qa/phase21/F/shoot.mjs --only 1-front,6-front --out DIR --size 1280x900`（18視点は `qa/phase21/E/cameras.json`、CPU描画は `--cpu`）
- 検査：`PART=inside|rolls|controls|geometry OUT=x.json node qa/phase21/F/shoot.mjs --js qa/phase21/F/regress.mjs --out DIR [--cpu]`
- 起動：`node qa/phase21/F/hosting.mjs DIR`
- 書き出し：`NO=1 node qa/phase21/F/shoot.mjs --js qa/phase21/F/export.mjs --out DIR`（6号車は `NO=6`）→ `tools/web_glb.mjs` → `tools/blender_master.py`。GLBの見た目は `qa/phase21/F/glbview.mjs`
- 重ね合わせ：`qa/phase21/R/overlay.mjs` と `qa/phase21/R/photogrammetry/cams1f.json`・`cams6.json`。灯具は `LIT='a5:tail,a9:tail,h9:head,s2:off,s7:off,a6:head,a101:head,a205:tail,a7:head'`
- 三者比較：`tools/three_way.py`（結果は `docs/phase21/compare/`）
- `qa/phase21/R/work/`：写真の一覧（`catalog.json`、番号は並び順）と計算の途中ファイル。中のスクリプトは作業フォルダーの絶対パスを含むので、使う前に書き換える。
- 実車写真77枚は容量と利用条件のため同梱していない。作業環境が消えていたら `catalog.json` のURLから取り直す（Commonsの待ち時間指定を守る）。
