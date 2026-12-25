/** F · accessible fallback only: original captures of this same model, not live 3D. */
export function openGallery(missingGL){
 const host=document.getElementById('loading');host.classList.add('fallback');
 const text=document.getElementById('loadText');
 text.textContent=missingGL?'このブラウザではWebGL 2を利用できません。':'3D展示の読み込みが完了しませんでした。';
 const track=host.querySelector('.track');if(track)track.hidden=true;
 if(host.querySelector('[data-fallback]'))return;
 const box=document.createElement('div');box.dataset.fallback='';box.className='fallback-actions';
 const anchor=document.createElement('a');anchor.href='./album.html';anchor.className='fallback-primary';anchor.textContent='撮影済みの車両写真を見る';
 const refs=document.createElement('a');refs.href='./sources.html';refs.textContent='資料と再現範囲'; 
 const extra=document.createElement('p');extra.textContent='写真はこの3Dモデルから撮影した静止画です。3D展示を読み込めない場合も、こちらで車両を観察できます。';
 box.append(anchor,refs,extra);host.append(box);
}
