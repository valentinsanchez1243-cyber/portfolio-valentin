/* onze.js · solo home */
(function(){
  var d=document,root=d.documentElement;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ready(f){d.readyState!=='loading'?f():d.addEventListener('DOMContentLoaded',f)}

  /* grano global */

  /* intro */
  /* títulos literales en MAYÚSCULAS -> capitalizados (estilo onze) */
  function sentence(){
    d.querySelectorAll('.st,.pn,.mttl,#contacto h2').forEach(function(el){
      var first=true;
      (function walk(n){
        n.childNodes.forEach(function(c){
          if(c.nodeType===3){
            var t=c.textContent;if(!t.trim()){return}
            t=t.toLowerCase();
            if(first||(c.previousSibling&&c.previousSibling.nodeName==='BR')||c.parentNode!==el){t=t.replace(/\S/,function(x){return x.toUpperCase()})}
            c.textContent=t;first=false;
          }else if(c.nodeType===1&&c.nodeName!=='BR')walk(c);
        });
      })(el);
    });
  }
  function intro(){
    var el=d.querySelector('.on-intro');if(!el)return;
    function done(){
      if(el.dataset.done)return;el.dataset.done=1;
      try{sessionStorage.setItem('on-intro','1')}catch(e){}
      el.classList.add('on-out');root.classList.remove('on-pending');
      setTimeout(function(){el.remove()},2100);
    }
    if(reduce||!root.classList.contains('on-pending')){el.remove();root.classList.remove('on-pending');return}
    try{var ih=el.querySelector('.on-hn'),hh=d.querySelector('#hero .hn');if(ih&&hh){ih.style.setProperty('line-height',getComputedStyle(hh).lineHeight,'important');var hr=hh.getBoundingClientRect(),ir=ih.getBoundingClientRect();if(hr.height&&innerWidth>768)ih.style.transform='translateY('+Math.round((hr.top+hr.height/2)-(ir.top+ir.height/2))+'px)'}}catch(e){}
    requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add('on-go')})});
    var t=setTimeout(done,2500);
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

  /* ───────── dither rojo: port del shader de onze (lámparas + linterna que sigue al mouse, Bayer 4x4) ───────── */
  var FS='precision highp float;uniform vec2 uRes;uniform float uT;uniform vec3 uMouse;uniform vec2 uLamps;uniform float uInt;uniform float uTor;'+
  'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}'+
  'vec3 perm(vec3 x){return mod(((x*34.0)+1.0)*x,289.0);}'+
  'float snoise(vec2 v){const vec4 C=vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902439);vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);vec2 i1=(x0.x>x0.y)?vec2(1.0,0.0):vec2(0.0,1.0);vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=mod(i,289.0);vec3 p=perm(perm(i.y+vec3(0.0,i1.y,1.0))+i.x+vec3(0.0,i1.x,1.0));vec3 m=max(0.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.0);m=m*m;m=m*m;vec3 x=2.0*fract(p*C.www)-1.0;vec3 h=abs(x)-0.5;vec3 ox=floor(x+0.5);vec3 a0=x-ox;m*=1.79284291400159-0.85373472095314*(a0*a0+h*h);vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;return 130.0*dot(m,g);}'+
  'float lamp(vec2 uv,float aspect,float x,float t,float ph){x+=(uMouse.x-x)*0.12*uMouse.z;float sway=0.006*sin(t*0.35+ph);float drop=clamp(1.0-uv.y,0.0,1.0);float dx=(uv.x-x-sway*drop)*aspect;float w=0.03+0.20*drop;float cone=exp(-pow(dx/w,2.0)*1.6)*smoothstep(0.0,0.12,drop)*(1.0-smoothstep(0.55,1.0,drop));vec2 q=vec2(dx/0.24,(uv.y-0.46)/0.24);float pool=exp(-dot(q,q)*1.4);return cone*0.45+pool*0.6;}'+
  'float b2(vec2 a){a=floor(a);return fract(a.x/2.0+a.y*a.y*0.75);}'+
  'float b4(vec2 a){return b2(0.5*a)*0.25+b2(a);}'+
  'void main(){vec2 uv=gl_FragCoord.xy/uRes;float aspect=uRes.x/uRes.y;float t=uT;'+
  'float light=lamp(uv,aspect,uLamps.x,t,0.0)+lamp(uv,aspect,uLamps.y,t,2.1);'+
  'vec2 p=vec2(uv.x*aspect,uv.y)*3.0+vec2(t*0.01,t*0.004);float grain=0.82+0.18*snoise(p);'+
  'vec2 dm=(uv-uMouse.xy)*vec2(aspect,1.0);float torch=exp(-dot(dm,dm)/uTor)*0.5*uMouse.z;'+
  'float tone=clamp((light+torch)*grain,0.0,1.0)*uInt*smoothstep(0.0,0.18,uv.y);'+
  'float th=b4(gl_FragCoord.xy)+0.03;float ink=step(th,fract(tone))+floor(tone);'+
  'if(ink>0.5)gl_FragColor=vec4(1.0,0.102,0.102,1.0);else gl_FragColor=vec4(0.0);}';
  function dither(host,o){
    o=o||{};var cell=o.cell||3,cv=d.createElement('canvas');cv.className='on-dither'+(o.cls?' '+o.cls:'');cv.setAttribute('aria-hidden','true');
    var gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl)return;
    if(o.after)host.insertBefore(cv,o.after.nextSibling);else host.appendChild(cv);
    function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x}
    var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){cv.remove();return}
    gl.useProgram(pr);var bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    var loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    var U={};['uRes','uT','uMouse','uLamps','uInt','uTor'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
    var W=0,H=0,m={x:.5,y:.5,z:0,tx:.5,ty:.5,tz:0},vis=true,lt=0,t0=performance.now();
    var lamps=o.lamps||[.55,.7],inten=o.intensity==null?.5:o.intensity;
    function size(){var r=host.getBoundingClientRect();W=Math.max(8,Math.ceil(r.width/cell));H=Math.max(8,Math.ceil(r.height/cell));cv.width=W;cv.height=H;gl.viewport(0,0,W,H)}
    size();addEventListener('resize',size);
    if(o.follow&&!matchMedia('(pointer:coarse)').matches){
      host.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();m.tx=(e.clientX-r.left)/r.width;m.ty=1-(e.clientY-r.top)/r.height;m.tz=1},{passive:true});
      host.addEventListener('pointerleave',function(){m.tz=0});
    }
    new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis)requestAnimationFrame(frame)}).observe(host);
    function frame(now){
      if(!vis)return;requestAnimationFrame(frame);
      if(now-lt<33)return;lt=now;
      m.x+=(m.tx-m.x)*.14;m.y+=(m.ty-m.y)*.14;m.z+=(m.tz-m.z)*.1;
      gl.uniform2f(U.uRes,W,H);gl.uniform1f(U.uT,(now-t0)/1000);gl.uniform3f(U.uMouse,m.x,m.y,m.z);gl.uniform2f(U.uLamps,lamps[0],lamps[1]);gl.uniform1f(U.uInt,inten);gl.uniform1f(U.uTor,o.torch||0.014);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
    }
    requestAnimationFrame(frame);
  }
  function heroDither(){var h=d.getElementById('hero');if(!h||reduce)return;dither(h,{follow:true,lamps:[-9,-9],intensity:1,after:h.querySelector('.hg')||h.firstChild})}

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
    var html='<p class="on-sv-lab">Servicios</p><h2 class="on-sv-ttl">Lo que hago.<sup>('+rows.length+')</sup></h2><ol class="on-sv-list">';
    rows.forEach(function(r,i){
      html+='<li><details class="on-sv-it"'+(i===0?' open':'')+'><summary><span class="on-sv-n">('+String(i+1).padStart(2,'0')+')</span><span class="on-sv-t">'+r.n+'</span><span class="on-sv-x" aria-hidden="true">+</span></summary><div class="on-sv-b"><p>'+r.d+'</p><div class="on-sv-tags">'+r.t.map(function(x){x=x.toLowerCase();return'<span>'+x.charAt(0).toUpperCase()+x.slice(1)+'</span>'}).join('')+'</div></div></details></li>';
    });
    html+='</ol><div class="on-sv-cta"><a class="on-btn" href="#contacto">Empezar <i></i></a></div>';
    wrap.innerHTML=html;sec.appendChild(wrap);
    var its=wrap.querySelectorAll('details');
    its.forEach(function(x){x.addEventListener('toggle',function(){if(x.open)its.forEach(function(y){if(y!==x)y.open=false})})});
    if(!reduce)dither(sec,{cls:'on-dither-c',follow:true,lamps:[-9,-9],intensity:1,cell:3,torch:.005});
  }

  /* ───────── galería 3D fija (three.js) ───────── */
  function gallery3d(){
    var host=d.getElementById('proyectos-carousel');if(!host||d.getElementById('galeria'))return;
    var seen={},items=[],cats=[];
    host.querySelectorAll('.pg-row').forEach(function(row){
      var ce=row.querySelector('.pg-category'),cn=ce?ce.textContent.trim():'';var ci=-1;
      row.querySelectorAll('a.pc').forEach(function(a){
        var h=a.getAttribute('href');
        var im=a.querySelector('img'),n=a.querySelector('.pn'),p=a.querySelector('.pd');if(!im)return;
        if(ci<0){var lb=cn.split('/')[0].trim().toLowerCase();lb=lb.charAt(0).toUpperCase()+lb.slice(1);cats.push({n:lb});ci=cats.length-1}
        if(seen[h]){var ex=items[seen[h]-1];if(ex.cs.indexOf(ci)<0)ex.cs.push(ci);return}
        seen[h]=items.length+1;
        items.push({h:h,s:im.getAttribute('src'),n:(n?n.textContent:im.alt).split(' — ')[0],d:p?p.textContent.trim():'',c:ci,cs:[ci]});
      });
    });
    if(!items.length)return;
    var ok=false;try{var c=d.createElement('canvas');ok=!!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){}
    if(!ok||reduce){gallery();return}
    var sec=d.createElement('section');sec.id='galeria';sec.className='on-gal';sec.setAttribute('aria-label','Galería de proyectos');
    var pills='<button type="button" class="gl-pill is-on" data-c="-1">Todos</button>'+cats.map(function(k,i){return'<button type="button" class="gl-pill" data-c="'+i+'">'+k.n+'</button>'}).join('');
    var arrow=function(dir,p){return'<button type="button" class="gl-arrow" data-d="'+dir+'" aria-label="'+(dir<0?'Proyecto anterior':'Proyecto siguiente')+'"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+p+'" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>'};
    sec.innerHTML='<div class="gl-head"><p class="gl-lab">Proyectos</p><h2 class="gl-ttl">Galería.<sup>('+items.length+')</sup></h2></div>'+
     '<div class="gl-bar"><div class="gl-pills" role="group" aria-label="Filtrar por categoría">'+pills+'</div><div class="gl-view" role="group" aria-label="Vista"><button type="button" class="gl-vb is-on" data-v="gal">Galería</button><button type="button" class="gl-vb" data-v="list">Lista</button><button type="button" class="gl-vb" data-v="grid">Portadas</button></div></div>'+
     '<div class="gl-stage" data-theme="dark" tabindex="0" role="region" aria-label="Galería: usá las flechas, arrastrá o tocá un cuadro para pararte enfrente.">'+
     '<div class="gl-ui"><div class="gl-arrows">'+arrow(-1,'M16 10H4m5-5-5 5 5 5')+arrow(1,'M4 10h12m-5-5 5 5-5 5')+'</div>'+
     '<div class="gl-theme" role="group" aria-label="Luz de la sala"><button type="button" aria-pressed="true" data-t="dark">Noche</button><button type="button" aria-pressed="false" data-t="light">Día</button></div>'+
     '<div class="gl-cap"><p class="gl-k">Estás pasando por</p><h3 class="gl-n"></h3><p class="gl-d"></p><a class="gl-open" href="#">Ver proyecto</a></div>'+
     '<div class="gl-hint"><p>Arrastrá para caminar la sala</p><p>Tocá un cuadro para verlo de cerca</p><button type="button" class="gl-fs">Pantalla completa ↗</button></div></div></div>'+
     '<ul class="gl-list" aria-label="Lista de proyectos"></ul><div class="gl-grid" aria-label="Portadas"></div>';
    host.parentNode.insertBefore(sec,host);
    var stage=sec.querySelector('.gl-stage');
    var s=d.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    s.onload=function(){try{build(THREE)}catch(e){console.warn(e);sec.remove();gallery()}};
    s.onerror=function(){sec.remove();gallery()};d.head.appendChild(s);

    function build(T){
      var PI=Math.PI,SA=2*PI/36,RO=18,RI=12.2,HC=6.2;
      var W=stage.clientWidth||1200,H=stage.clientHeight||700;
      var ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
      ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.setSize(W,H);ren.outputEncoding=T.sRGBEncoding;
      var cv=ren.domElement;cv.className='gl-canvas';stage.insertBefore(cv,stage.firstChild);
      var scene=new T.Scene(),cam=new T.PerspectiveCamera(56,W/H,.05,100);
      var TH={
        dark:{room:'#050505',fog:[7,32],ceiling:'#070707',rail:'#1a1a1a',can:'#161616',label:'#efe9df',
          outer:[[0,'#040404'],[.22,'#0b0b0b'],[.62,'#101010'],[.9,'#0c0c0c'],[1,'#080808']],inner:[[0,'#040404'],[.25,'#0c0c0c'],[.7,'#111111'],[1,'#090909']],
          floor:[[0,'#0a0908'],[.5,'#0f0e0d'],[1,'#0a0a09']],light:'255,234,204',shadow:'rgba(0,0,0,',sa:[.6,.5],night:true},
        light:{room:'#FFF9EC',fog:[10,46],ceiling:'#FAF1E0',rail:'#d9c9ad',can:'#4a4238',label:'#1c1915',
          outer:[[0,'#F5EBD8'],[.2,'#FBF3E3'],[.6,'#FBF3E3'],[.86,'#F8EDD9'],[1,'#EFDFC4']],inner:[[0,'#F7EEDD'],[.3,'#FFFAF0'],[.8,'#FDF5E6'],[1,'#F1E1C6']],
          floor:[[0,'#EDD6B0'],[.55,'#F3E1C3'],[1,'#EFDAB8']],light:'255,255,255',shadow:'rgba(120,90,50,',sa:[.28,.28],night:false}};
      var theme='dark',P=TH.dark;
      function cvTex(w,h,fn){var c=d.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));var t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
      function grad(st){return cvTex(4,256,function(x){var g=x.createLinearGradient(0,0,0,256);st.forEach(function(s){g.addColorStop(s[0],s[1])});x.fillStyle=g;x.fillRect(0,0,4,256)})}
      function rad(sz,r0,r1,st){return cvTex(sz,sz,function(x){var g=x.createRadialGradient(sz/2,sz/2,r0,sz/2,sz/2,r1);st.forEach(function(s){g.addColorStop(s[0],s[1])});x.fillStyle=g;x.fillRect(0,0,sz,sz)})}
      var bm=function(o){return new T.MeshBasicMaterial(o)};
      var wallO=new T.Mesh(new T.CylinderGeometry(RO,RO,HC,160,1,true),bm({side:T.BackSide,map:grad(P.outer)}));wallO.position.y=3.1;
      var wallI=new T.Mesh(new T.CylinderGeometry(RI,RI,HC,120,1,true),bm({side:T.FrontSide,map:grad(P.inner)}));wallI.position.y=3.1;
      var floor=new T.Mesh(new T.CircleGeometry(RO,160),bm({map:rad(512,3123.2/18,256,P.floor)}));floor.rotation.x=-PI/2;
      var ceil=new T.Mesh(new T.CircleGeometry(RO,160),bm({color:P.ceiling,side:T.BackSide}));ceil.rotation.x=-PI/2;ceil.position.y=HC;
      var railM=bm({color:P.rail}),rl1=new T.Mesh(new T.TorusGeometry(16.95,.025,6,200),railM),rl2=new T.Mesh(new T.TorusGeometry(13.25,.025,6,160),railM);
      [rl1,rl2].forEach(function(r){r.rotation.x=PI/2;r.position.y=HC-.06});
      scene.add(wallO,wallI,floor,ceil,rl1,rl2);
      /* alfombra roja a lo largo del pasillo */
      function carpetTex(){return cvTex(512,512,function(x){x.fillStyle=P.night?'#7d0b10':'#c5151b';x.fillRect(0,0,512,512);
        for(var i=0;i<9000;i++){var v=Math.random();x.fillStyle=v<.5?'rgba(0,0,0,'+(Math.random()*.14)+')':'rgba(255,120,120,'+(Math.random()*.07)+')';x.fillRect(Math.random()*512,Math.random()*512,1+Math.random()*2,1)}})}
      var carpetM=bm({map:carpetTex()});carpetM.map.wrapS=carpetM.map.wrapT=T.RepeatWrapping;carpetM.map.repeat.set(10,10);
      carpetM.polygonOffset=true;carpetM.polygonOffsetFactor=-2;carpetM.polygonOffsetUnits=-2;var carpet=new T.Mesh(new T.RingGeometry(13.15,16.95,160,1),carpetM);carpet.rotation.x=-PI/2;carpet.position.y=.003;
      var trimM=bm({color:'#e8d9a8',polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
      var trimA=new T.Mesh(new T.RingGeometry(13.15,13.27,160,1),trimM),trimB=new T.Mesh(new T.RingGeometry(16.83,16.95,160,1),trimM);
      [trimA,trimB].forEach(function(m){m.rotation.x=-PI/2;m.position.y=.0035});
      scene.add(carpet,trimA,trimB);
      function lightTex(){var X=P.light;return{
        pool:cvTex(256,512,function(x){x.translate(128,200);x.scale(1,1.55);var g=x.createRadialGradient(0,0,0,0,0,118);g.addColorStop(0,'rgba('+X+',1)');g.addColorStop(.4,'rgba('+X+',.55)');g.addColorStop(.75,'rgba('+X+',.14)');g.addColorStop(1,'rgba('+X+',0)');x.fillStyle=g;x.fillRect(-128,-200/1.55,256,512/1.55)}),
        glow:rad(128,0,64,[[0,'rgba(255,248,235,1)'],[.18,'rgba('+X+',.7)'],[1,'rgba('+X+',0)']]),
        fl:rad(256,0,128,[[0,'rgba('+X+',.55)'],[.5,'rgba('+X+',.16)'],[1,'rgba('+X+',0)']]),
        sh:rad(256,0,128,[[0,P.shadow+P.sa[0]+')'],[.3,P.shadow+P.sa[1]+')'],[1,P.shadow+'0)']])}}
      var LT=lightTex();
      function curved(w,h,wall){var g=new T.PlaneGeometry(w,h,32,1),p=g.attributes.position,n=wall==='out'?RO:RI;for(var k=0;k<p.count;k++){var x=p.getX(k),z=n-Math.sqrt(n*n-x*x);p.setZ(k,wall==='out'?z:-z)}return g}
      var G={poolO:curved(2.5*1.36,3.7,'out'),poolI:curved(2.5*1.36,3.7,'in'),shO:curved(1.25*1.36,2.2691872,'out'),shI:curved(1.25*1.36,2.2691872,'in'),
        box:new T.BoxGeometry(1.43,1.99304,.06),plane:new T.PlaneGeometry(1.36,1.92304),lab:new T.PlaneGeometry(1.5,1.5*340/900),fl:new T.PlaneGeometry(2.6,1.7),
        can:new T.CylinderGeometry(.075,.1,.2,18),lens:new T.CircleGeometry(.075,18)};
      var shadowM=bm({map:LT.sh,transparent:true,depthWrite:false}),canM=bm({color:P.can}),lensM=bm({color:'#fff3df',side:T.DoubleSide});
      var base=new T.Color('#F4F2EE'),Y=new T.Vector3(0,1,0);
      var BV='varying vec2 vUv;varying vec3 vN;varying vec3 vP;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.0);vP=mv.xyz;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*mv;}';
      var BF='uniform float uOpacity;uniform vec3 uColor;varying vec2 vUv;varying vec3 vN;varying vec3 vP;void main(){float facing=abs(dot(normalize(vN),normalize(-vP)));float along=pow(vUv.y,1.6);float dist=smoothstep(30.0,6.0,length(vP));gl_FragColor=vec4(uColor*(uOpacity*along*facing*facing*dist),1.0);}';
      var lf=new T.Vector3(0,6.04,1.05),lg=new T.Vector3(0,2.2,.05),ld=lf.clone().sub(lg),lw=ld.length();ld.normalize();
      var lq=new T.Quaternion().setFromUnitVectors(Y,ld),beamG=new T.CylinderGeometry(.07,.95,lw,28,1,true);
      var slots=[],hits=[];
      function blend(){return P.night?T.AdditiveBlending:T.NormalBlending}
      function mkSlot(t,r,base0,wall){
        var g=new T.Group(),n=r*Math.cos(t),m=r*Math.sin(t);g.position.set(n,0,m);
        if(wall==='out')g.lookAt(0,0,0);else g.lookAt(2*n,0,2*m);
        var s={cur:.3,wall:wall,base:base0,item:-1,tex:null,
          pool:bm({map:LT.pool,transparent:true,depthWrite:false,blending:blend(),opacity:0}),
          beam:new T.ShaderMaterial({uniforms:{uOpacity:{value:0},uColor:{value:new T.Color('rgb('+P.light+')')}},vertexShader:BV,fragmentShader:BF,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),
          floorM:bm({map:LT.fl,transparent:true,depthWrite:false,blending:blend(),opacity:0}),
          glow:new T.SpriteMaterial({map:LT.glow,transparent:true,depthWrite:false,blending:blend(),opacity:0}),
          print:bm({color:'#2a2622'}),frame:bm({color:base.clone()}),label:bm({transparent:true,depthWrite:false,opacity:0})};
        var pool=new T.Mesh(wall==='out'?G.poolO:G.poolI,s.pool);pool.position.set(0,2.4068325,.006);pool.renderOrder=1;
        var sh=new T.Mesh(wall==='out'?G.shO:G.shI,shadowM);sh.position.set(.04,1.85,.01);sh.renderOrder=2;
        var fr=new T.Mesh(G.box,s.frame);fr.position.set(0,1.95,.045);
        var pr=new T.Mesh(G.plane,s.print);pr.position.set(0,1.95,.077);pr.userData={slot:slots.length,angle:t,wall:wall};
        var lb=new T.Mesh(G.lab,s.label);lb.position.set(-.17,1.95-.96152-.42,.1);lb.renderOrder=3;
        var fm=new T.Mesh(G.fl,s.floorM);fm.rotation.x=-PI/2;fm.position.set(0,.004,.75);fm.renderOrder=1;
        var can=new T.Mesh(G.can,canM);can.position.copy(lf).addScaledVector(ld,.04);can.quaternion.copy(lq);
        var lens=new T.Mesh(G.lens,lensM);lens.position.copy(lf).addScaledVector(ld,-.065);lens.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),ld.clone().negate());
        var sp=new T.Sprite(s.glow);sp.position.copy(lf).addScaledVector(ld,-.09);sp.scale.setScalar(.75);sp.renderOrder=5;
        var bm2=new T.Mesh(beamG,s.beam);bm2.position.copy(lf).add(lg).multiplyScalar(.5);bm2.quaternion.copy(lq);bm2.renderOrder=4;
        g.add(pool,sh,fr,pr,lb,fm,can,lens,sp,bm2);scene.add(g);g.updateMatrixWorld(true);
        s.center=new T.Vector3();pr.getWorldPosition(s.center);s.pr=pr;s.fr=fr;s.lab=lb;slots.push(s);hits.push(pr);
      }
      var i,SO=36,SI=24;
      for(i=0;i<SO;i++)mkSlot(i*SA,RO-.02,i,'out');
      for(i=0;i<SI;i++)mkSlot((i+.5)*2*PI/SI,RI+.02,i+2,'in');
      /* texturas de pósters y etiquetas */
      var loader=new T.TextureLoader();loader.setCrossOrigin('anonymous');
      var texC={},labC={};
      function itemTex(k){if(texC[k])return texC[k];var o=texC[k]={t:null,a:.75};loader.load(items[k].s,function(tx){tx.encoding=T.sRGBEncoding;tx.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());o.t=tx;o.a=tx.image.width/tx.image.height;refresh()},undefined,function(){});return o}
      function fit(x,t,w,sz,wd,st){var o=sz;x.font=w+' '+o+'px Inter,sans-serif';while(x.measureText(t).width>wd&&o>18){o-=2;x.font=w+' '+o+'px Inter,sans-serif'}}
      var fc=-1,off=0;
      function labTex(k){var it=items[k],cc=fc>=0?fc:it.c,key=k+theme+cc;if(labC[key])return labC[key];
        var t=cvTex(900,340,function(x){x.fillStyle=P.label;x.letterSpacing='-2px';fit(x,it.n,'700',72,840);x.fillText(it.n,30,76);
          x.globalAlpha=.95;x.letterSpacing='-.5px';x.font='500 40px Inter,sans-serif';
          var ws=it.d.split(' '),ln=[],cur='';ws.forEach(function(w){var tt=cur?cur+' '+w:w;if(x.measureText(tt).width>840&&cur){ln.push(cur);cur=w}else cur=tt});if(cur)ln.push(cur);
          if(ln.length>2){ln=ln.slice(0,2);ln[1]=ln[1].replace(/[ ,.;:]*\S*$/,'')+'…'}
          ln.forEach(function(s2,j){x.fillText(s2,30,140+j*50)});
          x.globalAlpha=.7;x.letterSpacing='3px';x.font='600 28px Inter,sans-serif';x.fillText(cats[cc].n.toUpperCase(),30,300)});
        t.anisotropy=4;return labC[key]=t}
      var list=items.map(function(_,i){return i});
      function refresh(){
        var f=list.length;
        slots.forEach(function(s){var k=list[(((s.base+off)%f)+f)%f];s.item=k;
          var o=itemTex(k);if(o.t){s.print.map=o.t;s.print.color.set(0xffffff);s.print.needsUpdate=true;
            var h=1.923,w=h*o.a;if(w>1.75){w=1.75;h=w/o.a}if(h<1.1){h=1.1;w=h*o.a}
            s.pr.scale.set(w/1.36,h/1.92304,1);s.fr.scale.set((w+.07)/1.43,(h+.07)/1.99304,1);
            s.lab.position.set(-w/2+.80,1.95-h/2-.4,.1)}
          var lt=labTex(k);s.label.map=lt;s.label.needsUpdate=true})}
      refresh();
      /* tema */
      function setTheme(n){theme=n;P=TH[n];scene.background=new T.Color(P.room);scene.fog=new T.Fog(P.room,P.fog[0],P.fog[1]);
        wallO.material.map=grad(P.outer);wallI.material.map=grad(P.inner);floor.material.map=rad(512,3123.2/18,256,P.floor);ceil.material.color.set(P.ceiling);railM.color.set(P.rail);canM.color.set(P.can);
        LT=lightTex();shadowM.map=LT.sh;carpetM.map=carpetTex();carpetM.map.wrapS=carpetM.map.wrapT=T.RepeatWrapping;carpetM.map.repeat.set(10,10);carpetM.needsUpdate=true;
        slots.forEach(function(s){s.pool.map=LT.pool;s.floorM.map=LT.fl;s.glow.map=LT.glow;s.beam.uniforms.uColor.value.set('rgb('+P.light+')');
          [s.pool,s.floorM,s.glow].forEach(function(m){m.blending=blend();m.needsUpdate=true});s.cur=-1});
        [wallO,wallI,floor,ceil].forEach(function(m){m.material.needsUpdate=true});shadowM.needsUpdate=true;canM.needsUpdate=true;refresh()}
      scene.background=new T.Color(P.room);scene.fog=new T.Fog(P.room,P.fog[0],P.fog[1]);
      stage.querySelectorAll('.gl-theme button').forEach(function(b){b.addEventListener('click',function(){
        stage.dataset.theme=b.dataset.t;stage.querySelectorAll('.gl-theme button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});setTheme(b.dataset.t==='light'?'light':'dark')})});
      /* cámara: pasillo circular */
      var small=false,eF=.14,eR=.14;
      function eN(th){return small?{th:th,r:15.4,yaw:-.42,y:1.9,pitch:-.1}:{th:th,r:15.6,yaw:-.3,y:1.92,pitch:-.12}}
      function eA(b){var t=small?3.7:4.26;return{th:b.angle,r:b.wall==='out'?RO-t:RI+t,yaw:b.wall==='out'?PI/2:-PI/2,y:small?1.33:1.43,pitch:0}}
      var eG=eN(eR),mode='walk',glide=null,focus=null,tmpV=new T.Vector3();
      function place(e){var c=Math.cos(e.th),s=Math.sin(e.th);cam.position.set(e.r*c,e.y,e.r*s);var a=Math.cos(e.yaw),l=Math.sin(e.yaw);tmpV.set(a*s+l*c,e.pitch,-a*c+l*s).add(cam.position);cam.lookAt(tmpV)}
      function lerp(a,b,t){return a+(b-a)*t}
      function glideTo(to,then,dur,intro){mode='glide';glide={from:Object.assign({},eG),to:to,t0:performance.now(),dur:reduce?0:(dur||950),intro:intro,then:then}}
      function unfocus(){if(!focus)return;focus=null;stage.classList.remove('is-focus');setHint();glideTo(eN(eG.th+eF),'walk')}
      function step(e){if(focus)return unfocus();if(mode==='glide')return;eR=(Math.round((eR-eF)/SA)-e)*SA+eF}
      /* UI */
      var cap=sec.querySelector('.gl-cap'),capK=sec.querySelector('.gl-k'),capN=sec.querySelector('.gl-n'),capO=sec.querySelector('.gl-open'),hint=sec.querySelectorAll('.gl-hint p');
      var pb=d.createElement('a');pb.className='gl-pb';pb.textContent='Abrir proyecto';stage.appendChild(pb);
      function setHint(){if(!hint.length)return;hint[0].textContent=focus?'Tocalo de nuevo para abrirlo':'Arrastrá para caminar la sala';hint[1].textContent=focus?'Esc o tocá afuera para volver':'Tocá un cuadro para verlo de cerca';capK.textContent=focus?'Estás mirando':'Estás pasando por'}
      var curI=-1;
      function caption(k){var it=items[k];capN.textContent=it.n;capO.href=it.h;capO.textContent='Ver proyecto →';
        capN.style.fontSize='';var lim=stage.clientWidth*.62;if(capN.scrollWidth>lim)capN.style.fontSize=(parseFloat(getComputedStyle(capN).fontSize)*lim/capN.scrollWidth)+'px';
        cap.classList.remove('is-in');void cap.offsetWidth;cap.classList.add('is-in')}
      var lEl=sec.querySelector('.gl-list'),gEl=sec.querySelector('.gl-grid');
      function esc(t){return String(t).replace(/[&<>"]/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})}
      function renderLists(){
        lEl.innerHTML=list.map(function(i,k){var it=items[i];return'<li><a href="'+esc(it.h)+'"><span class="gl-ln">'+String(k+1).padStart(2,'0')+'</span><span class="gl-lt">'+esc(it.n)+'</span><span class="gl-lc">'+esc(cats[it.c].n)+'</span><span class="gl-ld">'+esc(it.d)+'</span></a></li>'}).join('');
        gEl.innerHTML=list.map(function(i){var it=items[i];return'<a class="gl-card" href="'+esc(it.h)+'"><img src="'+esc(it.s)+'" alt="'+esc(it.n)+'" loading="lazy"><span>'+esc(it.n)+'</span><em>'+esc(cats[it.c].n)+'</em></a>'}).join('')}
      renderLists();
      sec.querySelectorAll('.gl-vb').forEach(function(b){b.addEventListener('click',function(){sec.querySelectorAll('.gl-vb').forEach(function(x){x.classList.toggle('is-on',x===b)});sec.dataset.view=b.dataset.v})});
      sec.querySelector('.gl-fs').addEventListener('click',function(){if(d.fullscreenElement)d.exitFullscreen();else if(stage.requestFullscreen)stage.requestFullscreen()});
      sec.querySelectorAll('.gl-pill').forEach(function(b){b.addEventListener('click',function(){
        sec.querySelectorAll('.gl-pill').forEach(function(x){x.classList.toggle('is-on',x===b)});var c=+b.dataset.c;fc=c;
        list=[];items.forEach(function(it,i){if(c<0||it.cs.indexOf(c)>=0)list.push(i)});refresh();renderLists();curI=-1})});
      [].slice.call(sec.querySelectorAll('.gl-arrow')).forEach(function(b){b.addEventListener('click',function(){step(+b.dataset.d)})});
      stage.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();step(1)}else if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}else if(e.key==='Escape'&&focus){unfocus()}else if(e.key==='Enter'&&focus){location.href=items[slots[focus.slot].item].h}});
      /* puntero */
      var ray=new T.Raycaster(),mv=new T.Vector2(),drag=null,mouse=null;
      function pick(x,y){var r=cv.getBoundingClientRect();mv.set((x-r.left)/r.width*2-1,-((y-r.top)/r.height)*2+1);ray.setFromCamera(mv,cam);var h=ray.intersectObjects(hits,false)[0];return h&&h.object}
      cv.addEventListener('pointerdown',function(e){if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,t0:eR,moved:false,id:e.pointerId}});
      cv.addEventListener('pointermove',function(e){mouse={x:e.clientX,y:e.clientY};if(!drag||e.pointerId!==drag.id)return;var dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        if(!drag.moved){if(Math.hypot(dx,dy)<6)return;if(Math.abs(dy)>Math.abs(dx)&&small){drag=null;return}if(focus||mode==='glide'){if(focus)unfocus();drag=null;return}drag.moved=true;stage.classList.add('is-drag');try{cv.setPointerCapture(e.pointerId)}catch(_){}}
        eR=drag.t0+dx*(small?.0042:.0022)});
      cv.addEventListener('pointerup',function(e){if(!drag||e.pointerId!==drag.id)return;var mvd=drag.moved;drag=null;stage.classList.remove('is-drag');if(mvd)return;
        var m=pick(e.clientX,e.clientY);
        if(m){if(mode==='focus'&&focus&&focus.mesh===m){location.href=items[slots[m.userData.slot].item].h}
          else{var u=m.userData,a=u.angle+2*PI*Math.round((eG.th-u.angle)/(2*PI));focus={slot:u.slot,angle:a,wall:u.wall,mesh:m};stage.classList.add('is-focus');setHint();caption(slots[u.slot].item);glideTo(eA(focus),'focus')}}
        else if(focus)unfocus()});
      cv.addEventListener('pointercancel',function(){drag=null;stage.classList.remove('is-drag')});
      cv.addEventListener('pointerleave',function(){mouse=null});
      /* tamaño */
      function resize(){var w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);var sm=h>w;if(sm!==small){var t=sm?.14+.9*SA:.14;eR+=t-eF;if(mode==='walk')eG.th+=t-eF;eF=t;small=sm}
        ren.setSize(w,h);cam.aspect=w/h;cam.fov=w>=h?56:70;cam.updateProjectionMatrix();W=w;H=h}
      resize();new ResizeObserver(resize).observe(stage);
      /* bucle */
      var vis=false,last=performance.now(),intro=false,pv=new T.Vector3();
      function frame(now){
        if(!vis)return;requestAnimationFrame(frame);
        var dt=Math.min(.05,(now-last)/1e3);last=now;
        if(glide){var g=glide,r=g.dur?Math.min(1,(now-g.t0)/g.dur):1,ea=g.intro?(r>=1?1:1-Math.pow(2,-10*r)):1-Math.pow(1-r,4),eb=g.intro?ea:1-Math.pow(1-r,2),ec=g.intro?ea:1-Math.pow(1-r,3);
          eG={th:lerp(g.from.th,g.to.th,ea),yaw:lerp(g.from.yaw,g.to.yaw,eb),r:lerp(g.from.r,g.to.r,ec),y:lerp(g.from.y,g.to.y,ec),pitch:lerp(g.from.pitch,g.to.pitch,ec)};
          if(r>=1){glide=null;mode=g.then;if(mode==='walk')eR=eG.th}}
        else if(mode==='walk')eG=eN(reduce?eR:eG.th+(eR-eG.th)*(1-Math.exp(-dt/.36)));
        else if(mode==='focus'&&focus)eG=eA(focus);
        place(eG);
        var k=1-Math.exp(-dt/.5);
        slots.forEach(function(s){
          if(!P.night){s.pool.opacity=.85;s.beam.uniforms.uOpacity.value=0;s.floorM.opacity=0;s.glow.opacity=.5;s.print.color.setScalar(1);s.frame.color.copy(base);s.label.opacity=s.label.map?1:0;return}
          var l=Math.min(1,Math.max(.12,1.45-s.center.distanceTo(cam.position)/9));if(s.cur<0)s.cur=l;s.cur+=(l-s.cur)*k;var o=s.cur;
          s.pool.opacity=.9*o;s.beam.uniforms.uOpacity.value=.3*o;s.floorM.opacity=.75*o;s.glow.opacity=.35+.65*o;
          s.print.color.setScalar(.06+.94*o);s.frame.color.copy(base).multiplyScalar(.05+.75*o);s.label.opacity=s.label.map?.15+.85*o:0});
        /* póster actual */
        if(!focus){var e0=Math.round((eG.th-eF)/SA),best=1/0,sel=curI>=0?curI:0;
          for(var q=e0-4;q<=e0+1;q++){pv.set(RO*Math.cos(q*SA),1.95,RO*Math.sin(q*SA));var dd=pv.distanceTo(cam.position);pv.project(cam);if(pv.z>1||pv.x<-.9||pv.x>.9)continue;if(dd<best){best=dd;sel=((((q%36)+36)%36+off)%list.length+list.length)%list.length}}
          var itn=list[sel];if(itn!==curI){curI=itn;caption(itn)}}
        /* botón abrir póster */
        if(mode==='focus'&&focus){var m2=focus.mesh;pv.set(0,.55*0,0);var bb=new T.Vector3(0,0,0).applyMatrix4(m2.matrixWorld).project(cam);
          var rc=cv.getBoundingClientRect();pb.style.left=((bb.x+1)/2*rc.width)+'px';pb.style.top=((1-bb.y)/2*rc.height)+'px';pb.style.opacity='1';pb.href=items[slots[focus.slot].item].h}else pb.style.opacity='0';
        ren.render(scene,cam)}
      new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!vis){vis=true;last=performance.now();if(!intro){intro=true;var t=eN(eR);
          eG=t;place(eG);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
          var e1=Math.round((t.th-eF)/SA),bq=e1,bd=1/0;for(var q1=e1-4;q1<=e1+1;q1++){pv.set(RO*Math.cos(q1*SA),1.95,RO*Math.sin(q1*SA));var d1=pv.distanceTo(cam.position);pv.project(cam);if(pv.z>1||pv.x<-.9||pv.x>.9)continue;if(d1<bd){bd=d1;bq=q1}}
          off=-(((bq%36)+36)%36);refresh();curI=-1;eG=Object.assign({},t,{th:t.th+.16,r:t.r-.35});glideTo(t,'walk',1400,true)}requestAnimationFrame(frame)}else if(!v)vis=false}).observe(stage);
      stage.setAttribute('data-ready','1');
    }
  }

  ready(function(){roll();heroDither();servicios()});

  ready(function(){sentence();intro();words();gallery3d()});

  /* nav oculto mientras se ve la galería (desktop) */
  ready(function(){
    var b=d.body,tk=false;
    function chk(){tk=false;var g=d.getElementById('galeria');if(!g){b.classList.remove('gal-in');return}
      var r=g.getBoundingClientRect();b.classList.toggle('gal-in',r.top<90&&r.bottom>90)}
    function rq(){if(!tk){tk=true;requestAnimationFrame(chk)}}
    addEventListener('scroll',rq,{passive:true});addEventListener('resize',rq);setTimeout(chk,800);chk();
  });
})();
