# Phase 2.2 への引き継ぎ

> **追記（2026-12-26）**：この段階は制作範囲が広がり、正式名称が **Phase 2.5** に変わった（旧2.2〜2.4を統合）。新しい引き継ぎは [`docs/phase25/HANDOFF.md`](../phase25/HANDOFF.md)。以下はPhase 2.1終了時点の記録としてそのまま残す。なお下の「空調装置が文献より約13cm低い」は、測り直すと2.5 cm（本体で5.1 cm）だった。

## 新しいチャットで最初に貼る文面
> リポジトリ 383-Tokai のブランチ `claude/upbeat-edison-721by5` で作業を続けてください。
> 最初に `docs/phase22/HANDOFF.md`、`docs/phase21/QA_REPORT.md`、`docs/phase21/KNOWN_ISSUES.md`、`docs/phase21/CONTRACT.md` を読んでください。
> 今回の Phase 2.2 でお願いしたいこと：（ここに依頼を書く）

作業場所は会話ごとに新しく作り直されるため、前のチャットの内容は引き継がれない。リポジトリに入っているものだけが残る。

## Phase 2.1 の結果
完了。独立審査の最終点は長野方95点、名古屋方97.5点（`docs/phase21/QA_REPORT.md`）。モデルは `exports/phase21/`、レンダと写真は `docs/phase21/renders/`・`photos/`、作り直す手順は `docs/phase21/RECOVERY.md`。始める前に `python3 tools/status21.py --check` で全ファイルを照合できる。

## 必ず守ること（依頼者の指示）
- `main` へ push しない。`main` に入ると `site/` が公開サイトへ反映される。公開は依頼者の指示がある時だけ（Phase 2.1 の完成版は、指示を受けて2026-12-26に公開済み。次の変更にはあらためて指示が必要）。
- 既存の成果物を壊す形で上書きしない。A4の車号を変えない。
- 量産先行車A1だけの特徴を、根拠なしに使わない。資料のない方向幕のコマを空白幕と断定しない。
- 照明や後処理で形の欠点を隠さない。
- 品質の判定は、制作とは別の担当が行う。

## 知っておくと早いこと
- 座標：m、右手系。+X が長野、+Y が上、+Z が長野を向いて右。車ごとの原点は、前後の連結面の真ん中でレールの上面。
- 1号車は x>7.12 を +0.1145m、6号車は x<−8.41 を +0.044m ずらして表示する（`site/a/stations.js`）。コード内の数値と実際の位置がこの分だけ違う。
- 前頭の形：`site/a/nose-panorama.js`（長野方）、`nose-gangway.js`（名古屋方）、`head-loft.js`（曲面のつなぎ）、`apron.js`（スカート）、`nose-optics.js`（灯具）、`lettering.js`（表記）、`profile.js`（屋根・側板の断面）。材質：`site/d/materials.js`、`nose-materials.js`。CPU描画の色は `site/d/software.js` に別にある。
- 屋根の断面・側板・窓帯・鋼板色は全6両で共通。先頭車のために変えると中間車も変わる。
- 透明な部品は描く順番を `userData` で決めている。順番を変えると灯具の中心が濁る。
- 実車写真77枚はリポジトリに入れていない。`qa/phase21/R/work/catalog.json` のURLから取り直せる（通信許可に `commons.wikimedia.org` と `upload.wikimedia.org` が必要。待ち時間の指定を守る）。
- 写真との重ね合わせは `qa/phase21/R/overlay.mjs`。カメラの復元値は `qa/phase21/R/photogrammetry/` にある。使い方は `docs/phase21/RECOVERY.md`。

## Phase 2.2 で効果が大きい候補（Phase 2.1 では対象外にしたもの）
1. 客室：座席の色と柄を現在の実車に合わせる。
2. 屋根上：空調装置が文献より約13cm低い。
3. 床下：機器の並びと台車まわりが簡略。
4. 中間車：窓枠のねじ頭、連結部の幌、側面の細かな表記。
5. 汚れ：筋状の雨だれ、鉄粉の付き方のむら。
6. 実機のスマートフォンと、実際のGPUでの表示・速度・音の確認。
