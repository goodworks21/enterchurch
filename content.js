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

  /* ---- 본문 속 유튜브 주소는 영상으로, 다른 주소는 눌리는 링크로 (교회소식 페이지) ---- */
  var YT=/(?:https?:\/\/)?(?:www\.|m\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^\s#]*?&)?v=|shorts\/|live\/|embed\/))([\w-]{11})(?![\w-])[\w\-?&=%.\/#]*/g;
  function videos(p){
    var out='';
    String(p.body||'').replace(YT,function(u,id){
      out+='<div class="ecVideo'+(/\/shorts\//.test(u)?' tall':'')+'"><iframe src="https://www.youtube-nocookie.com/embed/'+id+'" title="'+esc(p.title||'영상')+'" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>';
      return u});
    return out;
  }
  function bodyHtml(p){
    var t=String(p.body||'').replace(YT,'').replace(/\n{3,}/g,'\n\n').trim();
    return esc(t).replace(/https?:\/\/(?:(?!&quot;|&#39;|&lt;|&gt;)[!-~])+/g,function(u){return '<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+u+'</a>'});
  }

  /* ---- 교회소식 더보기 ---- */
  var PAGE=6; // 처음에 보이는 소식 수이자, 더보기를 누를 때마다 늘어나는 수
  function addMore(list){
    var cards=[].slice.call(list.children),shown=PAGE;
    if(cards.length<=PAGE)return;
    var wrap=document.createElement('div');wrap.className='ecMore';
    wrap.innerHTML='<button type="button" class="primaryButton"></button>';
    var btn=wrap.firstChild;
    function draw(){
      cards.forEach(function(c,i){c.style.display=i<shown?'':'none'});
      btn.textContent='더보기 ('+Math.min(shown,cards.length)+' / '+cards.length+')';
      if(shown>=cards.length)wrap.style.display='none';
    }
    btn.onclick=function(){var first=cards[shown];shown+=PAGE;draw();if(first){first.tabIndex=-1;first.style.outline='none';first.focus({preventScroll:true})}};
    list.parentNode.insertBefore(wrap,list.nextSibling);draw();
  }
  function addStyle(){
    var st=document.createElement('style');
    st.textContent='.ecMore{text-align:center;margin-top:40px}.ecMore button{border:0;cursor:pointer;font-family:inherit}'+
      '.ecVideo{position:relative;width:100%;aspect-ratio:16/9;margin-top:16px;border-radius:12px;overflow:hidden;background:#000}'+
      '.ecVideo.tall{aspect-ratio:9/16;max-width:280px;margin-left:auto;margin-right:auto}'+
      '.ecVideo iframe{position:absolute;inset:0;width:100%;height:100%;border:0}'+
      '#newsList .homeNoticeCard p a{color:var(--deep);text-decoration:underline;word-break:break-all}';
    document.head.appendChild(st);
  }

  function card(p,link){
    var ps=pics(p),pic='';
    if(ps.length==1)pic='<span class="noticeImg"><img src="'+esc(img(ps[0]))+'" alt="'+esc(p.title)+'" loading="lazy"></span>';
    else if(ps.length>1)pic='<span class="noticeImg slider"><span class="slTrack">'+ps.map(function(u,k){return '<img src="'+esc(img(u))+'" alt="'+esc(p.title)+' '+(k+1)+'" loading="lazy" draggable="false">'}).join('')+'</span>'+
      '<button class="slBtn prev" type="button" aria-label="이전 사진">‹</button><button class="slBtn next" type="button" aria-label="다음 사진">›</button>'+
      '<em class="picCount">1 / '+ps.length+'</em></span>';
    var open=link?'<a href="/news" class="homeNoticeCard'+(pic?' hasImg':'')+'">':'<div class="homeNoticeCard'+(pic?' hasImg':'')+'">';
    return open+pic+'<small>'+esc(p.date)+'</small><b>'+esc(p.title)+'</b><p>'+(link?esc(p.body):bodyHtml(p))+'</p>'+(link?'':videos(p))+(link?'<i>↗</i></a>':'</div>');
  }

  /* ---- 소식 카드 안 사진 넘기기 ---- */
  function initSliders(box,ps,zoom){
    box.querySelectorAll('.homeNoticeCard').forEach(function(c,i){
      var im=c.querySelector('.noticeImg');if(!im)return;
      var list=pics(ps[i]),cur=0,tr=im.querySelector('.slTrack'),cnt=im.querySelector('.picCount');
      function go(n){if(!tr)return;cur=(n+list.length)%list.length;tr.style.transform='translateX('+(-100*cur)+'%)';cnt.textContent=(cur+1)+' / '+list.length}
      im.querySelectorAll('.slBtn').forEach(function(b){b.onclick=function(e){e.preventDefault();e.stopPropagation();go(cur+(b.classList.contains('next')?1:-1))}});
      var x0=null,moved=false;
      im.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;moved=false},{passive:true});
      im.addEventListener('touchend',function(e){if(x0===null||!tr)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40){moved=true;go(cur+(dx<0?1:-1))}x0=null});
      if(zoom){im.style.cursor='zoom-in';im.addEventListener('click',function(e){if(moved){moved=false;return}if(e.target.closest('.slBtn'))return;openGallery(list,cur,ps[i].title)})}
      else im.addEventListener('click',function(e){if(moved){e.preventDefault();moved=false}});
    });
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
    if(home){var hp=ps.slice(0,3);home.innerHTML=hp.map(function(p){return card(p,true)}).join('');initSliders(home,hp,false)}
    if(list){list.innerHTML=ps.map(function(p){return card(p,false)}).join('');
      initSliders(list,ps,true);addStyle();addMore(list);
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
