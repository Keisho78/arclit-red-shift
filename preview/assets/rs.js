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
const names={all:'Shop All',new:'New Arrivals',available:'In Stock',necklaces:'Necklaces',pendants:'Pendants',bracelets:'Bracelets',rings:'Rings',earrings:'Earrings',watches:'Watches',eyewear:'Eyewear'}
const ja={all:'すべて',new:'新着',available:'販売中',necklaces:'ネックレス',pendants:'ペンダント',bracelets:'ブレスレット',rings:'リング',earrings:'ピアス',watches:'時計',eyewear:'アイウェア'}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const read=k=>{try{let v=JSON.parse(localStorage.getItem('rs3-'+k));return Array.isArray(v)?v:[]}catch{return []}}
const save=(k,v)=>{try{localStorage.setItem('rs3-'+k,JSON.stringify(v))}catch{}}
const money=n=>new Intl.NumberFormat('ja-JP',{style:'currency',currency:site.currency}).format(n).replace('￥','¥')
const img=k=>site.assets[k]||k
const items=site.items.filter(p=>p&&p.variants.length&&p.pics.length).map(p=>({...p,price:Math.min(...p.variants.map(v=>v.price)),stock:p.variants.some(v=>v.available)}))
const categories=Object.keys(names).filter(k=>k==='all'||k==='new'||k==='available'&&items.some(p=>p.live&&p.stock)||items.some(p=>p.cat===k))
const item=id=>items.find(p=>p.id===id)
const dest=(kind,id='')=>preview?'#'+kind+(id?'/'+id:''):kind==='home'?root:kind==='looks'?root+'#looks':kind==='item'?root+'products/'+encodeURIComponent(item(id).handle):kind==='cart'?root+'cart':root+'collections/all'+(id&&id!=='all'?'#'+id:'')
const link=(url,label)=>'<a class="textlink" href="'+url+'">'+label+icon('arrow')+'</a>'
const pic=(src,alt,cls='',lazy=true)=>`<img class="${cls}" src="${esc(img(src))}" alt="${esc(alt)}" ${lazy?'loading="lazy"':''} decoding="async">`
const forId=(p,cls='')=>`<a class="${cls}" href="${dest('item',p.id)+(p.variant?(preview?'/':'?variant=')+p.variant:'')}">`
// The Pages catalog hands off only public, verified variants. The standalone file stays offline.
const linkedCatalog=preview&&items.some(p=>p.live&&p.variants.some(v=>v.shopifyId))
const bagKey=linkedCatalog?'store-bag':'demo'
function storefrontCart(){
 const lines=new Map()
 for(const row of localbag){
  const p=item(row.id),v=p?.variants.find(o=>o.id===row.v)
  if(!p?.live||!v?.available||!/^\d+$/.test(v.shopifyId)||!Number.isSafeInteger(row.qty)||row.qty<1)return ''
  lines.set(v.shopifyId,(lines.get(v.shopifyId)||0)+row.qty)
 }
 if(!lines.size)return ''
 return 'https://arclit.store/cart/'+Array.from(lines,([id,n])=>id+':'+n).join(',')+'?storefront=true'
}
function handoff(){
 const url=storefrontCart()
 if(!url)return '<p class="rs-note">選択した商品を確認できません。商品を選び直してください。</p>'
 return `<p class="rs-note">ARCLIT公式ストアに移動します。価格・在庫・割引は移動先でご確認ください。</p><a href="${esc(url)}" class="cta buy" data-shopify-cart>公式ストアでカートを確認${icon('diag')}</a><button class="keep-shopping" data-close>買い物を続ける</button>`
}

let fav=read('saved').filter(id=>item(id)),localbag=read(bagKey).filter(x=>x&&item(x.id)?.live&&item(x.id).variants.some(v=>v.id===x.v&&v.available)&&Number.isInteger(x.qty)&&x.qty>0)
let timer,photoNo=0,sort='default',filter='all',active,chosen=[],busy=false,currentCat='all',cart=null
function toast(msg){let bar=$('#status');bar.textContent=msg;bar.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>bar.classList.remove('on'),2500)}
function update(){
 $('#dot').hidden=!fav.length
 document.querySelectorAll('[data-fave]').forEach(b=>b.setAttribute('aria-pressed',fav.includes(b.dataset.fave)))
 const n=preview?localbag.reduce((a,b)=>a+b.qty,0):cart?.item_count??site.count??0;$('#count').textContent=n||'';$('#count').parentElement.setAttribute('aria-label','バッグ '+n+'点')
}
function like(p){return `<button type="button" class="like" aria-label="${esc(p.name)}をお気に入り" data-fave="${p.id}">${icon('heart')}</button>`}
function photo(p){return `<div class="photo ${p.worn?"worn":p.cat==="necklaces"?"chain-shot":""} p-${p.id} ${p.supplier?"supply":""}">${pic(p.pics[0],p.name,'object')}</div>`}
function card(p){
 let was=p.variants.find(v=>v.price===p.price)?.was
 return `<article class="card">${forId(p)}${photo(p)}${!p.live?'<span class="new">販売準備中</span>':!p.stock?'<span class="new">売り切れ</span>':''}<div class="meta"><h3>${esc(p.name)}${p.finish?"<small>"+esc(p.finish)+"</small>":""}</h3><span>${money(p.price)}${p.variants.some(v=>v.price>p.price)?'〜':''} ${was>p.price?'<s>'+money(was)+'</s>':''}</span></div></a>${like(p)}${p.stock?'<button class="quick" aria-label="'+esc(p.name)+'の仕様を選択" data-quick="'+p.id+'" data-variant="'+(p.variant||'')+'">'+icon('add')+'</button>':''}</article>`
}
const grid=list=>'<div class="grid">'+list.map(card).join('')+'</div>'
const shelf=(title,list,href)=>list.length?`<section class="shelf"><div class="section-title"><h2>${title}</h2>${link(href,'すべて見る')}</div>${grid(list)}</section>`:''
if($('#cover img'))site.assets['rs-campaign-red']=$('#cover img').src
function hero(){
 return `<section class="hero" aria-labelledby="campaign-title">
 <img src="${esc(img('rs-campaign-red'))}" width="1760" height="1760" alt="シルバーのチェーンを重ねた赤髪の二人" fetchpriority="high">
 <div class="campaign"><h1 id="campaign-title">Iced <em>Out</em></h1>${link(dest('shop'),'すべての商品を見る')}</div>
 </section>`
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
const campaign=site.assets['him-look']&&site.assets['her-look']&&item('rs01')&&item('rs07')
const looks=[
 campaign?['him-look','Heavy Rotation','rs01',[["rs26",32.1,27,"l"],["rs01",54.5,51.5,"r"],["rs07",43.8,71.6,"l"],["watch",86.8,87.3,"l"]]]:['tennis8','Heavy Rotation','tennis',[['tennis',55,70]]],
 campaign?['her-look','After Hours','tennis',[['veil',16.7,32,'l'],['rs24',66.8,36.6,'r'],['tennis',53,69.3,'r'],['rs17',19.8,76.1,'l']]]:['tennis5','After Hours','tennis',[['tennis',31,81]]],
 ['watch8','Golden Hour','watch',[]],['veil6','Clear Vision','veil',[]]
].filter(x=>item(x[2]))
const lookGrid=list=>`<div class="duo">${list.map(([src,label,id,pins],i)=>`<article class="look">${pic(src,label+' / '+(pins.length?pins.map(([k])=>item(k)?.name).filter(Boolean).join('、'):item(id).jp)+'の着用イメージ')}
 ${pins.filter(([k])=>item(k)).map(([k,x,y,dir='r'])=>`<a class="pin" data-dir="${dir}" title="${esc(item(k).name)}" href="${dest('item',k)}" style="left:${x}%;top:${y}%" aria-label="Look 0${i+1}　${esc(item(k).name)}を見る"><span>${icon('add')}</span></a>`).join('')}
 <a class="looklabel" href="${dest('item',id)}"><span>${esc(item(id).name)}</span>${icon('diag')}</a></article>`).join('')}</div>`
function home(){
 view.innerHTML=hero()+shelf('New Arrivals',arrivals(),dest('shop','new'))+
 `<section class="looks"><div class="section-title"><h2>Shop the Look</h2>${link(dest('looks'),'ルック一覧')}</div>${lookGrid(looks.slice(0,2))}</section>`+
 shelf('Essentials',essentials(),dest('shop'))+
 `<section class="story" aria-labelledby="ice-title">${pic(site.assets["story-ice"]?"story-ice":"macro","傷の入った鉄板に重なるシルバーのキューバンチェーン")}<div><h2 id="ice-title">More Ice.<br><em>Less Noise.</em></h2>${link(dest("shop"),"すべての商品を見る")}</div></section>`
}
const crumb=label=>`<nav aria-label="パンくず" class="trail"><a href="${dest('home')}">ホーム</a>${icon('next')}${label}</nav>`
function catalogue(c){
 currentCat=c
 let list=c==='new'?arrivals():items.filter(p=>c==='all'||p.cat===c||c==='next'&&!p.live||c==='available'&&p.live&&p.stock)
 list=list.filter(p=>filter==='all'||filter==='live'&&p.live&&p.stock||filter==='low'&&p.price<10000||filter==='high'&&p.price>=10000)
 if(sort!=='default')list.sort((a,b)=>(a.price-b.price)*(sort==='asc'?1:-1))
 const nav=categories.map(k=>`<a href="${dest('shop',k)}" ${k===c?'aria-current="page"':''}>${ja[k]}</a>`).join('')
 const opt=(opts,value)=>Object.entries(opts).map(([k,v])=>`<option value="${k}" ${k===value?'selected':''}>${v}</option>`).join('')
 const filters={all:'絞り込み',...(c==='available'?{}:{live:'販売中のみ'}),...(site.currency==='JPY'?{low:'1万円未満',high:'1万円以上'}:{})}
 view.innerHTML=`<section class="catalog"><div class="collection-title"><h1>${c==='next'?'Next Drop':names[c]}</h1><span aria-live="polite">${list.length}点</span></div>
 <nav aria-label="商品カテゴリー" class="rs-tabs">${nav}</nav>
 <div class="rs-opts"><label>${icon('filters')}<select aria-label="絞り込み" id="filter">${opt(filters,filter)}</select>${icon('down')}</label>${filter!=='all'?'<button data-reset aria-label="絞り込みを解除">'+icon('close')+'</button>':''}<label><select aria-label="並び替え" id="sort">${opt({default:'おすすめ順',asc:'価格の安い順',desc:'価格の高い順'},sort)}</select>${icon('down')}</label></div>
 ${list.length?grid(list):'<div class="empty">条件に合う商品がありません。<button class="textlink" data-reset>絞り込みを解除</button></div>'}</section>`
 const target=$('.rs-tabs [aria-current]'),tabs=$('.rs-tabs')
 if(target)tabs.scrollLeft=target.offsetLeft-(tabs.clientWidth-target.offsetWidth)/2
 update()
}
const acc=(t,b)=>`<details><summary>${t}${icon('add')}</summary><p>${b}</p></details>`
const info={size:['サイズガイド','チェーンはひもを首に沿わせ、留めたい位置で長さを測ってください。18インチは約45.7cm、20インチは約50.8cm、22インチは約55.9cm、24インチは約61cmです。'],care:['お手入れ方法','着用後は柔らかい乾いた布で汗や皮脂を拭き取ってください。入浴や運動の前には外し、傷を防ぐため一点ずつ保管してください。'],guide:['配送・返品','送料や配送日数、返品条件については各ポリシーをご確認ください。<br>'+site.links]}
function gallery(p){
 let k=p.pics[photoNo]
 return `<div data-photo="${esc(k)}" class="mainpic rs-main ${p.views?"view-set":""} ${p.feature?(["tennis1","tennis2","tennis7"].includes(k)?"chain-white":"duo-photo"):""} ${p.live||p.supplier?'':'concept'}">${pic(k,p.name+' '+(p.views?.[photoNo]||photoNo+1),['tennis2','tennis7'].includes(k)?'detail-white':'',false)}${p.pics.length>1?'<div class="rs-pair"><button data-step="-1" aria-label="前の画像">'+icon('prev')+'</button><button data-step="1" aria-label="次の画像">'+icon('next')+'</button></div>':''}</div>`+(p.pics.length>1?`<div class="thumbs" style="--shots:${p.pics.length}">${p.pics.map((k,i)=>`<button data-shot="${i}" aria-label="${esc(p.views?.[i]||'画像'+(i+1))}" aria-pressed="${i===photoNo}">${pic(k,'')}</button>`).join('')}</div>`:'')
}
function showPhoto(i){if(!$('.gallery'))return;
 const focused=$('.gallery').contains(document.activeElement)?document.activeElement.dataset:null
 const group=active.colourGalleries?.[chosen[0]]
 const current=group?{...active,...group}:active
 photoNo=(i+current.pics.length)%current.pics.length;$('.gallery').innerHTML=gallery(current);swipe($('.rs-main'),d=>showPhoto(photoNo+d));if(focused){
  for(const key of ['shot','step'])if(focused[key]!=null)document.querySelector('.gallery [data-'+key+'="'+focused[key]+'"]')?.focus({preventScroll:true})
 }
 let t=$('.thumbs [aria-pressed=true]');if(t)t.parentElement.scrollLeft=t.offsetLeft+(t.offsetWidth-t.parentElement.offsetWidth)/2}
const tiers=[0,10,20,25]
function order(p){
 const chain=p.id==='tennis',qty=chosen.length
 let chosenList=chosen.map(i=>p.variants[i]),base=chosenList.reduce((s,v)=>s+v.price,0),was=chosenList.reduce((s,v)=>s+Math.max(v.was||0,v.price),0),sum=chain?Math.round(base*(100-tiers[qty-1])/100):base
 if(p.feature)return chainOrder(p,qty,base,was,sum)
 return `<div class="amt" aria-live="polite">${money(sum)} ${was>sum?'<s>'+money(was)+'</s> <b>'+(site.currency==='JPY'?(was-sum).toLocaleString('ja-JP')+'円':money(was-sum))+'OFF</b>':''}</div>
 ${qty>1?'<p class="rs-break">セール分 '+money(was-base)+' ＋ セット割 '+money(base-sum)+'</p>':''}
 ${dialog.open||priorSelection?'<p class="rs-spec">'+esc(p.spec)+'</p>':''}
 ${chain&&site.currency==='JPY'&&p.stock?`<div class="size-label">本数を選択</div><div class="sizes rs-count">${tiers.map((r,i)=>`<button data-set="${i+1}" aria-pressed="${qty===i+1}">${i+1}本${i?'<small>−'+r+'%</small>':''}</button>`).join('')}</div>`:''}
 ${p.variants.length>1?chosen.map((c,k)=>`<div class="size-label">${chain?(qty>1?k+1+'本目の':'')+'長さ　'+esc(p.variants[c].name):'カラー'}${chain?'<button data-info="size">サイズガイド</button>':''}</div><div class="sizes${p.colourGalleries||p.id==='veil'?' finish-options':''}">${p.variants.map((v,i)=>`<button data-choice="${i}" data-row="${k}" aria-pressed="${i===c}" ${!v.available&&p.live?'disabled':''}>${esc(chain?v.name.split('インチ')[0]+'″':(p.colourGalleries?.[i]?.label||v.name))}</button>`).join('')}</div>`).join(''):''}
 ${p.live&&p.stock?'<button class="cta buy" data-add>バッグに追加'+icon('bag')+'</button>':'<div class="availability"><strong>'+(p.live?'売り切れ':'販売準備中')+'</strong>'+(p.live?'':'<p>'+esc(p.notice||'発売前のため、仕様・価格は変更になる場合があります。')+'</p>')+(categories.includes('available')?link(dest('shop','available'),'販売中の商品を見る'):'')+'</div>'}`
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
 ${site.currency==='JPY'&&p.stock?`<details class="bundle" ${(dialog.open?drawer:view).querySelector('.bundle[open]')?'open':''}><summary>${qty}本 <span>${qty>1?'セット割 '+tiers[qty-1]+'%OFF':'2〜4本で最大25%OFF'}</span>${icon('add')}</summary><div class="sizes rs-count">${tiers.map((r,i)=>`<button data-set="${i+1}" aria-pressed="${qty===i+1}">${i+1}本${i?'<small>−'+r+'%</small>':''}</button>`).join('')}</div></details>`:''}
 ${p.stock?'<button class="cta buy" data-add>バッグに追加'+icon('arrow')+'</button>':'<div class="rs-coming">Sold Out</div>'}`
}
function tennisPage(original,variant){
 const p={...original,feature:true}
 select(p,variant)
 const pair=(item('rs10')?[item('rs10'),item('rs25')]:[item('watch')]).filter(Boolean)
 const rec=selection(['rs07','rs15','veil','watch']).filter(q=>q!==original&&!pair.includes(q))
 if(rec.length===1&&item('veil')===rec[0]&&item('veil').variants.length===2)rec.splice(0,1,colour(item('veil'),0),colour(item('veil'),1))
 view.innerHTML=`<section class="product tennis">${crumb('<a href="'+dest('shop',p.cat)+'">ネックレス</a>'+icon('next')+'<span>'+esc(p.name)+'</span>')}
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
 ${pair.map(mini).join('')}${link(dest('looks'),'ルック一覧')}</div></article>
 ${shelf('You May Also Like',rec.filter(Boolean),dest('shop'))}
`
 showPhoto(0)
 attachOrderBar(p)
}
let dockObserver, priorSelection

function select(p,variant){active=p;let i=p.variants.findIndex(v=>v.available);if(!preview&&site.handle===p.handle){let j=p.variants.findIndex(v=>v.id===new URLSearchParams(location.search).get('variant')&&v.available);if(j>=0)i=j}if(variant){let pos=p.variants.findIndex(v=>v.id===variant&&v.available);if(pos>=0)i=pos}chosen=[Math.max(i,0)];photoNo=p.id==='tennis'||p.colourGalleries?0:Math.min(p.variantShots?.[chosen[0]]??chosen[0],p.pics.length-1)}
function pdp(p,variant){
 if(p.id==='tennis')return tennisPage(p,variant)
 select(p,variant)
 const related=items.filter(q=>q!==p&&q.cat===p.cat),rec=[...related,...items.filter(q=>q!==p&&!related.includes(q))].slice(0,4)
 view.innerHTML=`<section class="product ${p.cat==="necklaces"?"chain-page":""}">${crumb('<a href="'+dest('shop',p.cat)+'">'+ja[p.cat]+'</a>'+icon('next')+'<span>'+esc(p.name)+'</span>')}
 <div class="columns"><div class="gallery"></div><div class="buybox">
 <div class="labelrow"><h1>${esc(p.name)}</h1>${like(p)}</div>
 <p class="metal">${esc(p.jp)}<span>${esc(p.spec)}</span></p>
 <div id="order">${order(p)}</div>
 <p class="desc">${esc(p.body)}</p>
 <div class="details">${acc('商品詳細',esc(p.jp)+'<br>'+esc(p.spec))}${acc(...info.care)}${acc(...info.guide)}</div></div></div></section>`+wearPanel(p)+shelf('You May Also Like',rec,dest('shop'))
 showPhoto(photoNo)
 attachOrderBar(p)
}
function wearPanel(p){
 if(p.id==="veil"&&site.assets.veil6)return `<section class="wear eyewear-fit"><div>${pic("veil6","シルバーのリムレスグラス着用イメージ")}<button data-finish="0" type="button" aria-label="シルバーを選ぶ" ${p.variants[0].available?"":"disabled"}>Rimless in Silver ${icon("arrow")}</button></div></section>`
 const cuban=p.id==='rs01'||p.id==='rs02'
 const wrist=p.id==='watch'
 if(!cuban&&!wrist)return ''
 const ids=['rs02','rs01']
 if(cuban&&!ids.every(id=>item(id)&&site.assets[id+'-men']&&site.assets[id+'-women']))return ''
 if(wrist&&(!site.assets.watch7||!site.assets.watch8||p.variants.length!==2))return ''
 const widths=who=>ids.map((id,i)=>{
  const here=p.id===id, tag=here?'div':'a', label=i?'20mm':'18mm',name=item(id).name.replace(label,'').trim()
  return `<${tag} ${here?'aria-current="page"':'href="'+dest('item',id)+'"'}>${pic(id+'-'+who,name+' '+label+' 着用イメージ')}<span><strong>${label}</strong>${here?'<small>表示中</small>':icon('arrow')}</span><em>${esc(name)}</em></${tag}>`
 }).join('')
 const watch=()=>['Silver','Gold'].map((title,i)=>`<button type="button" data-finish="${i}" aria-label="${esc(p.variants[i].name)}を選ぶ" ${p.variants[i].available?'':'disabled'}>${pic(i?'watch8':'watch7',p.variants[i].name+' 着用イメージ')}<span><strong>${title}</strong>${icon('arrow')}</span></button>`).join('')
 return `<section class="wear ${wrist?'on-wrist':''}"><div><header><h2>${wrist?'On the Wrist':'幅を見比べる'}</h2>${wrist?'': '<div role="group" aria-label="着用モデル"><button data-wear="men" aria-pressed="true">男性</button><button data-wear="women" aria-pressed="false">女性</button></div>'}</header><div class="wear-pair" data-model="men">${wrist?watch():widths('men')}</div>${cuban?'<div class="wear-pair" data-model="women" hidden>'+widths('women')+'</div>':''}</div></section>`
}
document.addEventListener('click',e=>{
 const button=e.target.closest('.wear button')
 if(!button)return
 const {wear,finish}=button.dataset
 if(wear){
  button.closest('.wear').querySelectorAll('[data-wear]').forEach(b=>b.setAttribute('aria-pressed',b===button))
  button.closest('.wear').querySelectorAll('[data-model]').forEach(g=>g.hidden=g.dataset.model!==wear)
 }
 if(finish!=null){
  const option=document.querySelector('#order [data-choice="'+finish+'"]')
  if(!option||option.disabled)return
  option.click()
  showPhoto(0)
  document.querySelector('.product .columns').scrollIntoView({block:'start'})
 }
})
function attachOrderBar(p){
 if(!p.live||!p.stock||!['watch','veil','tennis'].includes(p.id))return
 const chain=p.id==='tennis'
 view.insertAdjacentHTML('beforeend',`<div class="chain-dock" hidden><div>${esc(p.name)}<small></small></div><button type="button" class="cta" data-to-options>${chain?'長さ':'カラー'}を選ぶ ${icon('add')}</button></div>`)
 const bar=$('.chain-dock'),orderBox=$('.product #order')
 const refresh=()=>{
  const price=orderBox.querySelector('.amt').firstChild.textContent.trim()
  bar.querySelector('small').textContent=price+(chain?'':'　'+(orderBox.querySelector('[data-choice][aria-pressed=true]')?.textContent||''))
 }
 refresh()
 orderBox.addEventListener('selectionchangeprice',refresh)
 bar.querySelector('button').addEventListener('click',()=>{
  orderBox.querySelector('[data-choice][aria-pressed=true]')?.focus({preventScroll:true})
  $('.product .buybox').scrollIntoView({block:'start',behavior:'instant'})
 })
 dockObserver=new IntersectionObserver(([entry])=>{bar.hidden=entry.boundingClientRect.bottom>0||entry.isIntersecting},{threshold:0,rootMargin:'0px 0px 150% 0px'})
 dockObserver.observe(orderBox)
}

function restorePage(){if(priorSelection){({active,chosen,photoNo}=priorSelection);priorSelection=null}}
function close(){restorePage();dialog.close();document.body.classList.remove('locked')}
function panel(title,html,kind=''){
 dialog.className=kind;drawer.innerHTML=`<div class="panel-head"><h2 id="panelTitle">${title}</h2><button data-close aria-label="閉じる">${icon('close')}</button></div><div class="panel-content">${html}</div>`
 if(!dialog.open)dialog.showModal()
 document.body.classList.add('locked');update();drawer.querySelector('input,button,a')?.focus()
}
const quickItem=()=>active.colourGalleries||active.id==='veil'?colour(active,chosen[0]):active
const mini=p=>forId(p,'mini')+'<div class="mini-img">'+photo(p)+'</div><div>'+esc(p.name)+'<br><small>'+money(p.price)+(p.live?(p.stock?'':'　売り切れ'):'　販売準備中')+'</small></div>'+icon('next')+'</a>'
function search(q){
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96)).replace(/メガネ|眼鏡/g,'グラス').replace(/腕時計/g,'時計').replace(/ミリ/g,'mm').replace(/[\s・-]+/g,'')
 let keys=q.trim().split(/\s+/).map(norm)
 let f=items.filter(p=>keys.every(k=>norm([p.jp,p.name,p.spec,names[p.cat],ja[p.cat],...(p.colourGalleries||[]).map(x=>x.label),...p.variants.map(v=>v.name)].join(' ')).includes(k)))
 $('#matches').innerHTML='<div class="results-title">'+(q?f.length+' 件':'おすすめ')+'</div>'+(q?f:items.slice(0,5)).map(mini).join('')+(f.length?'':'商品が見つかりません。別の色や商品名でお試しください。')
}
function open(k){
 if(k==='menu'){
  const entry=c=>`<a href="${dest('shop',c)}" ${location.hash===dest('shop',c)?'aria-current="page"':''}>${names[c]}<small>${ja[c]}</small>${icon('next')}</a>`
  panel('Menu',`<nav class="categories" aria-label="メインメニュー">${categories.map(entry).join('')}<a href="${dest('looks')}">Lookbook<small>ルック一覧</small>${icon('diag')}</a></nav><div class="rs-menu">${site.links}</div>`,'menu')
 }
 if(k==='saved')panel('Wishlist',fav.length?fav.map(id=>'<div class="saved-row">'+mini(item(id))+like(item(id))+'</div>').join(''):'<div class="empty">お気に入りはまだありません。'+link(dest('shop'),'すべての商品を見る')+'</div>')
 if(k==='search'){panel('Search','<label class="query">'+icon('search')+'<input id="q" type="search" aria-label="商品を検索" placeholder="商品名、カテゴリー、カラー"></label><div id="matches"></div>');search('');$('#q').focus()}
 if(k==='bag')sync()
}
async function request(path,body){
 const res=await fetch(root+'cart'+path+'.js',{method:body?'POST':'GET',headers:{'Content-Type':'application/json','Accept':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store'})
 const j=await res.json()
 if(!res.ok||j.status>=400)throw Error(j.description||'カートを更新できませんでした。')
 return j
}
function previewCart(){
 let rows=localbag.map(b=>{let p=item(b.id),v=p.variants.find(v=>v.id===b.v);return {key:v.id,product_title:p.name,variant_title:v.name,quantity:b.qty,handle:p.handle,original_line_price:Math.max(v.price,v.was||0)*100*b.qty,final_line_price:v.price*100*b.qty}})
 let n=rows.filter(r=>r.handle===item('tennis').handle).reduce((s,r)=>s+r.quantity,0)
 rows.forEach(r=>{if(r.handle===item('tennis').handle)r.final_line_price*=1-tiers[Math.min(n,4)-1]/100})
 return {items:rows,total_price:rows.reduce((s,r)=>s+r.final_line_price,0)}
}
function bagHtml(){
 if(!cart.items.length)return '<div class="empty">'+star+'バッグは空です。'+link(dest('shop'),'すべての商品を見る')+'</div>'
 let rows=cart.items.map((r,i)=>{
 let p=items.find(p=>p.handle===r.handle),idx=p?.variants.findIndex(v=>String(r.variant_id||r.key)===v.id)
 let thumb=p?.colourGalleries?.[idx]?.pics[0]??(p?p.pics[p.id!=='tennis'&&idx===1&&p.pics.length>1?1:0]:r.image)
 return `<article class="line"><div class="mini-img ${p?.cat==="necklaces"?"chain-shot":""}">${thumb?pic(thumb,''):''}</div><div class="line-mid">${p?forId({...p,variant:p.variants[idx]?.id})+esc(p.name)+'</a>':esc(r.product_title)}<div class="rs-jp">${esc(r.variant_title)}</div><div class="qty"><button aria-label="1点減らす" data-change="${i}" data-by="-1">${icon('minus')}</button>${r.quantity}<button aria-label="1点増やす" data-change="${i}" data-by="1">${icon('add')}</button></div></div><div class="rs-end"><button data-change="${i}" data-by="0" aria-label="削除">${icon('close')}</button>${r.original_line_price>r.final_line_price?'<s>'+money(r.original_line_price/100)+'</s>':''}${money(r.final_line_price/100)}</div></article>`
 }).join('')
 const savings=preview?Math.round(cart.items.reduce((s,r)=>s+r.original_line_price,0)-cart.total_price):0
 return rows+(savings>0?'<div class="bag-saving">割引合計<span>−'+money(savings/100)+'</span></div>':'')+`<div class="rs-total"><strong>小計</strong><strong>${money(cart.total_price/100)}</strong></div>`+(linkedCatalog?handoff():`<p class="rs-note">${preview?'閲覧用のバッグです。注文や決済は行われません。':'送料は購入手続きで確定します。'}</p>${preview?'<a class="cta buy" href="'+dest('shop')+'">買い物を続ける'+icon('arrow')+'</a>':'<form method="post" action="'+esc(root)+'cart"><button type="submit" name="checkout" class="cta buy">購入手続きへ'+icon('arrow')+'</button></form>'}`)
}
function drawBag(){if(site.page==='cart'&&!preview){view.innerHTML='<section class="rs-cart"><h1>Shopping bag</h1>'+bagHtml()+'</section>';close()}else panel('Shopping Bag',bagHtml(),'bag')}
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
 if(preview){save(bagKey,localbag);cart=previewCart()}else if(action!=='change')cart=await request('')
 const bagTop=action==='change'?drawer.querySelector('.panel-content')?.scrollTop:0
 drawBag();update()
 if(bagTop&&drawer.querySelector('.panel-content'))drawer.querySelector('.panel-content').scrollTop=bagTop
 }catch(err){panel('Shopping bag','<div class="empty">'+esc(err.message)+'<a class="textlink" href="'+esc(root)+'cart">バッグを確認する</a></div>')}
 finally{busy=false;parent.removeAttribute('aria-busy')}
}
// Each catalog entry keeps its own filter, sort and reading position.
if(preview && 'scrollRestoration' in history)history.scrollRestoration='manual'
function rememberListing(){
 if(!preview||!view.querySelector('.hero,.catalog,.looks'))return
 history.replaceState({...history.state,listing:{hash:location.hash,y:scrollY,filter,sort,tabs:$('.rs-tabs')?.scrollLeft||0}},'')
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
 const listing=preview&&history.state?.listing?.hash===location.hash?history.state.listing:null
 filter=listing?.filter||'all';sort=listing?.sort||'default'
 if(k==='shop')catalogue(categories.includes(a)||preview&&a==='next'?a:'all')
 else if(k==='item'&&item(a))pdp(item(a),variant)
 else if(k==='looks')view.innerHTML='<section class="looks"><div class="section-title"><h1>Lookbook</h1>'+link(dest('shop'),'すべての商品を見る')+'</div>'+lookGrid(looks)+'</section>'
 else if(k==='item'&&!preview)return
 else home()
 if(preview)document.title='ARCLIT — '+(k==='item'?item(a)?.name:k==='shop'?names[a]||'Shop All':k==='looks'?'Lookbook':'Iced Out Jewelry')
 update();if(listing&&$('.rs-tabs'))$('.rs-tabs').scrollLeft=listing.tabs;window.scrollTo(0,listing?.y||0)
}
document.addEventListener('click',e=>{
 let el=e.target.closest('button,a')
 if(!el){if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)close();return}
 if(el.tagName==='A'){
  const href=el.getAttribute('href')
  if(preview&&href?.startsWith('#')&&href!==location.hash)rememberListing()
  if(dialog.open)close()
  if(location.hash&&href===location.hash){history.replaceState(null,'');route()}
  return
 }
 let d=el.dataset
 if(d.close!==undefined)close()
 if(d.open)open(d.open)
 if(d.action==='top')window.scrollTo({top:0,behavior:'smooth'})
 if(d.fave){const savedList=el.closest('.saved-row');fav=fav.includes(d.fave)?fav.filter(k=>k!==d.fave):[d.fave,...fav];save('saved',fav);update();if(savedList)open('saved');toast(fav.includes(d.fave)?'お気に入りに追加しました':'お気に入りから削除しました')}
 if(d.info&&info[d.info]&&el.closest('#order,#quick-order')&&dialog.open){let note=$('#quick-guide');if(note)note.remove();else el.closest('#order,#quick-order').insertAdjacentHTML('beforeend','<p id="quick-guide" class="rs-note">'+info.size[1]+'</p>');return}
 if(d.info&&info[d.info])panel('Guide','<div class="info"><h3>'+info[d.info][0]+'</h3><p>'+info[d.info][1]+'</p></div>')
 if(d.quick){priorSelection={active,chosen,photoNo};select(d.quick==='tennis'?{...item(d.quick),feature:true}:item(d.quick),d.variant);panel('Quick Shop',mini(quickItem())+'<div id="quick-order">'+order(active)+'</div>')}
 if(d.step)showPhoto(photoNo+Number(d.step))
 if(d.shot)showPhoto(Number(d.shot))
 if(d.reset!==undefined){filter='all';catalogue(currentCat);$('#filter')?.focus()}
 if(d.choice||d.set){
 if(d.set){while(chosen.length<+d.set)chosen.push(chosen[0]);chosen.length=+d.set}
 else{chosen[+d.row]=+d.choice;if(active.id!=='tennis'&&active.pics.length>1&&!dialog.open)showPhoto(active.colourGalleries?photoNo:(active.variantShots?.[+d.choice]??+d.choice))}
 let box=el.closest('#order,#quick-order');box.innerHTML=order(active);box.dispatchEvent(new Event('selectionchangeprice'))
 if(dialog.open&&(active.colourGalleries||active.id==='veil'))dialog.querySelector('.mini').outerHTML=mini(quickItem())
 if(d.choice!=null)box.querySelector('[data-choice="'+d.choice+'"]')?.focus({preventScroll:true})
 if(active.feature){
  const sel=d.set?'[data-set="'+d.set+'"]':'[data-row="'+d.row+'"][data-choice="'+d.choice+'"]'
  box.querySelector(sel)?.focus({preventScroll:true})
 }
 if(!preview&&!dialog.open){let url=new URL(location.href);url.searchParams.set('variant',active.variants[chosen[0]].id);history.replaceState(null,'',url)}
 }
 if(d.add!==undefined)sync('add')
 if(d.change)sync('change',+d.change,+d.by)
})
dialog.addEventListener('close',()=>{if(!dialog.open){restorePage();document.body.classList.remove('locked')}})
document.addEventListener('change',e=>{if(e.target.id==='sort'||e.target.id==='filter'){if(e.target.id==='sort')sort=e.target.value;else filter=e.target.value;const field=e.target.id;catalogue(currentCat);$('#'+field)?.focus({preventScroll:true})}})
document.addEventListener('input',e=>{if(e.target.id==='q')search(e.target.value)})
addEventListener('hashchange',route)
addEventListener('pageshow',e=>{if(e.persisted&&!preview)request('').then(c=>{cart=c;update();if(site.page==='cart')drawBag()}).catch(()=>{})})
route()

})();