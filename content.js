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
    if(ps.length==1)pic='<span class="noticeImg"><img src="'+esc(img(ps[0]))+'" alt="'+esc(p.title)+'" loading="lazy"></span>';
    else if(ps.length>1)pic='<span class="noticeImg slider"><span class="slTrack">'+ps.map(function(u,k){return '<img src="'+esc(img(u))+'" alt="'+esc(p.title)+' '+(k+1)+'" loading="lazy" draggable="false">'}).join('')+'</span>'+
      '<button class="slBtn prev" type="button" aria-label="이전 사진">‹</button><button class="slBtn next" type="button" aria-label="다음 사진">›</button>'+
      '<em class="picCount">1 / '+ps.length+'</em></span>';
    var open=link?'<a href="/news" class="homeNoticeCard'+(pic?' hasImg':'')+'">':'<div class="homeNoticeCard'+(pic?' hasImg':'')+'">';
    return open+pic+'<small>'+esc(p.date)+'</small><b>'+esc(p.title)+'</b><p>'+esc(p.body)+'</p>'+(link?'<i>↗</i></a>':'</div>');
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
    if(list){
      var PER=8,pages=Math.max(1,Math.ceil(ps.length/PER));
      var pager=document.getElementById('newsPager');
      if(!pager){pager=document.createElement('nav');pager.id='newsPager';pager.className='pager';pager.setAttribute('aria-label','교회소식 페이지');list.parentNode.insertBefore(pager,list.nextSibling)}
      function pageFromHash(){var m=/page-(\d+)/.exec(location.hash);var n=m?+m[1]:1;return Math.min(Math.max(n,1),pages)}
      function show(n,scroll){
        var part=ps.slice((n-1)*PER,n*PER);
        list.innerHTML=part.map(function(p){return card(p,false)}).join('');
        initSliders(list,part,true);
        if(pages<2){pager.innerHTML='';return}
        var h='<button type="button" data-p="'+(n-1)+'"'+(n===1?' disabled':'')+' aria-label="이전 페이지">‹</button>';
        for(var i=1;i<=pages;i++)h+='<button type="button" data-p="'+i+'"'+(i===n?' class="on" aria-current="page"':'')+'>'+i+'</button>';
        h+='<button type="button" data-p="'+(n+1)+'"'+(n===pages?' disabled':'')+' aria-label="다음 페이지">›</button>';
        pager.innerHTML=h;
        pager.querySelectorAll('button').forEach(function(b){b.onclick=function(){var t=+b.getAttribute('data-p');
          history.pushState(null,'',t>1?'#page-'+t:location.pathname+location.search);show(t,true)}});
        if(scroll){var y=list.getBoundingClientRect().top+window.pageYOffset-110;window.scrollTo({top:y,behavior:'smooth'})}
      }
      show(pageFromHash(),false);
      window.addEventListener('popstate',function(){show(pageFromHash(),true)});
    }
  }).catch(function(){})}

  /* ---- 말씀: 유튜브 최신 영상(영상·쇼츠·실시간) ---- */
  var ytF=document.getElementById('ytFrame'),ytL=document.getElementById('ytList');
  if(ytF&&ytL){load('youtube').then(function(d){
    var it=((d&&d.items)||[]).filter(function(x){return x.id}).slice(0,12);if(!it.length)return;
    function play(i,auto){ytF.src='https://www.youtube.com/embed/'+encodeURIComponent(it[i].id)+'?rel=0'+(auto?'&autoplay=1':'');
      ytL.querySelectorAll('button').forEach(function(b,k){b.classList.toggle('on',k===i)})}
    ytL.innerHTML=it.map(function(x,i){return '<button type="button" title="'+esc(x.title)+'"><span class="ytThumb"><img src="https://i.ytimg.com/vi/'+esc(x.id)+'/mqdefault.jpg" alt="" loading="lazy">'+(x.short?'<em>쇼츠</em>':'')+'</span><b>'+esc(x.title)+'</b><small>'+esc((x.date||'').replace(/-/g,'.'))+'</small></button>'}).join('');
    ytL.querySelectorAll('button').forEach(function(b,i){b.onclick=function(){play(i,true)}});
    play(0,false);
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
  /* ---- 페이지 글 (관리자 화면에서 고친 글) ---- */
  var EDIT=window.name==='ecEdit'&&window.parent!==window;
  var OK={BR:1,B:1,STRONG:1,EM:1,I:1};
  function clean(h){var d=document.createElement('div');d.innerHTML=String(h==null?'':h);
    (function walk(n){[].slice.call(n.childNodes).forEach(function(c){
      if(c.nodeType===1){walk(c);
        if(c.tagName==='DIV'||c.tagName==='P'){if(c.previousSibling)c.parentNode.insertBefore(document.createElement('br'),c)}
        if(!OK[c.tagName]){while(c.firstChild)c.parentNode.insertBefore(c.firstChild,c);c.parentNode.removeChild(c)}
        else [].slice.call(c.attributes).forEach(function(a){c.removeAttribute(a.name)});
      }else if(c.nodeType!==3)c.parentNode.removeChild(c);
    })})(d);
    return d.innerHTML.replace(/(<br>)+$/,'');}
  function applyTexts(t){var m={};Object.keys(t||{}).forEach(function(g){var v=t[g];if(v&&typeof v==='object')Object.assign(m,v)});
    document.querySelectorAll('[data-text]').forEach(function(el){var v=m[el.getAttribute('data-text')];if(typeof v==='string')el.innerHTML=clean(v)})}
  if(!EDIT)load('texts').then(applyTexts).catch(function(){});
  else{
    var st=document.createElement('style');
    st.textContent='[data-text]{outline:1px dashed #00aeef99;outline-offset:3px;cursor:text;border-radius:3px}[data-text]:hover{background:#00aeef14}[data-text]:focus{outline:2px solid #00aeef;background:#00aeef1f}[data-text].ecChanged{outline:2px solid #ff9f1c}';
    document.head.appendChild(st);
    document.addEventListener('click',function(e){if(e.target.closest('a'))e.preventDefault()},true);
    window.addEventListener('message',function(e){if(e.origin!==location.origin||!e.data||e.data.type!=='ecTexts')return;
      applyTexts(e.data.texts);var changed=e.data.changed||{};
      document.querySelectorAll('[data-text]').forEach(function(el){var k=el.getAttribute('data-text');
        el.contentEditable='true';el.spellcheck=false;if(changed[k])el.classList.add('ecChanged');
        if(el.ecBound)return;el.ecBound=1;
        el.addEventListener('input',function(){el.classList.add('ecChanged');parent.postMessage({type:'ecText',key:k,html:clean(el.innerHTML)},location.origin)});
        el.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();document.execCommand('insertLineBreak')}});
        el.addEventListener('paste',function(ev){ev.preventDefault();document.execCommand('insertText',false,(ev.clipboardData||window.clipboardData).getData('text/plain'))});
      });
    });
    parent.postMessage({type:'ecReady'},location.origin);
  }
})();
