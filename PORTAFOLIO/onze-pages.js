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
