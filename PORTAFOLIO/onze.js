/* onze.js · solo home */
(function(){
  var d=document,root=d.documentElement;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ready(f){d.readyState!=='loading'?f():d.addEventListener('DOMContentLoaded',f)}

  /* grano global */
  var g=d.createElement('div');g.className='on-grain';g.setAttribute('aria-hidden','true');
  ready(function(){d.body.appendChild(g)});

  /* intro */
  function intro(){
    var el=d.querySelector('.on-intro');if(!el)return;
    function done(){
      if(el.dataset.done)return;el.dataset.done=1;
      try{sessionStorage.setItem('on-intro','1')}catch(e){}
      el.classList.add('on-out');root.classList.remove('on-pending');
      setTimeout(function(){el.remove()},1000);
    }
    if(reduce||!root.classList.contains('on-pending')){el.remove();root.classList.remove('on-pending');return}
    requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add('on-go')})});
    var t=setTimeout(done,2600);
    el.querySelector('.on-skip').addEventListener('click',function(){clearTimeout(t);done()});
    setTimeout(done,7000);
  }

  /* texto por palabras */
  function words(){
    var p=d.querySelector('#sobre .sbt > p');if(!p)return;
    p.classList.add('on-statement');
    var txt=p.textContent.replace(/\s+/g,' ').trim().split(' ');
    p.textContent='';
    var ws=txt.map(function(w){var s=d.createElement('span');s.className='rw';s.textContent=w;p.appendChild(s);p.appendChild(d.createTextNode(' '));return s});
    if(reduce){ws.forEach(function(s){s.classList.add('on')});return}
    var tick=false;
    function up(){
      tick=false;var r=p.getBoundingClientRect(),vh=innerHeight;
      var k=(vh*.88-r.top)/(r.height+vh*.35);k=Math.max(0,Math.min(1,k));
      var n=Math.round(k*ws.length);
      ws.forEach(function(s,i){s.classList.toggle('on',i<n)});
    }
    function req(){if(!tick){tick=true;requestAnimationFrame(up)}}
    addEventListener('scroll',req,{passive:true});addEventListener('resize',req);up();
  }

  /* galería */
  function gallery(){
    var host=d.getElementById('proyectos-carousel');if(!host)return;
    var seen={},items=[];
    host.querySelectorAll('a.pc').forEach(function(a){
      var h=a.getAttribute('href');if(seen[h])return;seen[h]=1;
      var im=a.querySelector('img'),n=a.querySelector('.pn');if(!im)return;
      items.push({h:h,s:im.getAttribute('src'),n:(n?n.textContent:im.alt).split(' — ')[0]});
    });
    if(!items.length)return;
    var sec=d.createElement('section');sec.id='galeria';sec.setAttribute('aria-label','Galería de proyectos');
    sec.innerHTML='<div class="og-head"><div><div class="og-lab">(01) Selección</div><h2 class="og-ttl">Galería</h2></div><div class="og-hint">Arrastrá para recorrer →</div></div><div class="og-view" tabindex="0"><div class="og-track"></div></div>';
    var tr=sec.querySelector('.og-track');
    items.forEach(function(it,i){
      var a=d.createElement('a');a.className='og-it';a.href=it.h;a.draggable=false;
      a.innerHTML='<img class="og-img" loading="lazy" decoding="async" draggable="false" alt=""><div class="og-cap"><b>'+String(i+1).padStart(2,'0')+'</b><span></span></div>';
      a.querySelector('img').src=it.s;a.querySelector('img').alt=it.n;a.querySelector('span').textContent=it.n;
      a.setAttribute('aria-label',it.n);tr.appendChild(a);
    });
    host.parentNode.insertBefore(sec,host);
    var view=sec.querySelector('.og-view'),els=[].slice.call(tr.children);
    var coarse=matchMedia('(pointer:coarse)').matches;
    var raf=0;
    function tilt(){
      raf=0;var c=innerWidth/2;
      els.forEach(function(e){
        var r=e.getBoundingClientRect();if(r.right<-200||r.left>innerWidth+200)return;
        var k=((r.left+r.width/2)-c)/innerWidth;k=Math.max(-1,Math.min(1,k));
        e.style.transform='rotateY('+(-k*26).toFixed(2)+'deg) translateZ('+(-Math.abs(k)*120).toFixed(1)+'px) scale('+(1-Math.abs(k)*.06).toFixed(3)+')';
      });
    }
    function req(){if(!raf)raf=requestAnimationFrame(tilt)}
    view.addEventListener('scroll',req,{passive:true});addEventListener('resize',req);
    tilt();setTimeout(tilt,600);
    /* arrastre con mouse */
    var down=false,sx=0,sl=0,moved=0;
    view.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;down=true;moved=0;sx=e.clientX;sl=view.scrollLeft;view.classList.add('is-drag')});
    addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-sx;moved=Math.max(moved,Math.abs(dx));view.scrollLeft=sl-dx});
    addEventListener('pointerup',function(){if(!down)return;down=false;view.classList.remove('is-drag')});
    view.addEventListener('click',function(e){if(moved>6){e.preventDefault();e.stopPropagation();moved=0}},true);
    view.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)<Math.abs(e.deltaY))return},{passive:true});
    /* cursor rojo */
    if(!coarse&&!reduce){
      var pill=d.createElement('div');pill.className='og-pill';pill.textContent='Arrastrar';d.body.appendChild(pill);
      var x=0,y=0,tx=0,ty=0,on=false,run=false;
      function loop(){x+=(tx-x)*.18;y+=(ty-y)*.18;pill.style.left=x+'px';pill.style.top=y+'px';if(on||Math.abs(tx-x)>.5||Math.abs(ty-y)>.5)requestAnimationFrame(loop);else run=false}
      sec.addEventListener('pointermove',function(e){
        tx=e.clientX;ty=e.clientY;
        if(!on){on=true;x=tx;y=ty;pill.classList.add('is-on');d.body.classList.add('og-hot')}
        pill.textContent=e.target.closest&&e.target.closest('.og-it')&&!down?'Ver ↗':'Arrastrar';
        if(!run){run=true;requestAnimationFrame(loop)}
      });
      sec.addEventListener('pointerleave',function(){on=false;pill.classList.remove('is-on');d.body.classList.remove('og-hot')});
    }
  }

  ready(function(){intro();words();gallery()});
})();
