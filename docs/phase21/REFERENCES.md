# 参照資料（Phase 2.1）

実車写真 77 枚（Wikimedia Commons）、依頼者提供の写真1枚、文献1件を使った。写真ファイルは同梱していない。同梱しているのは、切り抜きを含む比較図 `docs/phase21/compare/` の9枚だけで、作者と利用条件を図の下と `credits.json` に記した（元写真がCC BY-SAのものは、比較図も同じ条件）。

## 使い方の原則
- 形と寸法は量産車（A2・A5〜A9、A101、A205）の写真から求めた。**A4そのものの前頭写真は見つからなかった**ので、A4固有の差は不明。
- 量産先行車A1の写真は、量産車と共通と分かる部分の参考だけに使い、A1固有の仕様は採用していない。
- 写真から求めた寸法は推定値で、図面値ではない。カメラの位置と向きを逆算し、レール・車輪・帯などを基準に測った。

## 文献
| 資料 | 確認した内容 | 利用箇所 | 不確実性 |
|---|---|---|---|
| [JR東海383系電車（ja.wikipedia）](https://ja.wikipedia.org/wiki/JR東海383系電車) 諸元表、CC BY-SA 4.0 | 車体長 21,915／21,000／20,800mm、全長 22,215／21,450／21,300mm、車体幅2,852mm、屋根高3,370mm、空調上面3,725mm、先頭連結器高さ880mm、台車中心間14,400mm、軸距2,250mm | 前頭の前後位置、連結面、寸法の検算 | 二次資料。原典の図面は未確認 |

## 依頼者から提供された資料
| 資料 | 確認した内容 | 利用箇所 | 扱い |
|---|---|---|---|
| 側面表記「ST｜PT」の近接写真（2026-12-25受領、IMG_4842） | 文字の形、線の太さ、枠の角の丸みと中央の仕切り、灰色の濃さ | `site/a/lettering.js` の `stencil()` | 撮影者・撮影日・編成は不明。画像そのものはリポジトリに入れていない |

## 確認できなかった資料
- 依頼で示された参考動画（x.com の投稿、および r.jina.ai 経由の取得）は**確認できていない**。作業環境の通信許可先に含まれないため、内容は一切使っていない。
- 個人ブログ・鉄道誌・JR東海の公式資料も通信許可外で未確認。
- A4編成の車両ごとの細部（番号の位置、補修跡、現在の汚れ）は未確認。

## 主な寸法の根拠と不確かさ
| 箇所 | 値（レール上面から、または車体中心から） | 根拠 | 不確かさ |
|---|---|---|---|
| 長野方 前頭の前後位置 | 先端 約11.05m（従来より0.115m前） | 車体長、74番と47番の車輪・窓 | 約±0.02m |
| 名古屋方 前頭の前後位置 | 従来より0.044m後ろ | 車体長、33番 | 約±0.02m |
| 長野方スカート | 上端の前面は車体下端より約7cm奥、裾の先端は前頭先端より約0.57m奥・高さ0.14m | 74番の輪郭を1〜2pxで追跡 | 約±0.02m。平面形は34・30番の斜め写真からの推定 |
| 名古屋方 上部灯 | 開口 幅0.248×高さ0.182m、中心高さ3.040m、左右0.767m。灯体は進行方向に正対 | 39・26・17・44番 | 約±0.01m。奥行きは±0.03m |
| 客室窓 | ガラス 1.80〜2.64m、黒枠 1.727〜2.713m | 74番、47番 | 約±0.015m |
| 側板の凸条 | 0.955／1.131／1.304、1.884／2.052／2.223／2.397／2.567m | 74番、47番の輝度断面 | 約±0.015m |
| 車側灯 | 高さ 約2.86mと3.04m | 47番 | 約±0.03m。前後位置は従来値のまま |
| 側面の「ST｜PT」表記 | 幅0.157×高さ0.079m。長野方は扉中心の0.461m前・高さ1.353m。名古屋方は0.438m前・高さ1.380m（山側に当たる片側だけ1.428m） | 文字と枠の形は依頼者提供の近接写真。位置は74・34・53番（長野方）、44・26番（名古屋方） | 約±0.01m |
| 屋根の波板 | 溝17本、間隔122mm、左右1.04mまで。外側は平らなステンレス | 05番を真上向きに直して数えた。間隔は無線アンテナ（中心と0.48m）と空調の縁（0.91m）で確かめた | 本数は±1本。溝の幅と深さ（13mm）は推定 |
| 長野方の帯・窓下の黒い縁・額・上部灯・方向幕の奥行き | 7枚の重ね合わせで1〜2px以内 | 34・30・16・40・47・74・53番 | 約±0.01m |
| 長野方の車体下部の絞り | 前寄りほど内側へ、最大4cm | 16・40番の遠い側の輪郭 | 約±0.02m |
| 名古屋方スカートの角 | 単純な丸みより最大5.7cm外へ張り出す | 小窓と丸穴の縁を4枚（39・17・26・44番）で三角測量し、1〜5mmで一致 | 約±0.01m |
| 名古屋方の連結器の首 | 直径 約0.18→0.13m、灰色の横梁は高さ0.574〜0.652m | 17・39・26・44番 | 約±0.02m |
| 名古屋方の白い屋根 | 4枚の輪郭140点への当てはめ | 39・17・26・44番 | 平均約1cm。39番の遠い側の角だけ2〜4cm |
| 正面の幕「しなの」の文字 | 幕の幅に対する左右の位置。長野方：し .12〜.33、な .35〜.59、の .61〜.86。名古屋方：し .17〜.34、な .37〜.60、の .63〜.86 | 長野方は40番（16・30番で確認）、名古屋方は26番（17番で確認） | 幕の幅の約±2% |
| 名古屋方の前面ガラスの色 | 赤に対して緑が約1.5倍、青が約1.65倍（39番は1.50と1.74） | 39番。26・19番ではもっと灰色に近い | 光の当たり方で大きく変わる |
| 長野方の下部ハッチのねじ、洗浄ノズル | 高さ 1.046m、1.792m | 34・40番 | 約±0.01m |
| 長野方の+Z側の塗装の境目 | 黒い塗装の後端を下へ向かって後ろへ、最大7.5cm | 53番 | 53番ではまだ約5cm前に見える |

## 編成・時期で違う所の扱い
| 箇所 | 確認できたこと | このモデル |
|---|---|---|
| 側面の PT 表記 | 47番（A7、2010-05-01）の片側は ST だけ。74番（A2、2024年）の同じ側は ST と PT。依頼者によると ATS-PT は2010年ごろから | 現在の姿として、両先頭車の左右4か所すべて ST と PT |
| 長野方スカート中央の横長の穴 | A7（47番、40番）と14番にある。A9（16・31番）、13番、15番にはない | A4の写真がないため、多い方に合わせて穴なし |
| 名古屋方スカート側面のふた | 一部の写真にある | A4で確認できないため作っていない |

## 写真一覧
番号は `qa/phase21/R/work/catalog.json` の並び順。「対象・編成」で編成が空欄のものは、写真や説明から特定していない。撮影日はCommonsの記載による。

| 番号 | 資料（出典） | 作者 | 撮影時期 | 利用条件 | 対象・編成 | 確認した構造 | 利用箇所 |
|---|---|---|---|---|---|---|---|
| 0 | [383 Series EMU.jpg](https://commons.wikimedia.org/wiki/File:383_Series_EMU.jpg) | Samson Ng . D201@EAL | 11 April 2024 | CC BY-SA 4.0 | 長野方 | 前頭の輪郭・灯具・塗装 | 目視照合 |
| 1 | [383 serise Wide View Shinano , 383系 ワイドビューしなの - panoramio.jpg](https://commons.wikimedia.org/wiki/File:383_serise_Wide_View_Shinano_,_383%E7%B3%BB_%E3%83%AF%E3%82%A4%E3%83%89%E3%83%93%E3%83%A5%E3%83%BC%E3%81%97%E3%81%AA%E3%81%AE_-_panoramio.jpg) | z tanuki | 7 December | CC BY 3.0 | 長野方 | 前頭の輪郭・灯具・塗装 | 目視照合 |
| 2 | [383ena.jpg](https://commons.wikimedia.org/wiki/File:383ena.jpg) | 不明（機械可読な作者情報なし） | 2008-08 | CC BY-SA 3.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 3 | [383系JR東海383系電車P8138642.jpg](https://commons.wikimedia.org/wiki/File:383%E7%B3%BBJR%E6%9D%B1%E6%B5%B7383%E7%B3%BB%E9%9B%BB%E8%BB%8AP8138642.jpg) | 南無観自在 | 2007-08-13 | CC BY-SA 3.0 | 長野方・A9 | 回送幕、前面ガラス越しの運転台 | 目視照合 |
| 4 | [383系しなの at Minami-Matsumoto Station 20181231 150729.jpg](https://commons.wikimedia.org/wiki/File:383%E7%B3%BB%E3%81%97%E3%81%AA%E3%81%AE_at_Minami-Matsumoto_Station_20181231_150729.jpg) | Sakurayama 7 | 2018-12-31（題名から） | CC BY-SA 4.0 | 名古屋方 | 斜め前 | 上部灯の向き |
| 5 | [383系だよ.jpg](https://commons.wikimedia.org/wiki/File:383%E7%B3%BB%E3%81%A0%E3%82%88.jpg) | 寝台特急あけぼの | 19 February 2021 | CC BY-SA 4.0 | 名古屋方 | 斜め前 | 目視照合 |
| 6 | [CentralJapanRailwayCompanyType383-01.jpg](https://commons.wikimedia.org/wiki/File:CentralJapanRailwayCompanyType383-01.jpg) | 不明（機械可読な作者情報なし） | 4 June 2006 | Public domain | 名古屋方・A1 | 先行車。参考のみ | A1固有の仕様は採用しない |
| 7 | [CentralJapanRailwayCompanyType383-02.jpg](https://commons.wikimedia.org/wiki/File:CentralJapanRailwayCompanyType383-02.jpg) | Tsuginosuke | 2007-05-12 | Public domain | 長野方 | 前頭の輪郭・灯具・塗装 | 目視照合 |
| 8 | [Chikuma 383 Nagano 20030412.jpg](https://commons.wikimedia.org/wiki/File:Chikuma_383_Nagano_20030412.jpg) | Olegushka | 2003-04-12 | CC0 | 長野方 | 前頭の輪郭・灯具・塗装 | 目視照合 |
| 9 | [Chikuma 383 Nagoya.jpg](https://commons.wikimedia.org/wiki/File:Chikuma_383_Nagoya.jpg) | Eadeam | 1998-09-07 | CC BY-SA 3.0 | 長野方 | 夜間の点灯 | 灯具の見え方 |
| 10 | [HL383.JPG](https://commons.wikimedia.org/wiki/File:HL383.JPG) | Rsa | 不明 | CC BY-SA 3.0 | 長野方 | 夜間の点灯 | 灯具の見え方 |
| 13 | [JR 383-0 しなの Shinano, 姨捨駅 (20260406) (55208976296).jpg](https://commons.wikimedia.org/wiki/File:JR_383-0_%E3%81%97%E3%81%AA%E3%81%AE_Shinano,_%E5%A7%A8%E6%8D%A8%E9%A7%85_(20260406)_(55208976296).jpg) | Takeshi Aida | 6 April 2026 | CC BY-SA 4.0 | 長野方 | 前頭の輪郭・灯具・塗装 | 目視照合 |
| 14 | [JR 383-0 しなの Shinano, 聖高原-冠着 (20260406a) (55209124753).jpg](https://commons.wikimedia.org/wiki/File:JR_383-0_%E3%81%97%E3%81%AA%E3%81%AE_Shinano,_%E8%81%96%E9%AB%98%E5%8E%9F-%E5%86%A0%E7%9D%80_(20260406a)_(55209124753).jpg) | Takeshi Aida | 6 April 2026 | CC BY-SA 4.0 | 長野方 | 前頭の輪郭・灯具・塗装 | 目視照合 |
| 15 | [JR 383-0 しなの Shinano, 聖高原-冠着 (20260406b) (55208072162).jpg](https://commons.wikimedia.org/wiki/File:JR_383-0_%E3%81%97%E3%81%AA%E3%81%AE_Shinano,_%E8%81%96%E9%AB%98%E5%8E%9F-%E5%86%A0%E7%9D%80_(20260406b)_(55208072162).jpg) | Takeshi Aida | 6 April 2026 | CC BY-SA 4.0 | 長野方 | 前頭の輪郭・灯具・塗装 | 目視照合 |
| 16 | [JR 383-0 しなの Shinano, 高蔵寺駅 (20190615) (54909789093).jpg](https://commons.wikimedia.org/wiki/File:JR_383-0_%E3%81%97%E3%81%AA%E3%81%AE_Shinano,_%E9%AB%98%E8%94%B5%E5%AF%BA%E9%A7%85_(20190615)_(54909789093).jpg) | Takeshi Aida | 15 June 2019 | CC BY-SA 4.0 | 長野方・A9 | ほぼ正面の望遠。左右位置、灯具間隔、スカート開口 | カメラ復元 h9。正面寸法 |
| 17 | [JR 383-100 しなの Shinano, 高蔵寺駅 (20250628) (54908698542).jpg](https://commons.wikimedia.org/wiki/File:JR_383-100_%E3%81%97%E3%81%AA%E3%81%AE_Shinano,_%E9%AB%98%E8%94%B5%E5%AF%BA%E9%A7%85_(20250628)_(54908698542).jpg) | Takeshi Aida | 28 June 2025 | CC BY-SA 4.0 | 名古屋方・A101 | 正面望遠。左右位置、灯具、貫通扉、連結器 | カメラ復元 a101。正面寸法（量産車） |
| 18 | [JR Central 383 at Kokokei.JPG](https://commons.wikimedia.org/wiki/File:JR_Central_383_at_Kokokei.JPG) | Tsuginosuke (継之助) | 2011-02-16 | Public domain | 名古屋方 | 上方からの屋根と前頭 | 屋根の丸み、上部灯の向き |
| 19 | [JR Central 383 on Shinano limited express train service at Matsumoto Station 20070923.jpg](https://commons.wikimedia.org/wiki/File:JR_Central_383_on_Shinano_limited_express_train_service_at_Matsumoto_Station_20070923.jpg) | 663highland | 2007-09-23 | CC BY 2.5 | 名古屋方 | 正面寄り | 上部灯の向き |
| 20 | [JR Central 383 on Shinano limited express train service at Nagano Station 20090117.jpg](https://commons.wikimedia.org/wiki/File:JR_Central_383_on_Shinano_limited_express_train_service_at_Nagano_Station_20090117.jpg) | Yamaguchi Yoshiaki from Japan | 2009-01-17 | CC BY-SA 2.0 | 長野方・A5 | 夜間、尾灯 | 尾灯の見え方 |
| 21 | [JR Central 383 on Shinano limited express train service at Nagano Station 20100724.jpg](https://commons.wikimedia.org/wiki/File:JR_Central_383_on_Shinano_limited_express_train_service_at_Nagano_Station_20100724.jpg) | Breakover | 2010-07-24 | Public domain | 名古屋方 | 斜め前 | 上部灯の向き |
| 22 | [JR Central 383 on Shinano limited express train service at Nagano Station 20101002.jpg](https://commons.wikimedia.org/wiki/File:JR_Central_383_on_Shinano_limited_express_train_service_at_Nagano_Station_20101002.jpg) | くろふね | 2010-10-02（題名から） | CC BY 3.0 | 長野方 | 前頭の輪郭・灯具・塗装 | 目視照合 |
| 23 | [JR Central 383 series EMU 006.jpg](https://commons.wikimedia.org/wiki/File:JR_Central_383_series_EMU_006.jpg) | Tennen-Gas | 2008-04-05 | CC BY-SA 3.0 | 両端・編成 | 台車 C-DT61 | 色と形の確認 |
| 24 | [JR Central 383 series EMU 007.jpg](https://commons.wikimedia.org/wiki/File:JR_Central_383_series_EMU_007.jpg) | Tennen-Gas | 2008-04-05 | CC BY-SA 3.0 | 両端・編成 | 台車 C-TR245 | 色と形の確認 |
| 25 | [JR Central 383 series EMU 022.jpg](https://commons.wikimedia.org/wiki/File:JR_Central_383_series_EMU_022.jpg) | Tennen-Gas | 2009-12-26 | CC BY-SA 3.0 | 長野方 | 上方から | 屋根・上部灯 |
| 26 | [JR Central Series383 Limited Express Shinano in Matsumoto.jpg](https://commons.wikimedia.org/wiki/File:JR_Central_Series383_Limited_Express_Shinano_in_Matsumoto.jpg) | Kuroc622 | 2018-03-11 | CC0 | 名古屋方・A7 | 望遠の斜め、上部灯の内側、貫通扉の継ぎ目 | カメラ復元 a7。上部灯・前頭の上部 |
| 27 | [JR Nagoya sta. , JR 383 serise Wide View Shinano , 383系 ワイドビューしなの名古屋駅 - Panoramio 100283835.jpg](https://commons.wikimedia.org/wiki/File:JR_Nagoya_sta._,_JR_383_serise_Wide_View_Shinano_,_383%E7%B3%BB_%E3%83%AF%E3%82%A4%E3%83%89%E3%83%93%E3%83%A5%E3%83%BC%E3%81%97%E3%81%AA%E3%81%AE%E5%90%8D%E5%8F%A4%E5%B1%8B%E9%A7%85_-_Panoramio_100283835.jpg) | z tanuki | 7 December | CC BY 3.0 | 長野方 | 前頭の輪郭・灯具・塗装 | 目視照合 |
| 29 | [JR-Shinonoi-Line Series383.jpg](https://commons.wikimedia.org/wiki/File:JR-Shinonoi-Line_Series383.jpg) | MaedaAkihiko | 2022-04-17 | CC BY-SA 4.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 30 | [JR383.jpg](https://commons.wikimedia.org/wiki/File:JR383.jpg) | セロン | 2017-08-29 | CC BY-SA 4.0 | 長野方・A9 | 前面ガラス・ワイパー・灯具・編成番号の近接 | カメラ復元 a9。灯具・編成番号 |
| 31 | [JRC 383 Shinano 201200913.jpg](https://commons.wikimedia.org/wiki/File:JRC_383_Shinano_201200913.jpg) | Rsa | 2012-09-13 | CC BY-SA 3.0 | 長野方 | 前頭の輪郭・灯具・塗装 | 目視照合 |
| 33 | [JRC Kumoha383-5.jpg](https://commons.wikimedia.org/wiki/File:JRC_Kumoha383-5.jpg) | MaedaAkihiko | 2026-02-05 | CC0 | 名古屋方・A5 | 側面全長、窓帯の黒枠、凸条、通風口、床下の汚れ色 | 側面カメラ復元。前頭の前後位置 |
| 34 | [JRC Kuro383-5.jpg](https://commons.wikimedia.org/wiki/File:JRC_Kuro383-5.jpg) | MaedaAkihiko | 2026-02-05 | CC0 | 長野方・A5 | 斜め前の輪郭、灯具、切り欠き、床下の汚れ色 | カメラ復元 a5。全体照合 |
| 35 | [JRC Moha383-105.jpg](https://commons.wikimedia.org/wiki/File:JRC_Moha383-105.jpg) | MaedaAkihiko | 2026-02-05 | CC0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 36 | [JRC Moha383-5.jpg](https://commons.wikimedia.org/wiki/File:JRC_Moha383-5.jpg) | MaedaAkihiko | 2026-02-05 | CC0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 37 | [JRC Saha383-105.jpg](https://commons.wikimedia.org/wiki/File:JRC_Saha383-105.jpg) | MaedaAkihiko | 2026-02-05 | CC0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 38 | [JRC Saha383-5.jpg](https://commons.wikimedia.org/wiki/File:JRC_Saha383-5.jpg) | MaedaAkihiko | 2026-02-05 | CC0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 39 | [JRC Series383-A6 Shinano-8.jpg](https://commons.wikimedia.org/wiki/File:JRC_Series383-A6_Shinano-8.jpg) | MaedaAkihiko | 2025-01-18 | CC0 | 名古屋方・A6 | 斜め前の輪郭、上部灯・下部灯の向き、連結器 | カメラ復元 a6。上部灯の向き |
| 40 | [JRC Series383-A7 Shinano-1.jpg](https://commons.wikimedia.org/wiki/File:JRC_Series383-A7_Shinano-1.jpg) | MaedaAkihiko | 2026-02-05 | CC0 | 長野方・A7 | 斜め前の輪郭 | カメラ復元 a7 |
| 42 | [JRCkuha383-4.jpg](https://commons.wikimedia.org/wiki/File:JRCkuha383-4.jpg) | Rsa | 2008-10-19 | CC BY-SA 3.0 | 名古屋方 | 側面寄り | 目視照合 |
| 43 | [JRCkumoha383-10.jpg](https://commons.wikimedia.org/wiki/File:JRCkumoha383-10.jpg) | Rsa | 2008-10-19 | CC BY-SA 3.0 | 名古屋方 | 側面寄り | 目視照合 |
| 44 | [JRCkumoha383-17.jpg](https://commons.wikimedia.org/wiki/File:JRCkumoha383-17.jpg) | Rsa | 14 October 2012 | CC BY-SA 3.0 | 名古屋方・A205 | 近接の側面寄り、上部灯（消灯）、連結器、側板 | カメラ復元 a205。材質 |
| 46 | [JRCkuro383-101.jpg](https://commons.wikimedia.org/wiki/File:JRCkuro383-101.jpg) | Rsa | 2008-10-19 | CC BY-SA 3.0 | 名古屋方 | 斜め前（形式名はファイル名による） | 上部灯の向き |
| 47 | [JRCkuro383-7.jpg](https://commons.wikimedia.org/wiki/File:JRCkuro383-7.jpg) | Rsa | 2010-05-01 | CC BY-SA 3.0 | 長野方・A7 | 側面全長、窓割り、車側灯、グリーン車マーク、凸条の間隔 | カメラ復元 s7。側板・窓帯・材質 |
| 48 | [JRCmoha383-10.jpg](https://commons.wikimedia.org/wiki/File:JRCmoha383-10.jpg) | Rsa | 2008-10-19 | CC BY-SA 3.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 49 | [JRCmoha383-107.jpg](https://commons.wikimedia.org/wiki/File:JRCmoha383-107.jpg) | Rsa | 2010-05-01 | CC BY-SA 3.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 50 | [JRCmoha383-7.jpg](https://commons.wikimedia.org/wiki/File:JRCmoha383-7.jpg) | Rsa | 2010-05-01 | CC BY-SA 3.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 51 | [JRCsaha383-110.jpg](https://commons.wikimedia.org/wiki/File:JRCsaha383-110.jpg) | Rsa | 2008-10-19 | CC BY-SA 3.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 52 | [JRCsaha383-7.jpg](https://commons.wikimedia.org/wiki/File:JRCsaha383-7.jpg) | Rsa | 2010-05-01 | CC BY-SA 3.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 53 | [JR東海名古屋停車中のJR東海383系しなの.jpg](https://commons.wikimedia.org/wiki/File:JR%E6%9D%B1%E6%B5%B7%E5%90%8D%E5%8F%A4%E5%B1%8B%E5%81%9C%E8%BB%8A%E4%B8%AD%E3%81%AEJR%E6%9D%B1%E6%B5%B7383%E7%B3%BB%E3%81%97%E3%81%AA%E3%81%AE.jpg) | 博麗神華 | 3 August 20… | CC0 | 長野方・A8 | 側面寄りの近接、屋根の丸み | カメラ復元 a8 |
| 54 | [Limited Express Shinano and Rapid Service at Tajimi Station.jpg](https://commons.wikimedia.org/wiki/File:Limited_Express_Shinano_and_Rapid_Service_at_Tajimi_Station.jpg) | Hironoyama | 10 September 2016 | CC BY-SA 4.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 55 | [Limited Express Shinano at Nezame no Toko.jpg](https://commons.wikimedia.org/wiki/File:Limited_Express_Shinano_at_Nezame_no_Toko.jpg) | Saigen Jiro | 2017-07-17 | CC0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 56 | [Matsumoto Station (Shinano series383).jpg](https://commons.wikimedia.org/wiki/File:Matsumoto_Station_(Shinano_series383).jpg) | Tohnass | 27 August 2017 | CC BY-SA 4.0 | 長野方 | 前頭の輪郭・灯具・塗装 | 目視照合 |
| 57 | [NGO Naka Tsurumai Sta 20230808 180538.jpg](https://commons.wikimedia.org/wiki/File:NGO_Naka_Tsurumai_Sta_20230808_180538.jpg) | 円周率３パーセント | 8 August 2023 | CC BY-SA 4.0 | 名古屋方 | 駅停車中 | 目視照合 |
| 58 | [Nagano station 2024 1.jpg](https://commons.wikimedia.org/wiki/File:Nagano_station_2024_1.jpg) | Smiley.toerist | 2024-05-16 | CC BY-SA 4.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 59 | [Nagano station 2024 2.jpg](https://commons.wikimedia.org/wiki/File:Nagano_station_2024_2.jpg) | Smiley.toerist | 2024-05-16 | CC BY-SA 4.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 60 | [Naka 20220305-131.jpg](https://commons.wikimedia.org/wiki/File:Naka_20220305-131.jpg) | 円周率３パーセント | 2022-03-05 | CC BY-SA 4.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 61 | [Nakamura 20220309-14.jpg](https://commons.wikimedia.org/wiki/File:Nakamura_20220309-14.jpg) | 円周率３パーセント | 2022-03-09（題名から） | CC BY-SA 4.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 62 | [Nakamura 20220407-02.jpg](https://commons.wikimedia.org/wiki/File:Nakamura_20220407-02.jpg) | 円周率３パーセント | 2022-04-07 | CC BY-SA 4.0 | 両端・編成 | 側面の行先幕 | 幕の既存部品の確認 |
| 63 | [Nakamura 20220407-03.jpg](https://commons.wikimedia.org/wiki/File:Nakamura_20220407-03.jpg) | 円周率３パーセント | 2022-04-07 | CC BY-SA 4.0 | 両端・編成 | 側面の号車・席種表示 | 幕の既存部品の確認 |
| 64 | [PXL 20230101 express shinano from tajimi.jpg](https://commons.wikimedia.org/wiki/File:PXL_20230101_express_shinano_from_tajimi.jpg) | Newgreen | 1 January 2023 | CC BY-SA 4.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 65 | [Resort View Furusato and limited express Shinano trains at Nagano Station 20101002.jpg](https://commons.wikimedia.org/wiki/File:Resort_View_Furusato_and_limited_express_Shinano_trains_at_Nagano_Station_20101002.jpg) | くろふね (Kurobune) | 2010-10-02（題名から） | CC BY 3.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 66 | [Scene at Matsumoto Station 01.jpg](https://commons.wikimedia.org/wiki/File:Scene_at_Matsumoto_Station_01.jpg) | Tbatb | 2020-01-25 | CC BY-SA 4.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 68 | [Series 383 main sign.jpg](https://commons.wikimedia.org/wiki/File:Series_383_main_sign.jpg) | 快速踊り子 | 27 June 202… | CC BY-SA 4.0 | 両端・編成 | 行先幕 | 幕の既存部品の確認 |
| 69 | [Series 383 sub sign.jpg](https://commons.wikimedia.org/wiki/File:Series_383_sub_sign.jpg) | 快速踊り子 | 27 June 202… | CC BY-SA 4.0 | 両端・編成 | 号車表示 | 幕の既存部品の確認 |
| 70 | [Series383 A202＋A7 Obasute.jpg](https://commons.wikimedia.org/wiki/File:Series383_A202%EF%BC%8BA7_Obasute.jpg) | 快速踊り子 | 29 June 202… | CC BY-SA 4.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 74 | [Series383 Kuro383-2 cab body.jpg](https://commons.wikimedia.org/wiki/File:Series383_Kuro383-2_cab_body.jpg) | 快速踊り子 | 16 January | CC BY-SA 4.0 | 長野方・A2 | 真横の輪郭、扉・窓・帯の高さ、スカート断面、側板の凸条、窓枠とガラスの上下端 | カメラ復元 s2。前頭の前後位置、スカート、窓帯の寸法 |
| 77 | [Series383-A102 Destination display.jpg](https://commons.wikimedia.org/wiki/File:Series383-A102_Destination_display.jpg) | D.Rapid | 11 February 2025 | CC BY-SA 4.0 | 両端・編成・A102 | 側面幕「白馬」 | 幕の既存部品の確認 |
| 78 | [Series383-A102 Shinano81 Hakuba Sta.jpg](https://commons.wikimedia.org/wiki/File:Series383-A102_Shinano81_Hakuba_Sta.jpg) | D.Rapid | 11 February 2025 | CC BY-SA 4.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 79 | [Series383-A102 in Hakuba Sta 3rd-Platform.jpg](https://commons.wikimedia.org/wiki/File:Series383-A102_in_Hakuba_Sta_3rd-Platform.jpg) | D.Rapid | 11 February 2025 | CC BY-SA 4.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 80 | [Series383-A103＋A205＋A202編成.jpg](https://commons.wikimedia.org/wiki/File:Series383-A103%EF%BC%8BA205%EF%BC%8BA202%E7%B7%A8%E6%88%90.jpg) | 快速踊り子 | 12 June 202… | CC BY-SA 4.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 81 | [Series383-A2 Shinano 20240311.jpg](https://commons.wikimedia.org/wiki/File:Series383-A2_Shinano_20240311.jpg) | 快速踊り子 | 2024-03-11 | CC BY-SA 4.0 | 長野方・A2 | 斜め前 | 目視照合 |
| 82 | [Shinano (train) 2006-05-17.jpg](https://commons.wikimedia.org/wiki/File:Shinano_(train)_2006-05-17.jpg) | neepster | 2006-05-17 | CC BY-SA 2.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 83 | [Shinano Mc383-10 Yamaszaki-Takatsuki 20030608.jpg](https://commons.wikimedia.org/wiki/File:Shinano_Mc383-10_Yamaszaki-Takatsuki_20030608.jpg) | Olegushka | 2003-06-08 | CC BY-SA 4.0 | 名古屋方 | 斜め前 | 目視照合 |
| 87 | [名古屋市中区 JR鶴舞駅 20241123 1204.jpg](https://commons.wikimedia.org/wiki/File:%E5%90%8D%E5%8F%A4%E5%B1%8B%E5%B8%82%E4%B8%AD%E5%8C%BA_JR%E9%B6%B4%E8%88%9E%E9%A7%85_20241123_1204.jpg) | 円周率３パーセント | 23 November 2024 | CC BY-SA 4.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 88 | [姨捨駅＆しなの ２.JPG](https://commons.wikimedia.org/wiki/File:%E5%A7%A8%E6%8D%A8%E9%A7%85%EF%BC%86%E3%81%97%E3%81%AA%E3%81%AE_%EF%BC%92.JPG) | Ksaaaaaaaaaaaaaa | 2011-08-09 | CC BY-SA 3.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 89 | [姨捨駅＆しなの.JPG](https://commons.wikimedia.org/wiki/File:%E5%A7%A8%E6%8D%A8%E9%A7%85%EF%BC%86%E3%81%97%E3%81%AA%E3%81%AE.JPG) | Ksaaaaaaaaaaaaaa | 2011-08-09 | CC BY-SA 3.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 90 | [特急しなの 383系.jpg](https://commons.wikimedia.org/wiki/File:%E7%89%B9%E6%80%A5%E3%81%97%E3%81%AA%E3%81%AE_383%E7%B3%BB.jpg) | Mr.Sirokuma | 21 September 2026 | CC BY-SA 4.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
| 91 | [特急しなの 383系2.jpg](https://commons.wikimedia.org/wiki/File:%E7%89%B9%E6%80%A5%E3%81%97%E3%81%AA%E3%81%AE_383%E7%B3%BB2.jpg) | Mr.Sirokuma | 22 September 2026 | CC BY-SA 4.0 | 両端・編成 | 編成・側面・駅での見え方 | 全体の確認のみ |
