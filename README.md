# 383系 特急しなの A4編成｜Webで動く3D車両シミュレーター
6両編成を鑑賞・操作できる、非公式の静的Webサイトです。JR東海とは関係ありません。

- `site/` がサイト本体です。ビルドは不要で、Three.js 0.183.2 も同梱しています。
- ローカル起動：`python3 start-local.py`（Windowsは `py -3 start-local.py`）
- 公開：GitHubの Settings → Pages → Source を **GitHub Actions** にすると、`main` へのpushで `site/` が公開されます（`.github/workflows/pages.yml`）。
- 制作の続き：`docs/phase21/PROGRESS.md` と `docs/phase21/CONTRACT.md` から再開します。

実車比較写真の作者・ライセンスは `site/comparison.html` と `site/compare/manifest.json` にあります。
