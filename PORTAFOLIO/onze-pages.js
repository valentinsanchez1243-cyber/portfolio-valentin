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
