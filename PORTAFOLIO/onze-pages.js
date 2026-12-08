/* onze-pages.js · nav con letras que giran + títulos en minúscula, para todas las páginas menos la home */
(function(){
  var d=document;
  function ready(f){d.readyState!=='loading'?f():d.addEventListener('DOMContentLoaded',f)}
  ready(function(){
    var nav=d.querySelector('nav');if(nav&&!nav.id)nav.id='nav';
    d.querySelectorAll('nav .nls a').forEach(function(a){
      var h=a.getAttribute('href')||'';
      if(/^index\.html#proyectos(-carousel)?$/.test(h))a.setAttribute('href','index.html#galeria');
      if(a.querySelector('.roll'))return;
      var tx=a.textContent.trim();
      if(/^El proceso$/i.test(tx))tx='El Proceso';
      var w=d.createElement('span');w.className='roll';w.setAttribute('aria-hidden','true');
      for(var i=0;i<tx.length;i++){var b=d.createElement('b'),ch=tx[i]===' '?'\u00a0':tx[i];b.textContent=ch;b.setAttribute('data-c',ch);b.style.transitionDelay=(i*22)+'ms';w.appendChild(b)}
      a.setAttribute('aria-label',tx);a.textContent='';a.appendChild(w);
    });
    d.querySelectorAll('.movl a').forEach(function(a){
      var h=a.getAttribute('href')||'';
      if(/^index\.html#proyectos(-carousel)?$/.test(h))a.setAttribute('href','index.html#galeria');
    });
    /* títulos de sección en mayúsculas literales -> oración */
    d.querySelectorAll('h2,.section-title,.hype-feed-title').forEach(function(el){
      var first=true;
      (function walk(n){
        n.childNodes.forEach(function(c){
          if(c.nodeType===3){
            var t=c.textContent;if(!t.trim())return;
            if(t!==t.toUpperCase())return;
            t=t.toLowerCase();
            if(first||(c.previousSibling&&c.previousSibling.nodeName==='BR'))t=t.replace(/\S/,function(x){return x.toUpperCase()});
            c.textContent=t;first=false;
          }else if(c.nodeType===1&&c.nodeName!=='BR')walk(c);
        });
      })(el);
    });
  });
})();

/* ── currículum: experiencia = acordeón "Lo que hago"; logros = línea de tiempo "El Proceso" ── */
(function(){
  var d=document;
  function ready(f){d.readyState!=='loading'?f():d.addEventListener('DOMContentLoaded',f)}
  function esc(s){return String(s||'').replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
  function t(e){return e?e.textContent.trim():''}
  ready(function(){
    var ex=d.getElementById('experiencia');
    if(ex){
      var rows=[].map.call(ex.querySelectorAll('.exi'),function(r){return{p:t(r.querySelector('.exp')),n:t(r.querySelector('.exro')),c:t(r.querySelector('.exco')),d:t(r.querySelector('.exde')),g:[].map.call(r.querySelectorAll('.extgi'),t)}});
      if(rows.length){
        [].forEach.call(ex.children,function(e){e.style.display='none'});
        var w=d.createElement('div');w.className='on-sv';
        var h='<p class="on-sv-lab">Trayectoria</p><h2 class="on-sv-ttl">Experiencia laboral.<sup>('+rows.length+')</sup></h2><ol class="on-sv-list">';
        rows.forEach(function(r,i){
          h+='<li><details class="on-sv-it"'+(i===0?' open':'')+'><summary><span class="on-sv-n">('+String(i+1).padStart(2,'0')+')</span><span class="on-sv-t">'+esc(r.n)+'</span><span class="on-sv-x" aria-hidden="true"></span></summary><div class="on-sv-b"><p class="on-sv-m">'+esc(r.p)+' · '+esc(r.c)+'</p><p>'+esc(r.d)+'</p><div class="on-sv-tags">'+r.g.map(function(x){return'<span>'+esc(x)+'</span>'}).join('')+'</div></div></details></li>';
        });
        w.innerHTML=h+'</ol>';ex.appendChild(w);
        var its=w.querySelectorAll('details');
        its.forEach(function(x){x.addEventListener('toggle',function(){if(x.open)its.forEach(function(y){if(y!==x)y.open=false})})});
      }
    }
    var lg=d.getElementById('logros');
    if(lg){
      var items=[].map.call(lg.querySelectorAll('.cve'),function(e){return{t:t(e.querySelector('.cvet')),s:t(e.querySelector('.cves')),y:t(e.querySelector('.cved')),d:t(e.querySelector('.cvedd'))}});
      var cta=lg.querySelector('.cvdb');
      if(items.length){
        var cw=lg.querySelector('.cvw');if(cw)cw.style.display='none';
        var p=d.createElement('div');p.className='on-pr';
        p.innerHTML='<div class="prg on-prg">'+items.map(function(x,i){return'<div class="prs"><div class="prn">'+String(i+1).padStart(2,'0')+'</div><div class="prt">'+esc(x.t)+'</div><div class="prm">'+esc(x.s)+' · '+esc(x.y)+'</div><div class="prd">'+esc(x.d)+'</div></div>'}).join('')+'</div>';
        lg.appendChild(p);
        if(cta){var c2=cta.cloneNode(true);c2.classList.add('on-cta');lg.appendChild(c2);cta.parentNode.style.display='none'}
      }
    }
  });
})();


/* ── dither rojo que sigue al cursor en Experiencia (solo desktop con mouse) ── */
(function(){
  var d=document;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  function ready(f){d.readyState!=='loading'?f():d.addEventListener('DOMContentLoaded',f)}
  ready(function(){
    setTimeout(function(){
      var ex=d.getElementById('experiencia');
      if(!ex||reduce||matchMedia('(pointer:coarse)').matches||matchMedia('(max-width:768px)').matches||ex.querySelector('.on-dither'))return;
      dither(ex,{cls:'on-dither-c',follow:true,lamps:[-9,-9],intensity:1,cell:3,torch:.005});
    },300);
  });
})();

/* ===== Lightbox: todas las imágenes de las subpáginas se abren en grande ===== */
(function(){
  var d=document,box,im,cap,list=[],idx=0;
  var css=d.createElement('style');
  css.textContent='.lbx{position:fixed;inset:0;z-index:100000;display:none;align-items:center;justify-content:center;background:rgba(6,6,6,.94);opacity:0;transition:opacity .25s ease;cursor:zoom-out}.lbx.on{display:flex}.lbx.show{opacity:1}.lbx img{max-width:92vw;max-height:88vh;object-fit:contain;border-radius:6px;box-shadow:0 30px 90px rgba(0,0,0,.6);transform:scale(.97);transition:transform .3s cubic-bezier(.23,1,.32,1);cursor:default}.lbx.show img{transform:none}.lbx button{position:absolute;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);color:#fff;width:46px;height:46px;border-radius:50%;font-size:22px;line-height:1;cursor:pointer;display:grid;place-items:center;transition:background .2s}.lbx button:hover{background:rgba(255,255,255,.2)}.lbx .lx{top:20px;right:20px}.lbx .lp{left:20px;top:50%;margin-top:-23px}.lbx .ln{right:20px;top:50%;margin-top:-23px}.lbx .lc{position:absolute;bottom:18px;left:0;right:0;text-align:center;font:500 12px/1.4 Outfit,Inter,sans-serif;letter-spacing:2px;color:rgba(255,255,255,.55);text-transform:uppercase;pointer-events:none}@media(max-width:700px){.lbx .lp,.lbx .ln{display:none}}img.lbx-ok{cursor:zoom-in}';
  d.head.appendChild(css);
  function ok(i){
    if(!i||i.closest('nav,.movl,.software-icon,.software-item,.pjx,.lbx,footer,a[href],button'))return false;
    var r=i.getBoundingClientRect();
    if(r.width<90||r.height<60)return false;
    return !!(i.currentSrc||i.src);
  }
  function build(){
    box=d.createElement('div');box.className='lbx';box.setAttribute('role','dialog');box.setAttribute('aria-label','Imagen ampliada');
    box.innerHTML='<button class="lx" aria-label="Cerrar">&times;</button><button class="lp" aria-label="Anterior">&#8249;</button><img alt=""><button class="ln" aria-label="Siguiente">&#8250;</button><div class="lc"></div>';
    d.body.appendChild(box);im=box.querySelector('img');cap=box.querySelector('.lc');
    box.addEventListener('click',function(e){if(e.target===box||e.target.classList.contains('lx'))close()});
    box.querySelector('.lp').addEventListener('click',function(e){e.stopPropagation();go(-1)});
    box.querySelector('.ln').addEventListener('click',function(e){e.stopPropagation();go(1)});
  }
  function show(){var i=list[idx];im.src=i.currentSrc||i.src;im.alt=i.alt||'';cap.textContent=(i.alt?i.alt+' · ':'')+(idx+1)+' / '+list.length}
  function open(i){
    if(!box)build();
    list=[].slice.call(d.querySelectorAll('img')).filter(ok);idx=Math.max(0,list.indexOf(i));
    show();box.classList.add('on');requestAnimationFrame(function(){box.classList.add('show')});d.documentElement.style.overflow='hidden';
  }
  function close(){if(!box)return;box.classList.remove('show');setTimeout(function(){box.classList.remove('on');im.src=''},250);d.documentElement.style.overflow=''}
  function go(n){idx=(idx+n+list.length)%list.length;show()}
  d.addEventListener('click',function(e){
    if(box&&box.classList.contains('on'))return;
    var els=d.elementsFromPoint?d.elementsFromPoint(e.clientX,e.clientY):[e.target],i=null;
    for(var k=0;k<els.length;k++){if(els[k].tagName==='IMG'){i=els[k];break}}
    if(i&&ok(i)){e.preventDefault();open(i)}
  });
  d.addEventListener('keydown',function(e){
    if(!box||!box.classList.contains('on'))return;
    if(e.key==='Escape')close();else if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1);
  });
  d.addEventListener('mouseover',function(e){var t=e.target;if(t.tagName==='IMG'&&!t.classList.contains('lbx-ok')&&ok(t))t.classList.add('lbx-ok')},true);
})();
