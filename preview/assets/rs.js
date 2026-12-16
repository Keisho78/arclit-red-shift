(()=>{
'use strict';
const $=s=>document.querySelector(s);
const path={
 ruler:'M2 8h20v9H2zM6 8v5m4-5v3m4-3v5m4-5v3',
 delivery:'M2 6h13v11H8M4 17H2V6m13 4h4l3 4v3h-2m-4 0h-1 M8 17a2 2 0 1 1-4 0a2 2 0 0 1 4 0M20 17a2 2 0 1 1-4 0a2 2 0 0 1 4 0',
 filters:'M2 7h5m4 0h11M2 17h11m4 0h5M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M3 3h18v7H3zM3 14h18v7H3z',

  bag:'M4 7.5h16l1 14H3z M8 9V6a4 4 0 1 1 8 0v3',
  heart:'M20.5 4.9a5.3 5.3 0 0 0-7.5 0L12 6l-1.1-1.1A5.3 5.3 0 0 0 3.4 13L12 21.1 20.6 13a5.6 5.6 0 0 0-.1-8.1Z',
  search:'M18.5 10.6a7.9 7.9 0 1 1-15.8 0 7.9 7.9 0 1 1 15.8 0ZM16.4 16.4 22 22',
  menu:'M2 6H22 M2 12H22 M2 18H22',down:'M5 9 12 16 19 9',up:'M12 21V3m-7 7 7-7 7 7',arrow:'M2 12H22m-7-7 7 7-7 7',left:'M22 12H2m7-7-7 7 7 7',
  next:'M9 5l7 7-7 7',prev:'M15 5l-7 7 7 7',diag:'M4 20 20 4 M5 4H20V19',
  add:'M4 12H20M12 4V20',minus:'M4 12H20',close:'M4 4 20 20M20 4 4 20',
  star:'M12 0C13.6 8.6 15.4 10.4 24 12 15.4 13.6 13.6 15.4 12 24 10.4 15.4 8.6 13.6 0 12 8.6 10.4 10.4 8.6 12 0Z',
  tick:'M3 12l6 6L21 6', zoom:'M15 15l6 6M17.5 10a7.5 7.5 0 1 1-15 0a7.5 7.5 0 1 1 15 0M10 6.5v7m-3.5-3.5h7'
};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="${k==='star'?0:1.6}" stroke-linecap="round" stroke-linejoin="round" fill="${k==='star'?'currentColor':'none'}" class="i-${k}"><path d="${path[k]}"/></svg>`;
document.querySelectorAll('[data-ico]').forEach(el=>el.outerHTML=icon(el.dataset.ico));
const site=JSON.parse($('#rs-settings').textContent), preview=site.preview, root=site.root.endsWith('/')?site.root:site.root+'/'
const view=$('#view'), dialog=$('#panel'), drawer=$('#drawer'), star=icon('star')
const names={all:'Shop All',new:'New Arrivals',necklaces:'Necklaces',pendants:'Pendants',bracelets:'Bracelets',rings:'Rings',earrings:'Earrings',watches:'Watches',eyewear:'Eyewear'}
const ja={all:'すべて',new:'新着',necklaces:'ネックレス',pendants:'ペンダント',bracelets:'ブレスレット',rings:'リング',earrings:'ピアス',watches:'時計',eyewear:'アイウェア'}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const read=k=>{try{let v=JSON.parse(localStorage.getItem('rs3-'+k));return Array.isArray(v)?v:[]}catch{return []}}
const save=(k,v)=>{try{localStorage.setItem('rs3-'+k,JSON.stringify(v))}catch{}}
const money=n=>new Intl.NumberFormat('ja-JP',{style:'currency',currency:site.currency}).format(n).replace('￥','¥')
const img=k=>site.assets[k]||k
const items=site.items.filter(p=>p&&p.variants.length&&p.pics.length).map(p=>({...p,price:Math.min(...p.variants.map(v=>v.price)),stock:p.variants.some(v=>v.available)}))
const categories=Object.keys(names).filter(k=>k==='all'||k==='new'||items.some(p=>p.cat===k))
const item=id=>items.find(p=>p.id===id)
const dest=(kind,id='')=>preview?'#'+kind+(id?'/'+id:''):kind==='home'?root:kind==='looks'?root+'#looks':kind==='item'?root+'products/'+encodeURIComponent(item(id).handle):kind==='cart'?root+'cart':root+'collections/all'+(id&&id!=='all'?'#'+id:'')
const link=(url,label)=>'<a class="textlink" href="'+url+'">'+label+icon('arrow')+'</a>'
const pic=(src,alt,cls='',lazy=true)=>`<img class="${cls}" src="${esc(img(src))}" alt="${esc(alt)}" ${lazy?'loading="lazy"':''} decoding="async">`
const forId=(p,cls='')=>`<a class="${cls}" href="${dest('item',p.id)+(p.variant?(preview?'/':'?variant=')+p.variant:'')}">`
let fav=read('saved').filter(id=>item(id)),localbag=read('demo').filter(x=>x&&item(x.id)?.variants.some(v=>v.id===x.v&&v.available)&&Number.isInteger(x.qty)&&x.qty>0)
let timer,slide=0,photoNo=0,sort='default',filter='all',active,chosen=[],busy=false,currentCat='all',cart=null
function toast(msg){let bar=$('#status');bar.textContent=msg;bar.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>bar.classList.remove('on'),2500)}
function update(){
 $('#dot').hidden=!fav.length
 document.querySelectorAll('[data-fave]').forEach(b=>b.setAttribute('aria-pressed',fav.includes(b.dataset.fave)))
 $('#count').textContent='('+(preview?localbag.reduce((a,b)=>a+b.qty,0):cart?.item_count??site.count)+')'
}
function like(p){return `<button type="button" class="like" aria-label="${esc(p.name)}をお気に入り" data-fave="${p.id}">${icon('heart')}</button>`}
function photo(p){return `<div class="photo ${p.worn?"worn":p.cat==="necklaces"?"chain-shot":""} p-${p.id} ${p.supplier?"supply":""}">${pic(p.pics[0],p.name,'object')}</div>`}
function card(p){
 let was=p.variants.find(v=>v.price===p.price)?.was
 return `<article class="card">${forId(p)}${photo(p)}${!p.live?'<span class="new">PREVIEW</span>':!p.stock?'<span class="new">SOLD OUT</span>':''}<div class="meta"><h3>${esc(p.name)}${p.finish?"<small>"+esc(p.finish)+"</small>":""}</h3><span>${money(p.price)}${p.variants.some(v=>v.price>p.price)?'〜':''} ${was>p.price?'<s>'+money(was)+'</s>':''}</span></div></a>${like(p)}${p.stock?'<button class="quick" aria-label="'+esc(p.name)+'の仕様を選択" data-quick="'+p.id+'" data-variant="'+(p.variant||'')+'">'+icon('add')+'</button>':''}</article>`
}
const grid=list=>'<div class="grid">'+list.map(card).join('')+'</div>'
const shelf=(title,list,href)=>list.length?`<section class="shelf"><div class="section-title"><h2>${title}</h2>${link(href,'View all')}</div>${grid(list)}</section>`:''
const slides=[['rs-campaign-red','ARCLIT  /  Collection 01','RED SHIFT',dest('shop'),'Shop Collection','チェーンを重ねた赤髪の二人'],['macro','The chain edit','LAYER UP',dest('shop','necklaces'),'Shop Chains','チェーンの輝き'],['veil6','The eyewear edit','RIMLESS',dest('shop','eyewear'),'Shop Eyewear','リムレスグラスの着用イメージ']]
if($('#cover')){slides[0][2]=esc($('#cover').dataset.heading||'RED SHIFT');site.assets['rs-campaign-red']=$('#cover img').src}
function hero(){return `<section class="hero" aria-label="コレクション" aria-roledescription="カルーセル">
 ${slides.map(([image,kicker,title,url,label,alt],i)=>`<div class="slide s${i}${slide===i?' active':''}" ${slide!==i?'inert':''}>
 <img src="${esc(img(image))}" alt="${alt}" fetchpriority="${i===0?'high':'low'}">
 <div class="copy"><p class="eyebrow">${star}${kicker}</p><h1>${title}</h1><a class="cta white" href="${url}">${label} ${icon('arrow')}</a></div></div>`).join('')}
 <div class="hero-control"><div class="position"><span id="curr" aria-live="polite">0${slide+1}</span><div class="track"><span style="transform:translateX(${slide*100}%)"></span></div>03</div>
 <div class="arrows"><button aria-label="前のスライド" data-slide="-1">${icon('left')}</button><button aria-label="次のスライド" data-slide="1">${icon('arrow')}</button></div></div></section>`}
function moveSlide(n){
 slide=(slide+n+slides.length)%slides.length;
 document.querySelectorAll('.slide').forEach((el,i)=>{el.inert=i!==slide;el.classList.toggle('active',i===slide)});
 $('#curr').textContent='0'+(slide+1);$('.track span').style.transform='translateX('+slide*100+'%)';
}
function swipe(el,fn){
 let start;el.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null};
 el.ontouchend=e=>{if(!start)return;let t=e.changedTouches[0],x=start.clientX-t.clientX;if(Math.abs(x)>47&&Math.abs(x)>Math.abs(start.clientY-t.clientY)*1.35)fn(Math.sign(x));start=null};
}
// Keep real variant IDs for both the product link and Quick shop.
function colour(p,i){
 if(!p?.variants[i] || !p.pics[i])return
 let v=p.variants[i]
 return {...p,finish:v.name,price:v.price,pics:[p.pics[i]],variant:v.id,stock:v.available,variants:[v]}
}
function selection(ids){
 const chosen=ids.map(item).filter(Boolean)
 return [...chosen,...items.filter(p=>!chosen.includes(p))].slice(0,4)
}
function arrivals(){
 if(items.length>=4)return selection(['rs02','rs15','rs07','watch'])
 const rows=items.map(p=>p.id==='watch'?colour(p,0):p)
 return [...rows,colour(item('watch'),1),colour(item('veil'),1)].filter(Boolean).slice(0,4)
}
function essentials(){
 if(items.length>=4)return selection(['tennis','rs10','veil','rs25'])
 const styled=(p,k)=>p&&({...p,pics:[k],worn:true})
 return [styled(item('tennis'),'tennis3'),styled(colour(item('watch'),0),'watch7'),styled(colour(item('watch'),1),'watch8'),styled(item('veil'),'veil6')].filter(Boolean)
}
const campaign=site.assets['him-look']&&site.assets['her-look']&&item('rs02')&&item('rs07')
const looks=[
 campaign?['him-look','Heavy Rotation','rs02',[['rs02',46,64],['rs07',55,85]]]:['tennis8','Heavy Rotation','tennis',[['tennis',55,70]]],
 campaign?['her-look','After Hours','tennis',[['tennis',53,81]]]:['tennis5','After Hours','tennis',[['tennis',31,81]]],
 ['watch8','Golden Hour','watch',[]],['veil6','Clear Vision','veil',[]]
].filter(x=>item(x[2]))
const lookGrid=list=>`<div class="duo">${list.map(([src,label,id,pins],i)=>`<article class="look">${pic(src,label+' / '+item(id).jp+'の着用イメージ')}
 ${pins.filter(([k])=>item(k)).map(([k,x,y])=>`<a class="pin" href="${dest('item',k)}" style="left:${x}%;top:${y}%" aria-label="Look 0${i+1}　${esc(item(k).name)}を見る">${icon('add')}</a>`).join('')}
 <a class="looklabel" href="${dest('item',id)}"><span>LOOK 0${i+1} &nbsp; / &nbsp; ${label}</span>${icon('diag')}</a></article>`).join('')}</div>`
function home(){
 view.innerHTML=hero()+shelf('New Arrivals',arrivals(),dest('shop','new'))+
 `<section class="looks"><div class="section-title"><h2>Shop the Look</h2>${link(dest('looks'),'Lookbook')}</div>${lookGrid(looks.slice(0,2))}</section>`+
 shelf('Essentials',essentials(),dest('shop'))+
 `<section class="story">${pic('macro','アイスアウトチェーンのクローズアップ')}<div><div class="eyebrow">${star} ABOUT ARCLIT</div><h2>好きなだけ、光れ。</h2><p>いつもの服に、ひとつの光を。<br>細いチェーンを一本。ときには大胆に、いくつも重ねて。<br>東京のストリートから、自由に楽しむジュエリーを。</p>${link(dest('shop'),'Shop All')}</div></section>`
 swipe($('.hero'),moveSlide)
}
const crumb=label=>`<nav class="trail"><a href="${dest('home')}">Home</a> / ${label}</nav>`
function catalogue(c){
 currentCat=c
 let list=c==='new'?arrivals():items.filter(p=>c==='all'||p.cat===c||c==='next'&&!p.live)
 list=list.filter(p=>filter==='all'||filter==='live'&&p.stock||filter==='low'&&p.price<10000||filter==='high'&&p.price>=10000)
 if(sort!=='default')list.sort((a,b)=>(a.price-b.price)*(sort==='asc'?1:-1))
 let nav=categories.map(k=>`<a href="${dest('shop',k)}" ${k===c?'aria-current="page"':''}>${ja[k]}</a>`).join('')
 let opt=(opts,value)=>Object.entries(opts).map(([k,v])=>`<option value="${k}" ${k===value?'selected':''}>${v}</option>`).join('')
 view.innerHTML=`<section class="catalog">${crumb('Collection')}<h1>${c==='next'?'Next Drop':names[c]} <sup>(${list.length})</sup></h1>
 <div class="rs-tabs">${nav}</div><div class="rs-opts"><label>${icon('filters')}<select aria-label="絞り込み" id="filter">${opt({all:'すべて表示',live:'販売中',...(site.currency==='JPY'?{low:'1万円未満',high:'1万円以上'}:{})},filter)}</select></label><select aria-label="並び替え" id="sort">${opt({default:'おすすめ順',asc:'価格の安い順',desc:'価格の高い順'},sort)}</select></div>
 ${list.length?grid(list):'<div class="empty">条件に合う商品がありません。<button data-reset>絞り込みを解除</button></div>'}</section>`
 let target=$('.rs-tabs [aria-current]');if(target)$('.rs-tabs').scrollLeft=target.offsetLeft-40
 update()
}
const acc=(t,b)=>`<details><summary>${t}${icon('add')}</summary><p>${b}</p></details>`
const info={size:['サイズガイド','チェーンはひもを首に沿わせ、留めたい位置で長さを測ってください。18インチは約45.7cm、20インチは約50.8cm、22インチは約55.9cm、24インチは約61cmです。'],care:['お手入れ方法','着用後は柔らかい乾いた布で汗や皮脂を拭き取ってください。入浴や運動の前には外し、傷を防ぐため一点ずつ保管してください。'],guide:['配送・返品','送料や配送日数、返品条件については各ポリシーをご確認ください。<br>'+site.links]}
function gallery(p){
 if(p.feature)return chainGallery(p)
 let k=p.pics[photoNo]
 return `<div data-photo="${esc(k)}" class="mainpic rs-main ${p.views?"view-set":""} ${["tennis3","tennis8","tennis5","tennis9"].includes(k)?"duo-photo":""} ${p.live||p.supplier?'':'concept'}">${pic(k,p.name+' '+(p.views?.[photoNo]||photoNo+1),'',false)}${p.pics.length>1?'<div class="rs-pair"><button data-step="-1" aria-label="前の画像">'+icon('prev')+'</button><button data-step="1" aria-label="次の画像">'+icon('next')+'</button></div>':''}</div>`+(p.pics.length>1?`<div class="thumbs">${p.pics.map((k,i)=>`<button data-shot="${i}" aria-label="${esc(p.views?.[i]||'画像'+(i+1))}" aria-pressed="${i===photoNo}">${pic(k,'')}</button>`).join('')}</div>`:'')
}
function showPhoto(i){if(!$('.gallery'))return;
 const focused=active.feature&&$('.gallery').contains(document.activeElement)?document.activeElement.dataset:null
 const group=active.colourGalleries?.[chosen[0]]
 const current=group?{...active,...group}:active
 photoNo=(i+current.pics.length)%current.pics.length;$('.gallery').innerHTML=gallery(current);swipe($('.rs-main'),d=>showPhoto(photoNo+d));if(focused){
  for(const key of ['shot','step','mode'])if(focused[key]!=null)document.querySelector('.gallery [data-'+key+'="'+focused[key]+'"]')?.focus({preventScroll:true})
 }
 let t=$('.thumbs [aria-pressed=true]');if(t)t.parentElement.scrollLeft=t.offsetLeft-t.parentElement.offsetWidth/2}
const tiers=[0,10,20,25]
function order(p){
 const chain=p.id==='tennis',qty=chosen.length
 let chosenList=chosen.map(i=>p.variants[i]),base=chosenList.reduce((s,v)=>s+v.price,0),was=chosenList.reduce((s,v)=>s+Math.max(v.was||0,v.price),0),sum=chain?Math.round(base*(100-tiers[qty-1])/100):base
 if(p.feature)return chainOrder(p,qty,base,was,sum)
 return `<div class="amt" aria-live="polite">${money(sum)} ${was>sum?'<s>'+money(was)+'</s> <b>'+money(was-sum)+' OFF</b>':''}</div>
 ${qty>1?'<p class="rs-break">セール分 '+money(was-base)+' ＋ セット割 '+money(base-sum)+'</p>':''}
 <p class="rs-spec">${esc(p.spec)}</p>
 ${chain&&site.currency==='JPY'&&p.stock?`<div class="size-label">本数を選択</div><div class="sizes rs-count">${tiers.map((r,i)=>`<button data-set="${i+1}" aria-pressed="${qty===i+1}">${i+1}本${i?'<small>−'+r+'%</small>':''}</button>`).join('')}</div>`:''}
 ${p.variants.length>1?chosen.map((c,k)=>`<div class="size-label">${chain?(qty>1?k+1+'本目の':'')+'長さ　'+esc(p.variants[c].name):'カラー'}${chain?'<button data-info="size">サイズガイド</button>':''}</div><div class="sizes${p.colourGalleries?' finish-options':''}">${p.variants.map((v,i)=>`<button data-choice="${i}" data-row="${k}" aria-pressed="${i===c}" ${!v.available&&p.live?'disabled':''}>${esc(chain?v.name.split('インチ')[0]+'″':(p.colourGalleries?.[i]?.label||v.name))}</button>`).join('')}</div>`).join(''):''}
 ${p.stock?'<button class="cta buy" data-add>バッグに追加'+icon('bag')+'</button>':'<div class="rs-coming">'+(p.live?'SOLD OUT':'PREVIEW　 /　販売準備中')+'</div>'}
 ${!p.live?'<p class="rs-note">'+esc(p.notice||'発売前の商品です。仕様・価格は変更になる場合があります。')+'</p>':''}`
}
const chainPhotos={
 product:[['tennis1','4mmテニスネックレス 正面'],['tennis2','ストーンの並びと爪留め'],['tennis7','側面の石座とリンク']],
 styling:[['tennis3','男女の着用イメージ'],['tennis8','男性の首元'],['tennis5','女性の着用イメージ'],['tennis9','女性の首元']]
}
function chainGallery(p){
 const mode=p.photoMode,group=chainPhotos[mode], [src,label]=group[photoNo]
 const image=(key,alt)=>pic(key,alt,['tennis2','tennis7'].includes(key)?'detail-white':'',false)
 return `<div class="mainpic rs-main ${mode==='styling'?'duo-photo':'chain-white'}">
 ${image(src,label)}<div class="rs-pair"><button data-step="-1" aria-label="前の画像">${icon('prev')}</button><button data-step="1" aria-label="次の画像">${icon('next')}</button></div>
 </div>
 <div class="chain-tools">
 <div class="thumbs">${group.map(([key,alt],i)=>`<button data-shot="${i}" aria-label="${alt}" aria-pressed="${i===photoNo}">${image(key,'')}</button>`).join('')}</div>
 <div class="chain-modes" role="group" aria-label="写真の種類">${[['product','商品'],['styling','着用イメージ']].map(([key,title])=>`<button data-mode="${key}" aria-pressed="${key===mode}">${title}</button>`).join('')}</div>
 </div>`
}
function switchChainPhotos(mode){
 if(!active?.feature||!Object.hasOwn(chainPhotos,mode)||active.photoMode===mode)return
 active.photoMode=mode
 active.pics=chainPhotos[mode].map(row=>row[0])
 showPhoto(0)
}

function chainOrder(p,qty,base,was,sum){
 const yen=n=>site.currency==='JPY'?n.toLocaleString('ja-JP')+'円':money(n)
 const lengths=chosen.map((c,k)=>`<div class="size-label">${qty>1?(k+1)+'本目の':''}長さ${k?'':'<button data-info="size">長さの選び方</button>'}</div>
 <div class="sizes">${p.variants.map((v,i)=>{
  const n=parseInt(v.name,10)
  return `<button data-choice="${i}" data-row="${k}" aria-pressed="${i===c}" ${v.available?'':'disabled'}>${Number.isFinite(n)?n+'″<small>'+(n*2.54).toFixed(1)+' cm</small>':esc(v.name)}</button>`
 }).join('')}</div>`).join('')
 return `<div class="amt" aria-live="polite">${money(sum)}${was>sum?' <s>'+money(was)+'</s> <b>'+yen(was-sum)+'OFF</b>':''}</div>
 ${qty>1?'<p class="rs-break">セール割引 '+yen(was-base)+' ＋ セット割 '+yen(base-sum)+'</p>':''}
 <div class="lengths">${lengths}</div>
 ${site.currency==='JPY'&&p.stock?`<details class="bundle" ${document.querySelector('.bundle[open]')?'open':''}><summary>${qty}本 <span>${qty>1?'セット割 '+tiers[qty-1]+'%OFF':'2〜4本で最大25%OFF'}</span>${icon('add')}</summary><div class="sizes rs-count">${tiers.map((r,i)=>`<button data-set="${i+1}" aria-pressed="${qty===i+1}">${i+1}本${i?'<small>−'+r+'%</small>':''}</button>`).join('')}</div></details>`:''}
 ${p.stock?'<button class="cta buy" data-add>カートに追加'+icon('arrow')+'</button>':'<div class="rs-coming">SOLD OUT</div>'}`
}
function tennisPage(original){
 const p={...original,pics:chainPhotos.product.map(row=>row[0]),photoMode:'product',feature:true}
 select(p)
 const pair=(item('rs10')?[item('rs10'),item('rs25')]:[item('watch')]).filter(Boolean)
 const rec=selection(['rs07','rs15','veil','watch']).filter(q=>q!==original&&!pair.includes(q))
 if(rec.length===1&&item('veil')===rec[0]&&item('veil').variants.length===2)rec.splice(0,1,colour(item('veil'),0),colour(item('veil'),1))
 view.innerHTML=`<section class="product tennis">${crumb('<a href="'+dest('shop',p.cat)+'">ネックレス</a> / '+esc(p.name))}
 <div class="columns"><div class="gallery"></div><div class="buybox">
 <div class="labelrow"><h1>${esc(p.name)}</h1>${like(p)}</div><p class="metal">モアサナイト 4mm　｜　シルバー</p>
 <div id="order">${order(p)}</div>
 <button class="terms-link" data-info="guide">国内送料無料（沖縄・一部離島を除く）　/　7日間保証</button>
 <div class="details">${acc('商品詳細',esc(p.body)+'<br>ストーン　モアサナイト 4mm<br>地金　316ステンレス<br>カラー　シルバー')}${acc(...info.size)}${acc(...info.care)}${acc(...info.guide)}</div>
 </div></div></section>
 <section class="spotlight">${pic('tennis8','黒いTシャツの襟に沿う4mmのテニスチェーン')}
 <div><div class="eyebrow">${star} Design notes</div><h2>A Line of Light</h2><h3>一列の光を、襟元に。</h3>
 <p>4mmのモアサナイトが、首のカーブに沿って一列に並ぶ。短く着ければ肌の上に、長めなら黒いTシャツの上に、光のラインが浮かびます。</p>
 <div class="micro-spec"><div><span>ストーン幅</span>4mm</div><div><span>デザイン</span>シングルロウ</div></div></div></section>
 <article class="chapter pairing"><div class="look">${pic('tennis9','赤髪の女性がテニスチェーンを着けたスタイリング')}</div>
 <div><div class="eyebrow">${star} Look 02</div><h2>Style With</h2>
 <p>${item('rs10')?'首元と手首は、同じ4mm幅で揃えて。耳元に小さな光を足すと、顔まわりが引き立ちます。':'首元の細いラインに、手元はボリュームのある時計を。シルバーで揃えると、黒い服にすっきりと映えます。'}</p>
 ${pair.map(mini).join('')}${link(dest('looks'),'Explore Lookbook')}</div></article>
 ${shelf('You May Also Like',rec.filter(Boolean),dest('shop'))}
 <div class="chain-dock" hidden><div>${esc(p.name)}<small></small></div><button class="cta" data-length>長さを選ぶ ${icon('add')}</button></div>`
 showPhoto(0)
 const dock=$('.chain-dock')
 dock.querySelector('small').textContent=$('.tennis .amt').firstChild.textContent
 dockObserver=new IntersectionObserver(([entry])=>{dock.hidden=entry.boundingClientRect.bottom>0||entry.isIntersecting},{threshold:0})
 dockObserver.observe($('.tennis #order'))
}
let dockObserver, priorSelection

function select(p,variant){active=p;let i=p.variants.findIndex(v=>v.available);if(!preview&&site.handle===p.handle){let j=p.variants.findIndex(v=>v.id===new URLSearchParams(location.search).get('variant')&&v.available);if(j>=0)i=j}if(variant){let pos=p.variants.findIndex(v=>v.id===variant&&v.available);if(pos>=0)i=pos}chosen=[Math.max(i,0)];photoNo=p.id==='tennis'||p.colourGalleries?0:Math.min(p.variantShots?.[chosen[0]]??chosen[0],p.pics.length-1)}
function pdp(p,variant){
 if(p.id==='tennis')return tennisPage(p)
 select(p,variant)
 let related=items.filter(q=>q!==p&&q.cat===p.cat),rec=[...related,...items.filter(q=>q!==p&&!related.includes(q))].slice(0,4)
 view.innerHTML=`<section class="product ${p.cat==="necklaces"?"chain-page":""}">${crumb('<a href="'+dest('shop',p.cat)+'">'+names[p.cat]+'</a> / '+esc(p.name))}<div class="columns"><div class="gallery"></div><div class="buybox"><div class="labelrow"><div class="eyebrow">${star} ARCLIT / ${names[p.cat]}</div>${like(p)}</div><h1>${esc(p.name)}</h1><div class="rs-jp">${esc(p.jp)}</div><div id="order">${order(p)}</div><p class="desc">${esc(p.body)}</p><div class="details">${acc('商品詳細',esc(p.spec)+'<br>'+esc(p.jp))}${acc(...info.care)}${acc(...info.guide)}</div></div></div></section>`+shelf('You may also like',rec,dest('shop'))
 showPhoto(photoNo)
}


function restorePage(){if(priorSelection){({active,chosen,photoNo}=priorSelection);priorSelection=null}}
function close(){restorePage();dialog.close();document.body.classList.remove('locked')}
function panel(title,html,kind=''){
 dialog.className=kind;drawer.innerHTML=`<div class="panel-head"><h2 id="panelTitle">${title}</h2><button data-close aria-label="閉じる">${icon('close')}</button></div><div class="panel-content">${html}</div>`
 if(!dialog.open)dialog.showModal()
 document.body.classList.add('locked');update();drawer.querySelector('input,button,a')?.focus()
}
const quickItem=()=>active.colourGalleries?colour(active,chosen[0]):active
const mini=p=>forId(p,'mini')+'<div class="mini-img">'+photo(p)+'</div><div>'+esc(p.name)+'<br><small>'+money(p.price)+'</small></div>'+icon('next')+'</a>'
function search(q){
 let keys=q.trim().toLowerCase().split(/\s+/)
 let f=items.filter(p=>keys.every(k=>[p.jp,p.name,p.spec,names[p.cat],ja[p.cat]].join(' ').toLowerCase().includes(k)))
 $('#matches').innerHTML='<div class="results-title">'+(q?f.length+' 件':'おすすめ')+'</div>'+(q?f:items.slice(0,5)).map(mini).join('')+(f.length?'':'別のキーワードでお試しください。')
}
function open(k){
 if(k==='menu')panel('Shop',`<nav class="categories">${categories.map(c=>'<a href="'+dest('shop',c)+'">'+names[c]+icon('arrow')+'</a>').join('')}<a href="${dest('looks')}">Lookbook${icon('diag')}</a></nav><div class="rs-menu">${site.links}</div>`,'menu')
 if(k==='saved')panel('Wishlist',fav.length?fav.map(id=>mini(item(id))).join(''):'<div class="empty">お気に入りはまだありません。'+link(dest('shop'),'Shop All')+'</div>')
 if(k==='search'){panel('Search','<label class="query">'+icon('search')+'<input id="q" type="search" aria-label="商品を検索" placeholder="商品名、カテゴリ、キーワード"></label><div id="matches"></div>');search('');$('#q').focus()}
 if(k==='bag')sync()
}
async function request(path,body){
 const res=await fetch(root+'cart'+path+'.js',{method:body?'POST':'GET',headers:{'Content-Type':'application/json','Accept':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store'})
 const j=await res.json()
 if(!res.ok||j.status>=400)throw Error(j.description||'カートを更新できませんでした。')
 return j
}
function previewCart(){
 let rows=localbag.map(b=>{let p=item(b.id),v=p.variants.find(v=>v.id===b.v);return {key:v.id,product_title:p.name,variant_title:v.name,quantity:b.qty,handle:p.handle,original_line_price:v.price*100*b.qty,final_line_price:v.price*100*b.qty}})
 let n=rows.filter(r=>r.handle===item('tennis').handle).reduce((s,r)=>s+r.quantity,0)
 rows.forEach(r=>{if(r.handle===item('tennis').handle)r.final_line_price*=1-tiers[Math.min(n,4)-1]/100})
 return {items:rows,total_price:rows.reduce((s,r)=>s+r.final_line_price,0)}
}
function bagHtml(){
 if(!cart.items.length)return '<div class="empty">'+star+'バッグは空です。'+link(dest('shop'),'Shop All')+'</div>'
 let rows=cart.items.map((r,i)=>{
 let p=items.find(p=>p.handle===r.handle),idx=p?.variants.findIndex(v=>String(r.variant_id||r.key)===v.id)
 let thumb=p?.colourGalleries?.[idx]?.pics[0]??(p?p.pics[p.id!=='tennis'&&idx===1&&p.pics.length>1?1:0]:r.image)
 return `<article class="line"><div class="mini-img ${p?.cat==="necklaces"?"chain-shot":""}">${thumb?pic(thumb,''):''}</div><div class="line-mid">${p?forId(p)+esc(p.name)+'</a>':esc(r.product_title)}<div class="rs-jp">${esc(r.variant_title)}</div><div class="qty"><button aria-label="1点減らす" data-change="${i}" data-by="-1">${icon('minus')}</button>${r.quantity}<button aria-label="1点増やす" data-change="${i}" data-by="1">${icon('add')}</button></div></div><div class="rs-end"><button data-change="${i}" data-by="0" aria-label="削除">${icon('close')}</button>${r.original_line_price>r.final_line_price?'<s>'+money(r.original_line_price/100)+'</s>':''}${money(r.final_line_price/100)}</div></article>`
 }).join('')
 return rows+`<div class="rs-total"><strong>小計</strong><strong>${money(cart.total_price/100)}</strong></div><p class="rs-note">${preview?'閲覧用のバッグです。注文や決済は行われません。':'送料は購入手続きで確定します。'}</p>${preview?'<a class="cta buy" href="'+dest('shop')+'">買い物を続ける'+icon('arrow')+'</a>':'<form method="post" action="'+esc(root)+'cart"><button type="submit" name="checkout" class="cta buy">購入手続きへ'+icon('arrow')+'</button></form>'}`
}
function drawBag(){if(site.page==='cart'&&!preview){view.innerHTML='<section class="rs-cart"><h1>Shopping bag</h1>'+bagHtml()+'</section>';close()}else panel('Shopping bag',bagHtml())}
async function sync(action,idx,by){
 if(busy)return
 busy=true
 const parent=dialog.open?drawer:view
 parent.setAttribute('aria-busy','true')
 try{
 if(action==='add'){
  let batch={}
  for(let j of chosen){const v=active.variants[j];if(!active.live||!v.available)throw Error('現在購入できません。');batch[v.id]=(batch[v.id]||0)+1}
  if(preview){for(let [v,qty] of Object.entries(batch)){let row=localbag.find(b=>b.v===v);if(row)row.qty+=qty;else localbag.push({id:active.id,v,qty})}}
  else await request('/add',{items:Object.entries(batch).map(([id,quantity])=>({id:Number(id),quantity}))})
 }
 if(action==='change'){
 let r=cart.items[idx],quantity=by?Math.max(r.quantity+by,0):0
 if(preview){if(quantity)localbag[idx].qty=quantity;else localbag.splice(idx,1)}
 else cart=await request('/change',{id:r.key,quantity})
 }
 if(preview){save('demo',localbag);cart=previewCart()}else if(action!=='change')cart=await request('')
 drawBag();update()
 }catch(err){panel('Shopping bag','<div class="empty">'+esc(err.message)+'<a class="textlink" href="'+esc(root)+'cart">バッグを確認する</a></div>')}
 finally{busy=false;parent.removeAttribute('aria-busy')}
}
function route(){
 clearTimeout(timer);$("#status").classList.remove("on")
 dockObserver?.disconnect();close();let [k,a,variant]=location.hash.slice(1).split('/')
 if(preview && k==='item' && (a==='rs21'||a==='rs03')){
  k='shop';a=a==='rs03'?'necklaces':'earrings'
  history.replaceState(history.state,'',dest(k,a))
 }
 if(!preview){
  if(site.page==='page'&&location.pathname.endsWith('/pages/catalog'))site.page='list-collections'
  if(site.page==='collection'||site.page==='list-collections'){a=categories.includes(k)?k:site.category;k='shop'}
  else if(site.page==='product'){a=items.find(x=>x.handle===site.handle)?.id;k='item'}
  else if(site.page==='cart'){sync();return}
  else if(site.page==='search'){catalogue('all');open('search');$('#q').value=new URLSearchParams(location.search).get('q')||'';search($('#q').value);return}
  else if(site.page!=='index'){update();return}
  else if(k!=='looks')k='home'
 }
 slide=0;filter='all';sort='default'
 if(k==='shop')catalogue(categories.includes(a)||preview&&a==='next'?a:'all')
 else if(k==='item'&&item(a))pdp(item(a),variant)
 else if(k==='looks')view.innerHTML='<section class="looks"><div class="section-title"><h1>Lookbook</h1>'+link(dest('shop'),'Shop All')+'</div>'+lookGrid(looks)+'</section>'
 else if(k==='item'&&!preview)return
 else home()
 if(preview)document.title='ARCLIT — '+(k==='item'?item(a)?.name:k==='shop'?names[a]||'Shop All':'RED SHIFT')
 update();window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
 let el=e.target.closest('button,a')
 if(!el){if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)close();return}
 if(el.tagName==='A'){if(dialog.open)close();if(el.getAttribute('href')===location.hash&&location.hash)route();return}
 let d=el.dataset
 if(d.close!==undefined)close()
 if(d.open)open(d.open)
 if(d.action==='top')window.scrollTo({top:0,behavior:'smooth'})
 if(d.fave){fav=fav.includes(d.fave)?fav.filter(k=>k!==d.fave):[d.fave,...fav];save('saved',fav);update();toast(fav.includes(d.fave)?'お気に入りに追加しました':'お気に入りから削除しました')}
 if(d.slide)moveSlide(+d.slide)
 if(d.info&&info[d.info]&&el.closest('#order')&&dialog.open){let note=$('#quick-guide');if(note)note.remove();else el.closest('#order').insertAdjacentHTML('beforeend','<p id="quick-guide" class="rs-note">'+info.size[1]+'</p>');return}
 if(d.info&&info[d.info])panel('Guide','<div class="info"><h3>'+info[d.info][0]+'</h3><p>'+info[d.info][1]+'</p></div>')
 if(d.length!==undefined){$('.lengths button[aria-pressed=true]')?.focus({preventScroll:true});$('.tennis .buybox').scrollIntoView({block:'start'})}
 if(d.quick){priorSelection={active,chosen,photoNo};select(item(d.quick),d.variant);panel('Quick shop',mini(quickItem())+'<div id="order">'+order(active)+'</div>')}
 if(d.mode)switchChainPhotos(d.mode)
 if(d.step)showPhoto(photoNo+Number(d.step))
 if(d.shot)showPhoto(Number(d.shot))
 if(d.reset!==undefined){filter='all';catalogue(currentCat)}
 if(d.choice||d.set){
 if(d.set){while(chosen.length<+d.set)chosen.push(chosen[0]);chosen.length=+d.set}
 else{chosen[+d.row]=+d.choice;if(active.id!=='tennis'&&active.pics.length>1&&!dialog.open)showPhoto(active.colourGalleries?photoNo:(active.variantShots?.[+d.choice]??+d.choice))}
 let box=el.closest('#order');box.innerHTML=order(active)
 if(dialog.open&&active.colourGalleries)dialog.querySelector('.mini').outerHTML=mini(quickItem())
 if(active.colourGalleries&&d.choice!=null)box.querySelector('[data-choice="'+d.choice+'"]').focus({preventScroll:true})
 if(active.feature){
  $('.chain-dock small').textContent=box.querySelector('.amt').firstChild.textContent
  const sel=d.set?'[data-set="'+d.set+'"]':'[data-row="'+d.row+'"][data-choice="'+d.choice+'"]'
  box.querySelector(sel)?.focus({preventScroll:true})
 }
 if(!preview&&!dialog.open){let url=new URL(location.href);url.searchParams.set('variant',active.variants[chosen[0]].id);history.replaceState(null,'',url)}
 }
 if(d.add!==undefined)sync('add')
 if(d.change)sync('change',+d.change,+d.by)
})
dialog.addEventListener('close',()=>{if(!dialog.open){restorePage();document.body.classList.remove('locked')}})
document.addEventListener('change',e=>{if(e.target.id==='sort'||e.target.id==='filter'){if(e.target.id==='sort')sort=e.target.value;else filter=e.target.value;catalogue(currentCat)}})
document.addEventListener('input',e=>{if(e.target.id==='q')search(e.target.value)})
addEventListener('hashchange',route)
addEventListener('pageshow',e=>{if(e.persisted&&!preview)request('').then(c=>{cart=c;update();if(site.page==='cart')drawBag()}).catch(()=>{})})
route()

})();