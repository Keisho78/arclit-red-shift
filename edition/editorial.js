'use strict';

function visual({to,photo,portrait,alt,action,heading,copy,kind='',lead=false,productShot}){
 const source=portrait?`<source media="(max-width:760px)" srcset="${media(portrait)}">`:'';
 const priority=lead?'fetchpriority="high"':'loading="lazy"';
 return `<a data-editorial href="${to}" class="scene ${kind}">
  <picture>${source}<img src="${media(photo)}" ${priority} decoding="async" alt="${alt}"></picture>
  ${productShot?`<span class="on-set" aria-hidden="true"><span class="proof"><img loading="${lead?'eager':'lazy'}" src="${media(productShot)}" alt=""></span></span>`:''}
  ${heading?`<h2>${heading}</h2>`:''}
  <div class="scene-copy">
   ${copy?`<p>${copy}</p>`:''}
   <span>${action} ${arrow}</span>
  </div>
 </a>`;
}

function renderCollectionHome(){
 const [bracelet,cuban,tennis]=featured;
 const showcase=selection([...new Set([...groups,...catalog.map(p=>p.id)])]);
 const opening=visual({
  lead:true,kind:'opening',to:href(bracelet),photo:'hand-d',portrait:'hand-m',productShot:'rs12-hero',
  alt:'ゴールドのVault Bracelet 20mmを着けた手元',
  copy:'ヴォルト ブレスレット 20mm',action:'詳しく見る'
 });
 const chains=[
  {to:href(cuban),kind:'coil',photo:'garnet',productShot:'tone-gold-rs01',alt:'ゴールドのキューバンチェーン',action:'キューバンチェーン 20mm'},
  {to:href(tennis),kind:'on-model',photo:'tennis9',alt:'首元に沿うシルバーのテニスチェーン',action:'テニスチェーン 4mm'}
 ];
 const details=[
  {to:href(bracelet),photo:'case-empty',kind:'case',productShot:'rs12-hero',alt:'黒いARCLITの箱に収めたゴールドのブレスレット。箱は撮影イメージです',action:'ヴォルト ブレスレット'},
  {to:'#shop/earrings',photo:'walnut',kind:'ear',productShot:'rs22-hero',alt:'耳のオブジェに飾ったWhite Crossピアス',action:'ピアスコレクション'}
 ];
 const closing=visual({
  kind:'closing',to:'#looks',photo:'facade',alt:'木の格子と軒先を夕方の光が照らす街並みのイメージ',
  heading:'アークリット<br><span>ルックブック</span>',copy:'幅20mmのキューバンチェーンと、<br>4mmのテニスチェーン。首元での<br>見え方を着用写真でご紹介します。',action:'ルックブックを見る'
 });
 const pair=(items,label)=>`<section class="diptych" aria-label="${label}">${items.map(visual).join('')}</section>`;
 return `<div class="collection"><h1 class="sr">ARCLIT</h1>${opening}${pair(chains,'ネックレス')}${rail(showcase)}${pair(details,'ブレスレットとピアス')}${closing}</div>`;
}

const insta='https://www.instagram.com/arclit.jp/';
const footerGroup=(name,links)=>`<section><h3>${name}</h3>${links}</section>`;
$('footer').innerHTML=`
 <aside class="follow">
  <h2>アークリットの公式Instagramでは、新作のジュエリーや、ネックレスとブレスレットのコーディネートをご紹介しています。</h2>
  <a href="${insta}" rel="noopener" target="_blank"><span>@arclit.jp</span><b>フォロー</b></a>
 </aside>
 <nav class="directory" aria-label="フッターナビゲーション">
  ${footerGroup('アークリット','<a href="#shop/all">すべての商品</a><a href="#shop/new">新着情報</a><a href="#looks">ルックブック</a><a href="#shop/necklaces">ネックレス</a><a href="#shop/bracelets">ブレスレット</a><a href="#shop/earrings">ピアス</a>'+ext('/policies/legal-notice','特定商取引法に基づく表記')+ext('/policies/privacy-policy','プライバシーポリシー')+ext('/policies/terms-of-service','ご利用規約'))}
  ${footerGroup('カスタマーサービス',contact+ext('/policies/shipping-policy','配送について')+'<a href="#guide/shipping">お支払い方法</a>'+ext('/policies/refund-policy','返品について')+'<a href="#wishlist">ウィッシュリスト</a>'+ext('/account','ログイン'))}
  ${footerGroup('ガイド','<a href="#guide/size">サイズガイド</a><a href="#guide/care">お手入れ方法</a><a href="#guide/shipping">お支払いと配送</a>')}
  ${footerGroup('ソーシャルメディア','<a href="'+insta+'" target="_blank" rel="noopener">Instagram</a>')}
 </nav>
 <a href="#home" class="footer-brand" aria-label="ARCLIT ホーム"><svg viewBox="0 0 1000 129" aria-hidden="true"><text x="0" y="124" textLength="1000" lengthAdjust="spacingAndGlyphs">ARCLIT</text></svg></a>
 <div class="policy"><span>© ARCLIT</span>${ext('/policies/terms-of-service','ご利用規約')}${ext('/policies/privacy-policy','プライバシーポリシー')}</div>`;
route();
