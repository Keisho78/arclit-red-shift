'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const header=$('header'), main=$('main'), dialog=$('dialog'), panel=$('#panel');
const paths={menu:'M2 4H16M2 12H16M2 20H23',search:'M18.5 10a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0M16 16l7 7',bag:'M4 8h16l1 14H3zM8 8V5a4 4 0 0 1 8 0v3',close:'M2 2l20 20M2 22L22 2',mark:'M6 3h12v18l-6-5-6 5z',plus:'M3 12h18M12 3v18',minus:'M3 12h18',down:'M3 8l9 9 9-9',arrow:'M2 12h19m-9-8 9 8-9 8'};
const ic=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
const arrow='<svg aria-hidden="true" viewBox="0 0 15 15" class="arr"><path fill="none" stroke-width="1" d="M0 8h10"/><path stroke="none" d="M8 5l5 3-5 3z"/></svg>';
const media=key=>key==='logo'?'media/logo.png':'media/'+key+'.webp';
const yen=n=>'¥'+n.toLocaleString('ja-JP'), live='https://arclit.store';
const cats={all:['すべてを見る','すべての商品'],new:['新着商品','新着'],bracelets:['ブレスレット','ブレスレット ブレスレッド'],necklaces:['ネックレス','ネックレス チェーン'],pendants:['ペンダント','ペンダント'],rings:['リング','リング 指輪'],earrings:['ピアス','ピアス'],watches:['時計','時計'],eyewear:['アイウェア','メガネ 眼鏡 サングラス']};
const pBy=id=>catalog.find(p=>p.id===id);
const newIds=['rs02','rs15','rs07','watch'];
// Use the same finish for editorial photos, product cards and links.
const featuredKeys=['rs12-0','rs01-0','tennis-0'];
const groups=['rs12','rs01','tennis','rs02','rs11','rs09','rs10','rs18','rs14','rs15','rs22','rs04','watch'];
const sorts=['おすすめ順','価格の安い順','価格の高い順','商品名順'];
const entries=catalog.flatMap(p=>(p.id==='tennis'?[p.v[0]]:p.v).map((v,i)=>({...v,p,i,pics:withCampaign(p,v,i),key:p.id+'-'+i})));
const item=key=>entries.find(e=>e.key===key), variant=id=>catalog.flatMap(p=>p.v).find(v=>v.id===id);
const featured=featuredKeys.map(item);
const initial=id=>entries.find(e=>e.p.id===id);
const rank=e=>{const i=featuredKeys.indexOf(e.key);return i<0?featuredKeys.length:i};
const promoted=rows=>rows.slice().sort((x,y)=>rank(x)-rank(y));
const selection=ids=>ids.map(id=>featured.find(e=>e.p.id===id)||initial(id)).filter(Boolean);
const href=e=>'#product/'+e.key;

const tone=e=>e.label.includes('ローズ')?'Rose Gold':e.label.includes('ゴールド')?'Gold':'Silver';
const title=e=>e.p.name+' '+e.label;
const toneNames={'Silver':'シルバー','Gold':'ゴールド','Rose Gold':'ローズゴールド'};
function withCampaign(p,v,i){
 const shots=v.pics.filter(k=>!/(?:-men|-women|watch[678]|veil6|tennis[3589])$/.test(k));
 if(p.id==='tennis')shots.push('tennis-round');
 if(!i&&p.id==='rs01')shots.push('vault-noir');
 if(!i&&p.id==='rs12')shots.push('wrist-portrait');
 return shots;
}
const sale=(v,from=false)=>yen(v.price)+(from?'〜':'')+(v.was>v.price?`<del>${yen(v.was)}</del>`:'');
function read(key,fallback){try{return JSON.parse(localStorage.getItem('arclit-edition-'+key))??fallback}catch{return fallback}}
function save(key,v){try{localStorage.setItem('arclit-edition-'+key,JSON.stringify(v))}catch{}}
let fav=read('saved',[]).filter(item),bag=read('bag',[]).filter(r=>item(r.key)&&variant(r.id)),seen=read('seen',[]).filter(item);
let compact=read('compact',false),sort=0,filters=[],pending=[],cat='all',active=null,choice=0,timer;
const bagButton=()=>`<button aria-label="カート" data-act="cart"><span class="desk">あなたのカート</span><span class="onlymob">${ic('bag')}</span><span class="count">(${bag.reduce((n,r)=>n+r.qty,0)})</span></button>`;
const brand=`<img src="${media('logo')}" alt="Arclit">`;
const catlinks=Object.entries(cats).map(([k,[label]])=>`<a href="#shop/${k}">${label}</a>`).join('');
const ext=(path,name)=>`<a href="${live+path}" target="_blank" rel="noopener">${name}</a>`;
const contact=ext('/pages/contact','お問い合わせ');
header.innerHTML=`<nav class="left"><button data-act="menu" aria-label="メニュー">${ic('menu')}</button><button data-act="search" aria-label="検索">${ic('search')}</button></nav>
<a href="#home" class="brand" aria-label="ARCLIT ホーム">${brand}</a>
<nav class="right"><button class="desk" data-act="region">JP/JPY</button><button class="desk" data-act="wishlist">ウィッシュリスト</button><span class="desk">${ext('/account','ログイン')}</span>${bagButton()}</nav>`;
function photo(k,alt,cls='',eager=false){
 const grey=k.startsWith('tone-silver-rs13')||['rs12-silver-hero','rs12-silver-macro'].includes(k);
 if(grey)k=k.replace('tone-silver-','').replace('rs12-silver-','rs12-');
 if(/(?:rs0[12]-front|tennis1)$/.test(k))cls+=' chain';
 if(/(?:watch[125]|watch-gold-angle|veil[12]|rs12-hero)$/.test(k))cls+=' blend';
 const worn=['tennis-round','wrist-portrait','vault-noir'].includes(k);
 const full=/(?:rs0[12]-front|tennis1|macro|links|clasp|rs0[4579]-view2|dial|setting|stones|catch|rs05-hero|rs08-hero|detail|temple|veil[345]|watch[34]|tennis[27])$/.test(k);
 return `<img class="${cls} ${grey?'silver':''} ${worn?'worn':full?'fit':'isolated'}" src="${media(k)}" alt="${alt}" loading="${eager?'eager':'lazy'}" decoding="async">`
}
const mark=e=>`<button class="mark" aria-label="${title(e)} お気に入り" aria-pressed="${fav.includes(e.key)}" data-act="fav" data-key="${e.key}">${ic('mark')}</button>`;
function card(e,index=8){
 const {p,pics}=e;
 return `<article class="card"><div class="surface"><a href="${href(e)}" aria-label="${title(e)}">${photo(pics[0],title(e),'primary',index<3)}${pics[1]?photo(pics[1],'','alt'):''}
 </a>${mark(e)}</div>
 <a class="cardtitle" href="${href(e)}"><h3>${p.name}</h3><span class="finish">${e.label}${!e.available?' ・ 売り切れ':newIds.includes(p.id)?' ・ 新着':''}</span><span class="price">${sale(e,p.id==='tennis')}</span></a><div class="cardmeta">${p.id==='tennis'?'18″　20″　22″　24″':p.spec.split('｜').at(-1).slice(0,21)}</div></article>`
}
const grid=rows=>`<div class="grid ${compact?'compact':''}">${rows.map(card).join('')}</div>`;
const rail=(rows,label='')=>rows.length?`<section class="rail ${label?'related':''}">${label?`<h2>${label}</h2>`:''}<div class="track">${rows.map(card).join('')}</div>
<button class="scrollbtn prev" data-act="prev" aria-label="前の商品" hidden>${ic('arrow')}</button><button class="scrollbtn" data-act="next" aria-label="次の商品">${ic('arrow')}</button></section>`:'';
const feature=(key,url,label,alt)=>`<a class="feature" href="#${url}"><img loading="lazy" src="${media(key)}" alt="${alt}"><div class="caption"><span>${label}${arrow}</span></div></a>`;
function catalogRows(){
 return cat==='new'?newIds.flatMap(id=>entries.filter(e=>e.p.id===id)):cat==='all'?[...groups.flatMap(id=>entries.filter(e=>e.p.id===id)),...entries.filter(e=>!groups.includes(e.p.id))]:entries.filter(e=>e.p.cat===cat);
}
function matchFilters(keys){
 const categories=keys.filter(x=>cats[x]),tones=keys.filter(x=>!cats[x]);
 return catalogRows().filter(e=>(!categories.length||categories.includes(e.p.cat))&&(!tones.length||tones.includes(tone(e))));
}
const crumbs=(rows)=>`<nav class="crumbs" aria-label="パンくず"><a href="#shop/all">すべてを見る</a>${rows.map(([txt,link])=>`<span>›</span>${link?`<a href="${link}">${txt}</a>`:`<b>${txt}</b>`}`).join('')}</nav>`;
function list(){
 let rows=promoted(matchFilters(filters));
 if(sort)rows.sort([null,(a,b)=>a.price-b.price,(a,b)=>b.price-a.price,(a,b)=>title(a).localeCompare(title(b))][sort]);
 main.innerHTML=`<section class="listpage"><h1>${cats[cat][0]}</h1><div class="listbar"><button data-act="filter">絞り込み${filters.length?'('+filters.length+')':''} ${ic('plus')}</button>
 <div class="display"><button aria-label="2列" data-act="two" aria-pressed="${!compact}"><i></i></button><button data-act="three" aria-label="3列" aria-pressed="${compact}"><i></i></button></div>
 <button data-act="sort" aria-expanded="false">並べ替え ${ic('plus')}</button></div>
 ${filters.length?`<div class="choices">${filters.map(x=>`<button data-act="clear" data-key="${x}">${cats[x]?.[0]||toneNames[x]} ×</button>`).join('')}</div>`:''}
 ${rows.length?grid(rows):'<div class="empty">該当する商品がありません。<button data-act="reset" class="textlink">絞り込みを解除</button></div>'}</section>${cat==='all'?'':crumbs([[cats[cat][0]]])}`
}
function details(name,body){return `<details><summary>${name}</summary><div class="detailsbody">${body}</div></details>`}
function product(e){
 active=e;const {p,pics}=e;
 choice=p.id==='tennis'?-1:e.i;
 seen=[e.key,...seen.filter(k=>item(k).p!==p)].slice(0,12);save('seen',seen);
 const related=selection(catalog.filter(a=>a.cat===p.cat&&a.id!==p.id).map(a=>a.id));
 const style=selection(['rs12','rs01','tennis','rs11','rs09','rs22','watch','rs04','veil','rs18']).filter(a=>a.p.cat!==p.cat);
 main.innerHTML=`<section class="pdp"><div class="gallery"><div class="pictures">${pics.map((k,i)=>`<figure class="surface" data-act="zoom" data-key="${k}" tabindex="0" role="button" aria-label="写真を拡大 ${i+1}">${photo(k,title(e)+' '+(i+1),'',i<2)}</figure>`).join('')}</div><i class="indicator" style="width:${100/pics.length}%"></i></div>
 <div class="info"><h1>${p.name}</h1><div class="spec">${e.label}　${p.spec.split('｜').filter((x,i)=>i===0||/長さ|サイズ|インチ|番/.test(x)).join('　')}</div><p class="description">${p.body}</p>
 <div class="dealspace"><div class="deal"></div></div><div class="fine">${p.id==='rs12'?'ホームの写真のボックスは付属しません。<br>':''}税込・国内送料無料（沖縄・一部離島を除く）<br>入金確認から約7〜14日でお届け</div>
 <div class="links">${details('詳細一覧',p.spec.split('｜').join('\n')+'\n'+guide.finish)}
 ${p.id==='tennis'?details('セット割引','2本で10%、3本で20%、4本以上で25%OFF。異なる長さの組み合わせも、カートで合算します。'):''}
 ${details('サイズガイド',guide[p.cat]+'\n<a href="#guide/size">サイズの測り方</a>')}
 ${details('配送とお支払い',guide.fee+'\n'+guide.shipping_text+'\n'+guide.payment_text+'\n'+guide.bank_text)}
 ${details('返品・交換',guide.return_text+' '+contact)}${details('お手入れ','使用後は乾いた柔らかい布で、汗や水分をやさしく拭き取ってください。<a href="#guide/care">詳しく見る</a>')}</div></div></section>
 ${rail(style,'一緒に合わせるアイテム')}${rail(related,'おすすめの商品')}${seen.length>1?rail(seen.slice(1).map(item),'最近閲覧した商品'):''}${crumbs([[cats[p.cat][0],'#shop/'+p.cat],[title(e)]])}`;
 purchase();
 const slider=$('.pictures');slider.onscroll=()=>{if(!slider.isConnected)return;$('.indicator').style.transform='translateX('+slider.scrollLeft/slider.clientWidth*100+'%)'}
}
function purchase(){
 const e=active,p=e.p,v=p.v[choice]||p.v[0],size=p.id==='tennis';
 $('.deal').innerHTML=`<span class="dockname">${p.name}${p.v.length===1?'　'+v.label:''}</span>${p.v.length>1?`<button class="choose" data-act="options" aria-expanded="false">${size?(choice<0?'サイズを選択':v.opt):'カラー　'+v.label} ${ic('down')}</button><div class="optlist" hidden>${p.v.map((x,i)=>`<button data-act="pick" data-key="${i}" aria-pressed="${choice===i}" ${x.available?'':'disabled'}>${x.opt}<span>${yen(x.price)} ${x.available?(i===choice?'✓':''):'売り切れ'}</span></button>`).join('')}</div>`:''}
 <div class="buyline"><button data-act="add" class="buy" ${v.available?'':'disabled'} style="${choice<0?'background:#666;border-color:#666':''}"><span>${sale(v,choice<0)}</span>${choice<0?'サイズを選ぶ':v.available?'カートに入れる':'売り切れ'}</button>${mark(e)}</div>`
}

function show(title,html,type=''){
 dialog.className=type;dialog.setAttribute('aria-label',title||'メニュー');
 panel.innerHTML=`<div class="bar"><button data-act="close" aria-label="閉じる">${ic('close')}</button><h3>${title}</h3>${type==='zoom'?'':`<nav>${bagButton()}</nav>`}</div>${type==='zoom'?html:`<div class="inner">${html}</div>`}`;
 if(['menu','search'].includes(type)){
   panel.querySelector('.bar h3').outerHTML=type==='menu'?'<button class="menusearch" data-act="search" aria-label="検索">'+ic('search')+'</button>':'';
   if(type==='menu')panel.querySelector('.bar nav').innerHTML=header.querySelector('.right').innerHTML
 }
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
const searchline=`<div class="searchline"><input type="search" aria-label="商品検索" id="query" autocomplete="off" placeholder="何をお探しですか？"><button data-act="focus" aria-label="検索">${ic('search')}</button></div>`;
const menu=`<div class="menu-shop"><button class="menurow" data-act="sub" aria-expanded="true">ショップ ${ic('minus')}</button><div class="menulinks">${catlinks}<a href="#guide/size">サイズガイド</a><a href="#guide/care">ジュエリーのお手入れ</a><a href="#guide/shipping">配送とお支払い</a></div></div><div class="menu-links">
<a class="menurow" href="#looks">ルックブック</a><button class="menurow" data-act="sub" aria-expanded="false">カスタマーサービス ${ic('plus')}</button><div class="menulinks" hidden>
<a href="#guide/shipping">お支払いと配送</a><a href="#guide/size">サイズガイド</a><a href="#guide/care">お手入れ</a>${contact}</div>
<a class="menurow" href="#wishlist">ウィッシュリスト</a><div class="menulinks">${ext('/account','ログイン')}<button data-act="region">JP/JPY</button></div></div><a class="menu-logo" href="#home">${brand}</a>`;
function search(){
 const norm=t=>t.normalize('NFKC').toLowerCase().replace(/ミリ(?:メートル)?/g,'mm').replace(/(\d+)\s+mm/g,'$1mm').replace(/ヴォルト|ボルト|ヴァルト/g,'vault').replace(/ブレスレッド/g,'ブレスレット').replace(/ゴールド|金色/g,'gold').replace(/シルバー|銀色/g,'silver');
 const q=norm($('#query').value.trim());
 const match=entries.filter(e=>q.split(/\s+/).every(w=>norm([e.p.cat,...cats[e.p.cat],e.p.name,e.label,e.p.jp,tone(e),e.p.spec,...(e.p.id==='tennis'?e.p.v.map(x=>x.opt):[]),e.p.id==='tennis'?'テニスチェーン':e.p.id==='rs01'||e.p.id==='rs02'?'キューバンチェーン':''].join(' ')).includes(w)));
 $('#results').classList.toggle('menubody',!q&&dialog.className==='menu');
 $('#results').innerHTML=q?(match.length?grid(promoted(match)):'<p>商品が見つかりませんでした。</p>'):dialog.className==='menu'?menu:`${seen.length?'<h2>最近閲覧した商品</h2>'+grid(seen.slice(0,4).map(item)):''}<h2>人気の商品</h2>${grid(selection(groups.slice(0,6)))}`;
}
function option(k,label,act,selected){return `<button class="choice" data-act="${act}" data-key="${k}" aria-pressed="${selected}">${label}<span></span></button>`}
function countPending(){
 const n=matchFilters(pending).length;
 const btn=$('[data-act=apply]');btn.textContent=n?n+'件の商品を表示':'該当する商品がありません';btn.disabled=!n;
}
function filterPanel(){
 pending=filters.slice();
 const rows=catalogRows(), choices=(key,txt)=>option(key,txt,'toggle',pending.includes(key));
 const cs=Object.keys(cats).slice(2).filter(k=>rows.some(e=>e.p.cat===k));
 show('',`<div class="facets"><section><small>カテゴリー</small><div><h3>${cats[cat][0]} <sup>(${rows.length})</sup></h3>
 ${cs.length>1?cs.map(k=>choices(k,cats[k][0])).join(''):''}</div></section>
 <section><small>カラー</small><div>${['Silver','Gold','Rose Gold'].filter(c=>rows.some(e=>tone(e)===c)).map(k=>choices(k,toneNames[k])).join('')}</div></section></div>
 <div class="bottom"><button class="textlink" data-act="reset">すべて解除</button><button class="blackbtn" data-act="apply">商品を表示</button></div>`,'filters');
 dialog.setAttribute('aria-label','絞り込み');countPending()
}
function sortPanel(){
 const trigger=$('[data-act=sort]');
 if(trigger.getBoundingClientRect().top<48)trigger.scrollIntoView({block:'center'});
 const y=Math.max(0,Math.min($('.listbar').getBoundingClientRect().bottom+4,innerHeight-240));
 show('並べ替え',sorts.map((s,i)=>option(i,s,'sortby',sort===i)).join(''),'sorting');
 dialog.setAttribute('aria-label','並べ替え');
 dialog.style.setProperty('--sort-top',y+'px');
 trigger.setAttribute('aria-expanded','true');trigger.innerHTML='並べ替え '+ic('minus');
}
dialog.addEventListener('close',()=>{const btn=$('[data-act=sort]');if(btn){btn.setAttribute('aria-expanded','false');btn.innerHTML='並べ替え '+ic('plus')}});
const empty=txt=>`<div class="empty"><p>${txt}</p><a class="blackbtn" href="#shop/all">すべての商品を見る</a></div>`;
function saved(){return fav.length?grid(fav.map(item)):empty('ウィッシュリストは空です。')}
function cart(){
 save('bag',bag);$$('.count').forEach(n=>n.textContent='('+bag.reduce((s,r)=>s+r.qty,0)+')');
 const n=bag.reduce((s,r)=>s+(item(r.key).p.id==='tennis'?r.qty:0),0);
 const discount=[0,0,.10,.2,.25][Math.min(4,n)];
 const subtotal=bag.reduce((sum,r)=>sum+variant(r.id).price*r.qty,0);
 let total=0;
 const rows=bag.map((r,i)=>{
 const e=item(r.key),v=variant(r.id);const cost=Math.round(v.price*r.qty*(e.p.id==='tennis'?1-discount:1));total+=cost;
 return `<div class="bagitem"><a class="surface" href="${href(e)}">${photo(e.pics[0],e.p.name)}</a><div><div class="between"><a href="${href(e)}"><h3>${e.p.name}</h3></a>${yen(cost)}</div><p>${e.p.id==='tennis'?e.label+'　':''}${v.opt}</p><div class="between"><div class="qty"><button aria-label="数量を減らす" data-act="dec" data-key="${i}">−</button><b>${r.qty}</b><button aria-label="数量を増やす" data-act="inc" data-key="${i}">＋</button></div><button class="textlink" data-key="${i}" data-act="remove">削除</button></div></div></div>`
 }).join('');
 const link=live+'/cart/'+bag.map(r=>r.id+':'+r.qty).join(',');
 show('カート',!bag.length?'<div class="emptybag"><h3>カートは空です。</h3>'+feature('bracelet-tailored','product/rs12-0','Vault Bracelet 20mm','ゴールドのブレスレットを見る')+'</div>' :rows+`<div class="bottom">${discount?'<div class="between reduction">テニスチェーン セット割 '+Math.round(discount*100)+'%<span>−'+yen(subtotal-total)+'</span></div>':''}<div class="between">小計（税込）<span>${yen(total)}</span></div><a class="blackbtn" href="${link}" target="_blank" rel="noopener">チェックアウトへ進む</a><p class="fine">購入手続きは公開中のARCLITで開きます。最新価格と送料は移動先でご確認ください。<br>${guide.fee}</p><button class="textlink" data-act="close" style="margin:20px 0">買い物を続ける</button></div>`,'right bagpanel')
}
function guides(k){
 let h=k==='size'?'サイズガイド':k==='care'?'ジュエリーのお手入れ':'ショッピングガイド';
 let rows=k==='size'?Object.keys(cats).slice(2).map(c=>[cats[c][0],guide[c]]):k==='care'?[['着用時','水や汗、香水、整髪料が付くと変色や劣化につながります。入浴や運動、就寝の前には外してください。'],['お手入れ','乾いた柔らかい布でやさしく拭いてください。研磨剤の使用や石留め部分の強い摩擦は避けてください。'],['保管方法','ほかのアクセサリーと擦れないように個別に分け、直射日光や湿気を避けて保管してください。']]:[['配送',guide.fee+'。'+guide.shipping_text+guide.island],['お支払い',guide.payment_text+guide.bank_text],['返品・交換',guide.return_text]];
 return `<article class="article"><h1>${h}</h1>${rows.map(([t,x])=>`<h2>${t}</h2><p>${x}</p>`).join('')}<div class="textlink">${contact}</div></article>`
}
function looks(){
 const shots=[['vault-noir','rs01-0'],['tennis-round','tennis-0'],['bracelet-tailored','rs12-0'],['vault-mobile-v3','rs12-0']];
 const portraits=shots.map(([k,key])=>{
  const e=item(key);
  return `<div class="portrait"><a href="${href(e)}"><img loading="lazy" src="${media(k)}" alt="${title(e)}の着用イメージ"><div class="between">${title(e)} ${arrow}</div></a></div>`;
 }).join('');
 return `<section class="looks"><h1>ルックブック</h1><div class="portraits">${portraits}</div></section>${rail(selection(groups),'コレクションを見る')}`
}
function toast(txt){const n=$('#notify');n.textContent=txt;n.className='on';clearTimeout(timer);timer=setTimeout(()=>n.className='',1600)}
function toggleOpt(){
 const el=$('.optlist'),trigger=$('.choose');
 if(!el)return;
 el.hidden=!el.hidden;trigger.setAttribute('aria-expanded',!el.hidden);
 if(el.hidden)return;
 const r=trigger.getBoundingClientRect();
 const freeAbove=r.top-header.getBoundingClientRect().bottom-6;
 const freeBelow=innerHeight-$('.deal').getBoundingClientRect().bottom-12;
 const below=!$('.deal.docked')&&freeAbove<Math.min(206,el.scrollHeight+2)&&freeBelow>freeAbove;
 el.classList.toggle('below',below);
 el.style.maxHeight=Math.max(48,below?freeBelow:freeAbove)+'px';
}
document.addEventListener('click',ev=>{
 const a=ev.target.closest('a');
 if($('.optlist:not([hidden])')&&!ev.target.closest('.deal'))toggleOpt();
 if(a){if(a.getAttribute('href')?.startsWith('#')){dialog.close();if(a.hash==='#main'){ev.preventDefault();main.focus();return}if(a.hash===location.hash){ev.preventDefault();window.scrollTo(0,0)}}return}
 const b=ev.target.closest('[data-act]'),act=b?.dataset.act,key=b?.dataset.key;

 if(ev.target===dialog&& (ev.clientX<dialog.getBoundingClientRect().left||ev.clientX>dialog.getBoundingClientRect().right||ev.clientY>dialog.getBoundingClientRect().bottom||ev.clientY<dialog.getBoundingClientRect().top))dialog.close();
 if(!act)return;
 switch(act){
 case 'dismiss':$('#news').hidden=true;setNotice();sync();break;
 case 'menu':case 'search':show('',searchline+'<div id="results"></div>',act);search();$('#query').oninput=search;if(act==='search')$('#query').focus();break;
 case 'focus':$('#query').focus();break;
 case 'sub':{const x=b.nextElementSibling;x.hidden=!x.hidden;b.setAttribute('aria-expanded',!x.hidden);b.querySelector('svg').outerHTML=ic(x.hidden?'plus':'minus');break}
 case 'region':show('日本 / JPY','<h2>日本</h2><p>日本語　日本円（¥）</p><br><a class="textlink" href="#guide/shipping">配送地域・送料について</a>','right');break;
 case 'close':dialog.close();break;
 case 'next':case 'prev':{const tr=b.parentElement.querySelector('.track');tr.scrollBy({left:(act==='next'?1:-1)*tr.clientWidth*.8,behavior:'smooth'});break}
 case 'two':case 'three':compact=act==='three';save('compact',compact);list();break;
 case 'filter':filterPanel();break;
 case 'toggle':pending=pending.includes(key)?pending.filter(x=>x!==key):pending.concat(key);b.setAttribute('aria-pressed',pending.includes(key));countPending();break;
 case 'apply':filters=pending;dialog.close();list();break;
 case 'clear':filters=filters.filter(x=>x!==key);list();break;
 case 'reset':filters=[];dialog.close();list();break;
 case 'sort':sortPanel();break;
 case 'sortby':sort=+key;dialog.close();list();break;
 case 'zoom':show('商品画像の拡大',`<div class="zoomstage" data-act="magnify" tabindex="0" role="button" aria-label="写真の拡大・縮小">${photo(key,active.p.name,'',true)}</div>`,'zoom');break;
 case 'magnify':{
  const img=b.querySelector('img'),rect=img.getBoundingClientRect();
  const x=ev.detail?(ev.clientX-rect.left)/rect.width:.5,y=ev.detail?(ev.clientY-rect.top)/rect.height:.5;
  const large=b.classList.toggle('magnified');
  if(large){b.scrollLeft=x*img.offsetWidth-b.clientWidth/2;b.scrollTop=y*img.offsetHeight-b.clientHeight/2}
  break}
 case 'options':toggleOpt();break;
 case 'pick':if(active.p.id==='tennis'){choice=+key;purchase()}else if(active.i===+key)toggleOpt();else {
 const dest=active.p.id+'-'+key, y=scrollY, fixed=!!$('.docked');
 const old=$('.pictures');
 const idx=innerWidth<=760?Math.round(old.scrollLeft/old.clientWidth):Math.max(0,Math.floor((y+innerHeight/2-$('.gallery').offsetTop)/old.firstElementChild.offsetHeight));
 const oldShot=active.pics[idx];
 history.replaceState(history.state,'','#product/'+dest);
 product(item(dest));document.title=title(active)+' — ARCLIT';
 const strip=$('.pictures');
 const equivalent=k=>k.replace(/^(tone-(silver|gold)-)/,'').replace(/-(silver|gold|rose)-/,'-');
 let frame=active.pics.findIndex(k=>equivalent(k)===equivalent(oldShot||''));
 // Some finishes have fewer views. Match the actual shot before falling back to the front.
 if(frame<0){
   const alternate={watch1:'watch2',watch5:'watch-gold-angle',watch3:'watch-gold-dial','watch-silver-setting':'watch4',veil1:'veil2'};
   const counterpart=alternate[oldShot]||Object.keys(alternate).find(k=>alternate[k]===oldShot);
   frame=active.pics.indexOf(counterpart);
   if(frame<0)frame=active.p.id==='rs27'&&idx===3?3:0;
 }
 if(fixed)frame=0;
 if(innerWidth<=760){
  strip.scrollLeft=strip.clientWidth*frame;
  scrollTo(0,fixed?0:Math.min(y,$('.gallery').offsetTop));
 }else scrollTo(0,fixed||!frame?0:strip.children[frame].offsetTop+$('.gallery').offsetTop-48);
 sync();
 $$('.track').forEach(tr=>{buttons(tr);tr.onscroll=()=>buttons(tr)});
 }break;
 case 'add':{
 if(choice<0){toggleOpt();break}
 const v=active.p.v[choice];if(!v.available)return;const r=bag.find(x=>x.id===v.id);if(r)r.qty++;else bag.push({key:active.key,id:v.id,qty:1});cart();break}
 case 'cart':cart();break;
 case 'dec':case 'inc':bag[key].qty+=act==='dec'?-1:1;bag=bag.filter(r=>r.qty>0);cart();break;
 case 'remove':bag.splice(+key,1);cart();break;
 case 'wishlist':show('ウィッシュリスト',saved(),'right');break;
 case 'fav':{
 fav=fav.includes(key)?fav.filter(x=>x!==key):[key,...fav];save('saved',fav);
 $$('.mark').forEach(m=>m.setAttribute('aria-pressed',fav.includes(m.dataset.key)));
 if(location.hash==='#wishlist')$('#saved').innerHTML=saved();
 if(dialog.open&&dialog.getAttribute('aria-label')==='ウィッシュリスト')show('ウィッシュリスト',saved(),'right');
 if(!dialog.open)toast(fav.includes(key)?'ウィッシュリストに追加しました':'ウィッシュリストから削除しました');break}
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.optlist:not([hidden])')){toggleOpt();$('.choose').focus({preventScroll:true})}if(['Enter',' '].includes(e.key)&&e.target.matches('figure[data-act],.zoomstage')){e.preventDefault();e.target.click()}});
function sync(){
 const onPhoto=$$('[data-editorial]').some(el=>{
  const r=el.getBoundingClientRect();return r.top<24&&r.bottom>24
 });
 header.classList.toggle('reverse',onPhoto);
 if(!active)return;
 const slot=$('.dealspace'),deal=$('.deal');
 const dock=slot.getBoundingClientRect().bottom<=48 && $('footer').getBoundingClientRect().top>=innerHeight-5;
 if(deal.classList.contains('docked')!==dock){
   deal.classList.toggle('docked',dock);
   if($('.optlist:not([hidden])'))toggleOpt();
 }
}
function buttons(tr){tr.parentElement.querySelector('.prev').hidden=tr.scrollLeft<2;tr.parentElement.querySelector('[data-act=next]').hidden=tr.clientWidth+tr.scrollLeft>=tr.scrollWidth-2}
const pos=new Map();
let pageKey=0;
function currentKey(){
 if(!history.state?.editionId)history.replaceState({editionId:crypto.randomUUID?.()||Date.now()+'-'+Math.random()},'');
 return history.state.editionId;
}
function setNotice(){document.documentElement.style.setProperty('--notice',$('#news').offsetHeight+'px')}
new ResizeObserver(setNotice).observe($('#news'));
function route(){
 setNotice();
 dialog.close();active=null;
 const hash=location.hash||'#home';let [k,id]=hash.slice(1).split('/');
 if(pageKey)pos.set(pageKey,{y:scrollY,x:$$('.track').map(t=>t.scrollLeft),sort,filters:filters.slice(),slide:$('.pictures')?.scrollLeft,size:choice});
 pageKey=currentKey();
 const back=pos.get(pageKey);
 if(pos.size>64)pos.delete(pos.keys().next().value);

 header.className='';
 if(k==='shop'){cat=Object.hasOwn(cats,id)?id:'all';sort=back?.sort||0;filters=back?.filters||[];list()}
 else if(k==='product'&&item(id)){product(item(id));if(back){if(active.p.id==='tennis'&&back.size>=0){choice=back.size;purchase()}$('.pictures').scrollLeft=back.slide||0}}
 else if(k==='looks')main.innerHTML=looks();
 else if(k==='guide')main.innerHTML=guides(id);
 else if(k==='wishlist')main.innerHTML=`<section class="listpage"><h1>ウィッシュリスト</h1><div id="saved" style="margin-top:36px">${saved()}</div></section>`;
 else main.innerHTML=renderCollectionHome();
 document.title=main.querySelector('[data-editorial]')?'ARCLIT — Jewellery':(main.querySelector('h1')?.innerText||'Jewellery')+' — ARCLIT';
 main.focus({preventScroll:true});window.scrollTo(0,back?.y||0);
 $$('.track').forEach((tr,i)=>{if(back)tr.scrollLeft=back.x[i]||0;buttons(tr);tr.onscroll=()=>buttons(tr)});
 sync()
}
history.scrollRestoration='manual';
window.addEventListener('hashchange',route);window.addEventListener('scroll',sync,{passive:true});
window.addEventListener('resize',()=>{sync();$$('.track').forEach(buttons)});
