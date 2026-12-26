import json,re
c=json.load(open('/home/user/383-Tokai/qa/phase21/R/work/catalog.json'))
role={
34:('1号車 右側','A5','床下・扉・表記・側灯・カメラ復元'),36:('2号車 右側','A5','車体断面・通風口・扉・床下・パンタグラフの右側'),38:('3号車 右側','A5','床下・扉。色味は夕日と彩度強調のため基準から除外'),35:('4号車 右側','A5','床下・通風口・扉'),37:('5号車 右側','A5','床下・空気圧縮機・扉'),33:('6号車 右側','A5','床下・屋根の缶・先頭'),
47:('1号車 左側','A7','床下・小窓・側灯。2010年の姿'),50:('2号車 左側','A7','小窓の角と折返し・床下・パンタグラフの左側・妻面'),52:('3号車 左側','A7','床下・汚物処理装置・色味の基準'),49:('4号車 左側','A7','床下・妻面の足掛け・パンタグラフ'),51:('5号車 左側','A110','床下'),43:('6号車 左側','クモハ383-10','床下・扉・通風口（水平羽根）'),48:('2号車形 左側','モハ383-10','床下の照合'),
74:('1号車 左前','A2','台車の真横（652.7 px/m）・乗務員扉・足掛け'),77:('側面方向幕','A102','方向幕の開口・縁・字幕の奥行き'),
5:('全体・屋根','不明','屋根の波板・電動車の平らな台座面・缶'),88:('屋根を見下ろす','不明','空調装置の蓋・屋根の台座面'),55:('屋根','不明','空調装置・波板'),80:('屋根','A103・A205・A202','空調装置の上面'),16:('斜め前','不明','空調・アンテナ・材質'),17:('斜め前（貫通型）','100番台','空調・アンテナ'),70:('斜め前','A202・A7','空調・アンテナ'),58:('斜め前・屋根','不明','空調・アンテナ・日中の鋼板'),53:('斜め前','不明','空調・アンテナ・断面'),
13:('斜め前','A3','色味と明るさの基準（2026年）'),14:('斜め前','A7','鋼板の映り込みの向き・雨筋・日中の明るさ（2026年）'),81:('斜め前','A2','鋼板の映り込み・色'),54:('斜め前','A9','側面の色・断面'),
}
extra=[i for i,p in enumerate(c) if 'sub sign' in p['title'].lower() or 'sub_sign' in p['title'].lower()]
print([(i,c[i]['title']) for i in extra])
for i,p in enumerate(c):
    if re.search(r'sign|coupl|gangway|bogie|truck|interior|幕|車内|台車',p['title']+(p.get('desc') or ''),re.I):print(i,p['title'][5:],'|',p['date'][:20],'|',(p.get('desc') or '')[:80].replace('\n',' '))
json.dump({str(k):v for k,v in role.items()},open('/tmp/claude-0/s/801663201691/scratchpad/role.json','w'),ensure_ascii=False)
role.update({69:('座席表示・号車表示','不明（名古屋駅）','座席表示の開口・角・図柄'),68:('正面方向幕','不明','Phase 2.1から継続'),23:('電動台車 C-DT61','展示車・編成不明','側枠・軸箱'),24:('付随台車 C-TR245','展示車・編成不明','側枠・軸箱')})
KNOWN={'27 June':'2023-06-27','16 January':'2024-01-16'}
def trunc(s,M):
    m=re.search(r'(\d{1,2}) ('+'|'.join(M)+')',s)
    if not m:return s.strip()[:20] or '不明'
    return KNOWN.get(m[1]+' '+m[2]) or f'{M.index(m[2])+1}月{m[1]}日（年は要確認）'
def day(s):
    s=re.sub('<[^>]+>',' ',s or '');m=re.search(r'(\d{4})-(\d\d)(?:-(\d\d))?',s)
    if m:return '-'.join(x for x in m.groups() if x)
    M='January February March April May June July August September October November December'.split();m=re.search(r'(?:(\d{1,2}) )?('+'|'.join(M)+r')(?: (\d{1,2}),)? (\d{4})',s)
    return f"{m[4]}-{M.index(m[2])+1:02d}"+(f"-{int(m[1] or m[3]):02d}" if (m[1] or m[3]) else '') if m else trunc(s,M)
rows=[]
for i in sorted(role,key=lambda i:(list(role).index(i))):
    p=c[i];t=p['title'][5:];rows.append(f"| {i} | [{t if len(t)<60 else t[:57]+'…'}]({p['page']}) | {re.sub('<[^>]+>','',p['author']).strip()[:28]} | {day(p['date'])} | {p['license']} | {role[i][0]} | {role[i][1]} | {role[i][2]} |")
import csv
with open('docs/phase25/references.csv','w',newline='') as f:
    w=csv.writer(f);w.writerow(['番号','題名','作者','撮影日','ライセンス','ページ','Phase 2.5での用途'])
    for i,p in enumerate(c):w.writerow([i,p['title'][5:],re.sub('<[^>]+>','',p['author']).strip(),day(p['date']),p['license'],p['page'],' / '.join(role[i]) if i in role else ''])
open('/tmp/claude-0/s/801663201691/scratchpad/rows.md','w').write('\n'.join(rows))
