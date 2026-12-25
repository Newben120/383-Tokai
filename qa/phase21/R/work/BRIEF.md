# 独立審査の共通説明
対象：JR東海383系 A4編成の3Dモデル（Three.js、手続き生成）。Phase 2.1 は両先頭車を実車に徹底的に近づける作業。
- 長野方 = 1号車クロ383-4（非貫通パノラマ型、car no=1、+X側が前頭）
- 名古屋方 = 6号車クモハ383-4（貫通型、car no=6、-X側が前頭）
あなたは制作に関わっていない審査担当。制作側の説明を信用せず、自分で画像を開き、必要なら自分で描画して判断する。甘くしない。根拠のない減点もしない。

## 触ってよい場所
- 審査対象の固定コピー：/tmp/claude-0/s/271313613283/scratchpad/review/ （site, qa, tools, docs）。読むだけ。/home/user/383-Tokai は制作中なので触らない・git操作もしない。
- 書いてよいのは自分のフォルダだけ（下の依頼文に記載）。ネットワークは使わない。自分が起動したプロセス以外は止めない。

## 素材
- モデルの固定18視点：/tmp/claude-0/s/271313613283/scratchpad/review/views/（1-front,1-left,1-right,1-side,1-window,1-lights,1-skirt,1-night-head,1-night-tail と 6-同様）。改善前の同視点：/tmp/claude-0/s/271313613283/scratchpad/start/
- 三者比較（実車／改善前／現在、同じ復元カメラ）：/tmp/claude-0/s/271313613283/scratchpad/review/docs/phase21/compare/*.webp（.webpが読めなければPNGへ変換：/tmp/claude-0/s/271313613283/scratchpad/venv/bin/python でPillow・OpenCVが使える）
- 実車写真：/tmp/claude-0/s/271313613283/scratchpad/refs/img/NN.jpg、題名・作者は /tmp/claude-0/s/271313613283/scratchpad/refs/catalog.json（NNが配列番号）
  - 長野方：34(A5斜め) 30(A9近接) 16(A9正面望遠) 40(A7) 47(A7側面) 74(A2真横) 53(A8側面寄り) 13 14 15 31(A9) 0(A8) 1 8 22 27 3(A9回送幕) 7 9(夜) 10(夜) 20(A5夜・尾灯) 25(上方) 56 81(A2)
  - 名古屋方：39(A6) 17(A101正面望遠) 26(A7) 44(A205) 6(A1) 18(A2上方) 46 42 43 4 5 19 21 57 83 33(側面)
  - 量産先行車はA1だけ（A1固有の仕様は不一致の根拠にしない）。A4そのものの前頭写真は無い可能性がある。
- モデルを撮る：cd /tmp/claude-0/s/271313613283/scratchpad/review && VIEW="tag|車番|eye x,y,z|target x,y,z|縦画角[|day/dusk/night[|1で背景あり]]" LIT=head|tail|off HIDE=部品名の正規表現 node qa/phase21/F/shoot.mjs --site site --js qa/phase21/F/view.mjs --out 自分のフォルダ --size 1100x800
  VIEWは空白区切りで複数書ける。座標は m、車体中央が原点、y=0がレール上面。1号車の前頭は x=+8〜+10.94、6号車は x=-8〜-10.75。+Zは長野を向いて右。
  例：VIEW="q|1|14,2.6,5|9.6,1.8,0|28|day|1"。描画は1回120秒以内、同時に走らせるのは1本まで（他の担当もCPUを使う）。
- 復元カメラでの重ね合わせ：CAMS=/tmp/claude-0/s/271313613283/scratchpad/cams1f.json（または cams6.json）ONLY=a5 node qa/phase21/F/shoot.mjs --site site --js qa/phase21/R/overlay.mjs --out 自分のフォルダ

## 採点（1両ごと、100点）
前面全体形状25／寸法・曲率・位置20／前面窓・側面窓15／灯具・スカート・連結器15／材質15／方向幕・表記・細部5／既存機能5。
目標は90点以上。ただし重要な造形不一致が残っていれば点数にかかわらず未達。各項目に、点・減点理由・根拠画像（写真番号と、モデル画像のパスまたは視点）を書く。
