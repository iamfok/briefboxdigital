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
/* forms: time on the form and the human check (when it is switched on in the admin) travel with the message */
let key=null;const human=async f=>{if(f.dataset.t0)return;f.dataset.t0=Date.now();try{if(key===null)key=(await(await fetch('/api/bot')).json()).site_key||''}catch(_){key=''}if(!key)return;
 if(!window.turnstile)await new Promise(r=>{const s=d.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.async=true;s.onload=s.onerror=r;d.head.append(s)});
 if(!window.turnstile||!f.isConnected)return;const x=d.createElement('div');x.className='tsb';(f.dataset.quiet?f.firstElementChild:f.querySelector('[type=submit]')||f.lastElementChild).before(x);f._ts=window.turnstile.render(x,{sitekey:key,theme:de.getAttribute('data-theme')==='light'?'light':'dark',size:'flexible',...(f.dataset.quiet?{appearance:'interaction-only'}:{})})};
const proof=f=>({t_ms:Date.now()-(+f.dataset.t0||Date.now()),ts_token:f._ts!=null&&window.turnstile?window.turnstile.getResponse(f._ts)||'':''});
/* the check runs by itself; give it a few seconds before sending */
const ready=async f=>{human(f);const t=Date.now();while(key!==''&&Date.now()-t<8000){if(f._ts!=null&&window.turnstile&&window.turnstile.getResponse(f._ts))return;await new Promise(r=>setTimeout(r,250))}};
const said=(j,m)=>j.human?(T.human||'Please complete the check that you are human, then send again. You can also email us at')+' '+m:j.error||'';
window.BBH={human,proof,ready,said};
d.querySelectorAll('form[data-form]').forEach(f=>{f.addEventListener('focusin',()=>human(f));f.addEventListener('pointerdown',()=>human(f));
 f.addEventListener('submit',async e=>{e.preventDefault();if(f.elements.time&&!f.elements.time.value)return alert(T.pick||'Please choose a time');const fd=new FormData(f),bt=f.querySelector('[type=submit]');bt.disabled=true;await ready(f);
 let j={},st=0;try{const r=await fetch('/api/forms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:f.dataset.kind,page:location.pathname,fields:Object.fromEntries(fd.entries()),...proof(f)})});st=r.status;j=await r.json().catch(()=>({}))}catch(_){}
 bt.disabled=false;
 if(st>=400&&st<500){let n=f.querySelector('.ferr');if(!n){n=d.createElement('p');n.className='ferr';n.setAttribute('role','alert');bt.before(n)}n.textContent=said(j,f.dataset.mail);if(f._ts!=null&&window.turnstile)window.turnstile.reset(f._ts);return}
 let ok=!!j.stored;if(j.forward){try{const r=await fetch(j.forward,{method:'POST',body:fd,headers:{Accept:'application/json'}});if(r.ok)ok=true}catch(_){}}
 if(ok){ev('generate_lead',f.dataset.kind);f.innerHTML='<h3></h3><p class="mu"></p>';f.querySelector('h3').textContent=T.thanks||'Thank you!';f.querySelector('p').textContent=T.sub||'We received your request and will reply within one business day.';return}
 const lines=[...fd.entries()].filter(([k])=>k[0]!=='_').map(([k,v])=>k+': '+v).join('\n');location.href='mailto:'+f.dataset.mail+'?subject='+encodeURIComponent(f.dataset.kind+' from '+fd.get('name'))+'&body='+encodeURIComponent(lines)})});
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

/* live chat: the conversation is kept in this browser by a random key; new answers are fetched while the page is open */
(function(){const d=document,box=d.getElementById('lc'),T=(window.BBT||{}).chat;if(!box||!T)return;
const LS={get:()=>{try{return localStorage.getItem('bb_chat')||''}catch(_){return''}},set:v=>{try{v?localStorage.setItem('bb_chat',v):localStorage.removeItem('bb_chat')}catch(_){}}};
let tok=LS.get(),last=0,open=false,tm=0,unread=0,busy=false;const seen=new Set();
const el=(t,c,x)=>{const n=d.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const I={chat:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3.5 20.5l1.6-4.8A8.4 8.4 0 1 1 21 11.5z"/><path d="M8.5 11.5h.01M12.5 11.5h.01M16.5 11.5h.01"/></svg>',x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',go:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-3-6z"/></svg>'};
const bt=el('button','lcb');bt.type='button';bt.innerHTML=I.chat+'<i hidden></i>';bt.setAttribute('aria-label',T.open);bt.title=T.open;bt.setAttribute('aria-expanded','false');bt.setAttribute('aria-controls','lcp');
const p=el('div','lcp');p.id='lcp';p.hidden=true;p.setAttribute('role','dialog');p.setAttribute('aria-label',T.title);
const hd=el('div','lch'),tt=el('div');tt.append(el('b','',T.title),el('small','',T.sub));const cx=el('button','lcx');cx.type='button';cx.innerHTML=I.x;cx.setAttribute('aria-label',T.close);hd.append(tt,cx);
const log=el('div','lcl');log.setAttribute('role','log');log.setAttribute('aria-live','polite');const ft=el('div','lcf');p.append(hd,log,ft);box.append(p,bt);
const api=async(u,b)=>{const r=await fetch('/api/chat/'+u,{method:b?'POST':'GET',headers:{...(b?{'Content-Type':'application/json'}:{}),...(tok?{'x-chat':tok}:{})},body:b?JSON.stringify(b):undefined});const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.human?window.BBH.said(j,box.dataset.mail):j.error||T.fail+' '+box.dataset.mail);e.st=r.status;throw e}return j};
const down=()=>{log.scrollTop=log.scrollHeight};
/* only links to this website become clickable */
const rich=(n,x)=>{x.split(/(https?:\/\/[^\s<>"']+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/).forEach((t,i)=>{if(i%2){const m=/^(.*?)([.,;:!?)\u0964]*)$/.exec(t),mail=!t.startsWith('http');let ok=mail&&m[1]===box.dataset.mail;try{ok=ok||(!mail&&[location.hostname,'briefboxdigital.com'].includes(new URL(m[1]).hostname))}catch(_){}if(ok){const a=el('a','',m[1].replace(/^https?:\/\//,''));a.href=mail?'mailto:'+m[1]:m[1];n.append(a,m[2]);return}}n.append(t)})};
const bub=(who,x)=>{const n=el('div','lcm '+(who==='v'?'v':'a'));n.append(el('span','sr',(who==='v'?T.you:who==='a'?T.team:T.us)+': '));if(who==='a')n.append(el('small','lcw',T.team));rich(n,x);log.append(n);down();return n};
const badge=()=>{const i=bt.querySelector('i');i.hidden=!unread;i.textContent=unread};
const put=(ms,quiet)=>ms.forEach(m=>{if(seen.has(m.id))return;seen.add(m.id);last=Math.max(last,m.id);bub(m.who,m.text);if(m.who!=='v'&&!open&&!quiet){unread++;badge()}});
const poll=async()=>{clearTimeout(tm);if(!tok)return;if(!d.hidden&&!busy){busy=true;const first=!last;try{const r=await api('poll?after='+last);put(r.messages,first)}catch(e){if(e.st===404)end()}finally{busy=false}}tm=setTimeout(poll,open?5000:25000)};
const err=x=>{let n=ft.querySelector('.ferr');if(!n){n=el('p','ferr');n.setAttribute('role','alert');ft.prepend(n)}n.textContent=x};
let f,inp,chips;
function build(){log.textContent='';bub('b',T.hi);ft.textContent='';f=el('form','lct');f.dataset.quiet=1;
 const hp=el('input','hp');hp.name='website';hp.tabIndex=-1;hp.autocomplete='off';hp.setAttribute('aria-hidden','true');
 inp=el('textarea');inp.name='text';inp.rows=1;inp.maxLength=2000;inp.placeholder=T.type;inp.setAttribute('aria-label',T.type);const b=el('button','lcg');b.type='submit';b.innerHTML=I.go;b.setAttribute('aria-label',T.send);b.title=T.send;f.append(hp,inp,b);
 chips=el('div','lcq');if(!tok)(T.chips||[]).forEach(x=>{const c=el('button','',x);c.type='button';c.onclick=()=>say(x);chips.append(c)});ft.append(chips,f);
 inp.oninput=()=>{inp.style.height='auto';inp.style.height=Math.min(inp.scrollHeight+2,120)+'px'};
 inp.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();f.requestSubmit()}};
 f.onsubmit=e=>{e.preventDefault();say(inp.value)};if(!tok)window.BBH.human(f)}
let sending=false;
async function say(x){x=x.trim();if(!x||sending)return;sending=true;const b=f.querySelector('.lcg');b.disabled=true;chips.textContent='';const o=ft.querySelector('.ferr');o&&o.remove();inp.value='';inp.style.height='';
 const mine=bub('v',x),dots=el('div','lcm a lcd');dots.innerHTML='<i></i><i></i><i></i>';dots.append(el('span','sr',T.wait));log.append(dots);down();
 while(busy)await new Promise(r=>setTimeout(r,80));busy=true;
 try{let r;if(tok)r=await api('send',{text:x,after:last});else{await window.BBH.ready(f);r=await api('start',{text:x,website:f.elements.website.value,page:location.pathname,...window.BBH.proof(f)});tok=r.token;LS.set(tok);window.dataLayer&&dataLayer.push({event:'live_chat'})}
  mine.remove();dots.remove();put(r.messages)}
 catch(e){mine.remove();dots.remove();inp.value=x;if(e.st===404){tok='';LS.set('');last=0;seen.clear();window.BBH.human(f)}err(e.st?e.message:T.fail+' '+box.dataset.mail);if(f._ts!=null&&window.turnstile)window.turnstile.reset(f._ts)}
 finally{busy=false;sending=false;b.disabled=false;if(open)inp.focus();poll()}}
function end(){tok='';LS.set('');last=0;seen.clear();unread=0;badge();build()}
const show=v=>{open=v;p.hidden=!v;bt.setAttribute('aria-expanded',v);box.classList.toggle('on',v);if(v){unread=0;badge();if(!ft.firstChild)build();down();inp.focus();poll()}else bt.focus()};
bt.onclick=()=>show(!open);cx.onclick=()=>show(false);box.addEventListener('keydown',e=>{if(e.key==='Escape'&&open)show(false)});
if(tok){build();poll()}d.addEventListener('visibilitychange',()=>{if(!d.hidden&&tok)poll()})})();
