"""Pack a validated full-detail stationary (not runtime) 6-car GLB+blend with maps."""
from pathlib import Path as P
import sys,zipfile,json,hashlib
root=P(__file__).resolve().parents[1];E=root/'exports';name=sys.argv[1];S=E/(name+'.glb');B=E/(name+'.blend')
for suffix in ['.checks.json','.blender-checks.json','.textures.zip','.blend','.glb']:assert (E/(name+suffix)).is_file()
checks=json.loads((E/(name+'.checks.json')).read_text());b=json.loads((E/(name+'.blender-checks.json')).read_text());assert len(checks['glb']['carRoots'])==6 and len(b['carRoots'])==6 and not checks['glb']['bad']
note="""383系 A4編成 | 静態3Dデータ
──────────────────
まず 383-A4.blend を Blender 4.3.2以降で開くか、383-A4.glb を glTF 2.0対応ビューアーで開いてください。
6両をすべて収めた静止時の最高細密メッシュです。汎用GLBは EXT_mesh_gpu_instancing を利用。対応しないアプリで欠損して見える場合は、Blender版、または納品サイトの3D鑑賞をお使いください。
灯具・ガラスのシェーダー、反射、アニメーションや方向幕の操作、振子、音響を含めた展示は別添のサイトのソースコードで再現します。静態GLBの機材・扉・幕・座席は書出し時の状態に固定されます。GLBはThree.jsのマテリアルを近似的なPBRに変換したものです。Blender版はこのGLBをメートル単位で読み込み、元の画像をパックして保存した編集用スナップショットです。サブディビジョンの全制作履歴を備えた原設計のCADではありません。
車体・方向幕 A／床下・集電 B／客室 C／材質・照明 D／姿勢 E／統合・書出し・再読み込み・QA F。過去フェーズの形状も引き継いでいます。
GLBでは+X=長野、+Y=上、+Z=長野向き右です。Blenderへの軸変換後は+Z=上。軌道・風景は車両外なので含めません。19等の確認用グラフィックが含まれ得るため、車体の推定寸法を車両限界の実測値とは読まないでください。縮小画像・参照写真や実車の録音を車体素材として流用していません。
"""
out=E/'383-A4-3D-Models.zip'
with zipfile.ZipFile(out.with_suffix('.part'), 'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 z.writestr('はじめに.txt',note)
 for src,n in [(S,'383-A4.glb'),(B,'383-A4.blend'),(E/(name+'.checks.json'),'qa/gltf-roundtrip.json'),(E/(name+'.blender-checks.json'),'qa/blender-roundtrip.json')]:z.write(src,n)
 with zipfile.ZipFile(E/(name+'.textures.zip')) as t:
  for info in t.infolist():
   if info.is_dir() or '..' in P(info.filename).parts:continue
   z.writestr('textures/'+info.filename,t.read(info))
 z.writestr('SHA256.json',json.dumps({p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in (B,S)},indent=2))
out.with_suffix('.part').replace(out)
with zipfile.ZipFile(out) as z:assert z.testzip() is None
print(out,out.stat().st_size)
