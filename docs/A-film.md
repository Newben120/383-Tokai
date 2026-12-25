# 履歴幕の再現台帳（A4車両／Phase 1）
作図：Agent A、可動・音：E、保護板と環境：D、統合閲覧：F。幕の番号と文字列は依頼者提供表、図案、劣化、発光、速度は表にない独立した項目。台帳番号＝当時個体の指令器の番号と断定しない。画面内の正面2台の表示は同期、側面12窓は両側1両単位。前面と側面は独立。空欄は文字等が不明なため無印の地色を示す。白幕、未使用、装置限界、巻取回数を特定したという意味ではない。
 
**確認ラベルの意味**：「実物資料確認済み」＝383系現物の該当する表示を示す資料がある。個別番号や全字形/英字の確認完了という意味ではない。「複数資料による推定」＝収録表＋同系列・同図案の記録/復刻品等。個体・時期の同定不足。「資料不足」＝文字の該当以外は特に不確か。「収録内容未確認」＝資料に記載なし。すべて原創のベクトル、添付表・実写真はテクスチャ化していない。

## 一次資料と照合範囲
1. [JR東海リテイリング・プラス：383系30周年](https://www.jr-plus.co.jp/news/2025/08/000506/) 2025-08-14。公式復刻商品には前幕15コマを収録。3つの「しなの」の林の緑・ロゴ、ちくまの山・水、シュプールのスキーヤー、緑地のセントラルライナーを確認。商品中の3連続図案を現車A4の05/06/07との個別照合に置き換えない。前面幕の実使用例：[継之助／2007-05-12](https://commons.wikimedia.org/wiki/File:CentralJapanRailwayCompanyType383-02.jpg)、[2026年4月・抜け蔵](https://nukezo.sakura.ne.jp/2026/05/15/383/)。後者は相対する両先頭車の表示窓も確認できる。
2. [実物側面幕カタログ・E188](https://www2u.biglobe.ne.jp/~tec-zero/catalog/003-0-2301.html)（1990年代仕様として紹介される。掲載年未確定）。特急各行先、急行ちくま、急行つがいけ・挿絵のあるシュプール3種。20/30コマで、後年のセントラルライナー入りの現物をそのまま表していない。
3. [回送](https://st02.hatenablog.com/entry/2022/09/08/125925)（2022-09-08、撮影者）、[臨時A4記事](https://railf.jp/news/2019/09/22/203500.html)（2019-09-22紙面）、[しなの大阪](https://spotty205.blog121.fc2.com/blog-entry-4271.html)（掲載日未確認）、[名古屋](https://nukezo.sakura.ne.jp/2026/05/15/383_1/)（2026年4月、公開05-15）、[長野・A4](https://www.mikanmike.com/13074)（2025-09-13）、[松本](https://kansai-jruser.com/archives/nagoya-shinano-for-matsumoto.html)（2022年1月）、[白馬](https://kansai-jruser.com/archives/nagoya-shinano-for-hakuba.html)（2023年8月）。側面「しなの」での朱色の特急枠と行先和文・欧文の大小を参照。大阪・臨時は従来復旧記録も利用し、参考撮影の年／投稿者とA4基準時の違いを残した。JR正規の字母データや分光特性は未提供。
4. [2024-01-21名古屋車両区展示・実車側面シュプール](https://www.tetsudo.com/event/46696/picture/47170/)。側面「栂池・八方」の中黒、斜面とスキーヤー、淡水色と紺字。目録表示は依頼者の「シュプール栂池八方」を維持。
5. [あさまチャンネル：長野駅全幕（動画）](https://www.youtube.com/watch?v=EzI2VEpv1vw)、掲載 2023-06-11。[鉄道コム記録](https://www.tetsudo.com/movie/category/10003/1528.html)。投稿者自身の静止プレビューで側面の中津川／緑のセントラルライナーと団体幕を確認。中津川の資料は巻取り途中で、英字の有無等は不明。25「名古屋」が同形式かは未確認。全動画各フレームを確認したとは扱わない。映像・録音はサイトに収録していない。
6. [ふあふあ：2018-10-14神領の幕回し](https://huahua034.blog.fc2.com/blog-entry-369.html)。本人の当日記事を参照し、しなの妙高高原等の存在の補助資料とした。実画像の解像度・図案の確認できていないコマを格上げしない。

全コマの独立リスト・描画パスを次表に記載。チェックポイントはqa/a/physical-stops/{catalog,session}.json。スナップショットは商品画像ではなく実際の3Dの停止状態。ほかにEが巻取り中・逆送り・昼夜を検証した。番号表示・出典テキストはゲームのUIであって物理幕面には出さない。

7. [Eadeam／1998年09月07日 名古屋駅の急行ちくま](https://commons.wikimedia.org/wiki/File:Chikuma_383_Nagoya.jpg)。写真上の編成標記はA5。正面のちくまを拡大し、青字、背後の緑の山、細い横線を確認。復刻品だけでなく実車照合ができたので前09を実物に分類した。撮影時の照明と原版走査に由来する色被りは実物の顔料とは区別し、青緑色の色被りはテクスチャへ焼き込んでいない。
8. [快速踊り子／2023年6月27日・名古屋側幕](https://commons.wikimedia.org/wiki/File:Series_383_main_sign.jpg)と[1号車指定席](https://commons.wikimedia.org/wiki/File:Series_383_sub_sign.jpg)。角丸表示窓、濃色枠、細い外周金属色の反射、緑の1と薄い数字枠、「指定席」「Reserved」の濃い印刷、側面07「しなの 名古屋」の和文／英文位置を比較。画像を車体や幕テクスチャに転用していない。

### 正面種別幕

|番号|依頼者資料の収録内容|現物に対する根拠|実装された停止画像|
|--:|---|---|---|
|01|回送|複数資料による推定|[原本](../qa/a/physical-release/front-01.png)|
|02|試運転|複数資料による推定|[原本](../qa/a/physical-release/front-02.png)|
|03|臨時|複数資料による推定|[原本](../qa/a/physical-release/front-03.png)|
|04|団体|複数資料による推定|[原本](../qa/a/physical-release/front-04.png)|
|05|しなの|複数資料による推定|[原本](../qa/a/physical-release/front-05.png)|
|06|しなの|複数資料による推定|[原本](../qa/a/physical-release/front-06.png)|
|07|しなの|複数資料による推定|[原本](../qa/a/physical-release/front-07.png)|
|08|ホームライナー|複数資料による推定|[原本](../qa/a/physical-release/front-08.png)|
|09|ちくま|実物資料確認済み|[原本](../qa/a/physical-release/front-09.png)|
|10|シュプール|複数資料による推定|[原本](../qa/a/physical-release/front-10.png)|
|11|シュプールつがいけ|複数資料による推定|[原本](../qa/a/physical-release/front-11.png)|
|12|シュプール栂池八方|複数資料による推定|[原本](../qa/a/physical-release/front-12.png)|
|13|つがいけ|複数資料による推定|[原本](../qa/a/physical-release/front-13.png)|
|14|記載なし|収録内容未確認|[原本](../qa/a/physical-release/front-14.png)|
|15|セントラルライナー|複数資料による推定|[原本](../qa/a/physical-release/front-15.png)|
|16|記載なし|収録内容未確認|[原本](../qa/a/physical-release/front-16.png)|
|17|記載なし|収録内容未確認|[原本](../qa/a/physical-release/front-17.png)|
|18|記載なし|収録内容未確認|[原本](../qa/a/physical-release/front-18.png)|
|19|記載なし|収録内容未確認|[原本](../qa/a/physical-release/front-19.png)|

### 側面行先幕

|番号|依頼者資料の収録内容|現物に対する根拠|実装された停止画像|
|--:|---|---|---|
|01|回送|実物資料確認済み|[原本](../qa/a/physical-release/side-01.png)|
|02|試運転|複数資料による推定|[原本](../qa/a/physical-release/side-02.png)|
|03|臨時|実物資料確認済み|[原本](../qa/a/physical-release/side-03.png)|
|04|団体|実物資料確認済み|[原本](../qa/a/physical-release/side-04.png)|
|05|記載なし|収録内容未確認|[原本](../qa/a/physical-release/side-05.png)|
|06|しなの　大阪|実物資料確認済み|[原本](../qa/a/physical-release/side-06.png)|
|07|しなの　名古屋|実物資料確認済み|[原本](../qa/a/physical-release/side-07.png)|
|08|しなの　長野|実物資料確認済み|[原本](../qa/a/physical-release/side-08.png)|
|09|しなの　松本|実物資料確認済み|[原本](../qa/a/physical-release/side-09.png)|
|10|ちくま　大阪|複数資料による推定|[原本](../qa/a/physical-release/side-10.png)|
|11|しなの　白馬|実物資料確認済み|[原本](../qa/a/physical-release/side-11.png)|
|12|しなの　妙高高原|複数資料による推定|[原本](../qa/a/physical-release/side-12.png)|
|13|しなの　南小谷|複数資料による推定|[原本](../qa/a/physical-release/side-13.png)|
|14|ホームライナー|複数資料による推定|[原本](../qa/a/physical-release/side-14.png)|
|15|ちくま　長野|複数資料による推定|[原本](../qa/a/physical-release/side-15.png)|
|16|シュプール|複数資料による推定|[原本](../qa/a/physical-release/side-16.png)|
|17|シュプールつがいけ|複数資料による推定|[原本](../qa/a/physical-release/side-17.png)|
|18|シュプール栂池八方|実物資料確認済み|[原本](../qa/a/physical-release/side-18.png)|
|19|つがいけ　名古屋|複数資料による推定|[原本](../qa/a/physical-release/side-19.png)|
|20|つがいけ　信濃森上|複数資料による推定|[原本](../qa/a/physical-release/side-20.png)|
|21|記載なし|収録内容未確認|[原本](../qa/a/physical-release/side-21.png)|
|22|しなの　木曽福島|複数資料による推定|[原本](../qa/a/physical-release/side-22.png)|
|23|記載なし|収録内容未確認|[原本](../qa/a/physical-release/side-23.png)|
|24|記載なし|収録内容未確認|[原本](../qa/a/physical-release/side-24.png)|
|25|セントラルライナー　名古屋|資料不足|[原本](../qa/a/physical-release/side-25.png)|
|26|セントラルライナー　中津川|実物資料確認済み|[原本](../qa/a/physical-release/side-26.png)|
|27|記載なし|収録内容未確認|[原本](../qa/a/physical-release/side-27.png)|
|28|記載なし|収録内容未確認|[原本](../qa/a/physical-release/side-28.png)|
|29|記載なし|収録内容未確認|[原本](../qa/a/physical-release/side-29.png)|
|30|記載なし|収録内容未確認|[原本](../qa/a/physical-release/side-30.png)|

**撮影原本の版：** 本表の画像は2026-12-24 16:46〜16:49 JSTの本番再撮影。16:29までの過程版全49コマは別の `qa/a/physical-stops/` に保存。撮影・原本保存時刻を `session.json` に個別記録。 [番号別の根拠を読む（JSON）](A-roll-evidence.json)

**調査したが目視未認定の追加資料：** [2016年のA6試運転](https://blog.livedoor.jp/mkmk_30mio700/archives/1052939771.html) の撮影者は側面の試運転幕に言及。[2018年神領車両区での撮影者記事](https://huahua034.blog.fc2.com/blog-entry-369.html) はしなの妙高高原、シュプール、ちくま等に言及するが、公開写真の原寸取得は今回の環境で確認できず、印字の確度は引き上げていない。
