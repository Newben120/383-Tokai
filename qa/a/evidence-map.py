"""Per-position provenance, kept independent of the edition's model and graphics."""
import json
from pathlib import Path as P
R=P(__file__).resolve().parents[2];p=R/'docs/A-roll-evidence.json'
J='https://www.jr-plus.co.jp/news/2025/08/000506/';K='https://www2u.biglobe.ne.jp/~tec-zero/catalog/003-0-2301.html';a4='https://www.mikanmike.com/13074'; a4West='https://www.mikanmike.com/12588'
tape='https://www.youtube.com/watch?v=EzI2VEpv1vw';index='https://www.tetsudo.com/movie/category/10003/1528.html';ss='https://commons.wikimedia.org/wiki/File:Series_383_main_sign.jpg'
dates={'front':{'source':'依頼者のコマ表 / 公式復刻幕2025年','seen':'A4のコマ番号・個体差、印刷原版・光源色を読み取ったものではない。'},'side':{'source':'依頼者のコマ表 / 側幕カタログE188等','seen':'A4のコマ番号、基準日の装置に全歴史幕が入っていることを読み取ったものではない。'}}
auth={
 'front-09': (['https://commons.wikimedia.org/wiki/File:Chikuma_383_Nagoya.jpg',J,'https://www.tetsudo.com/event/46696/picture/47171/'],'1998-09-07、Eadeamが名古屋で撮影したA5の実使用時の前面「ちくま」。濃い青文字、前景／背景の緑の山と水平線の構成を確認。','90年代の写真色・空間解像度には限界。2026年A4の09番を直接撮影したものではない。'),
 'side-01': (['https://st02.hatenablog.com/entry/2022/09/08/125925',K],'撮影者の側面「回送」撮影・2022-09-08掲載。幕窓と大きな和文を照合。','正規字母、余白の実測、A4の個別コマ番号未確認。'),
 'side-03': (['https://railf.jp/news/2019/09/22/203500.html',K],'383系A4「臨時」掲出と掲載写真・2019-09-22。復旧元の照合記録も継承。','側面文字全体のピクセル単位の再現・A4現況の番号は未確認。'),
 'side-04': ([tape,index],'あさまチャンネルの383系全幕記録・2023-06-11掲載。作者による映像プレビューの団体幕。','静止画で、全面の実測・実機の番号と動画の全コマ視認は未実施。'),
 'side-06': (['https://spotty205.blog121.fc2.com/blog-entry-4271.html',K],'しなの大阪の実運用中の側面写真と実物側面幕カタログを比較。','撮影年月とA4の実物番号、当時の厳密な色は未確認。'),
 'side-07': ([ss,'https://nukezo.sakura.ne.jp/2026/05/15/383_1/',K],'快速踊り子・2023-06-27の実物側幕、2026年4月の内外観撮影。列車名と行先の並び、名古屋の英字、ガスケットを確認。','A4の全窓の印刷／交換歴と地色は未確認。'),
 'side-08': ([a4,a4West,K],'A4編成・明科で2025-09-13および同年5月の両側記録。長野の方向幕と窓の取付位置を比較。','各車の幕を同時に近接した色差／全光学特性は未測定。'),
 'side-09': (['https://kansai-jruser.com/archives/nagoya-shinano-for-matsumoto.html',K],'2022年1月の「しなの 松本」側幕を撮影した記録。','2026年A4の個体番号・正規書体は未確認。'),
 'side-11': (['https://kansai-jruser.com/archives/nagoya-shinano-for-hakuba.html','https://www.jr-plus.co.jp/news/2025/04/000414/',K],'2023年8月、しなの白馬の側幕現示。JR東海リテイリング・プラスも白馬幕を公式グッズで再現。','復刻商品は実際の全ピクセル・色やA4の番号の証拠ではない。'),
 'side-18': (['https://www.tetsudo.com/event/46696/picture/47170/',K],'つよP撮影・2024-01-21名古屋工場公開。水色の背景、紺色の字、スキーヤー、実際の「栂池・八方」の中黒。','展示現示。通常営業の運用実績等を証明しない。原色見本なし。'),
 'side-26': ([tape,index],'あさまチャンネルによる全幕映像の作者プレビュー。車体の実際の幕で緑のセントラルライナーと中津川が確認できる。','巻取り途中のため英字等の詳細は未確認。25番名古屋にこの証拠を流用しない。')}
extra={'side-02':(['https://blog.livedoor.jp/mkmk_30mio700/archives/1052939771.html',K],'A6側面に「試運転」を出した撮影者の記述がある。写真の全字形と色を確認するまで現物意匠の検証済みにはしない。'),
'side-10':(['https://huahua034.blog.fc2.com/blog-entry-369.html',K],'神領公開での撮影者記事と実物目録にちくまの記録があるが、該当行先の幕面を個別に特定できていない。'),
'side-12':(['https://huahua034.blog.fc2.com/blog-entry-369.html',K],'実物カタログに収録。神領公開時の撮影記録も妙高高原に言及しているが、幕の全字形・色・余白は未照合。'),
'side-19':(['https://ef5861.stores.jp/items/66161270ab0a120362963398',K],'つがいけ名古屋の実物目録と原寸レプリカを区別。レプリカだけを実車幕の確証にしない。')}
for k in [5,6,7]:extra[f'front-{k:02d}']=([J,'https://commons.wikimedia.org/wiki/File:CentralJapanRailwayCompanyType383-02.jpg','https://nukezo.sakura.ne.jp/2026/05/15/383/'],'実車で「しなの」の意匠と公式復刻品の3連続同柄が確認できる。A4個体のこの番号の一コマとしては未特定。')
names={'front':'回送|試運転|臨時|団体|しなの|しなの|しなの|ホームライナー|ちくま|シュプール|シュプールつがいけ|シュプール栂池八方|つがいけ|記載なし|セントラルライナー|記載なし|記載なし|記載なし|記載なし'.split('|'),'side':'回送|試運転|臨時|団体|記載なし|しなの 大阪|しなの 名古屋|しなの 長野|しなの 松本|ちくま 大阪|しなの 白馬|しなの 妙高高原|しなの 南小谷|ホームライナー|ちくま 長野|シュプール|シュプールつがいけ|シュプール栂池八方|つがいけ 名古屋|つがいけ 信濃森上|記載なし|しなの 木曽福島|記載なし|記載なし|セントラルライナー 名古屋|セントラルライナー 中津川|記載なし|記載なし|記載なし|記載なし'.split('|')}
d={}
for kind,arr in names.items():
 for i,name in enumerate(arr,1):
  k=f'{kind}-{i:02d}';tier='実物資料確認済み' if k in auth else '収録内容未確認' if name=='記載なし' else '資料不足' if k=='side-25' else '複数資料による推定'
  if k in auth:urls,note,lim=auth[k]
  elif k in extra:urls,note=extra[k];lim=dates[kind]['seen']
  elif name=='記載なし':urls=[];note='依頼者提供のコマ表に記載なし。実物の白幕・未使用・色・文字の有無は未確定。';lim='無印の地は空間の暫定表示であり白幕の実物復元ではない。'
  elif k=='side-25':urls=[tape];note='提供表に名古屋とある。中津川用の同系列デザインを参考にした展示近似。直接の名古屋幕の意匠が未確認。';lim=dates[kind]['seen']
  else:urls=[J] if kind=='front' else [K];note=dates[kind]['source']+'でコマ内容と関連する図案を参照。個別A4の実装品の原寸印刷資料ではない。';lim=dates[kind]['seen']
  d[k]={'name':name,'status':tier,'urls':urls,'note':note,'limits':lim}
  if urls:d[k]['url']=urls[0]
p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
print('saved',len(d),'rows')
