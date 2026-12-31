'use strict';
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const wire=new URLSearchParams(location.search).has('wire');
document.body.classList.toggle('wire',wire);
const asset=k=>'../edition/media/'+k+'.webp';
const logo=`<svg viewBox="0 0 1000 202" aria-hidden="true" preserveAspectRatio="none"><text x="0" y="184" font-size="240" font-weight="1000" letter-spacing="-10" textLength="1000" lengthAdjust="spacingAndGlyphs">arclit</text></svg>`;
for(const el of $$('.logo,.big-logo,.end-logo'))el.innerHTML=logo;
const paths={
 account:'M16.6 7.2a4.6 4.6 0 1 1-9.2 0 4.6 4.6 0 0 1 9.2 0M2 22c0-11 20-11 20 0z',
 find:'M17.6 9.7a7.8 7.8 0 1 1-15.6 0 7.8 7.8 0 1 1 15.6 0M15 15.4l7 7',
 bag:'M3 2.5h18l1 14q.4 5-5 5H7q-5.4 0-5-5zM7 2.5c0 9 10 9 10 0',
 link:'M9 8.5H6a3.5 3.5 0 1 0 0 7h4a3.5 3.5 0 0 0 3-5.2M15 15.5h3a3.5 3.5 0 1 0 0-7h-4a3.5 3.5 0 0 0-3 5.2',
 about:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0M12 10v7M12 6v1',
 topics:'M7 2h9l5 5v12q0 3-3 3H6q-3 0-3-3V5q0-3 4-3M15 2v6h6M7 12h8M7 16h5',
 size:'M2 7h20v10H2zM6 7v5M10 7v3M14 7v5M18 7v3'
};
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
$$('.tools button').forEach(b=>b.innerHTML=icon(b.dataset.page));
$$('.quick>*').forEach((b,i)=>b.innerHTML=icon(['link','about','topics','size'][i])+'<span>'+b.textContent+'</span>');
function photo(k,desc,label='',first=false){
 if(wire)return `<span class="placeholder" aria-label="${desc}" role="img">${label}</span>`;
 return `<img src="${asset(k)}" alt="${desc}" ${first?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
}
const hero=[
 ['vault-noir','シルバーのキューバンチェーンを着けた首元','キューバンチェーン 着用'],
 ['vault-wide-v3','ゴールドのヴォルト ブレスレットを着けた手首','ブレスレット 着用'],
 ['tennis-round','シルバーのテニスチェーンを着けた首元','テニスチェーン 着用'],
 ['vault-steel','シルバーのリンクと石留めの接写','チェーン 接写'],
 ['bracelet-tailored','ブラックの袖に合わせたブレスレット','ブレスレット 着用']
];
$('.slides').innerHTML=hero.map(([k,a,t],i)=>`<div class="slide ${i===0?'current':''}" aria-hidden="${i!==0}">${photo(k,a,'MAIN VISUAL　'+(i+1)+' / 5<br>'+t,!i)}</div>`).join('');
const slides=$$('.slide'), motion=$('.motion'), reduce=matchMedia('(prefers-reduced-motion:reduce)');
let paused=reduce.matches||wire,selected=0,tick;
function advance(index){
 const next=(index+slides.length)%slides.length;
 slides.forEach((s,i)=>{s.classList.toggle('current',i===next);s.setAttribute('aria-hidden',i!==next)});
 selected=next;
}
function playback(){
 clearInterval(tick);
 motion.textContent=paused?'▶':'Ⅱ';
 motion.setAttribute('aria-label',paused?'スライドを再生':'スライドを一時停止');
 document.body.classList.toggle('paused',paused);
 if(!paused&&!document.hidden)tick=setInterval(()=>advance(selected+1),4900);
}
motion.onclick=()=>{paused=!paused;playback()};playback();
document.addEventListener('visibilitychange',playback);
reduce.addEventListener('change',e=>{if(e.matches){paused=true;playback()}});
let down;
$('.slides').onpointerdown=e=>down=e.clientX;
$('.slides').onpointerup=e=>{if(Math.abs(e.clientX-down)>45){advance(selected+(e.clientX<down?1:-1));playback()}};
const groups=[
 ['necklaces','NECKLACES','vault-silver-neck','ネックレス'],
 ['bracelets','BRACELETS','vault-mobile-v3','ブレスレット'],
 ['vault','VAULT SERIES','rs12-hero','ヴォルト シリーズ'],
 ['edit','STAFF RECOMMEND','tennis7','おすすめ'],
 ['all','SHOP ALL COLLECTIONS','vault-steel','全商品']
];
const tile=([id,name,k,ja],i)=>`<button class="tile ${id}" data-page="${id}">${photo(k,ja,'COLLECTION　'+(i+1))}<span><b>${name}</b><em>view items</em></span></button>`;
const crawl=t=>`<div>${Array.from({length:4},()=>`<span>${t} </span>`).join('')}</div>`.repeat(2);
$('#products').innerHTML=groups.map(tile).join('')+`<div aria-hidden="true" class="repeat">${crawl('Collections.')}</div>`;
$('.choices').innerHTML=[groups[4],...groups.slice(0,4)].map(([id,name,k,ja])=>`<button data-page="${id}">${id==='all'?'ALL':name}${photo(k,ja,ja)}</button>`).join('');
$('.about-art').innerHTML=photo('wrist-portrait','ヴォルト ブレスレットを着けた手元','ABOUT　ブランド着画');
const topics=[
 ['ネックレスの長さの選び方','tennis-neck','Size Guide','18インチは約45.7cm、20インチは約50.8cm、22インチは約55.9cm、24インチは約61cm。首の太さによって位置は変わります。ひもを首に沿わせて鏡で確認し、両端を合わせた長さを測ってみてください。','necklaces'],
 ['手首に合うブレスレットの測り方','bracelet-tailored','Size Guide','手首の着けたい位置にメジャーをゆるみなく巻きます。いつも着けているブレスレットの長さと幅も比べてみてください。太いチェーンほど、同じ長さでも内側のゆとりが小さくなります。','bracelets'],
 ['キューバンとテニスの違い','rs01-links','Journal','幅のあるコマを重ねたキューバンは、シルエットが際立つデザイン。テニスチェーンは、ストーンを一列に連ねた細いラインが特徴です。襟の形や普段の袖口に合わせて選べます。','all'],
 ['ジュエリーのお手入れと保管方法','rs10-stones','Care Guide','着用後は乾いた柔らかい布で汗や水分を拭き、一本ずつ分けて保管してください。入浴や運動の前には外し、石留めの周りは強くこすらないようにしてください。','all']
];
$('.news').innerHTML=topics.map(([title,k,tag],i)=>`<button data-page="post${i}">${photo(k,'','TOPICS　'+(i+1))}<b>${title}</b><small>${tag}</small></button>`).join('');
$('.ticker').innerHTML=crawl('Ice on Your Terms. -');
$('.paths').innerHTML=[['all','View All Products','すべての商品を見る','rs11-macro'],['size','Size Guide','サイズの選び方','vault-wide-v3']].map(([id,t,ja,k])=>`<button data-page="${id}">${photo(k,'',t)}<b>${t}</b><span>${ja}</span></button>`).join('');
const social=['tennis-round','vault-noir','vault-mobile-v3','vault-steel'];
$('.gallery').innerHTML=Array.from({length:3},(_,n)=>`<div ${n?'aria-hidden="true"':''}>${social.map((k,i)=>`<a href="${$('.social').href}" target="_blank" rel="noopener" ${n?'tabindex="-1"':''} aria-label="ARCLIT Instagram">${photo(k,'','INSTAGRAM　'+(i+1))}</a>`).join('')}</div>`).join('');
$('.legal nav').innerHTML=[['legal-notice','特定商取引法に基づく表示'],['privacy-policy','プライバシーポリシー'],['refund-policy','返品ポリシー'],['shipping-policy','配送ポリシー'],['terms-of-service','利用規約'],['contact','お問い合わせ']].map(([slug,t])=>`<a href="https://arclit.store/${slug==='contact'?'pages':'policies'}/${slug}" target="_blank" rel="noopener">${t}</a>`).join('');

const dlg=$('dialog'), content=$('.content'), tab=$('#toggle'), chooser=$('#chooser');
function menu(open){
 tab.setAttribute('aria-expanded',open);
 chooser.hidden=!open;
 document.body.classList.toggle('menu-on',open);
}
tab.onclick=()=>menu(chooser.hidden);
document.addEventListener('keydown',e=>{
 if(e.target===tab&&e.key==='Tab'&&!e.shiftKey&&!chooser.hidden){
  e.preventDefault();chooser.querySelector('button').focus();
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!chooser.hidden){menu(false);tab.focus()}});
document.addEventListener('focusin',e=>{if(!chooser.hidden&&!e.target.closest('#chooser,#toggle'))menu(false)});
const yen=n=>'¥'+n.toLocaleString('ja-JP');
const bag=new Map();
const pick=id=>pieces.find(p=>p.id===id);
const choicePic=(p,v)=>`<img class="prod ${p.id==='rs12'&&v.label==='シルバー'?'grey':''}" src="${asset(v.pic)}" alt="${p.name} ${v.label}">`;
const grid=ps=>`<div class="grid">${ps.map(p=>`<button data-page="piece-${p.id}">${choicePic(p,p.variants[0])}<b>${p.name}</b>${yen(p.variants[0].price)}${p.id==='tennis'?'〜':''}</button>`).join('')||'該当する商品がありません。'}</div>`;
const go=(id,text)=>`<button data-page="${id}" class="cta">${text} →</button>`;
function render(id){
 let title,view;
 const group=groups.find(x=>x[0]===id);
 if(group){
  title=group[1];
  view=grid(pieces.filter(p=>p.cat===id||id==='all'||(id==='vault'&&p.name.startsWith('Vault'))||(id==='edit'&&['rs01','tennis','rs10'].includes(p.id))));
 }else if(id.startsWith('piece-')){
  const p=pick(id.slice(6));
  title=p.name;
  view=`<div class="detail">${choicePic(p,p.variants[0])}<p>${p.body}</p><p>${p.spec.split('｜').join('<br>')}</p><label>${p.id==='tennis'?'長さ':'カラー'}<select id="options">${p.variants.map((v,i)=>`<option value="${i}">${v.opt}　${yen(v.price)}</option>`).join('')}</select></label>
  <button class="cta" data-pick="${p.id}">カートに入れる</button>${go(p.cat,'一覧に戻る')}</div>`;
 }else if(id==='bag'){
  title='Cart.';
  view=Array.from(bag,([k,count])=>{
   const [pid,i]=k.split(':'),p=pick(pid),v=p.variants[i];
   return `<div class="line">${choicePic(p,v)}<p><b>${p.name}</b><br>${v.opt}　× ${count}<br>${yen(v.price*count)}</p><button data-delete="${k}">削除</button></div>`;
  }).join('')||'<p>カートに商品はありません。</p>';
  view+='<p class="note">デザイン確認用のため、注文や決済はできません。</p>'+go('all','商品一覧に戻る');
 }else if(id==='account'){
  title='Account.';
  view='<p>ARCLITのストアで注文履歴を確認できます。</p><a class="cta" target="_blank" rel="noopener" href="https://arclit.store/account">ストアにログイン →</a>';
 }else if(id==='find'){
  title='Search.';
  view='<input type="search" aria-label="商品検索" placeholder="商品名、カテゴリー、幅で検索"><div id="results">'+grid(pieces)+'</div>';
 }else if(id==='story'){
  title='About.';
  view=photo('vault-steel','','ABOUT')+'<p>'+$('#about p').innerHTML+'</p>'+go('all','すべての商品を見る');
 }else if(id==='size'||id==='articles'){
  title=id==='size'?'Size Guide.':'Topics.';
  view=topics.slice(0,id==='size'?2:4).map(([t,k,c,d],i)=>id==='size'?`<h3>${t}</h3><p>${d}</p>`:go('post'+i,t)).join('');
 }else if(id.startsWith('post')){
  const [t,k,tag,d,to]=topics[+id.slice(4)];title=t;view=photo(k,'',tag)+`<p>${d}</p>`+go(to,'商品を見る')+go('articles','記事一覧');
 }else return;
 $('#panel-title').textContent=title;content.innerHTML=view;
 if(!dlg.open)dlg.showModal();
 dlg.scrollTop=0;
 $('#close').focus({preventScroll:true});
 if(id==='find'){
  const q=$('input');
  q.focus();
  const clean=s=>s.toLowerCase().normalize('NFKC').replaceAll('ミリ','mm').replaceAll('ヴォルト','vault').replaceAll('テニス','tennis').replaceAll('キューバン','cuban').replaceAll('チェーン','chain');
  q.oninput=()=>$('#results').innerHTML=grid(pieces.filter(p=>clean(q.value.trim()).split(/\s+/).every(w=>clean([p.name,p.cat,p.spec,p.cat==='necklaces'?'ネックレス チェーン':'ブレスレット',p.name.includes('Cuban')?'キューバンチェーン':'',...p.variants.map(v=>v.label)].join(' ')).includes(w))));
 }
 if($('#options'))$('#options').onchange=()=>{const p=pick(id.slice(6));$('.detail img').outerHTML=choicePic(p,p.variants[+$('#options').value])};
}
document.addEventListener('click',e=>{
 if(!e.target.closest('#chooser,#toggle')||e.target.closest('.choices button'))menu(false);
 const b=e.target.closest('button');
 if(b?.dataset.page)render(b.dataset.page);
 if(b?.dataset.pick){
  const key=b.dataset.pick+':'+$('#options').value;
  bag.set(key,(bag.get(key)||0)+1);render('bag');
 }
 if(b?.dataset.delete){bag.delete(b.dataset.delete);render('bag')}
 $('.tools [data-page="bag"]').classList.toggle('filled',!!bag.size);
 if(b?.id==='close'||e.target===dlg&&e.clientX<dlg.getBoundingClientRect().left)dlg.close();
});
function sync(){
 const past=$('.slides').getBoundingClientRect().bottom<$('header').offsetHeight;
 $('header').classList.toggle('past',past);
 $('header').classList.toggle('inverse',!wire&&!past);
}
window.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);sync();
