# 起動・確認・再開の手順（Phase 3）

**公開サイトは、Phase 3の途中の版**（2026-12-28 JST。依頼者の「今回だけの措置」の指示で1回だけ公開）。続きはブランチ `claude/sleepy-heisenberg-58ykm7` にある。`main` に `site/` の変更を入れるとすぐ公開されるので、次は依頼者の確認が終わるまで入れない。

## 1. 自分のパソコンで見る（公開せずに確認する方法）
1. ブランチを取得する。
   `git clone -b claude/sleepy-heisenberg-58ykm7 https://github.com/newben120/383-Tokai.git`
2. フォルダーの中で `python3 start-local.py`（Windowsは `py -3 start-local.py`）を実行する。
3. 表示されたアドレスをブラウザで開く。CPU互換描画は末尾に `?render=cpu` を付ける。

車内の見方：
- 号車を選び、右下の視点ボタン →「車内」から場所を選ぶ。「車内を歩く」で自由に歩ける。
- 上の「実験」→「車内」で、照明、客室扉、トイレの扉、座席の反転、テーブル、足掛け、リクライニングを動かす。
- 乗務員室は1号車・6号車を選んで「運転室」。仕切は「1号車 展望仕切」「6号車 展望仕切」。車掌スイッチの盤は、「車内を歩く」では入れないので、「フリーカメラ」で乗務員扉の近くへ寄る。

## 2. iPhone 17 Pro（Safari）で見る（未確認の項目）
パソコンとiPhoneを同じWi-Fiにつなぐ。

1. パソコンで `python3 start-local.py --lan`（Windowsは `py -3 start-local.py --lan`）を実行する。
2. 「スマートフォンでは」に続いて表示されたアドレスを、iPhoneのSafariで開く。開けない時は、パソコンのファイアウォールがPythonの受信を止めていないかを見る。
3. 終わったらパソコンで `Ctrl+C` を押して止める。`--lan` の間は同じネットワークの他の機器からも開けるので、自宅など信頼できるネットワークだけで使う。

順番に見てほしい点：

| 順 | 操作 | 見る点 |
|---|---|---|
| 1 | ページを開く | 表示までの秒数。途中で止まったり、読み込み直しになったりしないか |
| 2 | 1号車 →「車内」→「客室」「座席」「1号車 展望仕切」 | 布の柄のちらつき、動きのなめらかさ |
| 3 | 1号車と6号車の「運転室」 | 計器の文字、指1本で見回せるか |
| 4 | 3号車 →「洗面所」 | 鏡に室内が映るか。いちばん重い場面なので、動きがひっかからないか |
| 5 | 5号車 →「トイレ」、「実験」→「車内」→「トイレの扉を開く」 | 扉の動き、重さ |
| 6 | 2号車 →「車内を歩く」 | 左下のスティックで歩けるか、壁や座席を通り抜けないか |
| 7 | 「実験」→「車内」→ 座席を反転、テーブル、リクライニング | 動きと音 |
| 8 | 画面を横にする | ボタンが切れないか |
| 9 | 夜に切り替えて「客室」 | 明るさ、窓の外の見え方 |
| 10 | 5分ほど動かす | 発熱、動きの低下 |

重い時は「設定」→ 画質「軽量」。結果は、機種、iOSの版、画質の設定、気になった画面のスクリーンショットを送ってもらえれば直せる。

## 3. 前の版に戻す
| 戻したい版 | コマンド |
|---|---|
| Phase 2.5の公開版（内装は前のまま） | `git checkout 70909d4 -- site` |
| Phase 3の最新 | `git checkout claude/sleepy-heisenberg-58ykm7 -- site` |

内装だけを前に戻す時：`git checkout 70909d4 -- site/c site/d/materials.js site/b/gangway.js`。

## 4. 検査をやり直す
Node.jsとPlaywright（Chromium）が必要。どれもソフトウェア描画で動く。

| 検査 | コマンド |
|---|---|
| 座席・配置の形状検査7本 | `node --import ./qa/phase25/F/three.mjs qa/c/<名前>.mjs`（`basic` `audit24` `gents24` `sweep24` `pair-gap24` `shadow-bounds24` `mesh-validity24`） |
| 車内の部品が外板から出ていないか | `node qa/phase21/F/shoot.mjs --site site --js qa/phase3/F/outside.mjs --out DIR --size 1200x900` |
| 画面のボタンだけの通し操作 | `CASE=doors node qa/phase21/F/shoot.mjs --site site --js qa/phase3/F/walkthrough.mjs --out DIR --size 1000x700`（`CASE` は `doors`・`seats1`・`seats2`・`walk`） |
| 形状・車内・操作・方向幕 | `PART=inside OUT=x.json node qa/phase21/F/shoot.mjs --site site --js qa/phase21/F/regress.mjs --out DIR`（`PART` は `geometry`・`inside`・`controls`・`rolls`。CPU描画は `--cpu`） |
| 機構、すき間、浮いた部品、はみ出し、タッチ操作 | `docs/phase25/RECOVERY.md` の4章と同じ |
| 描画の負荷（車外・車内） | `OUT=x.json RUNS=5 node qa/phase21/F/shoot.mjs --site site --js qa/phase25/F/perf.mjs --out DIR --size 896x640`、車内は `qa/phase3/F/perf-in.mjs`。ほかの処理を止めて1本ずつ動かす |
| 全ファイルの照合 | `python3 tools/status21.py --check` |

## 5. 作り直す
| 作るもの | コマンド |
|---|---|
| 好きな視点の画像 | `VIEW='名前\|号車\|カメラx,y,z\|目標x,y,z\|画角\|day\|in' node qa/phase21/F/shoot.mjs --site site --js qa/phase25/F/view.mjs --out DIR`（座席などの状態は `SET=rotate=1,recline=.95,table=1`） |
| GLB（1〜6号車） | `NO=1 node qa/phase21/F/shoot.mjs --site site --js qa/phase25/F/export.mjs --out exports/phase3` |
| 展示ページの画像 | `node qa/phase21/F/shoot.mjs --js qa/phase21/F/gallery.mjs --out DIR --size 1024x612`、続けて `tools/gallery_pages.py` |

視点の高さはレール上面から。床は1.120 m。連続撮影の道具と使い方は `qa/phase3/tools/README.md`。
