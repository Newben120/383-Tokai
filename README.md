# 383系 特急しなの A4編成｜Webで動く3D車両シミュレーター
6両編成を鑑賞・操作できる、非公式の静的Webサイトです。JR東海とは関係ありません。

- `site/` がサイト本体です。ビルドは不要で、Three.js 0.183.2 も同梱しています。
- ローカル起動：`python3 start-local.py`（Windowsは `py -3 start-local.py`）
- 公開：GitHubの Settings → Pages → Source を **GitHub Actions** にすると、`main` へのpushで `site/` が公開されます（`.github/workflows/pages.yml`）。
- 制作の状態：Phase 2.1（両先頭車の再現）は完了。結果は `docs/phase21/QA_REPORT.md`、続きの始め方は `docs/phase22/HANDOFF.md` にあります。
- 両先頭車のモデル（GLB・Web用GLB・Blenderマスター）は `exports/phase21/` にあります。

実車比較写真の作者・ライセンスは `site/comparison.html` と `site/compare/manifest.json` にあります。
