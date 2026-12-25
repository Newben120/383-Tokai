from pathlib import Path
import json
p=Path(__file__).resolve().parents[2]
s=json.loads((p/'preflight/.agents/skills/383-series-reference/references/evidence.json').read_text())
s['sources']={k:v for k,v in s['sources'].items() if k in ['NS','RT']}
s['claims']=[c for c in s['claims'] if c['id'] in ['tilt','gear']]
def src(k,title,publisher,url,locator,date=None,shot=None,car=None,side=None,camera=None,crop=None):
    s['sources'][k]=dict(title=title,publisher=publisher,url=url,locator=locator,published=date,checked='2026-12-17',rights='参照のみ、写真・紙面・図版を同梱せず。',shot_date=shot,car_no=car,side=side,camera=camera,focal_length=None,crop=crop)
src('SC','383系A4編成+A203編成 長編成サイドビュー（2025/5/10）','mikanmike','https://www.mikanmike.com/12588','明科駅付近、篠ノ井線西側から。記事と撮影欄に号数表記差、列車番号の判定には使用しない。','2025-05-16','2025-05-10','A4 1〜6','−Z 長野方が左','SONY α7R IV + FE 70-200mm F4 Macro G OSS II','16405×480 合成から先頭6両の床下・屋根')
src('SR','383系A5編成+A201編成 長編成サイドビュー（2025/9/6）','mikanmike','https://www.mikanmike.com/13029','右から6両を同系列量産車として参照。','2025-09-09','2025-09-06','A5 1〜6','+Z 長野方が右','SONY α1 + FE 70-200mm F4 Macro G OSS II','14409×480 合成から6両の床下・屋根')
src('PR','383系長編成サイドビュー','mikanmike','https://www.mikanmike.com/16168','A1 側面・台車可視部。量産車の配置確定には不使用。',None,'2025-12-06','A1','−Z 長野方が左')
src('JR','特急しなの号・床下点検蓋に関する資料','東海旅客鉄道','https://jr-central.co.jp/news/release/_pdf/000022024.pdf','別紙クモハ383の側面模式図、点検蓋寸法。','2014-04-04',None,'A5 クモハ383-5','−Z 長野方が左')
src('IT','383系特急形直流電車','I TRENI','https://www.itreni.net/jnrkeishikipage/ec/jrec383.html','解説・量産車写真。クモハ383-10/11・モハ383-10/11（2017年）、クロ383-5・サハ383-4/105（2013年）、サハ383-7（2016年）。',None,None,'複数の量産車、サハ383-4含む','左右斜視')
src('CO','383系','JR車両図鑑','https://jrrollingstock.travel.coocan.jp/intercity/383~jp.html','台車形式・主電動機・冷房装置')
src('MI','383系','TRAIN DATA FILE','https://train.mi-ktt.ne.jp/jrt/train_383/','寸法・編成表')
src('HO','C-DT61A C-TR245A ／ JR東海383系','鉄道ホビダス 台車近影','https://rail.hobidas.com/bogie/archives/2007/04/cdt61actr245a_j.html','公開検索抜粋のみ。会員限定本文は未確認。','2007-04')
src('4G','383系車両概要','4号車の5号車寄り','https://4gousya.net/page/jr_w/6021.php?class=2','主変換器・補助電源の記述がITと不一致。区別のある資料の表記を暫定優先。')
def claim(id,key,scope,status,val,unit,refs,note,method='',unc=''):
    s['claims'].append(dict(id=id,key=key,scope=scope,status=status,value=val,unit=unit,sources=refs.split(),note=note,method=method,uncertainty=unc))
claim('trucks','bogie_type','量産車 電動/付随','verified',['C-DT61A','C-TR245A'],None,'IT CO HO','柔剛軸ばね式操舵・円錐ゴム軸箱支持・空気ばね。')
claim('diam','wheel_diameter','量産車基準','verified',810,'mm','IT HO','新品の公称寸法相当、摩耗や踏面勾配を含めた実測ではない。')
claim('wb','bogie_wheelbase','量産車','verified',2250,'mm','HO','公表諸元の軸距。')
claim('pivot','tilt_pivot','実験・全車','provisional',2,'m','RT','実車値不明。381系の値を転用せずEと協議した原点。')
claim('controls','mechanism_dimensions','全車','unknown',None,None,'RT IT','ガイド曲率・制御／減衰係数・操舵剛性の数値は未確認。')
claim('p35','pantograph','2,4,6号車','verified','C-PS27',None,'NS IT SC','シングルアーム・長野方の各1基。可動範囲の実測ではない。')
claim('pantox','pantograph_shoe','上昇時車両中心から長野方','estimated',7.1,'m','SC JR','A4合成像の接触点概算。','隣車との連結面・中心間隔と画像上の比率','合成ずれ、上昇高さや編成差を含み数十cm。')
claim('roof','roof_air_conditioning','量産車各車','verified','C-AU35S',None,'CO IT SC','床下と屋根に分散。室内外の呼称と循環経路は資料間に差があるため表示は中立。')
claim('airbox','cowl_length','各車の屋根カバー','estimated',4.9,'m','SC JR','傾斜側を含む。','連結面基準の水平画像比率','端部の概略位置とパースにより約0.2m。')
claim('inv','controller','2→4→6号車の量産型','provisional',['C-SC35A','C-SC35C','C-SC35C'],None,'IT CO 4G','外部から識別不能な箱内や更新履歴は対象外。4GはC-SC35Aのみ。')
claim('under','visible_installation','A4の−Z側、一般量産車A5の+Z側','estimated','写真基準の側面配置・成形',None,'SC SR IT JR PR','点検蓋、取手、送風グリル、分電箱・気筒・配管、裏面は詳細図がなく近似。','連結面間の画素幅を実長に換算し、反対側は同系列の反対側資料及び斜視補完。','装置の奥行、反対側・底面、配線経路、年次差は不確か。')
claim('aux','SIV','1・5号車の大型連続機器箱','provisional','C-SC36',None,'IT 4G SC SR','4Gは電動車を挙げる。機器の配置は外観の観察を優先し、形式を箱の銘板には描かない。')
claim('cp','underframe_compressor','1・5号車 +Z床下の露出機械','unknown',None,None,'SR IT','外観からコンプレッサ状部位を再現。圧縮機との断定、形式、動作実測なし。')
# Additional 2026-12-24 checks and physical evidence, preserved from the recovered ledger.
src('SE4','383系A4編成+A202編成+A204編成 特急しなの5号（9月13日）','mikanmike','https://www.mikanmike.com/13074','明科・東側、右端の6両がA4。20017×480の原画像で車端・床下・台車・パンタグラフを確認。','2025-10-12','2025-09-13','A4 1〜6','+Z、長野方右','Sony α1 / FE 70-200mm F4 Macro G OSS II','20017×480、画像右側の6両。参照のみ。')
src('ACT','季刊ニッポンスチール vol.20 車体・台車の技術','日本製鉄','https://www.nipponsteel.com/common/secure/company/publications/quarterly-nipponsteel/pdf/2024_20_all.pdf#page=4','須田研究室と383系、1両単位で前後対称になる柔剛の配置。')
src('SUDA','都市交通における鉄道の展望','東京大学生産技術研究所・須田義大','https://www.fml.t.u-tokyo.ac.jp/~sakai/kougi/komaba/09116SUDA.pdf','スライド42–46、383系及び車体対称配置の説明。')
src('TOYO','技術史・集電装置','東洋電機製造','https://www.toyodenki.co.jp/100th/history_pdf/theme.pdf#page=36','C-PS27を取上げた図・解説。可動リンクの寸法表ではない。')
src('RTRI','鉄道車両における振子・車体傾斜技術','鉄道総合技術研究所','https://www.rtri.or.jp/rd/news/vehicle/vehicle_201901.html','383系でのベアリングガイド採用。公開概念図はA4台車の現車寸法ではない。','2019-01')
for n,typ in [(6,'C-DT61'),(7,'C-TR245')]:
    key='TG'+str(n)
    src(key,'JR Central 383 series EMU 00%d.jpg'%n,'Tennen-Gas / Wikimedia Commons',f'https://commons.wikimedia.org/wiki/File:JR_Central_383_series_EMU_00{n}.jpg','公表区分は'+typ+'。量産末尾Aと編成番号は撮影資料から確定できず。','2009-08-28','2008-04-05','383系・号車未確認','側面')
    s['sources'][key]['rights']='撮影 Tennen-Gas、CC BY-SA 3.0 Unported https://creativecommons.org/licenses/by-sa/3.0/ 。使用した場合、画像・付記に出典と変更内容を併記。'
for key in ['SC','SE4','ACT','SUDA','TOYO','RTRI','TG6','TG7','HO','NS','RT']:
    s['sources'][key]['checked']='2026-12-24'
s['sources']['HO']['locator']='旧公開記事、1996-10-07 撮影のキャプションと本文を確認。画像本体は再取得不能、新記事はログインのため不使用。'
for q in s['claims']:
    if q['id']=='under':
        q.update(scope='量産A4・左右両側の外部から見える面',sources=['SC','SE4','SR','IT','JR'],note='−Zは2025-05-10、+Zは2025-09-13のA4実車画像。+Zは6両63区画をA5代理から置換。反対側や底面の奥行は未実測。',method='各車連結面間隔→長さを基準に、幅と縦位置を撮影側別に観察した。縦方向は比較用参考、非等方補正を外形精度とはしない。',uncertainty='床下装置名・奥行・裏面・影や合成による高さと位置の誤差、2026-08の現況との差。')
    if q['id']=='p35':
        q['sources']+=['TOYO','SE4']
    if q['id']=='cp':
        q['sources'].append('SE4')
claim('asym','axlebox_support','量産383系、全6両','verified','車端側を柔支持・車体中央側を剛支持。1両単位で前後対称。',None,'ACT SUDA HO','模型の操舵角やばね定数をメーカー公表値としない。')
claim('steer','exhibition_steering','A4模型中の幾何モデル','provisional','車端輪軸＝近似曲線の接線方向、中央輪軸＝台車枠直角',None,'ACT SUDA','柔・剛の違いを2つの理想境界として示す。実車の倒れ、支持剛性、横クリープ・接触力学・摩耗は未同定。')
claim('screen','underframe_screen_families','2・4・6号車 +Z','estimated','懸垂三連打抜き・異形小箱・大小網窓が独立する放熱箱',None,'SE4 SR','代表6両編成の該当3動力車で確認。赤褐色の内部と網の前後感のみ。冷却コアの材質は断定しない。','単一直線合成写真を3両の機器位置で横比較、A5も相互参照。','網目数、網間隔、孔径、内部が寸法確定できないため暫定。')
claim('journal','journal_fronts','A4量産動力・付随、2側面・前後台車','estimated','小丸蓋、配線付き突出部、大径多角形蓋の差／前後台車のシリンダ向き反転',None,'SE4 SC TG6 TG7','A4両側写真を主、2008年同系列写真は補助。ボルト本数・配線の正確な経路は未確認。','各台車両輪軸の前後向きと左/右を保持して見比べる。','見えない奥行と遮蔽された取付部は概略。')
src('TOP4','383系の屋根観察（A4＋A204）','跨線橋チャンネル','https://www.youtube.com/watch?v=RMayB-1Tdeg','公開動画の説明で全車番を確認し、配信元の公開プレビュー静止画hq2で天面を確認。動画全編の再生確認ではない。',None,'2023-07-22','A4＋A204、個別コマの車番未特定','上面斜視')
src('MT95','三菱電機技報 1995年1月号「鉄道車両用主電動機」','三菱電機','https://www.giho.mitsubishielectric.co.jp/giho/pdf/1995/9501.pdf#page=72','印刷頁72：383系用155kW、振子車体に合わせた端子箱と駆動側吸気・反駆動側排気。メーカーの外観写真。','1995-01',None,'383系用・A4搭載個体は未特定','主電動機外観')
src('DEN','JR東海383系 VVVF・SIV','でんたく（Made of 紙）','https://madeofpaper.blog.jp/archives/36545160.html','車番モハ383-4が読める矢印つき現物写真。撮影者がVVVFを指示。SIVの搭載記述は推定形のため断定に使用しない。','2014-01-24',None,'モハ383-4','側面（2025年の−Z画像と照合）')
for key in ['TOP4','MT95','DEN']:s['sources'][key]['checked']='2026-12-24'
claim('acTop','visible_air_conditioning_cover','A4+A204の2023屋上。2025年A4側面で裾を照合','estimated','中央は2枚の灰色保守蓋、両エンドは小さな格子2枚と中央小蓋をもつ曲面カバー。',None,'TOP4 SE4 SC','映像の配信元プレビュー静止画を目視。フレームの車番は判別不能。A4全車の2026年同一仕様は未確認。','屋根上俯瞰と両側面で手入れ蓋と通風開口を識別。','ハッチの厚み、グリルピッチ、配管、ばね回転軸は未測定。')
claim('motorMT','motor_assembly','1995年三菱電機による383系用誘導主電動機','verified','155kW、端子箱付き、駆動側に吸気・反駆動側に排気。外形写真あり。',None,'MT95','量産A4の全12台の個体番号・年次更新まで示した資料ではない。')
claim('motorModel','motor_surface','モーター車2/4/6の各電動台車','estimated','円筒鋳物、軸受フランジ、端子箱・導入口、通風側区別',None,'MT95 SC SE4','床下奥の配置・配線や寸法は近似。','メーカー外観写真と既存軌間・車輪形状に合わせる。','軸・吸排気径、端子箱寸法、量産改修は未計測。')
claim('driveFace','traction_cabinet_cover','モハ383-4のVVVF筐体と、他量産動力車の形状列','estimated','左・中央・右が同じ主制御箱。両翼に平たい幅広蓋、中央に表記と狭い点検蓋。',None,'DEN SC IT','2014年掲載のモハ383-4写真＋2025-05のA4側面を照合。当時の見え方は十分確認できるが、2026年の銘板や同一装置番号は断定しない。','車番直下の点検蓋、その両翼の蓋、隣接ルーバーの位置を照合。','裏面・内部や機器の交換歴、読めない注意文は未確認。')
claim('jumper','visible_bogie_jumpers','383系量産台車、軸箱外部の接続','estimated','対応する外蓋の配線は大きく曲がり車体側ブラケットへ到る。ばねコードでなく曲がりをもつ連結形状。',None,'TG6 TG7 SC SE4','カバーの違いで側面ごとに弧を変える。電気系統名は断定しない。','2枚の許諾写真で形状を比較し、A4側面両側で取付位置を照合。','配線全行程、断面径、クリップ位置と2026年の交換有無は未確認。')
(p/'docs/B-evidence.json').write_text(json.dumps(s,ensure_ascii=False,indent=2)+'\n')

