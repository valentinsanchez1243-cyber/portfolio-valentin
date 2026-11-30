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
      host.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();m.tx=(e.clientX-r.left)/r.width;m.ty=1-(e.clientY-r.top)/r.height;m.tz=1},{passive:true});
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
    if(!reduce)dither(sec,{cls:'on-dither-c',follow:true,lamps:[-9,-9],intensity:1,cell:3});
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
        if(ci<0){var lb=cn.split('/')[0].trim().toLowerCase();lb=lb.charAt(0).toUpperCase()+lb.slice(1);cats.push({n:lb});ci=cats.length-1}
        items.push({h:h,s:im.getAttribute('src'),n:(n?n.textContent:im.alt).split(' — ')[0],d:p?p.textContent.trim():'',c:ci});
      });
    });
    if(!items.length)return;
    var ok=false;try{var c=d.createElement('canvas');ok=!!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){}
    if(!ok||reduce){gallery();return}
    var sec=d.createElement('section');sec.id='galeria';sec.className='on-gal';sec.setAttribute('aria-label','Galería de proyectos');
    var pills='<button type="button" class="gl-pill is-on" data-c="-1">Todos</button>'+cats.map(function(k,i){return'<button type="button" class="gl-pill" data-c="'+i+'">'+k.n+'</button>'}).join('');
    var arrow=function(dir,p){return'<button type="button" class="gl-arrow" data-d="'+dir+'" aria-label="'+(dir<0?'Proyecto anterior':'Proyecto siguiente')+'"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+p+'" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>'};
    sec.innerHTML='<div class="gl-head"><p class="gl-lab">Proyectos</p><h2 class="gl-ttl">Galería.<sup>('+items.length+')</sup></h2></div>'+
     '<div class="gl-bar"><div class="gl-pills" role="group" aria-label="Filtrar por categoría">'+pills+'</div><div class="gl-view" role="group" aria-label="Vista"><button type="button" class="gl-vb is-on" data-v="gal">Galería</button><button type="button" class="gl-vb" data-v="list">Lista</button><button type="button" class="gl-vb" data-v="grid">Pósters</button></div></div>'+
     '<div class="gl-stage" data-theme="dark" tabindex="0" role="region" aria-label="Galería: usá las flechas, arrastrá o tocá un cuadro para pararte enfrente.">'+
     '<div class="gl-ui"><div class="gl-arrows">'+arrow(-1,'M16 10H4m5-5-5 5 5 5')+arrow(1,'M4 10h12m-5-5 5 5-5 5')+'</div>'+
     '<div class="gl-theme" role="group" aria-label="Luz de la sala"><button type="button" aria-pressed="true" data-t="dark">Noche</button><button type="button" aria-pressed="false" data-t="light">Día</button></div>'+
     '<div class="gl-cap"><p class="gl-k">Estás pasando por</p><h3 class="gl-n"></h3><p class="gl-d"></p><a class="gl-open" href="#">Ver proyecto</a></div>'+
     '<div class="gl-hint"><p>Arrastrá para caminar la sala</p><p>Tocá un cuadro para verlo de cerca</p><button type="button" class="gl-fs">Pantalla completa ↗</button></div></div></div>'+
     '<ul class="gl-list" aria-label="Lista de proyectos"></ul><div class="gl-grid" aria-label="Pósters"></div>';
    host.parentNode.insertBefore(sec,host);
    var stage=sec.querySelector('.gl-stage');
    var s=d.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    s.onload=function(){try{build(THREE)}catch(e){console.warn(e);sec.remove();gallery()}};
    s.onerror=function(){sec.remove();gallery()};d.head.appendChild(s);

    function build(T){
      var W=stage.clientWidth,H=stage.clientHeight;
      var ren=new T.WebGLRenderer({antialias:true,alpha:false});ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.setSize(W,H);ren.outputEncoding=T.sRGBEncoding;
      ren.domElement.className='gl-canvas';stage.insertBefore(ren.domElement,stage.firstChild);
      var cv=ren.domElement,scene=new T.Scene(),cam=new T.PerspectiveCamera(W/H<1?70:62,W/H,.1,60);
      var R=7,RC=2.1,N=items.length;
      var NIGHT={bg:0x0b0b0b,wall:0x0e0e0e,floor:0x080808,hemi:.015,pt:.05},DAY={bg:0xe6e6e6,wall:0xf1f1f1,floor:0xd6d6d6,hemi:1.05,pt:.45};
      scene.background=new T.Color(NIGHT.bg);scene.fog=new T.Fog(NIGHT.bg,9,26);
      var hemi=new T.HemisphereLight(0xffffff,0x222222,NIGHT.hemi);scene.add(hemi);
      var pt=new T.PointLight(0xfff0dc,NIGHT.pt,14,1.5);scene.add(pt);
      var wallM=new T.MeshStandardMaterial({color:NIGHT.wall,roughness:.95,side:T.BackSide}),floorM=new T.MeshStandardMaterial({color:NIGHT.floor,roughness:.6,metalness:.1});
      var wall=new T.Mesh(new T.CylinderGeometry(R+.45,R+.45,7.4,72,1,true),wallM);wall.position.y=3.5;scene.add(wall);
      var floor=new T.Mesh(new T.CircleGeometry(R+.45,72),floorM);floor.rotation.x=-Math.PI/2;scene.add(floor);
      var pc=d.createElement('canvas');pc.width=pc.height=128;var px=pc.getContext('2d'),gr=px.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,244,228,.95)');gr.addColorStop(.35,'rgba(255,244,228,.35)');gr.addColorStop(1,'rgba(255,244,228,0)');px.fillStyle=gr;px.fillRect(0,0,128,128);
      var poolTex=new T.CanvasTexture(pc),pools=[];
      var wc=d.createElement('canvas');wc.width=wc.height=256;var wx=wc.getContext('2d'),wg=wx.createRadialGradient(128,128,0,128,128,128);wg.addColorStop(0,'rgba(255,240,215,1)');wg.addColorStop(.25,'rgba(255,240,215,.55)');wg.addColorStop(.6,'rgba(255,240,215,.1)');wg.addColorStop(1,'rgba(255,240,215,0)');wx.fillStyle=wg;wx.fillRect(0,0,256,256);var wallTex=new T.CanvasTexture(wc);
      /* guirnalda de luces */
      var K=140,anch=14,pts=[],bulbs=[];
      for(var k=0;k<K;k++){var t=k/K*Math.PI*2,fr=((k/K)*anch)%1,y=4.9-.55*Math.sin(fr*Math.PI),rr=R-.15;pts.push(new T.Vector3(Math.sin(t)*rr,y,-Math.cos(t)*rr));if(k%4===0)bulbs.push(Math.sin(t)*rr,y-.04,-Math.cos(t)*rr)}
      scene.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x3a3a3a})));
      var bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(bulbs,3));
      var bulbM=new T.PointsMaterial({map:poolTex,size:.9,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xffe2b8});scene.add(new T.Points(bg,bulbM));
      var loader=new T.TextureLoader();loader.setCrossOrigin('anonymous');
      var posters=items.map(function(it,i){
        var piv=new T.Group();scene.add(piv);
        var ph=2.6,pw=ph*.75;
        var frame=new T.Mesh(new T.BoxGeometry(pw+.14,ph+.14,.05),new T.MeshStandardMaterial({color:0xf0f0f0,roughness:.5}));frame.position.set(0,1.95,-R+.03);piv.add(frame);
        var mat=new T.MeshBasicMaterial({color:0x2a2a2a});var mesh=new T.Mesh(new T.PlaneGeometry(pw,ph),mat);mesh.position.set(0,1.95,-R+.065);mesh.userData.i=i;piv.add(mesh);
        loader.load(it.s,function(tx){tx.encoding=T.sRGBEncoding;tx.anisotropy=4;mat.map=tx;mat.color.set(0xffffff);mat.needsUpdate=true;
          var a=tx.image.width/tx.image.height,h2=Math.min(ph,1.85/a),w2=h2*a;mesh.geometry.dispose();mesh.geometry=new T.PlaneGeometry(w2,h2);frame.geometry.dispose();frame.geometry=new T.BoxGeometry(w2+.14,h2+.14,.05)},undefined,function(){});
        var lc=d.createElement('canvas');lc.width=1024;lc.height=256;var lx=lc.getContext('2d');
        lx.fillStyle='#fff';lx.font='600 64px Inter,sans-serif';lx.textBaseline='top';lx.fillText(it.n.length>26?it.n.slice(0,25)+'…':it.n,0,24);
        lx.fillStyle='rgba(255,255,255,.62)';lx.font='400 38px Inter,sans-serif';
        var dw=it.d.split(' '),ln='',ly=118,lines=0;dw.forEach(function(w){var t=ln?ln+' '+w:w;if(lx.measureText(t).width>1000&&lines<2){lx.fillText(ln,0,ly);ly+=48;lines++;ln=w}else ln=t});if(lines<2)lx.fillText(ln,0,ly);
        var ltx=new T.CanvasTexture(lc);ltx.encoding=T.sRGBEncoding;
        var lbl=new T.Mesh(new T.PlaneGeometry(2.0,.5),new T.MeshBasicMaterial({map:ltx,transparent:true,depthWrite:false}));lbl.position.set(-.05,.62,-R+.07);piv.add(lbl);
        var wp=new T.Mesh(new T.PlaneGeometry(3.0,5.0),new T.MeshBasicMaterial({map:wallTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.55}));wp.position.set(0,2.2,-R-.2+.2);piv.add(wp);
        var fp=new T.Mesh(new T.PlaneGeometry(4,4),new T.MeshBasicMaterial({map:poolTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));fp.rotation.x=-Math.PI/2;fp.position.set(0,.02,-R+1.7);piv.add(fp);pools.push(fp.material);
        return{piv:piv,m:mesh,ang:i*.4,tang:i*.4,sc:1,tsc:1,slot:i};
      });
      var fz=0,fzT=0,list=items.map(function(_,i){return i}),cur=0,STEP=.4,A=0,tA=0,drag=null,pt0={x:0,y:0},ptr={x:0,y:0};
      function stepFor(n){return Math.max(.3,Math.min(.42,Math.PI*2*.9/Math.max(n,1)))}
      var cap=sec.querySelector('.gl-cap'),capK=sec.querySelector('.gl-k'),capN=sec.querySelector('.gl-n'),capD=sec.querySelector('.gl-d'),capO=sec.querySelector('.gl-open');
      var arrows=[].slice.call(sec.querySelectorAll('.gl-arrow'));
      function caption(){
        var it=items[list[cur]];capN.textContent=cats[it.c].n+'.';capD.textContent='';capO.href=it.h;capO.textContent='Ver '+it.n+' →';
        cap.classList.remove('is-in');void cap.offsetWidth;cap.classList.add('is-in');
        arrows[0].disabled=cur===0;arrows[1].disabled=cur===list.length-1;
      }
      function go(i){i=Math.max(0,Math.min(list.length-1,i));var ch=i!==cur;cur=i;tA=cur*STEP;fzT=1;if(ch)caption()}
      var lEl=sec.querySelector('.gl-list'),gEl=sec.querySelector('.gl-grid');
      function esc(t){return String(t).replace(/[&<>"]/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})}
      function renderLists(){
        lEl.innerHTML=list.map(function(i,k){var it=items[i];return'<li><a href="'+esc(it.h)+'"><span class="gl-ln">'+String(k+1).padStart(2,'0')+'</span><span class="gl-lt">'+esc(it.n)+'</span><span class="gl-lc">'+esc(cats[it.c].n)+'</span><span class="gl-ld">'+esc(it.d)+'</span></a></li>'}).join('');
        gEl.innerHTML=list.map(function(i){var it=items[i];return'<a class="gl-card" href="'+esc(it.h)+'"><img src="'+esc(it.s)+'" alt="'+esc(it.n)+'" loading="lazy"><span>'+esc(it.n)+'</span><em>'+esc(cats[it.c].n)+'</em></a>'}).join('');
      }
      sec.querySelectorAll('.gl-vb').forEach(function(b){b.addEventListener('click',function(){sec.querySelectorAll('.gl-vb').forEach(function(x){x.classList.toggle('is-on',x===b)});sec.dataset.view=b.dataset.v})});
      sec.querySelector('.gl-fs').addEventListener('click',function(){if(d.fullscreenElement)d.exitFullscreen();else if(stage.requestFullscreen)stage.requestFullscreen()});
      function apply(c){
        list=[];items.forEach(function(it,i){if(c<0||it.c===c)list.push(i)});
        STEP=stepFor(list.length);
        posters.forEach(function(p,i){var sl=list.indexOf(i);p.slot=sl;if(sl>-1){p.tang=sl*STEP;p.tsc=1;p.piv.visible=true}else{p.tsc=0}});
        cur=0;tA=0;caption();renderLists();
      }
      apply(-1);posters.forEach(function(p){p.ang=p.tang});A=0;
      sec.querySelectorAll('.gl-pill').forEach(function(b){b.addEventListener('click',function(){
        sec.querySelectorAll('.gl-pill').forEach(function(x){x.classList.toggle('is-on',x===b)});apply(+b.dataset.c)})});
      arrows.forEach(function(b){b.addEventListener('click',function(){go(cur+(+b.dataset.d))})});
      stage.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();go(cur+1)}else if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1)}else if(e.key==='Enter'){location.href=items[list[cur]].h}});
      /* tocar un cuadro: te parás enfrente; si ya estás enfrente, se abre */
      var ray=new T.Raycaster(),mv=new T.Vector2();
      function pick(e){var r=cv.getBoundingClientRect();mv.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(mv,cam);
        var h=ray.intersectObjects(posters.filter(function(p){return p.slot>-1}).map(function(p){return p.m}));return h.length?h[0].object.userData.i:-1}
      cv.addEventListener('pointerdown',function(e){drag={x:e.clientX,y:e.clientY,A:tA,moved:0,id:e.pointerId};cv.setPointerCapture&&cv.setPointerCapture(e.pointerId)});
      cv.addEventListener('pointermove',function(e){
        var r=cv.getBoundingClientRect();ptr.x=(e.clientX-r.left)/r.width-.5;ptr.y=(e.clientY-r.top)/r.height-.5;
        if(drag){var dx=e.clientX-drag.x;drag.moved=Math.max(drag.moved,Math.abs(dx));if(drag.moved>6){fzT=0;stage.classList.add('is-drag');tA=Math.max(0,Math.min((list.length-1)*STEP,drag.A-dx*.0055))}}
        else stage.classList.toggle('is-hot',pick(e)>-1);
      });
      function up(e){if(!drag)return;var dr=drag;drag=null;stage.classList.remove('is-drag');
        if(dr.moved>6){go(Math.round(tA/STEP))}
        else{var i=pick(e);if(i>-1){var sl=posters[i].slot;if(sl===cur){if(fzT===1)location.href=items[i].h;else fzT=1}else go(sl)}}}
      cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',function(){drag=null;stage.classList.remove('is-drag')});
      cv.addEventListener('pointerleave',function(){ptr.x=0;ptr.y=0});
      var tmp=new T.Color(),cA=new T.Color(),cB=new T.Color(),mix=0,mixT=0;
      stage.querySelectorAll('.gl-theme button').forEach(function(b){b.addEventListener('click',function(){
        stage.dataset.theme=b.dataset.t;stage.querySelectorAll('.gl-theme button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});mixT=b.dataset.t==='light'?1:0})});
      var vis=false;
      new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis)requestAnimationFrame(loop)}).observe(stage);
      addEventListener('resize',function(){var w=stage.clientWidth,h=stage.clientHeight;ren.setSize(w,h);cam.aspect=w/h;cam.fov=w/h<1?70:62;cam.updateProjectionMatrix()});
      var look=new T.Vector3(),pos=new T.Vector3(),yaw=0,pit=0;
      function loop(){
        if(!vis)return;requestAnimationFrame(loop);
        mix+=(mixT-mix)*.08;
        cA.set(NIGHT.bg);cB.set(DAY.bg);tmp.copy(cA).lerp(cB,mix);scene.background.copy(tmp);scene.fog.color.copy(tmp);
        cA.set(NIGHT.wall);cB.set(DAY.wall);wallM.color.copy(cA).lerp(cB,mix);
        cA.set(NIGHT.floor);cB.set(DAY.floor);floorM.color.copy(cA).lerp(cB,mix);
        hemi.intensity=NIGHT.hemi+(DAY.hemi-NIGHT.hemi)*mix;pt.intensity=NIGHT.pt+(DAY.pt-NIGHT.pt)*mix;
        pools.forEach(function(m){m.opacity=1-mix*.85});bulbM.opacity=1-mix*.8;
        A+=(tA-A)*.075;yaw+=((-ptr.x*.22)-yaw)*.06;pit+=((-ptr.y*.5)-pit)*.06;
        posters.forEach(function(p){
          p.ang+=(p.tang-p.ang)*.09;p.sc+=(p.tsc-p.sc)*.12;
          p.piv.rotation.y=-p.ang;p.piv.scale.setScalar(Math.max(.001,p.sc));if(p.sc<.01&&p.tsc===0)p.piv.visible=false;
        });
        var a=A+yaw;
        fz+=(fzT-fz)*.06;
        var rc=3.3+(2.4-3.3)*fz,lo=.95*(1-fz),la=A+yaw*.6+lo;
        pos.set(Math.sin(A)*rc,1.5,-Math.cos(A)*rc);
        look.set(Math.sin(la)*R,1.7+pit,-Math.cos(la)*R);
        cam.position.copy(pos);cam.lookAt(look);pt.position.set(pos.x*.8,3.4,pos.z*.8);
        ren.render(scene,cam);
      }
    }
  }

  ready(function(){roll();heroDither();servicios()});

  ready(function(){sentence();intro();words();gallery3d()});
})();
