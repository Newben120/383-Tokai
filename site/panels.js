/** 383 | Exhibition panels and vehicle control schema – F */
import {icon} from './icons.js';
import {FRONT,SIDE} from './rolls.js';
import {TOTAL} from './spec.js';
export const n2=n=>String(n).padStart(2,'0');
export const skies={morning:['朝','sunrise'],day:['昼','sun'],evening:['夕方','sunset'],night:['夜','moon'],overcast:['曇天','cloud']};
export const drives={power:'力行',coast:'惰行',brake:'制動'};
export const views={
 hero:'長野方 斜め前',rear:'名古屋方 斜め前',front:'正面',all:'編成全景',side:'左側面',sideR:'右側面',roof:'屋根上',door:'乗降口',bogie:'台車',under:'床下・左',underR:'床下・右',panto:'パンタグラフ',
 salon:'客室',aisles:'客室・逆向き',seat:'座席',table:'テーブル',moquette:'モケット拡大',footrestView:'フットレスト',panorama1D:'前面展望席 1D',frontpartition:'1号車 展望仕切',nagoyaPartition:'6号車 展望仕切',nagoyaObservation:'6号車 展望席',wash:'トイレ洗面器',rack:'荷物棚',saloonDoor:'客室仕切扉',deck:'デッキ',panorama:'前面展望席 1C',cab:'運転室',cabRegistered:'展望運転台・実車比較',urinal:'男性用個室',crewHall:'2号車 デッキ通路',serviceCounter:'2号車 旧販売カウンター',toilet:'トイレ',washroom:'洗面所',
 frontRoll:'正面種別幕',sideRoll:'側面幕・右',sideRollR:'側面幕・左',walk:'車内を歩く',free:'フリーカメラ'
};
export const qualityNames={auto:'自動',low:'軽量',standard:'標準',high:'高画質',ultra:'最高'};
export const reelNames={front:'正面種別幕',side:'側面行先幕'};
export const flag={still:'停止',starting:'巻き始め',running:'巻き取り中',braking:'減速中',stopping:'停止中',paused:'一時停止'};
const dm={run:'走行',shell:'車外',salon:'車内',blind:'方向幕'};
const choose=(key,op,v,classes='choose')=>{
 const keys=Object.keys(op);
 return '<div class="'+classes+'" style="--num:'+keys.length+'">'+keys.map(k=>'<button data-choose="'+key+'" data-value="'+k+'" aria-pressed="'+(String(v)===k)+'" class="'+(String(v)===k?'sel':'')+'">'+op[k]+'</button>').join('')+'</div>'
};
const title=t=>'<div class="panelTitle"><h2>'+t+'</h2><button data-close class="icon" aria-label="閉じる">'+icon('close')+'</button></div>';
const toggle=(key,label,yes,view='')=>'<div class="field"><span id="lbl-'+key+'">'+label+'</span>'+(view?'<button data-preset="'+view+'" class="icon" aria-label="'+views[view]+'を観察" title="'+views[view]+'を観察">'+icon('focus')+'</button>':'')+'<button class="toggle" role="switch" data-toggle="'+key+'" aria-labelledby="lbl-'+key+'" aria-checked="'+yes+'"></button></div>';
const range=(id,label,value,max,unit='',step=1,min=0,f=1)=>'<div class="field"><label for="r-'+id+'">'+label+'</label><output for="r-'+id+'" id="val-'+id+'">'+Math.round(value*f)+' '+unit+'</output></div>'+
 '<input type="range" data-range="'+id+'" id="r-'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" data-unit="'+unit+'" data-f="'+f+'" value="'+value+'">';
const optics=ids=>'<div class="options">'+ids.map(id=>'<button data-preset="'+id+'">'+views[id]+'</button>').join('')+'</div>';
const row=(key,value)=>'<div><dt>'+key+'</dt><dd>'+value+'</dd></div>';
const group=(title,body)=>'<h3>'+title+'</h3>'+body;
const muted=t=>'<p class="muted">'+t+'</p>';
const seats=[44,59,64,68,60,60];
export const carTypes=['グリーン車','普通車','普通車','普通車','普通車','普通車'];
const onTrain=['パノラマ型の非貫通先頭車。グリーン車の前列から、運転室のガラス越しに長野方を見渡せます。','端の座席の一部を車いす対応とした中間電動車。屋根上の集電装置も観察できます。','片側1か所の乗降口が特徴です。客室からデッキへ進むと、洗面所とトイレがあります。','普通車の中で最も多い17列を備えた100番台。屋根上の集電装置と床下の主回路機器にも注目してください。','洗面所とトイレを備えた100番台の中間付随車。隣のモハ383形とは異なる床下機器を持ちます。','増結を想定した貫通型先頭車。名古屋方の前面扉、窓、幌の納まりは、パノラマ型の1号車と対照的です。'];
export function panelBody(name,{state:s,cars,tab,roll,all,frameNo,zoomSide,fullScreenSupported,lab}){
 const c=cars[s.selected-1].car, m=s.motion;
 const bg=(k,l,v)=>toggle(k,l,s[k],v);
 const audio=()=>toggle('audio','音を鳴らす',!s.muted)+range('volume','音量',s.volume,1,'%',.01,0,100);
 const unit=()=>'<div class="reelScope" aria-label="観察する号車">'+cars.map(({car:{no}})=>'<button data-car="'+no+'" class="'+(c.no===no?'sel':'')+'" aria-pressed="'+(c.no===no)+'">'+no+'号</button>').join('')+'</div>';
 if(name==='sky')return Object.entries(skies).map(([t,[name,key]])=>'<button data-weather="'+t+'" class="menu '+(s.time===t?'sel':'')+'">'+icon(key)+name+(t===s.time?'<i>'+icon('check')+'</i>':'')+'</button>').join('');
 if(name==='settings')return title('設定')+group('画質',choose('quality',qualityNames,s.qualityMode)+'<p>'+s.backend+(s.backend==='Canvas2D CPU'?'：車両形状・実験は共通。光や反射、寸法の小さい形状は簡略表示。':'：Three.js r183、PBR材質。')+'</p>')+
 '<p class="muted" id="resNote"></p><button class="roundbtn" data-act="backend">'+(s.backend==='WebGL 2'?'CPU互換描画で開き直す':'WebGL自動判定で開き直す')+'</button>'+muted('号車・視点・天候を引き継ぎます。可動部の状態は初期値に戻ります。')+bg('sway','歩行時の揺れ')+bg('solo','選択した1両だけ表示')+
 '<hr>'+audio()+muted('音は実験用の独自合成です。実録音や実車との一致を示すものではありません。音量を抑えてからお試しください。')+
 (fullScreenSupported?'<button class="menu" data-act="full">'+icon('expand')+(document.fullscreenElement?'全画面を終了':'全画面')+'</button>':muted('この環境ではブラウザの全画面機能を利用できません。'))+
 '<button class="menu" data-go="guide">'+icon('list')+'操作方法<i>'+icon('next')+'</i></button>'+
 '<button class="menu" data-go="info">'+icon('info')+'この編成について<i>'+icon('next')+'</i></button>';
 if(name==='guide')return title('操作方法')+
 group('車外と車内','<p>車両を選んでから「視点を選ぶ」を開きます。車外はドラッグで回転し、2本指で拡大・移動できます。マウスはホイールで拡大し、右ドラッグで平行移動します。</p><p>客室など固定した目線では、ドラッグで見回し、ピンチで画角を変えます。</p>')+
 group('歩行とフリーカメラ','<p>左のスティックか W A S D キーで移動し、画面をドラッグして周囲を見ます。Shiftで加速。フリーカメラは Q で下降、E で上昇。壁も通過できます。</p>')+
 group('実験','<p>項目の横の目のボタンで、動く部品に視点を合わせます。設定は鑑賞モードに戻しても維持されます。走行は定置試験のため、背景は動きません。</p>')+
 group('ショートカット','<p>1〜6：号車選択　R：視点リセット　Esc：閉じる　撮影中のEnter：撮影</p>')+
 '<button class="roundbtn" data-go="settings">設定に戻る</button>';
 if(name==='info')return title('A4編成　'+c.no+'号車')+'<h2>'+c.name+'</h2><p>'+onTrain[c.no-1]+'</p><dl>'+
 row('用途',carTypes[c.no-1]+'・'+(c.powered?'電動車':'付随車'))+row('定員',seats[c.no-1]+' 名')+row('車両全長',c.length.toFixed(3)+' m')+row('編成全長',TOTAL.toFixed(3)+' m')+row('基準日','2026年8月20日')+'</dl>'+
 '<p>JR東海383系「しなの」の非公式3D展示です。長野方が1号車、名古屋方が6号車。A4編成を基準に、別編成の写真で補った箇所があります。</p>'+
 muted('実物の設計図や制御データによる完全な復元ではありません。床下・運転室の見えない部分、曲面の寸法、材質、動作や音には推定を含みます。')+
 '<div class="evidence-links"><a href="./rolls.html" target="_blank" rel="noopener">方向幕 全49コマの記録 ↗</a><a href="./comparison.html" target="_blank" rel="noopener">実車と3Dを見比べる ↗</a><a href="./album.html" target="_blank" rel="noopener">車両写真を見る ↗</a><a href="./sources.html" target="_blank" rel="noopener">資料・再現範囲・クレジットを見る ↗</a></div>';
 if(name==='views')return title('視点を選ぶ')+unit()+
 '<div class="options"><button data-preset="walk">'+icon('walk')+'車内を歩く</button><button data-preset="free">'+icon('fly')+'フリーカメラ</button></div>'+
 group('車両・編成',optics(['hero','rear','front','all','side','sideR','roof','door','bogie','under','underR','panto','cab']))+
 group('車内',optics(['salon','seat','moquette','table','footrestView','rack','panorama','panorama1D','frontpartition','nagoyaPartition','nagoyaObservation','deck','saloonDoor','washroom','toilet','urinal','wash','cabRegistered','crewHall','serviceCounter','aisles']))+
 group('表示器',optics(['frontRoll','sideRoll','sideRollR']))+
 '<button class="roundbtn" data-act="rollLab" style="margin-top:8px">'+icon('roll')+'方向幕を回す</button><hr>'+
 bg('solo','選択した1両だけ表示')+muted('選んだ設備がない場合は、その設備のある号車に切り替わります。左右は長野方を向いた状態です。');
 if(name!=='lab')return '';
 const header=title('車両実験')+choose('tab',dm,tab,'tabs');
 if(tab==='run')return header+
 '<div class="meterline"><div><small>速度</small><strong><span id="km">0</span> <em>km/h</em></strong></div><div><small>振子角度</small><strong id="angle">0.0°</strong></div><div><small>カント込み</small><strong id="total">0.0°</strong></div></div>'+
 '<button class="roundbtn" id="demo" data-act="demo"></button>'+
 range('speed','設定速度',s.speed,130,'km/h')+choose('drive',drives,s.drive)+
 group('曲線と振子','<div class="choose">'+[[-1,'左カーブ'],[0,'直線'],[1,'右カーブ']].map(([v,l])=>'<button data-choose="direction" data-value="'+v+'" aria-pressed="'+(s.direction===v)+'" class="'+(s.direction===v?'sel':'')+'">'+l+'</button>').join('')+'</div>')+
 '<p class="muted" id="lateralV" aria-live="off"></p>'+range('radius','曲線半径',s.radius,2000,'m',10,300)+range('cant','カント',s.cant,105,'mm',5)+bg('tilt','制御付き自然振子')+
 optics(['front','bogie','all','salon'])+'<hr>'+audio()+
 '<button data-act="horn" class="roundbtn">'+icon('horn')+'<span>警笛を鳴らす</span></button>'+
 muted('曲線を選ぶとカントと傾斜を観察できます。右下がりを正とし、角度は選択車両の値です。実車制御を簡略化した定置試験で、背景は移動しません。');
 if(tab==='shell')return header+unit()+bg('head','前照灯','front')+bg('tail','尾灯','rear')+bg('reverse','名古屋方を前照灯側にする')+
 '<hr>'+bg('door','乗降扉を開く','door')+bg('panto','パンタグラフを上げる','panto')+
 group('観察する位置',optics(['hero','rear','panto','door','roof','bogie']))+
 '<hr>'+bg('solo','選択した1両だけ表示')+muted('扉や集電装置の動きは全車共通です。運用上の制約を再現した操作卓ではありません。');
 if(tab==='salon')return header+unit()+bg('cabin','車内照明','salon')+bg('saloon','客室扉を開く','deck')+bg('wc','トイレの扉を開く','toilet')+
 '<hr>'+bg('rotate','座席を反転','seat')+bg('table','テーブルを展開','table')+bg('footrest',c.no===1?'フットレストの両面を切替':'フットレストを踏む','footrestView')+range('recline','リクライニング',s.recline,1,'%',.01,0,100)+
 muted('座席の回転時には、一度テーブルと背もたれを戻します。足受けの可動角と速度は近似です。')+
 group('車内LED（表示例）',choose('dest',['長野','名古屋','回送'],s.dest))+
 muted('実車の字幕順を保証するものではありません。屋外の幕とは独立して操作できます。')+
 optics(['salon','seat','table','deck','toilet','cab']);
 const source=roll==='front'?FRONT:SIDE;
 return header+choose('roll',reelNames,roll)+
 '<div class="rollMeta"><span>現在 <b id="reelNow"></b>　→　目標 <b id="reelTo"></b></span><span id="reelFlag"></span></div>'+
 '<span id="frameName"></span><span id="certainty"></span>'+
 '<div class="rollRow"><select id="reelList" aria-label="収録コマ一覧">'+source.slice(1).map(f=>'<option value="'+f.no+'" '+(f.no===frameNo?'selected':'')+'>'+n2(f.no)+'　'+f.label+'</option>').join('')+
 '</select><input id="reelNo" type="number" inputmode="numeric" aria-label="コマ番号" min="1" max="'+(source.length-1)+'" step="1" value="'+frameNo+'"></div>'+
 '<div class="stepper"><button data-act="prev" id="prev">'+icon('prev')+'前のコマ</button><button class="primary" data-act="reelGo" id="reelGo">巻き取る</button><button data-act="next" id="next">次のコマ'+icon('next')+'</button></div>'+
 '<button class="roundbtn" id="reelStop" style="margin-top:6px" data-act="reelStop">途中停止</button>'+
 (roll==='side'?group('変更範囲',choose('scope',['この号車','全6両'],+all))+unit()+choose('zoomSide',{sideRollR:'左側面を観察',sideRoll:'右側面を観察'},zoomSide):
 group('観察する先頭車',choose('nose',{1:'1号車 長野方',6:'6号車 名古屋方'},c.no)))+
 '<div class="options" style="margin-top:7px"><button data-act="reelFocus">'+icon('focus')+'拡大で見る</button><button data-act="reelWide">車体も見る</button></div>'+
 bg('rollLight','幕の内部照明')+bg('rollSound','巻き取り音')+toggle('audio','全体の音を鳴らす',!s.muted)+
 muted('歴代の表示を収録した仮想実験です。正面と側面は独立し、実車の連動や巻き取り速度は未確認です。「記載なし」は印字内容が不明な位置を示します。')+
 '<button class="roundbtn" data-act="rewind">正面05・全側面08に戻す</button>';
}
