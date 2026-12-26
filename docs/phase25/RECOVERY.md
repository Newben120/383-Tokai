# 起動・確認・再開の手順（Phase 2.5）

## 1. 自分のパソコンで見る
1. ブランチ `claude/wizardly-dijkstra-l9js7n` を取得する。
   `git clone -b claude/wizardly-dijkstra-l9js7n https://github.com/newben120/383-Tokai.git`
2. フォルダーの中で `python3 start-local.py`（Windowsは `py -3 start-local.py`）を実行する。
3. 表示されたアドレスをブラウザで開く。CPU互換描画は末尾に `?render=cpu` を付ける。

公開サイト（https://newben120.github.io/383-Tokai/ ）は **Phase 2.5**（2026-12-27 JST）。`main` に `site/` の変更を入れるとすぐ公開されるので、次の作業は確認が終わるまで入れない。

## 2. スマートフォンの実機で見る（未確認の項目）
パソコンとスマートフォンを同じWi-Fiにつなぐ。

1. パソコンで `python3 start-local.py --lan`（Windowsは `py -3 start-local.py --lan`）を実行する。
2. 「スマートフォンでは」に続いて表示されたアドレスを、スマートフォンのブラウザで開く。

`--lan` を付けている間は、同じネットワークの他の機器からも開ける。自宅など信頼できるネットワークだけで使い、終わったら `Ctrl+C` で止める。

見てほしい点：
- 起動までの秒数。止まらずに最後まで表示されるか。
- 1号車の正面、2号車の側面、台車、パンタグラフの各視点で、動きがなめらかか。重い時は画質を「軽量」にする。
- 側面の行先表示と座席表示を拡大して、ちらつきや点の欠けがないか。
- 客用扉の開閉、昼と夜の切り替え、音。
- 数分動かした後の発熱と、ページの再読み込みが起きないか。

## 3. 前の版に戻す
| 戻したい版 | コマンド |
|---|---|
| Phase 2.1（前の公開版） | `git checkout a1edb6b -- site` |
| Phase 2.5の公開版 | `git checkout 70909d4 -- site` |
| Phase 2.5の最新 | `git checkout claude/wizardly-dijkstra-l9js7n -- site` |

Phase 2.5は保存点ごとにコミットしてある（`git log --oneline`）。内容は `PROGRESS.md`。公開サイトも戻す時は、上のコマンドのあとにコミットして `main` へpushする。

## 4. 検査をやり直す
Node.jsとPlaywright（Chromium）が必要。検査はどれもソフトウェア描画で動く。

| 検査 | コマンド |
|---|---|
| 形状・車内・操作・方向幕 | `PART=geometry OUT=x.json node qa/phase21/F/shoot.mjs --site site --js qa/phase21/F/regress.mjs --out DIR`（`PART` は `geometry`・`inside`・`controls`・`rolls`。CPU描画は `--cpu`） |
| 機構（台車・振子・パンタグラフ） | `OUT=x.json node --import ./qa/phase25/F/three.mjs qa/b/mechanics.mjs` |
| 台車と床下機器のすき間 | `node --import ./qa/phase25/F/three.mjs qa/phase25/F/joints.mjs qa/phase25/B/clearance.json` |
| 床下・妻面で宙に浮いた部品 | `node --import ./qa/phase25/F/three.mjs qa/phase25/F/floats.mjs` |
| タッチ操作（画面を模した環境） | `ONLY=phone,small OUT=x.json node qa/phase25/F/touch.mjs site DIR`（`phone-wide`・`tablet` もある） |
| 車体からはみ出す部品 | `LIMIT=1 node qa/phase21/F/shoot.mjs --site site --js qa/phase25/F/poke.mjs --out DIR` |
| 描画の負荷 | `OUT=x.json RUNS=5 node qa/phase21/F/shoot.mjs --site site --js qa/phase25/F/perf.mjs --out DIR --size 896x640` |
| 全ファイルの照合 | `python3 tools/status21.py --check`（変更した後の更新は引数なし） |

## 5. 作り直す
| 作るもの | コマンド |
|---|---|
| 好きな視点の画像 | `VIEW='名前\|号車\|カメラx,y,z\|目標x,y,z\|画角\|時間帯\|scene' node qa/phase21/F/shoot.mjs --site site --js qa/phase25/F/view.mjs --out DIR` |
| 前後比較の画像一式 | `qa/phase25/F/gallery.sh SITE OUT`、側面は最後に `sides` を付ける（Pillowが必要） |
| 写真との重ね合わせ | `qa/phase25/F/match.mjs` と `qa/phase25/F/cameras/`（写真は `docs/phase25/references.csv` のページから取り直す） |
| 車両対照表の数値 | `node --import ./qa/phase25/F/three.mjs qa/phase25/F/matrix.mjs` |
| GLB（1〜6号車） | `NO=1 node qa/phase21/F/shoot.mjs --site site --js qa/phase25/F/export.mjs --out exports/phase25` |
| Web用GLB | `node tools/web_glb.mjs 入力_high.glb 出力_web.glb`（必要なnpmパッケージはファイルの冒頭） |
| Blenderマスター（先頭車） | `python tools/blender_master.py exports/phase25 1`（6号車は `6`。Blender 5.3の `bpy` が必要） |

## 6. 写真を取り直す時
Commonsのサーバーは、一度に多く取ると「429」で断る。間を空け、幅は一覧にあるサイズ（960・1280・1920・3840など）を使う。
