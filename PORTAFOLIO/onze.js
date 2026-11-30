/* onze.js · solo home */
(function(){
  var d=document,root=d.documentElement;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ready(f){d.readyState!=='loading'?f():d.addEventListener('DOMContentLoaded',f)}

  /* grano global */

  /* intro */
  /* títulos literales en MAYÚSCULAS -> capitalizados (estilo onze) */
  function sentence(){
    d.querySelectorAll('.st,.pn,.mttl,#contacto h2,.mi').forEach(function(el){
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
      setTimeout(function(){el.remove()},1000);
    }
    if(reduce||!root.classList.contains('on-pending')){el.remove();root.classList.remove('on-pending');return}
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
  var FS='precision highp float;uniform vec2 uRes;uniform float uT;uniform vec3 uMouse;uniform vec2 uLamps;uniform float uInt;'+
  'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}'+
  'vec3 perm(vec3 x){return mod(((x*34.0)+1.0)*x,289.0);}'+
  'float snoise(vec2 v){const vec4 C=vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902439);vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);vec2 i1=(x0.x>x0.y)?vec2(1.0,0.0):vec2(0.0,1.0);vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=mod(i,289.0);vec3 p=perm(perm(i.y+vec3(0.0,i1.y,1.0))+i.x+vec3(0.0,i1.x,1.0));vec3 m=max(0.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.0);m=m*m;m=m*m;vec3 x=2.0*fract(p*C.www)-1.0;vec3 h=abs(x)-0.5;vec3 ox=floor(x+0.5);vec3 a0=x-ox;m*=1.79284291400159-0.85373472095314*(a0*a0+h*h);vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;return 130.0*dot(m,g);}'+
  'float lamp(vec2 uv,float aspect,float x,float t,float ph){x+=(uMouse.x-x)*0.12*uMouse.z;float sway=0.006*sin(t*0.35+ph);float drop=clamp(1.0-uv.y,0.0,1.0);float dx=(uv.x-x-sway*drop)*aspect;float w=0.03+0.20*drop;float cone=exp(-pow(dx/w,2.0)*1.6)*smoothstep(0.0,0.12,drop)*(1.0-smoothstep(0.55,1.0,drop));vec2 q=vec2(dx/0.24,(uv.y-0.46)/0.24);float pool=exp(-dot(q,q)*1.4);return cone*0.45+pool*0.6;}'+
  'float b2(vec2 a){a=floor(a);return fract(a.x/2.0+a.y*a.y*0.75);}'+
  'float b4(vec2 a){return b2(0.5*a)*0.25+b2(a);}'+
  'void main(){vec2 uv=gl_FragCoord.xy/uRes;float aspect=uRes.x/uRes.y;float t=uT;'+
  'float light=lamp(uv,aspect,uLamps.x,t,0.0)+lamp(uv,aspect,uLamps.y,t,2.1);'+
  'vec2 p=vec2(uv.x*aspect,uv.y)*3.0+vec2(t*0.01,t*0.004);float grain=0.82+0.18*snoise(p);'+
  'vec2 dm=(uv-uMouse.xy)*vec2(aspect,1.0);float torch=exp(-dot(dm,dm)/0.03)*0.5*uMouse.z;'+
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
    var U={};['uRes','uT','uMouse','uLamps','uInt'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
    var W=0,H=0,m={x:.5,y:.5,z:0,tx:.5,ty:.5,tz:0},vis=true,lt=0,t0=performance.now();
    var lamps=o.lamps||[.55,.7],inten=o.intensity==null?.5:o.intensity;
    function size(){var r=host.getBoundingClientRect();W=Math.max(8,Math.ceil(r.width/cell));H=Math.max(8,Math.ceil(r.height/cell));cv.width=W;cv.height=H;gl.viewport(0,0,W,H)}
    size();addEventListener('resize',size);
    if(o.follow){
      host.addEventListener('pointermove',function(e){var r=host.getBoundingClientRect();m.tx=(e.clientX-r.left)/r.width;m.ty=1-(e.clientY-r.top)/r.height;m.tz=1},{passive:true});
      host.addEventListener('pointerleave',function(){m.tz=0});
    }
    new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis)requestAnimationFrame(frame)}).observe(host);
    function frame(now){
      if(!vis)return;requestAnimationFrame(frame);
      if(now-lt<33)return;lt=now;
      m.x+=(m.tx-m.x)*.14;m.y+=(m.ty-m.y)*.14;m.z+=(m.tz-m.z)*.1;
      gl.uniform2f(U.uRes,W,H);gl.uniform1f(U.uT,(now-t0)/1000);gl.uniform3f(U.uMouse,m.x,m.y,m.z);gl.uniform2f(U.uLamps,lamps[0],lamps[1]);gl.uniform1f(U.uInt,inten);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
    }
    requestAnimationFrame(frame);
  }
  function heroDither(){var h=d.getElementById('hero');if(!h||reduce)return;dither(h,{follow:true,lamps:innerWidth<768?[.86,1.06]:[.16,.32],intensity:.42,after:h.querySelector('.hg')||h.firstChild})}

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
    if(!reduce)dither(sec,{cls:'on-dither-c',lamps:[.8,1.05],intensity:.5,cell:3});
  }

  /* ───────── galería 3D fija (three.js) ───────── */
  function gallery3d(){
    var host=d.getElementById('proyectos-carousel');if(!host||d.getElementById('galeria'))return;
    var seen={},items=[],cats=[];
    host.querySelectorAll('.pg-row').forEach(function(row){
      var ce=row.querySelector('.pg-category'),cn=ce?ce.textContent.trim():'';var ci=-1;
      row.querySelectorAll('a.pc').forEach(function(a){
        var h=a.getAttribute('href');if(seen[h])return;
        var im=a.querySelector('img'),n=a.querySelector('.pn'),p=a.querySelector('.pd');if(!im)return;seen[h]=1;
        if(ci<0){cats.push({n:cn,first:items.length});ci=cats.length-1}
        items.push({h:h,s:im.getAttribute('src'),n:(n?n.textContent:im.alt).split(' — ')[0],d:p?p.textContent.trim():'',c:ci});
      });
    });
    if(!items.length)return;
    var ok=false;try{var c=d.createElement('canvas');ok=!!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){}
    if(!ok||reduce){gallery();return}
    var sec=d.createElement('section');sec.id='galeria';sec.className='on-g3sec';sec.setAttribute('aria-label','Galería de proyectos');
        sec.innerHTML='<div class="g3-track"><div class="g3" data-theme="dark" tabindex="0" role="region" aria-label="Galería de proyectos: scrolleá para recorrer la sala; tocá un cuadro para abrirlo.">'+
     '<div class="g3-ui">'+
     '<div class="g3-arrows"><button type="button" class="g3-arrow" data-d="-1" aria-label="Proyecto anterior"><svg viewBox="0 0 20 20"><path d="M16 10H4m5-5-5 5 5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button><button type="button" class="g3-arrow" data-d="1" aria-label="Proyecto siguiente"><svg viewBox="0 0 20 20"><path d="M4 10h12m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button></div>'+
     '<div class="g3-theme" role="group" aria-label="Luz de la sala"><button type="button" aria-pressed="true" data-t="dark">Noche</button><button type="button" aria-pressed="false" data-t="light">Día</button></div>'+
     '<a class="g3-full" href="#proyectos-carousel">Ver todos ↓</a>'+
     '<div class="g3-cap"><p class="g3-k"></p><h3 class="g3-n"></h3><p class="g3-d"></p></div><div class="g3-bar"><i></i></div></div></div></div>';
    host.parentNode.insertBefore(sec,host);
    var box=sec.querySelector('.g3'),track=sec.querySelector('.g3-track');
    var s=d.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    s.onload=function(){(d.fonts&&d.fonts.load?d.fonts.load("64px 'Fjalla One'"):Promise.resolve()).catch(function(){}).then(function(){try{build(THREE)}catch(e){console.warn(e);sec.remove();gallery()}})};
    s.onerror=function(){sec.remove();gallery()};d.head.appendChild(s);

    function build(T){
      var W=box.clientWidth,H=box.clientHeight;
      var ren=new T.WebGLRenderer({antialias:true,alpha:false});ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.setSize(W,H);ren.outputEncoding=T.sRGBEncoding;
      ren.domElement.className='g3-canvas';box.insertBefore(ren.domElement,box.firstChild);
      var scene=new T.Scene(),cam=new T.PerspectiveCamera(W/H<1?78:55,W/H,.1,80);
      var N=items.length,S=7.4,HALF=5,L=Math.ceil(N/2)*S+8;
      var NIGHT={bg:0x0b0b0b,wall:0x1a1a1a,floor:0x0e0e0e,hemi:.35,pt:1.15,sign:0xffffff},DAY={bg:0xe6e6e6,wall:0xf3f3f3,floor:0xd9d9d9,hemi:1.05,pt:.5,sign:0x0b0b0b};
      scene.background=new T.Color(NIGHT.bg);scene.fog=new T.Fog(NIGHT.bg,8,34);
      var hemi=new T.HemisphereLight(0xffffff,0x222222,NIGHT.hemi);scene.add(hemi);
      var pt=new T.PointLight(0xfff2e0,NIGHT.pt,16,1.6);scene.add(pt);
      var wallM=new T.MeshStandardMaterial({color:NIGHT.wall,roughness:.95}),floorM=new T.MeshStandardMaterial({color:NIGHT.floor,roughness:.55,metalness:.1});
      function plane(w,h,m,x,y,z,rx,ry){var p=new T.Mesh(new T.PlaneGeometry(w,h),m);p.position.set(x,y,z);p.rotation.set(rx||0,ry||0,0);scene.add(p);return p}
      plane(HALF*2,L+16,floorM,0,0,-(L/2)+6,-Math.PI/2,0);
      plane(HALF*2,L+16,wallM,0,5.2,-(L/2)+6,Math.PI/2,0);
      plane(L+16,5.2,wallM,-HALF,2.6,-(L/2)+6,0,Math.PI/2);
      plane(L+16,5.2,wallM,HALF,2.6,-(L/2)+6,0,-Math.PI/2);
      plane(HALF*2,5.2,wallM,0,2.6,-L+3,0,0);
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
      /* alfombra roja, zócalos, luces de techo y obra principal */
      var endZ=-L+3,carpetM=new T.MeshStandardMaterial({color:0x6a090d,roughness:.95}),edgeM=new T.MeshStandardMaterial({color:0x3d0508,roughness:.9});
      plane(2.3,L+10,carpetM,0,.012,-(L/2)+3,-Math.PI/2,0);
      plane(.14,L+10,edgeM,-1.22,.014,-(L/2)+3,-Math.PI/2,0);plane(.14,L+10,edgeM,1.22,.014,-(L/2)+3,-Math.PI/2,0);
      var baseM=new T.MeshStandardMaterial({color:0x050505,roughness:.7});
      [-1,1].forEach(function(sd){var b=new T.Mesh(new T.BoxGeometry(.06,.22,L+16),baseM);b.position.set(sd*(HALF-.03),.11,-(L/2)+6);scene.add(b)});
      var ceilM=new T.MeshStandardMaterial({color:0x0a0a0a,roughness:1});plane(HALF*2,L+16,ceilM,0,5.2,-(L/2)+6,Math.PI/2,0);
      var barM=new T.MeshBasicMaterial({color:0xfff3dc});
      for(var q=0;q<Math.ceil(N/2)+1;q++){var lb=new T.Mesh(new T.BoxGeometry(2.2,.05,.12),barM);lb.position.set(0,5.14,-q*S-4);scene.add(lb)}
      var heroM=new T.MeshBasicMaterial({color:0x2a2a2a}),heroMesh=new T.Mesh(new T.PlaneGeometry(6.4,3.6),heroM),heroFrame=new T.Mesh(new T.BoxGeometry(6.56,3.76,.06),new T.MeshStandardMaterial({color:0x050505,roughness:.6}));
      heroMesh.position.set(0,2.75,endZ+.09);heroFrame.position.set(0,2.75,endZ+.05);scene.add(heroFrame);scene.add(heroMesh);
      loader.load('https://valentin-cdn.b-cdn.net/PORTADAS/fotos-mias/deperfil.webp',function(tx){tx.encoding=T.sRGBEncoding;tx.anisotropy=4;heroM.map=tx;heroM.color.set(0xffffff);heroM.needsUpdate=true;
        var a=tx.image.width/tx.image.height,h2=Math.min(3.6,6.4/a),w2=h2*a;heroMesh.geometry.dispose();heroMesh.geometry=new T.PlaneGeometry(w2,h2);heroFrame.geometry.dispose();heroFrame.geometry=new T.BoxGeometry(w2+.16,h2+.16,.06)},undefined,function(){});
      var hp=new T.Mesh(new T.PlaneGeometry(9,9),new T.MeshBasicMaterial({map:poolTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));hp.rotation.x=-Math.PI/2;hp.position.set(0,.03,endZ+3.4);hp.material.opacity=.4;scene.add(hp);
      var hw=new T.Mesh(new T.PlaneGeometry(9,5),new T.MeshBasicMaterial({map:poolTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.22}));hw.position.set(0,2.75,endZ+.03);scene.add(hw);
      var signs=[];
      var zmin=-(Math.ceil(N/2)-1)*S-4;
      var zA=2.5,zB=endZ+7.5; /* camara z: inicio y fin del recorrido */
      var st={tz:zA,z:zA,pyaw:0,mix:0,mixT:0,p:0};
      var cur={p:new T.Vector3(0,1.75,zA),l:new T.Vector3(0,1.7,0)};
      var capK=sec.querySelector('.g3-k'),capN=sec.querySelector('.g3-n'),capD=sec.querySelector('.g3-d'),bar=sec.querySelector('.g3-bar i'),capI=-2;
      function caption(i){if(i===capI)return;capI=i;var it=i>=N?{n:'Valentín Sánchez',d:'Diseño gráfico, edición y producción audiovisual.'}:items[i];capK.textContent=i>=N?'Fin del recorrido':String(i+1).padStart(2,'0')+' / '+String(N).padStart(2,'0');capN.textContent=it.n;capD.textContent=it.d;var c=sec.querySelector('.g3-cap');c.classList.remove('is-in');void c.offsetWidth;c.classList.add('is-in')}
      function nearest(){var j=Math.round((-4-(st.z-2.5))/S);j=Math.max(0,Math.min(Math.ceil(N/2)-1,j));var i=2*j+(st.pyaw>0.02?1:0);if(st.z<zmin+2.5-2.4)return N;return Math.min(N-1,i)}
      /* scroll -> posición */
      function prog(){var r=track.getBoundingClientRect(),tot=r.height-innerHeight;return tot>0?Math.max(0,Math.min(1,-r.top/tot)):0}
      function scrollToZ(z){var r=track.getBoundingClientRect(),tot=r.height-innerHeight,top=scrollY+r.top;var p=(z-zA)/(zB-zA);scrollTo({top:top+Math.max(0,Math.min(1,p))*tot,behavior:'smooth'})}
      function goPair(j){if(j>=Math.ceil(N/2)){scrollToZ(zB);return}j=Math.max(0,Math.min(Math.ceil(N/2)-1,j));scrollToZ(-j*S-4+2.5)}
      /* interacción */
      var ray=new T.Raycaster(),mv=new T.Vector2(),down=false,sx=0,sy=0,moved=0,ptr={x:0,y:0},cv=ren.domElement;
      function pick(e){var r=cv.getBoundingClientRect();mv.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(mv,cam);var h=ray.intersectObjects(posters.map(function(p){return p.m}));return h.length?h[0].object.userData.i:-1}
      cv.addEventListener('pointerdown',function(e){if(e.pointerType==='touch')return;down=true;moved=0;sx=e.clientX;sy=e.clientY;cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);box.classList.add('is-drag')});
      cv.addEventListener('pointermove',function(e){
        var r=cv.getBoundingClientRect();ptr.x=(e.clientX-r.left)/r.width-.5;ptr.y=(e.clientY-r.top)/r.height-.5;
        if(down){var dx=e.clientX-sx;sx=e.clientX;moved+=Math.abs(dx);scrollBy({top:-dx*2.4,behavior:'instant'})}
        else box.classList.toggle('is-hot',pick(e)>-1);
      });
      cv.addEventListener('pointerup',function(e){if(!down)return;down=false;box.classList.remove('is-drag');if(moved<6){var i=pick(e);if(i>-1)location.href=items[i].h}});
      cv.addEventListener('click',function(e){if(e.pointerType==='touch'){var i=pick(e);if(i>-1)location.href=items[i].h}});
      cv.addEventListener('pointercancel',function(){down=false;box.classList.remove('is-drag')});
      cv.addEventListener('pointerleave',function(){ptr.x=0;ptr.y=0});
      function step(dl){var j=Math.round((-4-(st.z-2.5))/S);goPair(j+dl)}
      box.querySelectorAll('.g3-arrow').forEach(function(b){b.addEventListener('click',function(){step(+b.dataset.d)})});
      box.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();step(1)}else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();step(-1)}else if(e.key==='Enter'){var ni=nearest();if(ni<N)location.href=items[ni].h}});
      box.querySelectorAll('.g3-theme button').forEach(function(b){b.addEventListener('click',function(){
        box.dataset.theme=b.dataset.t;box.querySelectorAll('.g3-theme button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});st.mixT=b.dataset.t==='light'?1:0})});
      /* pill rojo */
      if(!matchMedia('(pointer:coarse)').matches){
        var pill=d.createElement('div');pill.className='og-pill';pill.textContent='Arrastrar';d.body.appendChild(pill);
        var px0=0,py0=0,tx0=0,ty0=0,on=false,pr=0;
        function pl(){px0+=(tx0-px0)*.2;py0+=(ty0-py0)*.2;pill.style.left=px0+'px';pill.style.top=py0+'px';pr=on||Math.abs(tx0-px0)>.5?requestAnimationFrame(pl):0}
        box.addEventListener('pointermove',function(e){tx0=e.clientX;ty0=e.clientY;if(!on){on=true;px0=tx0;py0=ty0;pill.classList.add('is-on');d.body.classList.add('og-hot')}pill.textContent=box.classList.contains('is-hot')&&!down?'Abrir ↗':'Arrastrar';if(!pr)pr=requestAnimationFrame(pl)});
        box.addEventListener('pointerleave',function(){on=false;pill.classList.remove('is-on');d.body.classList.remove('og-hot')});
      }
      /* loop */
      var vis=false,tmp=new T.Color(),cA=new T.Color(),cB=new T.Color();
      new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis)requestAnimationFrame(loop)}).observe(box);
      addEventListener('resize',function(){var w=box.clientWidth,h=box.clientHeight;ren.setSize(w,h);cam.aspect=w/h;cam.fov=w/h<1?78:55;cam.updateProjectionMatrix()});
      var pLook=new T.Vector3(),pPos=new T.Vector3();
      function loop(){
        if(!vis)return;requestAnimationFrame(loop);
        st.mix+=(st.mixT-st.mix)*.08;
        cA.set(NIGHT.bg);cB.set(DAY.bg);tmp.copy(cA).lerp(cB,st.mix);scene.background.copy(tmp);scene.fog.color.copy(tmp);
        cA.set(NIGHT.wall);cB.set(DAY.wall);wallM.color.copy(cA).lerp(cB,st.mix);
        cA.set(NIGHT.floor);cB.set(DAY.floor);floorM.color.copy(cA).lerp(cB,st.mix);
        cA.set(NIGHT.sign);cB.set(DAY.sign);tmp.copy(cA).lerp(cB,st.mix);        hemi.intensity=NIGHT.hemi+(DAY.hemi-NIGHT.hemi)*st.mix;pt.intensity=NIGHT.pt+(DAY.pt-NIGHT.pt)*st.mix;
        pools.forEach(function(p){p.material.opacity=1-st.mix*.85});
        st.pyaw+=((-ptr.x*.5)-st.pyaw)*.05;
        st.p=prog();st.tz=zA+(zB-zA)*st.p;st.z+=(st.tz-st.z)*.1;
        bar.style.transform='scaleX('+st.p.toFixed(4)+')';
        pPos.set(0,1.75,st.z);pLook.set(Math.sin(st.pyaw)*6,1.75-ptr.y*.8,st.z-Math.cos(st.pyaw)*6);
        cur.p.lerp(pPos,.12);cur.l.lerp(pLook,.1);
        cam.position.copy(cur.p);cam.lookAt(cur.l);pt.position.set(cam.position.x,3.6,cam.position.z-1);
        caption(nearest());
        ren.render(scene,cam);
      }
      caption(0);
    }
  }

  ready(function(){roll();heroDither();servicios()});

  ready(function(){sentence();intro();words();gallery3d()});
})();
