(function(){
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function img(p){p=String(p||'');return /^(https?:|data:|blob:|\/)/.test(p)?p:'/'+p.replace(/^\.?\//,'')}
  function pics(p){var a=(p&&p.images)||[];if(!a.length&&p&&p.image)a=[p.image];return a.filter(Boolean)}

  /* ---- 사진 여러 장 크게 보기 ---- */
  var lb,lbImg,lbCap,lbList=[],lbI=0,lbTitle='';
  function lbShow(i){lbI=(i+lbList.length)%lbList.length;lbImg.src=img(lbList[lbI]);lbCap.textContent=(lbTitle?lbTitle+' · ':'')+(lbI+1)+' / '+lbList.length;lb.querySelectorAll('.lbBtn').forEach(function(b){b.style.display=lbList.length>1?'':'none'})}
  function openGallery(list,i,title){
    if(!lb){
      lb=document.createElement('div');lb.className='lightbox';
      lb.innerHTML='<img alt=""><button class="lbBtn prev" type="button" aria-label="이전">←</button><button class="lbBtn next" type="button" aria-label="다음">→</button><button class="lbClose" type="button" aria-label="닫기">×</button><div class="lbCap"></div>';
      document.body.appendChild(lb);lbImg=lb.querySelector('img');lbCap=lb.querySelector('.lbCap');
      lb.querySelector('.prev').onclick=function(e){e.stopPropagation();lbShow(lbI-1)};
      lb.querySelector('.next').onclick=function(e){e.stopPropagation();lbShow(lbI+1)};
      lb.querySelector('.lbClose').onclick=function(){lb.classList.remove('on')};
      lb.onclick=function(e){if(e.target===lb||e.target===lbImg)lb.classList.remove('on')};
      document.addEventListener('keydown',function(e){if(!lb.classList.contains('on'))return;if(e.key==='Escape')lb.classList.remove('on');if(e.key==='ArrowLeft')lbShow(lbI-1);if(e.key==='ArrowRight')lbShow(lbI+1)});
      var x0=null;lb.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
      lb.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40)lbShow(lbI+(dx<0?1:-1));x0=null});
    }
    lbList=list;lbTitle=title||'';lbShow(i||0);lb.classList.add('on');
  }
  window.ecOpenGallery=openGallery;

  function card(p,link){
    var ps=pics(p),pic='';
    if(ps.length)pic='<span class="noticeImg"><img src="'+esc(img(ps[0]))+'" alt="'+esc(p.title)+'" loading="lazy">'+(ps.length>1?'<em class="picCount">+'+(ps.length-1)+'</em>':'')+'</span>';
    var open=link?'<a href="/news" class="homeNoticeCard'+(pic?' hasImg':'')+'">':'<div class="homeNoticeCard'+(pic?' hasImg':'')+'">';
    return open+pic+'<small>'+esc(p.date)+'</small><b>'+esc(p.title)+'</b><p>'+esc(p.body)+'</p>'+(link?'<i>↗</i></a>':'</div>');
  }

  if(location.protocol==='file:')return;
  var RAW='https://raw.githubusercontent.com/goodworks21/enterchurch/main/';
  function fixUp(t){return t.split('"/images/uploads/').join('"'+RAW+'images/uploads/').split('"images/uploads/').join('"'+RAW+'images/uploads/')}
  // 소식·사진은 GitHub에서 바로 읽어 와서, 사이트를 다시 배포하지 않아도 보이게 함
  function load(name){
    return fetch(RAW+'content/'+name+'.json?v='+Math.floor(Date.now()/60000),{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text()})
      .catch(function(){return fetch('/content/'+name+'.json',{cache:'no-store'}).then(function(r){return r.text()})})
      .then(function(t){return JSON.parse(fixUp(t))});
  }
  var home=document.getElementById('homeNews'),list=document.getElementById('newsList');
  if(home||list){load('news').then(function(d){
    var ps=((d&&d.posts)||[]).filter(function(p){return (p.title||'').trim()||(p.body||'').trim()||pics(p).length});
    ps=ps.map(function(p,i){return {p:p,k:(typeof p.created==='number')?p.created:-i}}).sort(function(a,b){return b.k-a.k}).map(function(x){return x.p});
    if(home){home.innerHTML=ps.slice(0,3).map(function(p){return card(p,true)}).join('')}
    if(list){list.innerHTML=ps.map(function(p){return card(p,false)}).join('');
      list.querySelectorAll('.homeNoticeCard').forEach(function(c,i){var im=c.querySelector('.noticeImg');if(im){im.style.cursor='zoom-in';im.onclick=function(){openGallery(pics(ps[i]),0,ps[i].title)}}});
    }
  }).catch(function(){})}

  var gal=document.getElementById('ministryGal');
  if(gal){load('ministry').then(function(d){
    var items=((d&&d.items)||[]).filter(function(it){return pics(it).length});
    if(!items.length)return;
    gal.innerHTML=items.map(function(it){var ps=pics(it);
      return '<figure style="cursor:zoom-in"><img class="fill" src="'+esc(img(ps[0]))+'" alt="'+esc(it.title)+'" loading="lazy">'+(ps.length>1?'<em class="picCount">+'+(ps.length-1)+'</em>':'')+'<figcaption>'+esc(it.title)+'</figcaption></figure>'}).join('');
    gal.querySelectorAll('figure').forEach(function(f,i){f.onclick=function(){openGallery(pics(items[i]),0,items[i].title)}});
  }).catch(function(){})}

  load('images').then(function(g){var m={};Object.keys(g||{}).forEach(function(k){var v=g[k];if(v&&typeof v==='object')Object.assign(m,v);else m[k]=v});
    document.querySelectorAll('img[data-slot]').forEach(function(el){var v=m[el.getAttribute('data-slot')];if(v){var u=img(v);if(el.getAttribute('src')!==u&&('/'+el.getAttribute('src'))!==u)el.src=u}});
  }).catch(function(){});

  var bf=document.getElementById('bulletinFront');
  if(bf){load('bulletin').then(function(b){
    var bb=document.getElementById('bulletinBack'),lab=document.getElementById('bulletinDate');
    if(b.front){bf.querySelector('img').src=img(b.front);bf.href=img(b.front);bf.querySelector('img').alt=(b.date_label||'')+' 주보 앞면'}
    if(b.back){bb.querySelector('img').src=img(b.back);bb.href=img(b.back);bb.querySelector('img').alt=(b.date_label||'')+' 주보 뒷면'}
    var big=document.getElementById('bulletinBig');if(big&&b.front)big.href=img(b.front);
    if(lab&&b.date_label)lab.textContent=b.date_label+' 주보에서 정리했습니다.';
  }).catch(function(){})}
})();
