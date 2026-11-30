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


  /* ───────── nav: letras que giran ───────── */
  function roll(){
    d.querySelectorAll('#nav .nls a').forEach(function(a){
      if(a.querySelector('.roll'))return;
      var tx=a.textContent.trim(),w=d.createElement('span');w.className='roll';w.setAttribute('aria-hidden','true');
      for(var i=0;i<tx.length;i++){var b=d.createElement('b');var ch=tx[i]===' '?' ':tx[i];b.textContent=ch;b.setAttribute('data-c',ch);b.style.transitionDelay=(i*22)+'ms';w.appendChild(b)}
      a.setAttribute('aria-label',tx);a.textContent='';a.appendChild(w);
    });
  }

  /* ───────── dither rojo que sigue al cursor ───────── */
  var BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function dither(host,o){
    o=o||{};var cell=o.cell||3,cv=d.createElement('canvas');cv.className='on-dither'+(o.cls?' '+o.cls:'');cv.setAttribute('aria-hidden','true');
    if(o.after)host.insertBefore(cv,o.after.nextSibling);else host.appendChild(cv);
    var ctx=cv.getContext('2d'),off=d.createElement('canvas'),octx=off.getContext('2d',{willReadFrequently:true}),W=0,H=0,img;
    var pts=[],m={x:0,y:0,tx:0,ty:0},last=0,vis=true,t0=performance.now();
    function size(){var r=host.getBoundingClientRect();W=Math.max(8,Math.ceil(r.width/cell));H=Math.max(8,Math.ceil(r.height/cell));cv.width=off.width=W;cv.height=off.height=H;img=ctx.createImageData(W,H);if(!m.x){m.x=m.tx=W*.62;m.y=m.ty=H*.5}}
    size();addEventListener('resize',size);
    if(o.follow){host.addEventListener('pointermove',function(e){var r=host.getBoundingClientRect();m.tx=(e.clientX-r.left)/cell;m.ty=(e.clientY-r.top)/cell;last=performance.now()},{passive:true})}
    new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis)requestAnimationFrame(frame)}).observe(host);
    var R=function(){return Math.min(W,H)*(o.r||.15)};
    function frame(now){
      if(!vis)return;requestAnimationFrame(frame);
      var t=(now-t0)/1000;
      if(!o.follow||now-last>1800){m.tx=W*(.62+.1*Math.sin(t*.5));m.ty=H*(.5+.12*Math.cos(t*.37))}
      m.x+=(m.tx-m.x)*.09;m.y+=(m.ty-m.y)*.09;
      pts.push({x:m.x,y:m.y,a:1});if(pts.length>26)pts.shift();
      octx.clearRect(0,0,W,H);octx.globalCompositeOperation='lighter';
      var rr=R();
      for(var i=0;i<pts.length;i++){var p=pts[i];p.a*=.955;var rad=rr*(.45+.9*p.a)+Math.sin(t*2+i)*1.5;
        var g=octx.createRadialGradient(p.x,p.y,0,p.x,p.y,rad);g.addColorStop(0,'rgba(255,255,255,'+(.5*p.a+.1)+')');g.addColorStop(1,'rgba(255,255,255,0)');
        octx.fillStyle=g;octx.fillRect(p.x-rad,p.y-rad,rad*2,rad*2)}
      var src=octx.getImageData(0,0,W,H).data,dst=img.data;
      for(var y=0,k=0;y<H;y++)for(var x=0;x<W;x++,k+=4){
        var v=src[k+3]/255,th=(BAYER[(y&3)*4+(x&3)]+.5)/16*.85+.08;
        if(v>th){dst[k]=255;dst[k+1]=26;dst[k+2]=26;dst[k+3]=255}else dst[k+3]=0}
      ctx.putImageData(img,0,0);
    }
    requestAnimationFrame(frame);
  }
  function heroDither(){var h=d.getElementById('hero');if(!h||reduce)return;dither(h,{follow:true,r:.26,after:h.querySelector('.hgl')||h.firstChild})}

  /* ───────── servicios: acordeón estilo "Tres pasos" ───────── */
  function servicios(){
    var sec=d.getElementById('servicios');if(!sec||sec.dataset.on)return;sec.dataset.on=1;
    var rows=[].slice.call(sec.querySelectorAll('.svi')).map(function(r){
      return{n:r.querySelector('.svn').textContent.trim(),d:(r.querySelector('.svd')||{}).textContent.trim(),t:[].map.call(r.querySelectorAll('.svt'),function(s){return s.textContent.trim()})}
    });
    if(!rows.length)return;
    sec.classList.add('on-svc');
    var old=sec.querySelector('.svl');if(old)old.style.display='none';
    sec.querySelectorAll('.sl,.st').forEach(function(e){e.style.display='none'});
    var wrap=d.createElement('div');wrap.className='on-sv';
    var html='<div class="on-sv-lab">(02) Servicios</div><h2 class="on-sv-ttl">Lo que hago</h2><div class="on-sv-list">';
    rows.forEach(function(r,i){
      html+='<details class="on-sv-it"'+(i===0?' open':'')+'><summary><span class="on-sv-n">('+String(i+1).padStart(2,'0')+')</span><span class="on-sv-t">'+r.n+'</span><span class="on-sv-x" aria-hidden="true"></span></summary><div class="on-sv-b"><p>'+r.d+'</p><div class="on-sv-tags">'+r.t.map(function(x){return'<span>'+x+'</span>'}).join('')+'</div></div></details>';
    });
    html+='</div><a class="on-btn" href="#contacto">Empezar <i></i></a>';
    wrap.innerHTML=html;sec.appendChild(wrap);
    var its=wrap.querySelectorAll('details');
    its.forEach(function(x){x.addEventListener('toggle',function(){if(x.open)its.forEach(function(y){if(y!==x)y.open=false})})});
    if(!reduce)dither(sec,{cls:'on-dither-c',r:.42,cell:3});
  }

  /* ───────── galería 3D (three.js) ───────── */
  function gallery3d(){
    var host=d.getElementById('proyectos-carousel');if(!host||d.getElementById('galeria'))return;
    var seen={},items=[];
    host.querySelectorAll('a.pc').forEach(function(a){
      var h=a.getAttribute('href');if(seen[h])return;seen[h]=1;
      var im=a.querySelector('img'),n=a.querySelector('.pn'),p=a.querySelector('.pd');if(!im)return;
      items.push({h:h,s:im.getAttribute('src'),n:(n?n.textContent:im.alt).split(' — ')[0],d:p?p.textContent.trim():''});
    });
    if(!items.length)return;
    var ok=false;try{var c=d.createElement('canvas');ok=!!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){}
    if(!ok||reduce){gallery();return}
    var sec=d.createElement('section');sec.id='galeria';sec.className='on-g3sec';sec.setAttribute('aria-label','Galería de proyectos');
    sec.innerHTML='<div class="og-head"><div><div class="og-lab">(01) Selección</div><h2 class="og-ttl">Galería</h2></div></div>'+
     '<div class="g3" data-theme="dark" tabindex="0" role="region" aria-label="Galería 3D de proyectos. Arrastrá o usá las flechas para recorrerla; tocá un cuadro para acercarte y tocalo de nuevo para abrirlo.">'+
     '<div class="g3-ui"><div class="g3-arrows"><button type="button" class="g3-arrow" data-d="-1" aria-label="Proyecto anterior"><svg viewBox="0 0 20 20"><path d="M16 10H4m5-5-5 5 5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button><button type="button" class="g3-arrow" data-d="1" aria-label="Proyecto siguiente"><svg viewBox="0 0 20 20"><path d="M4 10h12m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button></div>'+
     '<div class="g3-theme" role="group" aria-label="Luz de la sala"><button type="button" aria-pressed="true" data-t="dark">Noche</button><button type="button" aria-pressed="false" data-t="light">Día</button></div>'+
     '<p class="g3-hint">Arrastrá para caminar la sala<br>Tocá un cuadro para verlo de cerca</p>'+
     '<a class="g3-full" href="#proyectos-carousel">Ver todos ↗</a>'+
     '<div class="g3-cap"><p class="g3-k"></p><h3 class="g3-n"></h3><p class="g3-d"></p></div></div></div>';
    host.parentNode.insertBefore(sec,host);
    var box=sec.querySelector('.g3');
    var s=d.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    s.onload=function(){try{build(THREE)}catch(e){console.warn(e);sec.remove();gallery()}};
    s.onerror=function(){sec.remove();gallery()};d.head.appendChild(s);

    function build(T){
      var W=box.clientWidth,H=box.clientHeight;
      var ren=new T.WebGLRenderer({antialias:true,alpha:false});ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.setSize(W,H);ren.outputEncoding=T.sRGBEncoding;
      ren.domElement.className='g3-canvas';box.insertBefore(ren.domElement,box.firstChild);
      var scene=new T.Scene(),cam=new T.PerspectiveCamera(55,W/H,.1,80);
      var N=items.length,S=7.4,HALF=5,L=Math.ceil(N/2)*S+8;
      var NIGHT={bg:0x0b0b0b,wall:0x1a1a1a,floor:0x0e0e0e,hemi:.35,pt:1.15},DAY={bg:0xe6e6e6,wall:0xf3f3f3,floor:0xd9d9d9,hemi:1.05,pt:.5};
      scene.background=new T.Color(NIGHT.bg);scene.fog=new T.Fog(NIGHT.bg,8,34);
      var hemi=new T.HemisphereLight(0xffffff,0x222222,NIGHT.hemi);scene.add(hemi);
      var pt=new T.PointLight(0xfff2e0,NIGHT.pt,16,1.6);scene.add(pt);
      var wallM=new T.MeshStandardMaterial({color:NIGHT.wall,roughness:.95}),floorM=new T.MeshStandardMaterial({color:NIGHT.floor,roughness:.55,metalness:.1}),ceilM=wallM;
      function plane(w,h,m,x,y,z,rx,ry){var p=new T.Mesh(new T.PlaneGeometry(w,h),m);p.position.set(x,y,z);p.rotation.set(rx||0,ry||0,0);scene.add(p);return p}
      plane(HALF*2,L+16,floorM,0,0,-(L/2)+6,-Math.PI/2,0);
      plane(HALF*2,L+16,ceilM,0,5.2,-(L/2)+6,Math.PI/2,0);
      plane(L+16,5.2,wallM,-HALF,2.6,-(L/2)+6,0,Math.PI/2);
      plane(L+16,5.2,wallM,HALF,2.6,-(L/2)+6,0,-Math.PI/2);
      plane(HALF*2,5.2,wallM,0,2.6,-L+3,0,0);
      /* charco de luz */
      var pc=d.createElement('canvas');pc.width=pc.height=128;var px=pc.getContext('2d'),gr=px.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,240,220,.55)');gr.addColorStop(1,'rgba(255,240,220,0)');px.fillStyle=gr;px.fillRect(0,0,128,128);
      var poolTex=new T.CanvasTexture(pc),pools=[];
      var loader=new T.TextureLoader();loader.setCrossOrigin('anonymous');
      var posters=[];
      items.forEach(function(it,i){
        var side=i%2?1:-1,z=-(Math.floor(i/2))*S-4,x=side*(HALF-.05);
        var grp=new T.Group();grp.position.set(x,2,z);grp.rotation.y=-side*Math.PI/2;
        var ph=2.5,pw=ph*.75;
        var frame=new T.Mesh(new T.BoxGeometry(pw+.14,ph+.14,.05),new T.MeshStandardMaterial({color:0x050505,roughness:.6}));frame.position.z=.02;grp.add(frame);
        var mat=new T.MeshBasicMaterial({color:0x2a2a2a});
        var mesh=new T.Mesh(new T.PlaneGeometry(pw,ph),mat);mesh.position.z=.05;mesh.userData.i=i;grp.add(mesh);
        loader.load(it.s,function(tx){tx.encoding=T.sRGBEncoding;tx.anisotropy=4;mat.map=tx;mat.color.set(0xffffff);mat.needsUpdate=true;
          var a=tx.image.width/tx.image.height,h2=Math.min(ph,2.9/a),w2=h2*a;mesh.geometry.dispose();mesh.geometry=new T.PlaneGeometry(w2,h2);frame.geometry.dispose();frame.geometry=new T.BoxGeometry(w2+.14,h2+.14,.05)},undefined,function(){});
        scene.add(grp);posters.push({g:grp,m:mesh,side:side,z:z,x:x,i:i});
        var pool=new T.Mesh(new T.PlaneGeometry(5,5),new T.MeshBasicMaterial({map:poolTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
        pool.rotation.x=-Math.PI/2;pool.position.set(x-side*1.6,.02,z);scene.add(pool);pools.push(pool);
      });
      var zmax=0,zmin=-(Math.ceil(N/2)-1)*S-4;
      /* estado */
      var st={tz:2,z:6,yaw:0,pyaw:0,focus:-1,mix:0,mixT:0};
      var cur={p:new T.Vector3(0,1.75,6),l:new T.Vector3(0,1.7,0)};
      var capK=sec.querySelector('.g3-k'),capN=sec.querySelector('.g3-n'),capD=sec.querySelector('.g3-d'),capI=-2;
      function caption(i){if(i===capI)return;capI=i;var it=items[i];capK.textContent=String(i+1).padStart(2,'0')+' / '+String(N).padStart(2,'0');capN.textContent=it.n;capD.textContent=it.d;var c=sec.querySelector('.g3-cap');c.classList.remove('is-in');void c.offsetWidth;c.classList.add('is-in')}
      function focusOn(i){st.focus=Math.max(0,Math.min(N-1,i));caption(st.focus)}
      /* intro: caminar hasta el primer cuadro */
      st.tz=0;
      /* interacción */
      var ray=new T.Raycaster(),mv=new T.Vector2(),down=false,sx=0,sz=0,moved=0,ptr={x:0,y:0};
      function pick(e){var r=ren.domElement.getBoundingClientRect();mv.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(mv,cam);var h=ray.intersectObjects(posters.map(function(p){return p.m}));return h.length?h[0].object.userData.i:-1}
      var cv=ren.domElement;
      cv.addEventListener('pointerdown',function(e){down=true;moved=0;sx=e.clientX;sz=st.tz;cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);box.classList.add('is-drag')});
      cv.addEventListener('pointermove',function(e){
        var r=cv.getBoundingClientRect();ptr.x=(e.clientX-r.left)/r.width-.5;ptr.y=(e.clientY-r.top)/r.height-.5;
        if(down){var dx=e.clientX-sx;moved=Math.max(moved,Math.abs(dx));if(moved>4&&st.focus>-1)st.focus=-1;if(st.focus<0)st.tz=Math.max(zmin+2,Math.min(zmax+2,sz+dx*.025));}
        else box.classList.toggle('is-hot',pick(e)>-1);
      });
      function up(e){if(!down)return;down=false;box.classList.remove('is-drag');
        if(moved<5){var i=pick(e);if(i>-1){if(st.focus===i)location.href=items[i].h;else focusOn(i)}}}
      cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',function(){down=false;box.classList.remove('is-drag')});
      cv.addEventListener('pointerleave',function(){ptr.x=0;ptr.y=0});
      box.querySelectorAll('.g3-arrow').forEach(function(b){b.addEventListener('click',function(){
        var dlt=+b.dataset.d,cur0=st.focus>-1?st.focus:nearest();focusOn(cur0+dlt)})});
      box.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();focusOn((st.focus>-1?st.focus:nearest())+1)}else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();focusOn((st.focus>-1?st.focus:nearest())-1)}else if(e.key==='Escape')st.focus=-1;else if(e.key==='Enter'&&st.focus>-1)location.href=items[st.focus].h});
      box.querySelectorAll('.g3-theme button').forEach(function(b){b.addEventListener('click',function(){
        box.dataset.theme=b.dataset.t;box.querySelectorAll('.g3-theme button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});st.mixT=b.dataset.t==='light'?1:0})});
      function nearest(){var b=0,bd=1e9;posters.forEach(function(p){var dd=Math.abs(p.z-(st.z-2.5))+(p.side*st.pyaw>0?-.4:0);if(dd<bd){bd=dd;b=p.i}});return b}
      /* pill rojo */
      var pill=null;
      if(!matchMedia('(pointer:coarse)').matches){
        pill=d.createElement('div');pill.className='og-pill';pill.textContent='Arrastrar';d.body.appendChild(pill);
        var px0=0,py0=0,tx0=0,ty0=0,on=false;
        box.addEventListener('pointermove',function(e){tx0=e.clientX;ty0=e.clientY;if(!on){on=true;px0=tx0;py0=ty0;pill.classList.add('is-on');d.body.classList.add('og-hot')}pill.textContent=box.classList.contains('is-hot')&&!down?(st.focus>-1?'Abrir ↗':'Ver ↗'):'Arrastrar'});
        box.addEventListener('pointerleave',function(){on=false;pill.classList.remove('is-on');d.body.classList.remove('og-hot')});
        (function pl(){px0+=(tx0-px0)*.2;py0+=(ty0-py0)*.2;pill.style.left=px0+'px';pill.style.top=py0+'px';requestAnimationFrame(pl)})();
      }
      /* loop */
      var vis=false,tmp=new T.Color(),cA=new T.Color(),cB=new T.Color();
      new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis)requestAnimationFrame(loop)}).observe(box);
      addEventListener('resize',function(){var w=box.clientWidth,h=box.clientHeight;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()});
      var pLook=new T.Vector3(),pPos=new T.Vector3();
      function loop(){
        if(!vis)return;requestAnimationFrame(loop);
        st.mix+=(st.mixT-st.mix)*.08;
        cA.set(NIGHT.bg);cB.set(DAY.bg);tmp.copy(cA).lerp(cB,st.mix);scene.background.copy(tmp);scene.fog.color.copy(tmp);
        cA.set(NIGHT.wall);cB.set(DAY.wall);wallM.color.copy(cA).lerp(cB,st.mix);
        cA.set(NIGHT.floor);cB.set(DAY.floor);floorM.color.copy(cA).lerp(cB,st.mix);
        hemi.intensity=NIGHT.hemi+(DAY.hemi-NIGHT.hemi)*st.mix;pt.intensity=NIGHT.pt+(DAY.pt-NIGHT.pt)*st.mix;
        pools.forEach(function(p){p.material.opacity=1-st.mix*.85});
        st.pyaw+=((-ptr.x*.5)-st.pyaw)*.05;
        if(st.focus>-1){var p=posters[st.focus];pPos.set(p.x-p.side*5.4,1.8,p.z);pLook.set(p.x,2,p.z);st.tz=p.z+2.5;st.z=p.z+2.5}
        else{st.z+=(st.tz-st.z)*.07;pPos.set(0,1.75,st.z);pLook.set(Math.sin(st.pyaw)*6,1.75-ptr.y*.8,st.z-Math.cos(st.pyaw)*6)}
        cur.p.lerp(pPos,.07);cur.l.lerp(pLook,.09);
        cam.position.copy(cur.p);cam.lookAt(cur.l);pt.position.set(cam.position.x,3.6,cam.position.z-1);
        if(st.focus<0)caption(nearest());
        ren.render(scene,cam);
      }
      caption(0);
      st.tz=0;
    }
  }

  ready(function(){roll();heroDither();servicios()});

  ready(function(){intro();words();gallery3d()});
})();
