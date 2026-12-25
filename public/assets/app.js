(()=>{const B=window.BB||{},d=document,L=localStorage;window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments)}window.gtag=gtag;
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
const ld=u=>{const s=d.createElement('script');s.async=1;s.src=u;d.head.appendChild(s)};let loaded=0;
function load(){if(loaded)return;loaded=1;gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});
 if(B.gtm){dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});ld('https://www.googletagmanager.com/gtm.js?id='+B.gtm)}
 else if(B.ga4||B.ads){ld('https://www.googletagmanager.com/gtag/js?id='+(B.ga4||B.ads));gtag('js',new Date());B.ga4&&gtag('config',B.ga4);B.ads&&gtag('config',B.ads)}
 if(B.meta){!function(f,b,e,v,n,t,s){n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,d,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',B.meta);fbq('track','PageView')}
 if(B.custom){const w=d.createElement('div');w.innerHTML=B.custom;[...w.childNodes].forEach(n=>{if(n.tagName==='SCRIPT'){const s=d.createElement('script');s.text=n.text;if(n.src)s.src=n.src;d.head.appendChild(s)}else d.head.appendChild(n)})}}
const cc=d.getElementById('cc'),c=L.getItem('bb_c');c==='y'?load():c||(cc.hidden=false);
const set=v=>{L.setItem('bb_c',v);cc.hidden=true;v==='y'&&load()};
function ev(n,p){dataLayer.push({event:n,item:p});if(window.fbq)fbq('trackCustom',n,{item:p})}
const T=window.BBT||{},de=d.documentElement;
/* light/dark and $/৳ switches */
const setCur=v=>{de.setAttribute('data-cur',v);d.cookie='bb_cur='+v+';path=/;max-age=31536000;SameSite=Lax';d.querySelectorAll('.cur [data-cur]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cur===v))};
d.addEventListener('click',e=>{const t=e.target;
  const th=t.closest('[data-theme-tg]');if(th){const v=de.getAttribute('data-theme')==='light'?'dark':'light';de.setAttribute('data-theme',v);try{L.setItem('bb_theme',v)}catch(_){}}
  const cu=t.closest('.cur [data-cur]');if(cu)setCur(cu.dataset.cur);
  if(t.closest('[data-cy]'))set('y');if(t.closest('[data-cn]'))set('n');if(t.closest('[data-cc]'))cc.hidden=false;
 const v=t.closest('[data-ev]');if(v)ev(v.dataset.ev,v.dataset.p)});
const pl=new URLSearchParams(location.search).get('plan'),cf=d.getElementById('cf');if(pl&&cf)cf.elements.message.value='I am interested in: '+pl;
d.querySelectorAll('[data-today]').forEach(i=>i.min=new Date().toISOString().slice(0,10));
d.querySelectorAll('[data-slots]').forEach(b=>{const h=b.parentNode.querySelector('input[name=time]'),bs=[...b.querySelectorAll('button')];bs.forEach(x=>x.onclick=()=>{bs.forEach(y=>y.setAttribute('aria-pressed',y===x));h.value=x.textContent})});
d.querySelectorAll('form[data-form]').forEach(f=>f.addEventListener('submit',async e=>{e.preventDefault();if(f.elements.time&&!f.elements.time.value)return alert(T.pick||'Please choose a time');const fd=new FormData(f),ep=f.getAttribute('action');if(fd.get('_gotcha'))return;ev('generate_lead',f.dataset.kind);
 let ok=0;try{const r=await fetch('/api/forms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:f.dataset.kind,page:location.pathname,fields:Object.fromEntries(fd.entries())})});const j=await r.json().catch(()=>({}));ok=r.ok&&j.stored?1:0}catch(_){}
 if(ep){try{const r=await fetch(ep,{method:'POST',body:fd,headers:{Accept:'application/json'}});if(r.ok)ok=1}catch(_){}}
 if(ok){f.innerHTML='<h3></h3><p class="mu"></p>';f.querySelector('h3').textContent=T.thanks||'Thank you!';f.querySelector('p').textContent=T.sub||'We received your request and will reply within one business day.';return}
 const lines=[...fd.entries()].filter(([k])=>k[0]!=='_').map(([k,v])=>k+': '+v).join('\n');location.href='mailto:'+f.dataset.mail+'?subject='+encodeURIComponent(f.dataset.kind+' from '+fd.get('name'))+'&body='+encodeURIComponent(lines)}));
})();
/* pricing tabs: one service group at a time; a #link to a package opens its tab */
(function(){const tl=document.querySelector('[data-tabs]');if(!tl)return;const tabs=[...tl.querySelectorAll('[data-tab]')],grps=[...document.querySelectorAll('[data-grp]')];
document.body.classList.add('js-tabs');
const show=(k,focus)=>{tabs.forEach(b=>{const on=b.dataset.tab===k;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&focus)b.focus()});grps.forEach(g=>g.hidden=g.dataset.grp!==k)};
const fromHash=()=>{const id=decodeURIComponent(location.hash.slice(1));const sec=id&&document.getElementById(id);const g=sec&&sec.closest('[data-grp]');show(g?g.dataset.grp:tabs[0].dataset.tab);if(g)setTimeout(()=>sec.scrollIntoView({behavior:'smooth',block:'start'}),30)};
tabs.forEach((b,i)=>{b.onclick=()=>{show(b.dataset.tab);history.replaceState(null,'','#'+b.dataset.tab);const top=tl.getBoundingClientRect().top+scrollY-84;if(scrollY>top)scrollTo({top,behavior:'smooth'})};
  b.onkeydown=e=>{const n=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(n){e.preventDefault();const x=tabs[(i+n+tabs.length)%tabs.length];show(x.dataset.tab,true)}}});
fromHash();addEventListener('hashchange',fromHash)})();

/* mouse effects, only with a real pointer and when the visitor has not asked for less motion */
(function(){if(!matchMedia('(hover:hover) and (pointer:fine)').matches||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
/* hero drawing: layers move a little with the mouse */
const hv=document.querySelector('[data-par]'),hero=hv&&hv.closest('section');if(hero){let q=0;const set=(x,y)=>{hv.style.setProperty('--mx',x.toFixed(3));hv.style.setProperty('--my',y.toFixed(3))};
hero.addEventListener('pointermove',e=>{if(q)return;q=requestAnimationFrame(()=>{q=0;const r=hero.getBoundingClientRect();set((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1)})});hero.addEventListener('pointerleave',()=>set(0,0))}
/* cards: soft light under the mouse */
document.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.sc,.path,.st,.ex,.feat,.steps li,.tier,.pd,.hub,.val,.note1');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--px',e.clientX-r.left+'px');c.style.setProperty('--py',e.clientY-r.top+'px')},{passive:true})})();

/* home hero: moving network of dots and lines behind the heading. Rests when off screen, moves slowly when the device asks for less motion, and the button stops everything */
(function(){const c=document.querySelector('[data-net]');if(!c)return;const x=c.getContext('2d'),box=c.parentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const sp=calm?.45:1;let still=false,W,H,P=[],raf=0,on=true,m=null,A,B,al=1;
const cols=()=>{const s=getComputedStyle(document.documentElement);A=s.getPropertyValue('--c2').trim();B=s.getPropertyValue(document.documentElement.dataset.theme==='light'?'--c1':'--c3').trim();al=document.documentElement.dataset.theme==='light'?.32:.55};
const size=()=>{const r=c.getBoundingClientRect(),k=Math.min(devicePixelRatio||1,2),w=W;W=r.width;H=r.height;c.width=W*k;c.height=H*k;x.setTransform(k,0,0,k,0,0);
 if(w===undefined||Math.abs(w-W)>80){const n=Math.min(110,Math.round(W*H/13000));P=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*H,a:(Math.random()-.5)*.45,b:(Math.random()-.5)*.45,r:Math.random()*1.3+1}))}};
const draw=()=>{x.clearRect(0,0,W,H);x.lineWidth=1;
 for(let i=0;i<P.length;i++){const p=P[i];if(!still){p.x+=p.a*sp;p.y+=p.b*sp;if(p.x<0)p.a=Math.abs(p.a);if(p.x>W)p.a=-Math.abs(p.a);if(p.y<0)p.b=Math.abs(p.b);if(p.y>H)p.b=-Math.abs(p.b)}
  x.strokeStyle=B;for(let j=i+1;j<P.length;j++){const q=P[j],d=Math.hypot(p.x-q.x,p.y-q.y);if(d<130){x.globalAlpha=(1-d/130)*al;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke()}}
  if(m){const d=Math.hypot(p.x-m.x,p.y-m.y);if(d<170){x.strokeStyle=A;x.globalAlpha=(1-d/170)*.6;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(m.x,m.y);x.stroke()}}
  x.globalAlpha=.8;x.fillStyle=A;x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill()}};
const loop=()=>{raf=0;draw();go()},go=()=>{if(!raf&&on&&!still&&!document.hidden)raf=requestAnimationFrame(loop)};
const bt=box.querySelector('[data-motion]'),set=v=>{still=v;document.documentElement.classList.toggle('still',v);document.querySelectorAll('.hero3 svg').forEach(s=>s.pauseAnimations&&(v?s.pauseAnimations():s.unpauseAnimations()));if(bt){const l=v?bt.dataset.off:bt.dataset.on;bt.setAttribute('aria-label',l);bt.title=l}go()};
let sv='';try{sv=localStorage.getItem('bb_still')||''}catch(_){}
cols();size();draw();set(sv==='1');
if(bt)bt.onclick=()=>{set(!still);try{localStorage.setItem('bb_still',still?'1':'0')}catch(_){}};
new ResizeObserver(()=>{size();draw()}).observe(box);
new IntersectionObserver(e=>{on=e[0].isIntersecting;go()}).observe(box);
document.addEventListener('visibilitychange',go);
new MutationObserver(()=>{cols();draw()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
box.addEventListener('pointermove',e=>{if(calm||e.pointerType!=='mouse')return;const r=c.getBoundingClientRect();m={x:e.clientX-r.left,y:e.clientY-r.top}});box.addEventListener('pointerleave',()=>m=null)})();
/* contents list: mark the part being read. Drawings start when they come into view */
(function(){if(!window.IntersectionObserver)return;const ls=[...document.querySelectorAll('.toc a')];
if(ls.length){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)ls.forEach(a=>a.classList.toggle('on',a.hash==='#'+e.target.id))}),{rootMargin:'-90px 0px -65% 0px'});ls.forEach(a=>{const h=document.getElementById(a.hash.slice(1));if(h)o.observe(h)})}
const s=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('off',!e.isIntersecting)));document.querySelectorAll('.scene').forEach(n=>s.observe(n))})();
