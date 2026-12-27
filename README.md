# 383系 特急しなの A4編成｜Webで動く3D車両シミュレーター
6両編成を鑑賞・操作できる、非公式の静的Webサイトです。JR東海とは関係ありません。

- `site/` がサイト本体です。ビルドは不要で、Three.js 0.183.2 も同梱しています。
- ローカル起動：`python3 start-local.py`（Windowsは `py -3 start-local.py`）
- 公開：GitHubの Settings → Pages → Source を **GitHub Actions** にすると、`main` へのpushで `site/` が公開されます（`.github/workflows/pages.yml`）。
- 制作の状態：Phase 3（全6両の車内と両乗務員室）の途中の版を、依頼者の指示で一度公開（2026-12-28 JST）。仕上げは続いており、その後の版は依頼者の確認を待って公開します。今の状態は `docs/phase3/PROGRESS.md`、残る差は `docs/phase3/KNOWN_ISSUES.md`。
- 前の段階（Phase 2.5：全6両の外装）の結果は `docs/phase25/QA_REPORT.md`。
- Phase 2.5は、以前の引き継ぎで「Phase 2.2」と呼んでいた段階の正式名称です。
- 6両のモデル（GLBなど）は `exports/phase25/`、Phase 2.1の両先頭車は `exports/phase21/` にあります。

実車比較写真の作者・ライセンスは `site/comparison.html` と `site/compare/manifest.json` にあります。
