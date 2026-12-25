"""Extend the comparison exhibit with independently signed/cleared technical plates."""
import json
from pathlib import Path as P
from PIL import Image
from html import escape as h
root=P(__file__).resolve().parents[1];q=root/'qa';site=root/'site';out=site/'compare';src=site/'comparison.html'
def first(paths):return next((p for p in paths if p.is_file()),None)
study=[
('glass-export','静態モデルのガラス：書出し前後','A：同じGLBを標準ビューアーに戻して検証。模型の展望・行先表示窓・灯具ガラスの透明度を修正。',q/'a/comparison-final/glb-optics.jpg','index.html?car=2&view=sideRoll'),
('under-atlas','6両の床下を左右両方から読む','B：A4の両側資料に基づく独自作図。区画の奥行きや隠れた配管は推定。写真や設計図の転載ではありません。',q/'b/proof/B-underframe-side-atlas.png','index.html?car=2&view=underR'),
('truck-m','台車の形を照合：電動台車','B：制作・カメラ・照合。実写 Tennen-Gas／2008-04-05、CC BY-SA 3.0（写真は同系列でありA4の実測ではありません）。',first([q/'b/registered-release/TG-006-comparison.jpg',q/'b/registered-final/TG-006-comparison.jpg',q/'b/registered-cast/TG-006-comparison.jpg']),'index.html?car=6&view=bogie'),
('truck-t','台車の形を照合：付随台車','B：制作・カメラ・照合。同じ基準点で2軸位置とレール高さを合わせています。実写 Tennen-Gas／2008-04-05、CC BY-SA 3.0。',first([q/'b/registered-release/TG-007-comparison.jpg',q/'b/registered-final/TG-007-comparison.jpg',q/'b/registered-cast/TG-007-comparison.jpg']),'index.html?car=1&view=bogie'),
('cab-fit','運転室：写真と13か所の基準点','C：車内制作・登録撮影・検証。実写 快速踊り子／2023-07-11、CC BY-SA 4.0。計器・手元・椅子の位置を比較。単眼の投影で、三次元寸法の証明ではありません。',first([q/'c/releaseC24/real-model-comparison.jpg',q/'c/photoFitFinal24/real-model-comparison.jpg',q/'c/photoFit24/real-model-comparison.jpg']),'index.html?car=1&view=cabRegistered'),
('glass-fit','A7実車とA4模型：前面ガラス','D：光学材質・撮影・試験。A7の実写はCC0、時期・編成・架線設備は異なります。',q/'d/d2/plates/01-real-reference-and-glass.jpg','index.html?car=1&view=hero'),
('skies','軽量描画：天候5種類の新旧','D：同じ展示環境、朝・昼・夕・夜・曇天の旧新。鉄道車両の性能ベンチマークではありません。',q/'d/d2/plates/02-five-skies-lightweight-comparison.jpg','index.html?car=2&view=side&sky=evening'),
('lights','カントと前後灯：CPU互換表示','D：低機能端末向けの別描画経路。照明の反射と線路に従う姿勢を観察しました。',q/'d/d2/plates/03-headlights-and-cant-cpu.jpg','index.html?car=6&view=rear&sky=night&render=cpu')]
study.extend([
('front-form','パノラマ側面：前面曲面の比較','A：両車の外観と模型を近い向きに揃えた比較。単眼の投影であり、実車曲率の計測ではありません。実写の作者・条件は図版下部。',q/'a/comparison-final/panorama-profile.jpg','index.html?car=1&view=hero'),
('day-lights','先頭灯具：点灯面の比較','A：1号車前照灯の消灯時、改良前と改良後の点灯時を撮影。発光面の位置を照合しており、配光測定ではありません。帰属は図版内。',q/'a/comparison-final/lamps.jpg','index.html?car=1&view=front'),
('chikuma','歴代幕：「ちくま」の実物と模型','A：1998年の同系列写真と独自に作図した幕面との比較。2026年のA4での当該コマ番号・使用を保証しません。',q/'a/comparison-final/front09.jpg','index.html?car=1&view=frontRoll&reel=front&frame=9'),
('nagoya-roll','現行の側幕：「しなの 名古屋」','A：現物写真の印字位置と展示用再現。実写真は外部資料で、模型のテクスチャとして流用していません。',q/'a/comparison-final/side07.jpg','index.html?car=2&view=sideRoll&reel=side&frame=7')])
items=[]
for k,title,cap,p,url in study:
 if not p or not p.is_file():continue
 with Image.open(p) as im:
  im.thumbnail((1780,1200));im.convert('RGB').save(out/f'study-{k}.webp',quality=91,method=5)
 items.append('<figure><a href="./compare/study-'+k+'.webp"><img loading="lazy" alt="'+h(title)+'（拡大可能）" src="./compare/study-'+k+'.webp"></a><figcaption><strong>'+h(title)+'</strong>'+h(cap)+' <a href="./'+h(url)+'">この部位を3Dで開く</a></figcaption></figure>')
text=src.read_text();start='<!-- OWNER STUDIES -->';end='<!-- END STUDIES -->';parts=text.split(start);text=parts[0]+(parts[1].split(end,1)[-1] if len(parts)>1 else '')
text=text.replace('</main>',start+'<section><h2>担当者の比較ノート</h2><p>写真と違うところも示しています。各図版をタップすると元の画角のまま拡大できます。</p><div class="list">'+''.join(items)+'</div></section>'+end+'</main>')
src.write_text(text);print('signed technical plates',len(items))
