(function(){
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function img(p){p=String(p||'');return /^(https?:|data:|\/)/.test(p)?p:'/'+p.replace(/^\.?\//,'')}
  function card(p,link){var pic=p.image?'<span class="noticeImg"><img src="'+esc(img(p.image))+'" alt="'+esc(p.title)+'" loading="lazy"></span>':'';return (link?'<a href="/news" class="homeNoticeCard'+(pic?' hasImg':'')+'">':'<div class="homeNoticeCard'+(pic?' hasImg':'')+'">')+pic+'<small>'+esc(p.date)+'</small><b>'+esc(p.title)+'</b><p>'+esc(p.body)+'</p>'+(link?'<i>↗</i></a>':'</div>')}
  if(location.protocol==='file:')return;
  var home=document.getElementById('homeNews'),list=document.getElementById('newsList');
  if(home||list){fetch('/content/news.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){
    var ps=(d&&d.posts)||[];
    if(home){var h=ps.filter(function(p){return p.home});if(!h.length)h=ps.slice(0,3);home.innerHTML=h.slice(0,3).map(function(p){return card(p,true)}).join('')}
    if(list){list.innerHTML=ps.map(function(p){return card(p,false)}).join('')}
  }).catch(function(){})}
  fetch('/content/images.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(m){
    document.querySelectorAll('img[data-slot]').forEach(function(el){var v=m[el.getAttribute('data-slot')];if(v){var u=img(v);if(el.getAttribute('src')!==u&&('/'+el.getAttribute('src'))!==u)el.src=u}});
  }).catch(function(){});
  var bf=document.getElementById('bulletinFront');
  if(bf){fetch('/content/bulletin.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(b){
    var bb=document.getElementById('bulletinBack'),lab=document.getElementById('bulletinDate');
    if(b.front){bf.querySelector('img').src=img(b.front);bf.href=img(b.front);bf.querySelector('img').alt=(b.date_label||'')+' 주보 앞면'}
    if(b.back){bb.querySelector('img').src=img(b.back);bb.href=img(b.back);bb.querySelector('img').alt=(b.date_label||'')+' 주보 뒷면'}
    var big=document.getElementById('bulletinBig');if(big&&b.front)big.href=img(b.front);
    if(lab&&b.date_label)lab.textContent=b.date_label+' 주보에서 정리했습니다.';
  }).catch(function(){})}
})();
