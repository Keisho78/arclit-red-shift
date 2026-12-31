'use strict';

function visual({to,photo,portrait,alt,action,heading,copy,kind='',lead=false}){
 const source=portrait?`<source media="(max-width:760px)" srcset="${media(portrait)}">`:'';
 const priority=lead?'fetchpriority="high"':'loading="lazy"';
 return `<a data-editorial href="${to}" class="scene ${kind}">
  <picture>${source}<img src="${media(photo)}" ${priority} decoding="async" alt="${alt}"></picture>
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
  lead:true,kind:'opening',to:href(bracelet),photo:'wrist-wide',portrait:'wrist-portrait',
  alt:'ゴールドのVault Bracelet 20mmを着けた手元',
  copy:'Vault Bracelet 20mm',action:'Discover'
 });
 const chains=[
  {to:href(cuban),photo:'cuban',alt:'ゴールドのキューバンチェーン',action:cuban.p.name},
  {to:href(tennis),photo:'tennis',alt:'首元に沿うシルバーのテニスチェーン',action:tennis.p.name}
 ];
 const details=[
  {to:href(bracelet),photo:'vault-box',kind:'case',alt:'黒いARCLITの箱に収めたゴールドのブレスレット。箱は撮影イメージです',action:'Vault Bracelet'},
  {to:'#shop/earrings',photo:'earring',kind:'ear',alt:'耳のオブジェに飾ったWhite Crossピアス',action:'Earrings'}
 ];
 const closing=visual({
  kind:'closing',to:'#looks',photo:'street',alt:'夜の街に光が差すエントランスのイメージ',
  heading:'Arclit Lookbook',copy:'太いチェーンと、細い一連の光。<br>ふたりの着こなしで見るジュエリー。',action:'Explore the lookbook'
 });
 const pair=(items,label)=>`<section class="diptych" aria-label="${label}">${items.map(visual).join('')}</section>`;
 return `<div class="collection"><h1 class="sr">ARCLIT</h1>${opening}${pair(chains,'ネックレス')}${rail(showcase)}${pair(details,'ブレスレットとピアス')}${closing}</div>`;
}

const insta='https://www.instagram.com/arclit.jp/';
const footerGroup=(name,links)=>`<section><h3>${name}</h3>${links}</section>`;
$('footer').innerHTML=`
 <aside class="follow">
  <h2>新作とスタイリングを、<br>ARCLITのInstagramでご紹介しています。</h2>
  <a href="${insta}" rel="noopener" target="_blank"><span>@arclit.jp</span><b>Instagram ${arrow}</b></a>
 </aside>
 <nav class="directory" aria-label="フッターナビゲーション">
  ${footerGroup('Shop',catlinks)}
  ${footerGroup('Customer Service',contact+ext('/policies/shipping-policy','配送について')+ext('/policies/refund-policy','返品・返金')+ext('/policies/legal-notice','特定商取引法に基づく表記')+ext('/account','ログイン'))}
  ${footerGroup('Guides','<a href="#guide/size">サイズガイド</a><a href="#guide/care">お手入れ方法</a><a href="#guide/shipping">お支払いと配送</a>')}
  ${footerGroup('Arclit','<a href="#looks">Lookbook</a><a href="#wishlist">Wishlist</a><a href="'+insta+'" target="_blank" rel="noopener">Instagram</a>')}
 </nav>
 <a href="#home" class="footer-brand" aria-label="ARCLIT ホーム">${brand}</a>
 <div class="policy"><span>© ARCLIT</span>${ext('/policies/terms-of-service','Terms & Conditions')}${ext('/policies/privacy-policy','Privacy Policy')}</div>`;
route();
