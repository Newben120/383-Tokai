"""Agent F | Build the readable Japanese technical review directly from measured artifacts."""
from capture_source import viewer_folder
from pathlib import Path as P
from html import escape as h
from statistics import mean,median
from PIL import Image
from datetime import datetime,timezone,timedelta
import sys,json,re,hashlib,subprocess
from playwright.sync_api import sync_playwright
from review_data import scores,issues
R=P(__file__).resolve().parents[1];q=R/'qa';F=q/'f';O=R/'exports';O.mkdir(exist_ok=True)
j=lambda p:json.loads(p.read_text());read=lambda p,fallback: j(p) if p.is_file() else fallback
Q=lambda a:h(str(a),quote=True);now=datetime.now(timezone(timedelta(hours=9)))
pages=[];count=0
def mk(k,t,sub,body):
 global count
 count+=1
 pages.append(f'<section class="page"><header><span>383 <b>/</b> A4</span><span>RECONSTRUCTION DOSSIER　/　PHASE 01</span></header><div class="kicker">{Q(k)}</div><h1>{Q(t)}</h1><p class="sub">{Q(sub)}</p><div class="content">{body}</div><footer><span>模型制作 A–E　｜　統合・評価・資料編集 F　｜　2026.12.24 JST</span><span>SHINANO <b>{count:02d}</b></span></footer></section>')
def fig(p,cap,credit='',cls=''):
 if not p or not P(p).is_file():return '<figure class="empty"><p>撮影・確認保留</p></figure>'
 # A CG original remains unchanged in the image archive. Use separately
 # cached JPEGs for PDF to keep an iPhone-friendly file, never re-scale ratios.
 p=P(p);cache=R/'qa/f/review-review/embedded';cache.mkdir(parents=True,exist_ok=True)
 key=hashlib.sha256((str(p)+':'+str(p.stat().st_mtime_ns)).encode()).hexdigest()[:31];jp=cache/(key+'.jpg')
 if not jp.is_file():
  with Image.open(p) as im:
   im.thumbnail((1460,1040));im.convert('RGB').save(jp,format='JPEG',quality=87,subsampling=0,optimize=True)
 return '<figure class="'+cls+'"><img src="'+Q(jp.resolve().as_uri())+'"><figcaption><b>'+Q(cap)+'</b><small>'+credit+'</small></figcaption></figure>'
def table(head,rows):
 return '<table><thead><tr>'+''.join('<th>'+Q(x)+'</th>' for x in head)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+str(x)+'</td>' for x in row)+'</tr>' for row in rows)+'</tbody></table>'
def link(url,label):return '<a href="'+Q(url)+'">'+Q(label)+'</a>'
def grid(*items):return '<div class="grid">'+''.join(items)+'</div>'
def datafile(d,n):
 for p in [viewer_folder(q),F/'gallery-final',F/'overview-review',F/'first-integrated']:
  for x in read(p/'session.json',{}).get('captures',[]):
   if x['view']==d and x['car']==n and not x['hud'] and (p/x['file']).is_file():return p/x['file'],x
 return None,{}
def gallery(d,n,label):
 p,x=datafile(d,n);return fig(p,label,('撮影・検証 F ／ '+x.get('jst','')[:19].replace('T',' ')+' JST ／ Three.js r183.2 / WebGL2・SwiftShader'))
def summary(txt):return '<p class="note">'+txt+'</p>'
def meta4(d):
 m=j(d);return m
def pairsort():
 s=R/'site/compare/manifest.json';return {row['id']:row for row in read(s,[])}
refs=pairsort()
def comparison(key):
 a=refs.get(key)
 if not a:return ''
 rr=a['actual'];m=a['model'];credit=Q(rr['author'])+' ／ '+Q(rr['photo_date'])+' ／ '+link(rr['source'],'実車写真の原版')+' ／ '+link(rr['license_url'],rr['license'])+'。縮小。'
 return '<div class="pair-title">'+Q(a['label'])+' <small>'+Q(a['subjects'])+'</small></div>'+grid(fig(R/f'site/compare/{key}-photo.webp','実物',credit),fig(R/f'site/compare/{key}-model.webp','3D展示',Q(m['captured'][:19].replace('T',' '))+' JST ／ A–E制作、F撮影・検証。'))+'<p class="pair-note">'+Q(a['look'])+'</p>'
score=round(mean(r[1] for r in scores))
hero,ho=datafile('hero',1)
mk('01 / INTRODUCTION','383系 A4 編成','6両の車両図鑑　｜　制作・検証レビュー', '<div class="cover">'+fig(hero,'長野方　クロ383-4',Q(ho.get('jst','')[:19].replace('T',' '))+' JST ／ 実際の3D展示をFが撮影。')+'<aside><div class="bignum">'+str(score)+'<small> / 100</small></div><b>総合自己評価</b><p>6両の鑑賞・車内歩行・実験を可能にした一部未完成版。A4固有の形状・過去の幕面・実車音との一致、実機での性能は完成扱いにしていません。</p><div class="sep"></div><b>展示を開く</b><p>'+link('（非公開の旧プレビュー）','383系 特急しなの｜A4編成 ↗')+'<br>本人限定のChatGPT Sites。</p></aside></div>')
mk('02 / ASSEMBLY','6台で何を復旧したか','2026年12月24日 15:47:26 JSTに6台の応答を確認。90分枠は17:17:26まで。',table(['担当','復旧・改修したもの','確認できた証拠'],[
['A　車体','既存の外装形状を破棄せず、不足していた入口モジュールを復元。先頭・幕窓・左右の表記を統合。','A4両側写真／物理幕49停止／前頭形状の比較。'],
['B　機器','6両12台車・24輪軸・3集電機。機器の観測位置、冷却網、台車支点・制振装置。','A4の東・西側面、同系列台車写真2枚、可動姿勢の数値試験。'],
['C　内装','全355席、2種類のモケット、展望間仕切・洗面・扉・両運転台。','6両の論理衝突、実描画の座席と実写真、足受け状態比較。'],
['D　光学','独立した窓・灯具・幕ガラス、5天候、客室採光、環境反射。','WebGL/CPU画像・ライト消灯、地面と路盤のつなぎ目。'],
['E　動作・音','前後車間の遅れを経過秒数でなく走行距離から決定。幕・扉・パンタ等へ音を同期。','全1,261の幕遷移・映像の逆送り、固定刻み試験、合成音7章。'],
['F　統合','共通UI・カメラ・歩行、GLなしでも機能する3D、資料照合、Sites・保存。','実際のボタン/タッチ、全車間歩行、静態GLBとBlender再読込。']])+summary('指定GPT-6.3 Astra Persistentは起動不能。許可された代替GPT-6.2 Astra Ultraを6台に指定し、全員の実応答を確認。内部推論の独立計測は未確認。UltraをPersistentとは表記しません。Dot本体は起動・仲介とユーザーへの原文転送のみ。'))
mk('03 / GEOMETRY','先頭車の顔を比べる','同系列の実車と模型。車番・場所・レンズ・光源は異なります。',comparison('end')+comparison('nose'))
mk('04 / FORMS & LETTERING','貫通型先頭と側面の幕面','反射・外板の曲面と、白地の上に印刷された文字を別々に観察。',comparison('tail')+comparison('blind'))
mk('05 / INTERIOR','普通車・グリーン車の違い','背景だけでなく、座席の形、通路、荷棚、白いカバーを確認してください。',comparison('green')+comparison('regular'))
mk('06 / CAB & WC','運転台と衛生区画','同系列の公開写真は、当日のA4設置位置や寸法の証明ではありません。',comparison('cab')+comparison('wc'))
mk('06B / PHOTO REGISTRATION','展望運転台：写真13点との位置合わせ','単眼写真と同じ画角を当てはめた比較。写真の車両個体・レンズ・三次元寸法は未確認。',fig(next((a for a in [q/'c/releaseC24/real-model-comparison.jpg',q/'c/photoFitFinal24/real-model-comparison.jpg',q/'c/photoFit24/real-model-comparison.jpg'] if a.exists()),None),'実車と模型を同じ高さ・角度に近づける','実写：快速踊り子、2023-07-11。帰属・ライセンスは画像と資料ZIPに記載。模型制作・登録・撮影 C／資料編集 F。')+summary('13点への二次元再投影誤差は、修正前の中央値23.5 px／RMS 34.1 pxから9.6 px／12.2 pxに改善（960×720画像）。複数方向から一致した保証ではありません。'))
bcat=next((pp for pp in [q/'b/registered-release',q/'b/registered-final',q/'b/registered-cast'] if (pp/'TG-006-comparison.jpg').is_file()),None)
mk('07 / RUNNING GEAR','床下は左右で異なる','A4実車の両側面資料と、同系列台車の許諾付き公開写真で観察。',grid(fig(bcat/'TG-006-comparison.jpg','電動台車の対照','写真・Tennen-Gas、2008-04-05 ／ CC BY-SA 3.0。詳細リンク・帰属は図版下部、資料ZIP内の拡大図参照。', 'gear'),fig(bcat/'TG-007-comparison.jpg','付随台車の対照','写真・Tennen-Gas、2008-04-05 ／ CC BY-SA 3.0。モデル：B、実際のA4そのものの撮影とは判定していません。','gear'))+summary('軸箱、制振筒の取付・摺動、ばねと網目を再照合。画像から読み取った63区画は6両の東側床下の観察範囲であり、全機器名や実機個数の認定ではありません。内部構造・箱の裏側・配管深さ等には推定が残ります。'))
mk('07B / MECHANICAL REVISION','A4の屋根と機器：修正前・後','A4の東西両面の撮影資料と上方からの写真を参照し、汎用機器の繰り返しを減らしました。',fig(q/'b/proof/B-mechanical-changes.jpg','床下・台車・空調｜修正比較','写真として貼らず、機器の形状と配置を作り直しています。モデル制作・撮影・比較 B。', 'gear')+summary('電動車のVVVFは別々の3箱でなく連続した多面筐体へ。空調上面は露出フィンの羅列から整備蓋・両端グリルへ。残る配管経路・筐体奥行きは推定。'))
mk('07C / OPTICS','窓の暗さを実車写真と比較','前面ガラスの裏面反射の違いを同一条件で見ました。',fig(q/'d/d2/plates/01-real-reference-and-glass.jpg','実車A7と展示A4の窓の比較','D：撮影・光学比較。実写はCC0。出典・撮影日および原画は詳細図を参照。')+summary('メーカー公称の反射率は不明。同一画角で対象窓の中央値RGBは実写26/38/44、旧39/63/83、改良25/44/58。撮影時期・空や風景は異なるため、測色値とはみなしません。'))
mk('08 / CAR TYPES','6両をひと続きの空間へ','全長と車体長、カメラ移動量と実車寸法は区別して扱います。',gallery('all',1,'編成全景 ― 1号車が長野方、6号車が名古屋方。')+table(['号車 / 形式','定員','展示の観察ポイント'],[['1　クロ383-4','44','非貫通型の面・前面展望・グリーン車足受け、車いす対応設備。'],['2　モハ383-4','59','普通車、車いす対応座席、主回路・パンタグラフ。'],['3　サハ383-4','64','付随車、デッキと和式便所、普通車内。'],['4　モハ383-104','68','17列の客室、100番台の機器配置と集電装置。'],['5　サハ383-104','60','洋式便所・洗面側、100番台の窓配置。'],['6　クモハ383-4','60','貫通型先頭・運転室、普通車最前部の角窓と左右の展望窓。']]))
roll=read(R/'site/roll-archive/catalog.json',{})
for kk,lab in [('front','正面種別幕'),('side','側面行先幕')]:
 data=roll.get(kk,[]);rows=[];half=(len(data)+1)//2
 for i in range(half):
  pair=[data[i],data[i+half] if i+half<len(data) else {'no':'','name':'','confidence':''}]
  row=[]
  for r in pair:row+=[('%02d'%r['no']) if isinstance(r['no'],int) else '',Q(r['name']),Q(r['confidence'])]
  rows.append(row)
 mk('09 / ROLL REGISTER',lab+'の収録順', '番号と図案の確度を分離。記載のないコマは確証がない限り白幕扱いしません。',table(['No.','収録内容','実物図案の確度','No.','収録内容','実物図案の確度'],rows)+summary('個体の図案・字母・番号・収録の時期まで一致する保証ではありません。「実物資料確認済み」は同系列の該当幕を視認したこと。「推定」は復刻・カタログや近縁の表示の照合を含みます。'+link('（非公開の旧プレビュー）/rolls.html','49コマの実際の停止画像と巻取リンク ↗')))
mk('10 / EXPERIMENT','巻取り・振子・機器音','操作に結びついた挙動を検証。下記は営業車の操作取扱や実機測定ではありません。',grid(fig(q/'e/resume-20261224/rendered/roll-compare.jpg','側面07 → 22','機構 E、筐体・幕 A、光 D、統合 F。実際の車両実験画面。','tall'),fig(q/'e/resume-20261224/tilt-comparison.png','振子指令の伝播','Eの実装・検証。復旧コードと今回の距離モデルに同じ入力を与えた比較。','tall'))+summary('同じ32.4 km/hで、先頭から後尾への指令差は約48.15 m（5.35 s）から、両車の位置差107.03 mに対応する106.95 m（11.88 s）へ。停車中は距離が増えない。R400 m右、90 km/h、カント55 mmでは客室横方向の静的近似が振子なし−1.06→あり−0.19 m/s²。振動を含む実際の乗り心地試験ではありません。'))
# Measured row counts from independent actual runs; never count agent instructions as results.
lg=lambda n:read(F/n/'session.json',{})
cnt=lambda x:sum(bool(r.get('passed')) for r in x.get('checks',[]))
pc,mob,ops=lg('desktop-first'),lg('mobile-fixed'),lg('extended-ops24')
journey=read(F/'journey24/paths.json',{});J=journey.get('cases',[]);C=read(q/'c/audit24-results.json',{});B=read(q/'b/mechanical-qa.json',{})
lh=read(F/'context-restore-validation/restored.json',{});cr=lg('context-restore-validation')
valid='再起動後にGL 0、号車・天候・扉・選択コマの保持を確認。' if lh.get('gl')==0 and cnt(cr)>=3 else '修正前の自動復帰でGL_INVALID_OPERATIONを検出。全資源の再生成・試験結果は検証記録を参照。'
cover=read(F/'cpu-opt24/comparison.json',[])
phase='';ui=F/'desktop-first/07-blind.png';phone=F/'mobile-fixed/02-presets.png'
mk('11 / INTERFACE & WALK','実際に操作し、6両を歩く','PC用とタッチ相当のブラウザはプロファイルを分離。iPhone実機・物理GPUでの成功を意味しません。','<div class="touch">'+fig(ui,'PC｜車両実験・方向幕','Chromium / Three.js / WebGL2・SwiftShader。過去の同一セッション中の検証画面。')+fig(phone,'タッチ画面｜393×852','Chromiumのモバイルエミュレーション。')+'</div>'+table(['試験','確認範囲'],[['操作',f'PC {cnt(pc)}件、タッチ相当 {cnt(mob)}件、追加動作 {cnt(ops)}件。視点・設定・幕目標、カメラ、撮影・戻るなど。'],['6両の歩行',f'直線／左右R300 mを両方向に通過し{len(J)}経路、延べ{sum(len(x["jump"]) for x in J)}連結面。閉扉・単車末端・座席を通過しないことも別に確認。'],['機構・内装',f'B {B.get("poseCombinations","未確認")}姿勢／{B.get("comparisons","未確認"):,}測定点。Cの計 {C.get("checks","未確認")}件は数値ルールの検査であり、実車図面との一致を意味しない。'],['描画障害',valid]]))
mk('11B / DISPLAY MECHANISM','方向幕だけを採点する','全49コマが動作することと、歴代の印刷面がすべて実物どおりであることは別です。',table(['独立評価：74／100点','得点','根拠・減点'],[['収録番号・順序','20 / 20','正面19・側面30を独立保持。しなの3コマ、未記載コマを省略していない。'],['筐体・搭載位置','16 / 20','両側面の実写で中心位置を補正。奥行き・枠の実測値は未確認。'],['連続巻取り・操作','20 / 25','全1,261遷移、途中停止・逆転・連続映像を確認。速度と制動特性は近似。'],['歴代印刷面・字形','11 / 25','希少コマの実物証拠が不足。白く出る面は未記載であり、白幕の証明ではない。'],['透過・反射・音','7 / 10','保護ガラスと内部照明が分離。実物の照度・材質・モーター音との定量比較なし。']])+summary('方向幕だけを切り出した独立評価。23項目の全体平均へ二重加算しません。コマごとの実物／推定／資料不足は直前の収録表、全原本は画像ZIPまたはサイトの方向幕の記録を参照。'))
pr={}
for route,old,new in [('WebGL 2','perf-stage-gl','perf-release-gl'),('Canvas2D CPU','perf-stage-cpu','perf-release-cpu')]:
 path=F/new/'measurements.json';obj=read(path,{})
 if len(obj.get('results',[]))<8:obj=read(F/old/'measurements.json',{})
 pr[route]=obj
rows=[]
for i,g in enumerate(pr['WebGL 2'].get('results',[])):
 c=pr['Canvas2D CPU']['results'][i];names={'hero':'長野方斜め','all':'編成全景','salon':'普通客室','sideRoll':'側面幕','underR':'右床下'};qnames={'low':'軽量','standard':'標準','high':'高','ultra':'最高'}
 rows.append([names.get(g['view'],g['view'])+'・'+qnames.get(g['quality'],g['quality']), ' × '.join(map(str,g['result']['buffer'])),f'{g["median_ms"]:,.1f} ／ {g["p90_ms"]:,.1f}', ' × '.join(map(str,c['result']['buffer'])),f'{c["median_ms"]:,.1f} ／ {c["p90_ms"]:,.1f}'])
mk('12 / TIMING','互換描画の実測','WebGL2も物理GPUではなくSwiftShader。Canvas2D欄は別方式の自作CPU三角形描画です。',table(['1号車または対象視点','GL内部解像度','GL 中央／p90 [ms]','CPU内部解像度','CPU 中央／p90 [ms]'],rows)+summary('表示896×504、DPR 1、昼。固定カメラで更新・描画（GLは1ピクセル読み戻しで完了待ち）を計測。PNG作成・画面合成・通信は含みません。複数担当が同時使用した共有環境で、遅い測定値もそのまま提示しています。前後版の表と試行ごとの値・日時は検証ZIPに保存。実GPUではなく、実時間FPSを示す値でもありません。')+'<p class="extra">CPUの遮蔽最適化は、同じ8状態で前後の描画像を比較。異なるピクセル数は '+Q(sum(x.get('changedPixels',0) for x in cover))+'。本比較の範囲外の全視点で同一とは保証しません。実機で滑らかな60fpsを達成したとは報告しません。</p>')
for i,piece in enumerate([scores[:8],scores[8:16],scores[16:]]):
 mk('13 / ASSESSMENT '+str(i+1)+'/3','部位・機能別の自己評価',f'各項目100点満点。23項目を等しい重みで平均して四捨五入：{mean(x[1] for x in scores):.2f} → {score}/100。',table(['部位・機能','得点','今回の判定根拠','減点理由・未確認事項'],[[Q(n),str(s),Q(a),Q(b)] for n,s,a,b in piece])+summary('90点以上は十分な同形式映像と複数条件の実証がある高精度な状態、70点台は特徴・機能を確認できても未測定部分を残す状態。本評価は展示としての作り込みの評価で、実車設計の認証・進捗率ではありません。'))
for i,piece in enumerate([issues[:6],issues[6:12],issues[12:]]):
 mk('14 / OPEN ITEMS '+str(i+1)+'/3','未解決事項と次の検証','残件を隠して得点を上げないため、未確定・性能・対象外を分けて記録しています。',table(['優先','課題','現状・再開時の具体的な作業'],[[Q(n)+'　'+Q(priority),Q(name),Q(tx)] for n,priority,name,tx in piece])+summary('追加の根拠が見つかる前に、当日のA4にあったとみなして埋めないこと。より細かな担当別の制約、途中で見つけて是正した不具合は、ソースZIPのdocsとqaのデータに記録。'))
sl=read(R/'docs/skills-phase1-restart.json',{});skills=sl.get('skills',[])
for i,segment in enumerate([skills[:13],skills[13:]]):
 mk('15 / TOOL RECORD '+str(i+1)+'/2','導入済みと実使用を分ける',f'26件のSKILL.mdを復旧。今回の工程で活用を確認したのは{sl.get("used","集計中")}件。実行しなかった工程は未使用と明記。',table(['スキル','実際の担当','この制作での具体的な反映・未使用の理由'],[[Q(x['skill']),('・'.join(x['agents']) if x['agents'] else '使用確認なし'),Q(x['activity'])] for x in segment])+summary('復元した667項目中666件が元の台帳ハッシュと一致。差異1件はgame-playtestのSOURCE.md（出典記録）で、スキルの指示書26件は一致。スキル導入や利用そのものは自己評価の加点理由にしません。'))
files=['383-Phase1-Recovery.zip：完全なブラウザ用ソース＋担当別記録・再開手順。','383-A4-3D-Models.zip：全6両のGLB、テクスチャ、Blender編集用静態ファイル、再読込検査。','383-A4-Images-and-QA.zip：無加工の実描画、担当付き画像、許諾・比較・QAの記録。','383-A4-SoundLab.m4a：展示で実際に使う合成音の7章試聴。','383-A4-Roll-Inspection.mp4：字幕付き無音動画。幕の通過・停止・逆送りを固定時刻で観察。','383-A4-Review.pdf：この報告書。原本と図版の個々の撮影・保存時刻は同梱のメタデータへ。']
mk('16 / HANDOFF','開き方と再開手順','前版とは別の再開作業。過去の保存物はライブラリの版履歴からたどれます。','<ol class="deliver">' + ''.join('<li>'+Q(x)+'</li>' for x in files)+'</ol>'+summary('ローカルではZIPを別フォルダーへ展開し、site/をカレントに python3 -m http.server 8080 --bind 127.0.0.1 を実行 → http://127.0.0.1:8080/。Windowsは py -m http.server を利用。前版を上書きせず、STATUS.json と docs/START-HERE.md およびCONTRACT.mdを最初に確認。')+'<p>報告作成・自己採点：'+Q('統合F（train383_f_ultra）')+'。制作 A～E、統合・試験F。Dotは送信・仲介のみ。展示の著作者と比較用の外部実車写真の撮影者を区別します。</p>')
mk('17 / FINAL AUDIT','同じ納品データを別の環境で開く','作業中の表示だけでなく、実際に引き渡すデータを対象にした相互検証です。',
grid(fig(q/'a/comparison-final/glb-optics.jpg','汎用GLBの表示窓：書出し前の欠陥と修正後','A：素のGLTFLoaderで確認。Fが4種のガラス材をGLB用に変換。'),fig(q/'b/proof/B-underframe-side-atlas.png','A4の床下を全6両・左右に分けた調査図','B：A4の両側写真を基に独自作図。区画の奥行・裏面の配管には推定を含みます。'))+
table(['調べた対象','確認できたこと／限界'],[['本人限定Sites 最終版','同一の配信tarをHTTPで開き、スマホ相当画面で車両選択・幕49コマ・比較図・動画の途中デコード・60.88秒の音声メタデータを検証。本番の本人iPhoneは未確認。'],['静態GLBの独立検査','3D窓に対する14枚の幕のUV・向きをAが検証。Bの機器構造・アクセサ等1,624検査で不適合0。Cの単独席の影は車外突出を修正。'],['微小面・可視性','外装に極小68三角・法線補間を要調査の50面。C単体の2段LODで退化等候補424、向きが逆の接触面69、要注意法線40頂点。画面上のちらつきを同数発見したという意味ではありません。']]))
css="""@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font-family:'Noto Sans CJK JP','Noto Sans CJK',sans-serif;color:#20333b;background:white;}a{color:#12516a;text-decoration:underline}section.page{width:297mm;height:209.95mm;padding:10mm 13mm 12mm 13mm;break-after:page;position:relative;background:#f9f9f5;overflow:hidden}section.page:last-child{break-after:auto}header{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #8c9b97;padding-bottom:3mm;letter-spacing:.14em;font-size:7.8pt;font-weight:700;color:#344b52}header b,footer b{color:#bb4f0c}.kicker{color:#b75016;font-weight:750;letter-spacing:.18em;font-size:8pt;margin-top:3.8mm}h1{font-family:'Noto Serif CJK JP','Noto Serif CJK',serif;margin:1mm 0 1mm;font-size:26pt;line-height:1.22;font-weight:700}.sub{font-size:9.1pt;color:#52636b;margin:0 0 3.7mm}.content{font-size:9.4pt;line-height:1.52}.grid{display:grid;grid-template-columns:1fr 1fr;gap:4mm}figure{margin:0}figure img{width:100%;display:block;height:59mm;object-fit:contain;background:#e4e8e4}figcaption{margin:1.3mm 0 1.6mm}figcaption b{display:block;font-size:9pt}figcaption small{display:block;font-size:6.8pt;color:#475a63}footer{position:absolute;bottom:4.5mm;left:13mm;right:13mm;display:flex;justify-content:space-between;border-top:1px solid #b5c2ba;padding-top:1.5mm;font-size:7.2pt;letter-spacing:.04em}.cover{display:grid;grid-template-columns:2.2fr 1fr;gap:6mm}.cover img{height:115mm;object-fit:cover}.cover aside{padding:4mm 0}.bignum{font:600 40pt Georgia,serif;color:#155063}.bignum small{font:400 14pt Georgia,serif}.cover p{font-size:10.8pt;line-height:1.7}.sep{height:1px;background:#a3b3ad;margin:4mm 0}table{border-collapse:collapse;width:100%;font-size:9pt;line-height:1.49}th{text-align:left;padding:1.7mm 2.7mm;border-top:2px solid #315659;background:#e1e9e4;white-space:nowrap}td{border-bottom:1px solid #ccd4cd;padding:1.8mm 2.7mm;vertical-align:top}td:first-child{font-weight:650;min-width:11mm}td:nth-child(2){min-width:8mm}.note{border-left:3px solid #d87534;background:#e7ece4;padding:2.6mm 3.3mm;font-size:9pt;line-height:1.57;margin:4mm 0 2mm}.extra{font-size:9pt}.gear img{height:99mm}.tall img{height:91mm}.pair-title{font-weight:740;font-size:11.3pt;margin:1mm 0 1.2mm}.pair-title small{font-size:8pt;font-weight:400;color:#536566;margin-left:3mm}.pair-title+.grid img{height:43mm;object-fit:contain}.pair-title+.grid b{font-size:8pt}.pair-title+.grid figcaption{margin:.6mm 0}.pair-title+.grid small{font-size:6.5pt}.pair-note{font-size:7.7pt;margin:.8mm 0 3mm}.touch{display:grid;grid-template-columns:3fr 1fr;gap:4mm}.touch img{height:65mm}.deliver{padding-left:1.5em;line-height:1.9}.empty{color:#a00}.page:nth-child(8)>.content>figure img{height:58mm}.page:nth-child(8) td{padding:1mm 2.7mm}.page.compact td{padding:1.1mm 2.7mm;font-size:8.3pt}.page.compact .note{padding:2mm 3mm;margin-top:2mm;font-size:8pt}"""
html='<html lang="ja"><head><meta charset="utf-8"><title>383系 A4編成｜制作・検証レビュー</title><style>'+css+'</style></head><body>'+''.join(pages)+'</body></html>';htmlpath=O/'383-A4-Review-work.html';htmlpath.write_text(html)
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=str(R/'qa/browser/chromium'),args=['--disable-dev-shm-usage','--allow-file-access-from-files'],headless=True);p=br.new_page(viewport={'width':1123,'height':794})
 p.goto(htmlpath.resolve().as_uri(),wait_until='load');p.evaluate('document.fonts.ready');p.emulate_media(media='print')
 chk="""()=>[...document.querySelectorAll('section.page')].map((s,i)=>{const f=s.querySelector('footer').getBoundingClientRect(),c=s.querySelector('.content').getBoundingClientRect();return {page:i+1,space:f.top-c.bottom}})"""
 r=p.evaluate(chk)
 for x in r:
  if x['space']<5:p.locator('section.page').nth(x['page']-1).evaluate("s=>s.classList.add('compact')")
 r=p.evaluate(chk);bad=[x for x in r if x['space']<0];print('pages',len(r),'slack',[(x['page'],round(x['space'])) for x in r],flush=True)
 if bad:raise AssertionError('Clipped page: '+str(bad))
 assert not p.evaluate("()=>[...document.images].some(i=>!i.complete||!i.naturalWidth)")
 p.pdf(path=O/'383-A4-Review.pdf',prefer_css_page_size=True,print_background=True,tagged=True,display_header_footer=False)
 br.close()
(R/'docs/quality-ratings.json').write_text(json.dumps({'reviewer':'train383_f_ultra','quality':score,'method':'rounded arithmetic mean of 23 equal-weight scores; not project completion','scores':scores,'issues':issues,'at':now.isoformat()},indent=2,ensure_ascii=False))
print('Saved',O/'383-A4-Review.pdf',flush=True)
