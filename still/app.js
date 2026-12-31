'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const header=$('header'), main=$('main'), dialog=$('dialog'), panel=$('#panel');
const paths={menu:'M2 4H16M2 12H16M2 20H23',search:'M18.5 10a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0M16 16l7 7',bag:'M4 8h16l1 14H3zM8 8V5a4 4 0 0 1 8 0v3',close:'M2 2l20 20M2 22L22 2',mark:'M6 3h12v18l-6-5-6 5z',plus:'M3 12h18M12 3v18',minus:'M3 12h18',down:'M3 8l9 9 9-9',arrow:'M2 12h19m-9-8 9 8-9 8'};
const ic=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
const arrow='<svg aria-hidden="true" viewBox="0 0 18 10" class="arr"><path d="M1 5h11M11 2l6 3-6 3z"/></svg>';
const media=key=>key==='logo'?'media/logo.png':'media/'+key+'.webp';
const yen=n=>'¥'+n.toLocaleString('ja-JP'), live='https://arclit.store';
const cats={all:['Shop All','すべての商品'],new:['New Arrivals','新着'],bracelets:['Bracelets','ブレスレット ブレスレッド'],necklaces:['Necklaces','ネックレス チェーン'],pendants:['Pendants','ペンダント'],rings:['Rings','リング 指輪'],earrings:['Earrings','ピアス'],watches:['Watches','時計'],eyewear:['Eyewear','メガネ 眼鏡 サングラス']};
const pBy=id=>catalog.find(p=>p.id===id);
const newIds=['rs02','rs15','rs07','watch'];
// Keep featured finishes aligned with the active ads.
const featuredKeys=['rs12-0','rs01-1','tennis-0'];
const groups=['rs12','rs01','tennis','rs02','rs11','rs09','rs10','rs18','rs14','rs15','rs22','rs04','watch'];
const sorts=['おすすめ順','価格の安い順','価格の高い順','商品名順'];
const entries=catalog.flatMap(p=>(p.id==='tennis'?[p.v[0]]:p.v).map((v,i)=>({...v,p,i,key:p.id+'-'+i})));
const item=key=>entries.find(e=>e.key===key), variant=id=>catalog.flatMap(p=>p.v).find(v=>v.id===id);
const featured=featuredKeys.map(item);
const initial=id=>entries.find(e=>e.p.id===id);
const rank=e=>{const i=featuredKeys.indexOf(e.key);return i<0?featuredKeys.length:i};
const promoted=rows=>rows.slice().sort((x,y)=>rank(x)-rank(y));
const selection=ids=>ids.map(id=>featured.find(e=>e.p.id===id)||initial(id)).filter(Boolean);
const href=e=>'#product/'+e.key;
const ordered=ids=>ids.map(initial).filter(Boolean);
const tone=e=>e.label.includes('ローズ')?'Rose Gold':e.label.includes('ゴールド')?'Gold':'Silver';
const title=e=>e.p.name+(tone(e)==='Silver'?'':' '+tone(e));
const sale=(v,from=false)=>yen(v.price)+(from?'〜':'')+(v.was>v.price?`<del>${yen(v.was)}</del>`:'');
function read(key,fallback){try{return JSON.parse(localStorage.getItem('arclit-preview-'+key))??fallback}catch{return fallback}}
function save(key,v){try{localStorage.setItem('arclit-preview-'+key,JSON.stringify(v))}catch{}}
let fav=read('saved',[]).filter(item),bag=read('bag',[]).filter(r=>item(r.key)&&variant(r.id)),seen=read('seen',[]).filter(item);
let compact=read('compact',false),sort=0,filters=[],pending=[],cat='all',previous='',active=null,choice=0,timer;
const bagButton=()=>`<button aria-label="ショッピングバッグ" data-act="cart"><span class="desk">Your Cart</span><span class="onlymob">${ic('bag')}</span><span class="count">(${bag.reduce((n,r)=>n+r.qty,0)})</span></button>`;
const brand=`<img src="${media('logo')}" alt="Arclit">`;
const catlinks=Object.entries(cats).map(([k,[label]])=>`<a href="#shop/${k}">${label}</a>`).join('');
const ext=(path,name)=>`<a href="${live+path}" target="_blank" rel="noopener">${name}</a>`;
const contact=ext('/pages/contact','お問い合わせ');
header.innerHTML=`<nav class="left"><button data-act="menu" aria-label="メニュー">${ic('menu')}</button><button data-act="search" aria-label="検索">${ic('search')}</button></nav>
<a href="#home" class="brand" aria-label="ARCLIT ホーム">${brand}</a>
<nav class="right"><button class="desk" data-act="region">JP/JPY</button><button class="desk" data-act="wishlist">Wishlist</button><span class="desk">${ext('/account','Log in')}</span>${bagButton()}</nav>`;
$('footer').innerHTML=`<div class="follow"><h2>New pieces and styling from Arclit.<br>Follow us on Instagram.</h2><a href="https://www.instagram.com/arclit.jp/" target="_blank" rel="noopener"><span>@arclit.jp</span><b>Instagram ${arrow}</b></a></div>
<div class="footlinks"><section><b>Shop</b>${catlinks}</section>
<section><b>Customer Service</b>${contact}${ext('/policies/shipping-policy','配送について')}${ext('/policies/refund-policy','返品・返金')}${ext('/policies/legal-notice','特定商取引法に基づく表記')}</section>
<section><b>Guides</b><a href="#guide/size">サイズガイド</a><a href="#guide/care">お手入れ方法</a><a href="#guide/shipping">お支払いと配送</a></section>
<section><b>Arclit</b><a href="#looks">Lookbook</a><a href="#wishlist">Wishlist</a><a href="https://www.instagram.com/arclit.jp/" target="_blank" rel="noopener">Instagram</a></section></div>
<a href="#home" class="footlogo" aria-label="ページ上部へ">${brand}</a><div class="legal">© ARCLIT ${ext('/policies/terms-of-service','Terms & Conditions')} ${ext('/policies/privacy-policy','Privacy Policy')}</div>`;
function photo(k,alt,cls='',eager=false){
 const grey=k.startsWith('tone-silver-rs13')||['rs12-silver-hero','rs12-silver-macro'].includes(k);
 if(grey)k=k.replace('tone-silver-','').replace('rs12-silver-','rs12-');
 if(/(?:rs0[12]-front|tennis1)$/.test(k))cls+=' chain';
 if(/(?:watch[12]|veil1)$/.test(k))cls+=' blend';
 const worn=/(?:men|women|watch[678]|veil6|tennis[3589])$/.test(k);
 const full=/(?:rs0[12]-front|tennis1|macro|links|clasp|rs0[457]-view2|dial|setting|stones|catch|rs05-hero|rs08-hero|detail|temple|veil[345]|watch[34]|tennis[27])$/.test(k);
 return `<img class="${cls} ${grey?'silver':''} ${worn?'worn':full?'fit':'isolated'}" src="${media(k)}" alt="${alt}" loading="${eager?'eager':'lazy'}" decoding="async">`
}
const mark=e=>`<button class="mark" aria-label="${title(e)} お気に入り" aria-pressed="${fav.includes(e.key)}" data-act="fav" data-key="${e.key}">${ic('mark')}</button>`;
function card(e,index=8){
 const {p,pics}=e;
 return `<article class="card"><div class="surface"><a href="${href(e)}" aria-label="${title(e)}">${photo(pics[0],title(e),'primary',index<6)}${pics[1]?photo(pics[1],'','alt'):''}
 ${!e.available?'<small>Sold out</small>':newIds.includes(p.id)?'<small>New</small>':''}</a>${mark(e)}</div>
 <a class="cardtitle" href="${href(e)}"><h3>${title(e)}</h3><span class="price">${sale(e,p.id==='tennis')}</span></a><div class="cardmeta">${p.id==='tennis'?'18″　20″　22″　24″':e.label+'　'+p.spec.split('｜').at(-1).slice(0,21)}</div></article>`
}
const grid=rows=>`<div class="grid ${compact?'compact':''}">${rows.map(card).join('')}</div>`;
const rail=(rows,label='')=>rows.length?`<section class="rail ${label?'related':''}">${label?`<h2>${label}</h2>`:''}<div class="track">${rows.map(card).join('')}</div>
<button class="scrollbtn prev" data-act="prev" aria-label="前の商品" hidden>${ic('arrow')}</button><button class="scrollbtn" data-act="next" aria-label="次の商品">${ic('arrow')}</button></section>`:'';
const feature=(key,url,label,alt)=>`<a class="feature" href="#${url}"><img loading="lazy" src="${media(key)}" alt="${alt}"><div class="caption"><span>${label}${arrow}</span></div></a>`;
function home(){
 const order=[...groups,'rs06','veil','rs27'];
 const all=selection([...order,...catalog.filter(p=>!order.includes(p.id)).map(p=>p.id)]);
 const [bracelet,cuban,tennis]=featured;
 const still=document.documentElement.dataset.layout==='still';
 const lead=still?'steel':'tailored';
 const campaignTile=(prod,key,description)=>`<a class="feature" href="${href(prod)}"><div class="frame"><img loading="lazy" src="${media(key)}" alt="${description}"></div><div class="caption"><span>${prod.p.name} ${arrow}</span></div></a>`;
 return `<a href="${href(bracelet)}" class="feature hero"><div class="hero-art"><img fetchpriority="high" src="${media('bracelet-'+lead)}" alt="Vault Bracelet 20mm ゴールド"><picture class="second-view"><source media="(min-width:761px)" srcset="${media('bracelet-'+(still?'tailored':'steel'))}"><img src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" alt=""></picture></div>
 <div class="caption"><h1>Vault Bracelet 20mm</h1><span>商品を見る ${arrow}</span></div></a>
 <section class="pair campaign" aria-label="おすすめのネックレス">${campaignTile(cuban,'cuban-atelier','Vault Cuban 20mm ゴールド')+campaignTile(tennis,'tennis-atelier','Tennis Chain 4mm シルバー')}</section>
 ${rail(all)}<section class="pair collection-pair"><a class="feature vault-box" href="${href(bracelet)}"><img loading="lazy" src="${media('vault-box')}" alt="黒いケースに収めたVault Bracelet 20mm ゴールド。箱は撮影イメージです"><div class="caption"><span>Vault Bracelet ${arrow}</span></div></a>${feature('photo4','shop/necklaces','Shop Necklaces','シルバーのキューバンチェーン')}</section>
 <a href="#looks" class="feature story"><img src="${media('rs-campaign-red')}" alt="赤髪の二人のジュエリースタイリング" loading="lazy"><h2>Arclit Lookbook</h2><div class="caption"><p>長さと太さで変わる、チェーンの重ね方。</p><span>View Lookbook ${arrow}</span></div></a>`
}
function catalogRows(){
 return cat==='new'?newIds.flatMap(id=>entries.filter(e=>e.p.id===id)):cat==='all'?[...groups.flatMap(id=>entries.filter(e=>e.p.id===id)),...entries.filter(e=>!groups.includes(e.p.id))]:entries.filter(e=>e.p.cat===cat);
}
function matchFilters(keys){
 const categories=keys.filter(x=>cats[x]),tones=keys.filter(x=>!cats[x]);
 return catalogRows().filter(e=>(!categories.length||categories.includes(e.p.cat))&&(!tones.length||tones.includes(tone(e))));
}
const crumbs=(rows)=>`<nav class="crumbs" aria-label="パンくず"><a href="#shop/all">Shop All</a>${rows.map(([txt,link])=>`<span>›</span>${link?`<a href="${link}">${txt}</a>`:`<b>${txt}</b>`}`).join('')}</nav>`;
function list(){
 let rows=promoted(matchFilters(filters));
 if(sort)rows.sort([null,(a,b)=>a.price-b.price,(a,b)=>b.price-a.price,(a,b)=>title(a).localeCompare(title(b))][sort]);
 main.innerHTML=`<section class="listpage"><h1>${cats[cat][0]}</h1><div class="listbar"><button data-act="filter">FILTER ${filters.length?'('+filters.length+')':''} ${ic('plus')}</button>
 <div class="display"><button aria-label="2列" data-act="two" aria-pressed="${!compact}"><i></i></button><button data-act="three" aria-label="3列" aria-pressed="${compact}"><i></i></button></div>
 <button data-act="sort" aria-expanded="false">SORTING ${ic('plus')}</button></div>
 ${filters.length?`<div class="choices">${filters.map(x=>`<button data-act="clear" data-key="${x}">${cats[x]?.[0]||x} ×</button>`).join('')}</div>`:''}
 ${rows.length?grid(rows):'<div class="empty">該当する商品がありません。<button data-act="reset" class="textlink">絞り込みを解除</button></div>'}</section>${cat==='all'?'':crumbs([[cats[cat][0]]])}`
}
function details(name,body){return `<details><summary>${name}</summary><div class="detailsbody">${body}</div></details>`}
function presentation(){
 return `<section class="presentation"><h2>Jewellery Box</h2><div><p>黒のボックスに、銀のロゴ。ゴールドのリンクが引き立つよう、内側も黒で揃えました。<br>写真は制作中のイメージです。現在のお届けには、この箱は付属しません。</p>
 <figure><img src="${media('vault-box')}" alt="黒いケースに入ったVault Bracelet" loading="lazy"></figure><figure><img src="${media('box-signature')}" alt="ケースの箔押しロゴのイメージ" loading="lazy"></figure></div>
 <a class="action" href="#guide/shipping">お届けについて ${arrow}</a></section>`
}
function product(e){
 active=e;const {p,pics}=e;
 choice=p.id==='tennis'?-1:e.i;
 seen=[e.key,...seen.filter(k=>k!==e.key)].slice(0,12);save('seen',seen);
 const related=promoted(entries.filter(a=>a.p.cat===p.cat&&a.p.id!==p.id));
 const style=selection(['rs12','rs01','tennis','rs11','rs09','rs22','watch','rs04','veil','rs18']).filter(a=>a.p.cat!==p.cat);
 main.innerHTML=`<section class="pdp"><div class="gallery"><div class="pictures">${pics.map((k,i)=>`<figure class="surface" data-act="zoom" data-key="${k}" tabindex="0" role="button" aria-label="写真を拡大 ${i+1}">${photo(k,title(e)+' '+(i+1),'',i<2)}</figure>`).join('')}</div><i class="indicator" style="width:${100/pics.length}%"></i></div>
 <div class="info"><h1>${p.name}</h1><div class="spec">${e.label}　${p.spec.split('｜')[0]}</div><p class="description">${p.body}</p>
 <div class="dealspace"><div class="deal"></div></div><div class="fine">${p.id==='rs12'?'ホームの写真にある箱は撮影用のイメージです。<br>':''}税込・国内送料無料（沖縄・一部離島を除く）<br>入金確認から約7〜14日でお届け</div>
 <div class="links">${details('商品詳細',p.spec.split('｜').join('\n')+'\n'+guide.finish)}
 ${p.id==='tennis'?details('セット割引','2本で10%、3本で20%、4本以上で25%OFF。異なる長さの組み合わせも、バッグで合算します。'):''}
 ${details('サイズガイド',guide[p.cat]+'\n<a href="#guide/size">サイズの測り方</a>')}
 ${details('配送とお支払い',guide.fee+'\n'+guide.shipping_text+'\n'+guide.payment_text+'\n'+guide.bank_text)}
 ${details('返品・交換',guide.return_text+' '+contact)}${details('お手入れ','使用後は乾いた柔らかい布で、汗や水分をやさしく拭き取ってください。<a href="#guide/care">詳しく見る</a>')}</div></div></section>
 ${rail(style,'Finish Style')}${rail(related,'You might like')}${seen.length>1?rail(seen.slice(1).map(item),'Recently viewed'):''}${presentation()}${crumbs([[cats[p.cat][0],'#shop/'+p.cat],[title(e)]])}`;
 purchase();
 const slider=$('.pictures');slider.onscroll=()=>{$('.indicator').style.transform='translateX('+slider.scrollLeft/slider.clientWidth*100+'%)'}
}
function purchase(){
 const e=active,p=e.p,v=p.v[choice]||p.v[0],size=p.id==='tennis';
 $('.deal').innerHTML=`<span class="dockname">${p.name}</span>${p.v.length>1?`<button class="choose" data-act="options" aria-expanded="false">${size?(choice<0?'長さを選択':v.opt):'カラー　'+v.label} ${ic('down')}</button><div class="optlist" hidden>${p.v.map((x,i)=>`<button data-act="pick" data-key="${i}" aria-pressed="${choice===i}" ${x.available?'':'disabled'}>${x.opt}<span>${yen(x.price)} ${x.available?(i===choice?'✓':''):'売り切れ'}</span></button>`).join('')}</div>`:''}
 <div class="buyline"><button data-act="add" class="buy" ${v.available?'':'disabled'} style="${choice<0?'background:#666;border-color:#666':''}"><span>${sale(v,choice<0)}</span>${v.available?'バッグに追加':'売り切れ'}</button>${mark(e)}</div>`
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
const searchline=`<div class="searchline"><input type="search" aria-label="商品検索" id="query" autocomplete="off" placeholder="What are you looking for?"><button data-act="focus" aria-label="検索">${ic('search')}</button></div>`;
const menu=`<div class="menu-shop"><button class="menurow" data-act="sub" aria-expanded="true">Shop ${ic('minus')}</button><div class="menulinks">${catlinks}</div></div><div class="menu-links">
<a class="menurow" href="#looks">Lookbook</a><button class="menurow" data-act="sub" aria-expanded="false">Customer Service ${ic('plus')}</button><div class="menulinks" hidden>
<a href="#guide/shipping">お支払いと配送</a><a href="#guide/size">サイズガイド</a><a href="#guide/care">お手入れ</a>${contact}</div>
<a class="menurow" href="#wishlist">Wishlist</a><div class="menulinks">${ext('/account','ログイン')}<button data-act="region">JP/JPY</button></div></div><a class="menu-logo" href="#home">${brand}</a>`;
function search(){
 const q=$('#query').value.trim().normalize('NFKC').toLowerCase();
 const match=entries.filter(e=>q.split(/\s+/).every(w=>[...cats[e.p.cat],e.p.name,e.label,e.p.jp,tone(e),e.p.spec,e.p.body].join(' ').normalize('NFKC').toLowerCase().includes(w)));
 $('#results').classList.toggle('menubody',!q&&dialog.className==='menu');
 $('#results').innerHTML=q?(match.length?grid(promoted(match)):'<p>商品が見つかりませんでした。</p>'):dialog.className==='menu'?menu:`${seen.length?'<h2>Recently viewed</h2>'+grid(seen.slice(0,4).map(item)):''}<h2>Trending now</h2>${grid(selection(groups.slice(0,6)))}`;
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
 show('',`<div class="facets"><section><small>Category</small><div><h3>${cats[cat][0]} <sup>(${rows.length})</sup></h3>
 ${cs.length>1?cs.map(k=>choices(k,cats[k][0])).join(''):''}</div></section>
 <section><small>Color</small><div>${['Silver','Gold','Rose Gold'].filter(c=>rows.some(e=>tone(e)===c)).map(k=>choices(k,k)).join('')}</div></section></div>
 <div class="bottom"><button class="textlink" data-act="reset">すべて解除</button><button class="blackbtn" data-act="apply">商品を表示</button></div>`,'filters');
 dialog.setAttribute('aria-label','絞り込み');countPending()
}
function sortPanel(){
 const trigger=$('[data-act=sort]');
 if(trigger.getBoundingClientRect().top<48)trigger.scrollIntoView({block:'center'});
 const y=$('.listbar').getBoundingClientRect().bottom+8;
 show('',sorts.map((s,i)=>option(i,s,'sortby',sort===i)).join(''),'sorting');
 dialog.setAttribute('aria-label','並べ替え');
 dialog.style.setProperty('--sort-top',y+'px');
 trigger.setAttribute('aria-expanded','true');trigger.innerHTML='SORTING '+ic('minus');
}
dialog.addEventListener('close',()=>{const btn=$('[data-act=sort]');if(btn){btn.setAttribute('aria-expanded','false');btn.innerHTML='SORTING '+ic('plus')}});
const empty=txt=>`<div class="empty"><p>${txt}</p><a class="blackbtn" href="#shop/all">すべての商品を見る</a></div>`;
function saved(){return fav.length?grid(fav.map(item)):empty('お気に入りに登録された商品はありません。')}
function cart(){
 save('bag',bag);$$('.count').forEach(n=>n.textContent='('+bag.reduce((s,r)=>s+r.qty,0)+')');
 const n=bag.reduce((s,r)=>s+(item(r.key).p.id==='tennis'?r.qty:0),0);
 const discount=[0,0,.10,.2,.25][Math.min(4,n)];
 let total=0;
 const rows=bag.map((r,i)=>{
 const e=item(r.key),v=variant(r.id);const cost=Math.round(v.price*r.qty*(e.p.id==='tennis'?1-discount:1));total+=cost;
 return `<div class="bagitem"><a class="surface" href="${href(e)}">${photo(e.pics[0],e.p.name)}</a><div><div class="between"><a href="${href(e)}"><h3>${e.p.name}</h3></a>${yen(cost)}</div><p>${v.opt}</p><div class="between"><div class="qty"><button aria-label="数量を減らす" data-act="dec" data-key="${i}">−</button><b>${r.qty}</b><button aria-label="数量を増やす" data-act="inc" data-key="${i}">＋</button></div><button class="textlink" data-key="${i}" data-act="remove">削除</button></div></div></div>`
 }).join('');
 const link=live+'/cart/'+bag.map(r=>r.id+':'+r.qty).join(',');
 show('Your Cart',!bag.length?'<div class="emptybag"><h3>バッグに商品がありません。</h3>'+feature('bracelet-tailored','product/rs12-0','Vault Bracelet 20mm','ゴールドのブレスレットを見る')+'</div>' :rows+`<div class="bottom">${discount?'テニスチェーン セット割 '+Math.round(discount*100)+'%OFF':''}<div class="between">小計（税込）<span>${yen(total)}</span></div><a class="blackbtn" href="${link}" target="_blank" rel="noopener">公式ストアで購入手続きへ</a><p class="fine">購入手続きは公開中のARCLITで開きます。最新価格と送料は移動先でご確認ください。<br>${guide.fee}</p><button class="textlink" data-act="close" style="margin:20px 0">買い物を続ける</button></div>`,'right bagpanel')
}
function guides(k){
 let h=k==='size'?'Size Guide':k==='care'?'Jewellery Care':'Shopping Guide';
 let rows=k==='size'?Object.keys(cats).slice(2).map(c=>[cats[c][0],guide[c]]):k==='care'?[['着用時','水や汗、香水、整髪料が付くと変色や劣化につながります。入浴や運動、就寝の前には外してください。'],['お手入れ','乾いた柔らかい布でやさしく拭いてください。研磨剤の使用や石留め部分の強い摩擦は避けてください。'],['保管方法','ほかのアクセサリーと擦れないように個別に分け、直射日光や湿気を避けて保管してください。']]:[['配送',guide.fee+'。'+guide.shipping_text+guide.island],['お支払い',guide.payment_text+guide.bank_text],['返品・交換',guide.return_text]];
 return `<article class="article"><h1>${h}</h1>${rows.map(([t,x])=>`<h2>${t}</h2><p>${x}</p>`).join('')}<div class="textlink">${contact}</div></article>`
}
function looks(){
 const shots=[['bracelet-tailored','rs12'],['tennis9','tennis'],['rs01-men','rs01'],['rs01-women','rs01'],['tennis8','tennis'],['tennis3','tennis'],['watch7','watch'],['watch8','watch']];
 return `<section class="looks"><h1>Lookbook</h1><div class="portraits">${shots.map(([k,id])=>`<div class="portrait"><a href="${href(initial(id))}"><img loading="lazy" src="${media(k)}" alt="${pBy(id).name}の着用イメージ"><div class="between">${pBy(id).name} ${arrow}</div></a></div>`).join('')}</div></section>${rail(selection(groups),'Shop the collection')}`
}
function toast(txt){const n=$('#notify');n.textContent=txt;n.className='on';clearTimeout(timer);timer=setTimeout(()=>n.className='',1600)}
function toggleOpt(){const el=$('.optlist');if(el){el.hidden=!el.hidden;$('.choose').setAttribute('aria-expanded',!el.hidden)}}
document.addEventListener('click',ev=>{
 const a=ev.target.closest('a');
 if(a){if(a.getAttribute('href')?.startsWith('#')){dialog.close();if(a.hash==='#main'){ev.preventDefault();main.focus();return}if(a.hash===location.hash){ev.preventDefault();window.scrollTo(0,0)}}return}
 const b=ev.target.closest('[data-act]'),act=b?.dataset.act,key=b?.dataset.key;
 if($('.optlist:not([hidden])')&&!ev.target.closest('.deal')) toggleOpt();
 if(ev.target===dialog&& (ev.clientX<dialog.getBoundingClientRect().left||ev.clientX>dialog.getBoundingClientRect().right||ev.clientY<dialog.getBoundingClientRect().top))dialog.close();
 if(!act)return;
 switch(act){
 case 'dismiss':$('#news').hidden=true;setNotice();sync();break;
 case 'menu':case 'search':show('',searchline+'<div id="results"></div>',act);search();$('#query').oninput=search;if(act==='search')$('#query').focus();break;
 case 'focus':$('#query').focus();break;
 case 'sub':{const x=b.nextElementSibling;x.hidden=!x.hidden;b.setAttribute('aria-expanded',!x.hidden);b.querySelector('svg').outerHTML=ic(x.hidden?'plus':'minus');break}
 case 'region':show('Japan / JPY','<h2>日本</h2><p>日本語　日本円（¥）</p><br><a class="textlink" href="#guide/shipping">配送地域・送料について</a>','right');break;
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
 case 'zoom':show('',`<div data-act="close">${photo(key,active.p.name,'',true)}</div>`,'zoom');break;
 case 'options':toggleOpt();break;
 case 'pick':if(active.p.id==='tennis'){choice=+key;purchase()}else if(active.i===+key)toggleOpt();else {
 const dest=active.p.id+'-'+key;const y=scrollY;const fixed=!!$('.docked');
 history.replaceState(null,'','#product/'+dest);previous=location.hash;
 product(item(dest));document.title=title(active)+' — ARCLIT';scrollTo(0,fixed?0:innerWidth<=760?y:Math.min(y,Math.max(0,$('.gallery').offsetHeight-innerHeight)));sync();
 $$('.track').forEach(tr=>{buttons(tr);tr.onscroll=()=>buttons(tr)});
 }break;
 case 'add':{
 if(choice<0){if($('.optlist').hidden)toggleOpt();break}
 const v=active.p.v[choice];if(!v.available)return;const r=bag.find(x=>x.id===v.id);if(r)r.qty++;else bag.push({key:active.key,id:v.id,qty:1});cart();break}
 case 'cart':cart();break;
 case 'dec':case 'inc':bag[key].qty+=act==='dec'?-1:1;bag=bag.filter(r=>r.qty>0);cart();break;
 case 'remove':bag.splice(+key,1);cart();break;
 case 'wishlist':show('Wishlist',saved(),'right');break;
 case 'fav':{
 fav=fav.includes(key)?fav.filter(x=>x!==key):[key,...fav];save('saved',fav);
 $$('.mark').forEach(m=>m.setAttribute('aria-pressed',fav.includes(m.dataset.key)));
 if(location.hash==='#wishlist')$('#saved').innerHTML=saved();
 if(dialog.open&&dialog.getAttribute('aria-label')==='Wishlist')show('Wishlist',saved(),'right');
 if(!dialog.open)toast(fav.includes(key)?'お気に入りに追加しました':'お気に入りから削除しました');break}
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.optlist:not([hidden])'))toggleOpt();if(e.key==='Enter'&&e.target.matches('figure[data-act]'))e.target.click()});
function sync(){
 const onPhoto=$$('main>.feature,main>.pair>.feature').some(el=>{
  const r=(el.querySelector('.frame,.hero-art')||el).getBoundingClientRect();return r.top<24&&r.bottom>24
 });
 header.classList.toggle('reverse',onPhoto);
 const gallery=$('.gallery');
 if(!active||!gallery)return;
 header.classList.toggle('plain',gallery.getBoundingClientRect().bottom<24);
 const slot=$('.dealspace'),deal=$('.deal');
 const dock=slot.getBoundingClientRect().bottom<=48 && $('footer').getBoundingClientRect().top>=innerHeight-5;
 if(deal.classList.contains('docked')!==dock){
   deal.classList.toggle('docked',dock);
   if($('.optlist:not([hidden])'))toggleOpt();
 }
}
function buttons(tr){tr.parentElement.querySelector('.prev').hidden=tr.scrollLeft<2;tr.parentElement.querySelector('[data-act=next]').hidden=tr.clientWidth+tr.scrollLeft>=tr.scrollWidth-2}
const pos={};
function setNotice(){document.documentElement.style.setProperty('--notice',$('#news').offsetHeight+'px')}
new ResizeObserver(setNotice).observe($('#news'));
function route(){
 setNotice();
 dialog.close();active=null;
 const hash=location.hash||'#home';let [k,id]=hash.slice(1).split('/');
 if(previous)pos[previous]={y:scrollY,x:$$('.track').map(t=>t.scrollLeft),sort,filters:filters.slice()};
 const back=previous.startsWith('#product/')&&!hash.startsWith('#product/')&&pos[hash];
 previous=hash;
 header.className='';
 if(k==='shop'){cat=cats[id]?id:'all';sort=back?.sort||0;filters=back?.filters||[];list()}
 else if(k==='product'&&item(id)){header.className='over';product(item(id))}
 else if(k==='looks')main.innerHTML=looks();
 else if(k==='guide')main.innerHTML=guides(id);
 else if(k==='wishlist')main.innerHTML=`<section class="listpage"><h1>Wishlist</h1><div id="saved" style="margin-top:36px">${saved()}</div></section>`;
 else main.innerHTML=home();
 document.title=(main.querySelector('h1')?.innerText||'Fine Street Jewelry')+' — ARCLIT';
 window.scrollTo(0,back?.y||0);
 $$('.track').forEach((tr,i)=>{if(back)tr.scrollLeft=back.x[i]||0;buttons(tr);tr.onscroll=()=>buttons(tr)});
 sync()
}
history.scrollRestoration='manual';
window.addEventListener('hashchange',route);window.addEventListener('scroll',sync,{passive:true});
window.addEventListener('resize',()=>{sync();$$('.track').forEach(buttons)});
route();

