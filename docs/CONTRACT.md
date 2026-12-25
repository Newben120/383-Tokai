# 383系 A4編成（非公式展示）共通仕様 1.1
F（train383_phase1_f）／中断前00:33からの決定を20:25に復旧。確認不能な形状・数値は推定。根拠は各人の資料台帳へ。作成物のみを納品し、参考資料画像・録音とスキルの原本は同梱しない。
- 参照車：神領 A4、2026-08-20 名古屋駅の長野行き（RailLab 582009, 581592）。試験用の方向幕コマ一覧はユーザー提供資料の歴代仕様で、A4に当日全て存在したという意味ではない。
- m・s・rad。各車原点＝両連結面間の中点・レール上面・軌道中心。右手系 +X長野、+Y上、+Z長野向き右。専用モデリングスキルの標準軸へは (z,y,-x) +台車中点補正。Threeの標準 glTF→Blender は (x,-z,y)。手作業のBlender X右Y長野Z上の入力→作業座標は (by,bz,bx)。負倍率による文字鏡像禁止。
- site/spec.js FORMATION固定。1と6号車で車体中心と台車中間が異なる。車体長と連結面間寸法は別。台車間14.4m、屋根3.37m、床1.12m、仮想振子中心2.00mは確定図面ではない。階層 scene→root（レール・カント・台車）→pivot（設計中心）→body（胴体・屋上・床下・客室）。主要識別用名前例 rail_A4-1__door__A__R__01。
- FのUI・編成・統合以外は各担当site/a～eに限定。ESM、three r183.2。A/B/C export function build({car,root,pivot,body,materials,state,cars,scene,camera,renderer})→{update(state,dt),views,walk}。車ごとのカメラはposition,targetを配列、fov角。walkはCの通路・衝突判定。D/Eは一回 build({cars,scene,camera,renderer,state})。E→F視点/LOD→A/B/C→Dの順序。state.time=morning,day,evening,night,overcast。quality=ultra,high,standard,low。state.lodByCar[car.no-1]は0近景1中景2遠景。Dが照明共通材質を管理、カメラfar600m。別途自動画質。
- 幕の収録内容は site/rolls.js の FRONT,SIDE。index 0はnull、正面01〜19／側面01〜30で重複や記載なしも保持。初期正面05側面08。state.motion.blinds.front および.side[号車-1] が {position:連続コマ座標,current,target,moving,speed,light,paused,phase}。EのsetBlind(種別,コマ番号,号車=0全車), stopBlind(種別,号車), resetBlinds。Aの .views はfrontRoll,sideRoll,sideRollR。state.reverseは点灯方向、state.destは車内表示試験用のみ。前後・側面の実機連動の確証なし。側面の片側のみや列番は扱わない。
- 既存配布物と競合しない独立領域。Site担当はF。閉域の部品テストは各担当、ユーザーパスでのSites試験はF。利用中断対策として各工程でtools/checkpoint.pyにステータスを与え、重い段階はLibraryの383-Phase1-Recovery.zipに版を作る。
