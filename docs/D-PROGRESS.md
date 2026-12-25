# 383系 Phase 1｜D：光・環境・共通材質
作成と単体検証：Agent D（train383_phase1_d）。2026-12-17 20:37 JST。指定 GPT-6.3 Astra / persistent。実行モデルの独立した計測は未確認。全体の統合・Sites確認は F。参考資料一覧・確度・ライセンスは D-evidence.json に分離。

## 復旧点 D1
- 元の作業フォルダ欠落後、Fが復旧した npm three 0.183.2・ローカル Chromium・技能群に合わせ、D の保存内容から環境を再構築。金山のソース・設定には触れていない。
- Dの配布範囲は site/d/。入口 index.js の build → materials, root, ready, bindCabins, update, stats, dispose。状態更新 E → F視点 → A/B/C → D。Cの userData.cabin を持つ標準材質のみ、客室に適した天井灯、棚下遮光、床の近接陰影、暖色／昼光色の間接照明近似を適用。客室の点灯と消灯を E.motion.cabin に追従。Aは幕の地色と内部発光、Dは別メッシュの保護ガラス。Aの灯具方向・E側 state.reverse に合わせ、地面の前照灯照射／尾灯回り込みを切替。
- sky.js：太陽・半球光、彩度を抑えた NeutralToneMapping、sRGB、朝／昼／夕／夜／曇りのHDR輝度関数、合成遠景、同じ空の放射輝度からPMREM整形する粗さ別の反射。浮動小数対応がなければ半球光で補う。PMREM面サイズは軽量64、標準／高128、最高256、保管は最大2〜3時間帯分のLRU。PCF影は無／1024×512／2048×1024／4096×2048を機器上限で制限、視点移動のたびには撮り直さない。実測HDRI、SSR、完全なリアルタイムGIではない。
- materials.js：外板ヘアライン、粗さ・色調むら、微細な傷、ゴム・塗装・ステンレス・碍子、ガラスの角度依存反射・透過。車外・車内・方向幕で強さを分離。窓越しの車内と車外は同一空間。透過は深度書き込みなしの透明合成であり屈折率実測や多重散乱のモデルではない。
- track.js / mesh.js：駅でなく単線の展示線。軌間1067mm、60kg断面レール、PCまくらぎ・締結具、砕石、架線柱と碍子、吊架線とトロリ線とハンガ。架線高さはレール法線方向5m、40m径間ごと左右偏位±0.125m、展示用推定。線路とカントはEと同じ弧長式（右カーブ正）。曲率とカントが変わる時だけ更新。移動背景による常時走行演出ではなく定置の実験台。
- landscape.js：夏の中央西線に着想を得た地表、路肩、草地、樹林、山稜。特定の駅・地名の再現ではない。A4 2026-08-20名古屋というのは車輌仕様の時点。汚れ・表面性状・測光・地物配置は近似。樹林の近景は面を交差したカード方式で真上に限界。
- 配布テクスチャ8点中3点（ballast, ballast-n, soil）はPoly HavenのCC0。gravel_stones（Amal Kumar）、grass_path_2（Rob Tuytel）。そのほかはオリジナル生成テクスチャ。外部写真やユーザー資料を貼り付けない。qa/d/sources.sha256 は原典 JPEG の照合用。AO原典は試験用のみで未配布。

## 技能を実際に適用した箇所
- threejs-geometry：索引付き断面掃引、頂点バッチ、法線。threejs-materials・threejs-shaders：MeshStandardMaterial を基調に金属度・粗さ別の質感、シェーダーへの独自の粗さ・空間遮光。threejs-lighting：物理量と演出値を区別し直接光とPMREMを分離。
- threejs-postprocessing：HDR線形空間→Neutral→出力sRGB。重量のある多重パスや過剰なBloomは使わない。threejs-assets：色と法線の色空間、資産のライセンスと復旧用ハッシュ。threejs-product-viewer：各対象を見分けられる中立な照明と実験用の切替。threejs-performance：マテリアル共有、インスタンス、離隔により減衰する細部、影の再描画制限、描画負荷記録。
- threejs-testing、threejs-debugging、game-playtest：点検用の視点固定・状態遷移、Playwright閉域単体レンダリング、異常ログ・WebGLエラーとカメラ別比較。実車上でない検証を識別。383-series-reference：出典ごとの主張と不明点、検査スクリプト。railway-vehicle-modeling と railway-tilting-dynamics：ローカル軸から共通軸への変換、曲率符号・カント姿勢と接触線の照合。railway-vehicle-qa：数値検査と画像判断を別扱い。
- DでBlenderモデルの新規書出しやプロンプト画像生成は使用しない。担当外の運転制御・印刷・音声の検証は各担当に委ねる。

## 検証と再開
1. Python 3 / NumPy, SciPy, Pillow で python3 -IB qa/d/bake-fields.py。CC0原典があれば sha256sum -c qa/d/sources.sha256 で照合して sh qa/d/pack-assets.sh。既に site/d/*.webp を配布するため通常は不要。
2. node qa/d/geometry.mjs：点検用 Node24.24.0 + three183。D1直線・曲線・カント6条件、座標比較9,396、レール2,550、架線3,000、レール最大誤差0.027mm、トロリ線最大0.012mm。これは**数式と描画データの一致量**であり実車・路線精度ではない。地形変更60回のCPU中央値9.34ms、p95 15.55ms、GPU描画時間を含まない。
3. Python Playwright + 作業用 qa/browser/chromium とローカル限定の qa/d/check.py。pass1、pass2、light、qa、mobileを引数別に実行済み。D1計78画像、WebGL2 SwiftShader、モバイルは393×852 DPR1相当。時刻とパラメータは各 render.json。検査台の球体・箱は色見本であり列車の成果物ではない。実機、Sites、実車に対する合否は未判定。表示時刻・環境の切替でのGL値を確認し、次に車体を統合して光学調整。
4. 復旧資料 D-evidence.json、qa/d/geometric-smoke.json および各検査ログ。内部比較用オリジナルのみ。外部提出画像にするときは担当情報と撮影／保存日時を下余白に別記。未確認項目：多層窓越しの透過ソート、方向幕実形状、車体と台車間での影、最終画質ごとのGPU負荷、各シェーダーと他担当マテリアルの相性、実機GPU・スマートフォン。次の調整はD2で記録。
