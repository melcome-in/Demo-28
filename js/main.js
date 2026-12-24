(() => {
// ---------- demo content: change names, dates and photos here and in index.html ----------
const COUPLE = 'Devika & Aravind';
const MUHURTHAM = new Date('2027-08-22T10:30:00+05:30');
const EVENTS = [
  { name:'Nischayam',        day:'Friday, 20 August',   time:'5:00 PM',  venue:'Thamara Terrace',   from:'20270820T170000', to:'20270820T190000' },
  { name:'Mehendi & Haldi',  day:'Saturday, 21 August', time:'4:00 PM',  venue:'The Family Courtyard',   from:'20270821T160000', to:'20270821T190000' },
  { name:'Kalyanam',         day:'Sunday, 22 August',   time:'10:30 AM', venue:'The Lake Mandapam',      from:'20270822T103000', to:'20270822T120000', main:true },
  { name:'Vivaha Sadya',     day:'Sunday, 22 August',   time:'12:30 PM', venue:'The Dining Hall',        from:'20270822T123000', to:'20270822T143000' },
  { name:'Reception',        day:'Sunday, 22 August',   time:'6:30 PM',  venue:'Houseboat Deck & Lawn',  from:'20270822T183000', to:'20270822T213000' },
];
const PHOTOS = [
  ['photo-1.jpg','Couple in tulasi garlands'], ['photo-2.jpg','Bride in silk and temple jewellery'],
  ['photo-3.jpg','Couple walking hand in hand'], ['photo-4.jpg','Family gathered at the ceremony'],
  ['photo-5.jpg','Couple in red garlands'], ['photo-6.jpg','Mehendi, bangles and kasavu'],
];
const GATE = ['One lit. Four to go.','Two. The boat has seen it.','Three. The shore is glowing.','One more, and we begin.'];
const FLOAT = ['Your lamp is on its way.','Another light for them.','The lake is glowing.'];
// flame positions on the lamp picture, in percent
const WICKS = [[7.88,30.89],[22.26,34],[50,34.93],[77.74,34],[92.12,30.89]];
// ------------------------------------------------------------------------------------------

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (tag, cls, text) => { const e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; };
const clamp = (v,a=0,b=1) => Math.min(b,Math.max(a,v));
if('scrollRestoration' in history) history.scrollRestoration='manual';
scrollTo(0,0);

// ---------- build repeated content ----------
const PIN='<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7z" fill="#EA4335"/><circle cx="12" cy="9" r="2.6" fill="#fff"/></svg>';
const CAL='<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="18" rx="3" fill="#fff" stroke="#3b7de0" stroke-width="1.5"/><path d="M2 9V7a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v2z" fill="#3b7de0"/><path d="M7 2v4M17 2v4" stroke="#1d4fa3" stroke-width="2"/><rect x="6" y="12" width="4" height="4" fill="#f2b01e"/><rect x="13" y="12" width="4" height="4" fill="#34a05a"/></svg>';
function link(href, icon, text){ const a=el('a'); a.href=href; a.target='_blank'; a.rel='noopener'; a.innerHTML=icon; a.append(' '+text); return a; }
const calendar = e => 'https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:e.name+': '+COUPLE,dates:e.from+'/'+e.to,ctz:'Asia/Kolkata',location:e.venue+', Alappuzha'});
const MAP='https://www.google.com/maps/search/?api=1&query=Alappuzha%2C%20Kerala';

const cards = EVENTS.map(e => {
  const li=el('li'), c=el('div','card'+(e.main?' main':'')), l=el('div','links');
  l.append(link(calendar(e),CAL,'Calendar'), link(MAP,PIN,'Map'));
  c.append(el('h3','',e.name), el('p','',e.day+', '+e.time), el('p','',e.venue), l); li.append(c); $('#eventList').append(li); return c;
});

PHOTOS.forEach(([src,alt],i) => {
  const d=el('div','reveal'), b=el('button'), im=el('img'), m=el('img','mirror');
  b.type='button'; b.setAttribute('aria-label','Open photo: '+alt); im.alt=alt; m.alt=''; m.setAttribute('aria-hidden','true');
  for(const x of [im,m]){ x.loading='lazy'; x.decoding='async'; x.src='img/'+src; }
  b.append(im); b.onclick=()=>openPhoto(i); d.append(b,m); $('#photos').append(d);
});

// story lights up word by word
const story=$('#story'), words=story.textContent.trim().split(/\s+/).map(w=>{ const s=el('span','',w+' '); return s; }); story.replaceChildren(...words);

// flower carpet
{ const RINGS=[[92,32,11,'#f59a0b'],[76,28,10,'#c4152f'],[60,22,9.4,'#fff4d6'],[45,18,8.4,'#8a1d78'],[31,12,8,'#f6c21c'],[17,8,6.4,'#e4561b']];
  $('#pookalam').innerHTML=RINGS.map(([r,n,s,c],k)=>`<g style="transition-delay:${(5-k)*.13}s"><circle r="${r}" fill="${c}" opacity=".42"/>`+
    Array.from({length:n},(_,i)=>`<path transform="rotate(${i*360/n+(k%2?180/n:0)}) translate(${r-s})" d="M0 0C${s*.3} ${-s*.86} ${s*1.5} ${-s*.74} ${s*2} 0C${s*1.5} ${s*.74} ${s*.3} ${s*.86} 0 0Z" fill="${c}" stroke="#3b1a1c" stroke-opacity=".12" stroke-width=".5"/>`).join('')+'</g>').join('')+'<circle r="8" fill="#fff4d6"/>'; }

const flames = box => WICKS.map(([x,y],i)=>{ const f=el('i','flame'); f.style.cssText=`left:${x}%;top:${y}%;animation-delay:${-i*.37}s`; box.append(f); return f; });
const heroF=flames($('#heroLamp')), eventF=flames($('#eventLamp'));
const setLit=(box,list,n)=>{ list.forEach((f,i)=>f.classList.toggle('on',i<n)); box.classList.toggle('lit',n>0); };

// ---------- embers ----------
const embers=(()=>{ const c=$('#embers'), g=c.getContext('2d'); let P=[], W, H, on=false;
  const size=()=>{ const r=Math.min(devicePixelRatio||1,2); W=innerWidth; H=innerHeight; c.width=W*r; c.height=H*r; g.setTransform(r,0,0,r,0,0); }; size(); addEventListener('resize',size);
  return { get busy(){ return P.length>0; },
    burst(x,y,n,v=1){ if(calm) return; for(let i=0;i<n;i++){ const a=Math.random()*6.283, s=(30+Math.random()*230)*v; P.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-70*v,r:1+Math.random()*2.6,l:0,m:1.6+Math.random()*3.6*v,h:Math.random(),p:Math.random()*6}); } if(P.length>260) P.splice(0,P.length-260); },
    step(dt){ if(!P.length){ if(on){ g.clearRect(0,0,W,H); on=false; } return; } on=true; g.clearRect(0,0,W,H); g.globalCompositeOperation='lighter';
      P=P.filter(p=>(p.l+=dt)<p.m);
      for(const p of P){ const d=Math.exp(-dt*1.7); p.vx*=d; p.vy=p.vy*d-9*dt; p.x+=p.vx*dt+Math.sin(p.l*2+p.p)*.3; p.y+=p.vy*dt;
        const a=Math.min(1,p.l*6)*Math.min(1,(p.m-p.l)/1.1)*(.65+.35*Math.sin(p.l*7+p.p)), col=p.h<.6?'255,176,64':p.h<.85?'255,222,150':'255,248,228';
        g.fillStyle=`rgba(${col},${a*.17})`; g.beginPath(); g.arc(p.x,p.y,p.r*4.4,0,6.3); g.fill();
        g.fillStyle=`rgba(${col},${a})`; g.beginPath(); g.arc(p.x,p.y,p.r,0,6.3); g.fill(); }
      g.globalCompositeOperation='source-over'; } }; })();
const burstAt=(node,n,v)=>{ const r=node.getBoundingClientRect(); embers.burst(r.left+r.width/2,r.top+r.height/2,n,v); };

// ---------- opening: light five wicks ----------
let lit=0, opened=false;
const gate=$('#gate'), gateText=$('#gateText');
function light(){
  if(opened) return;
  lit++; setLit($('#heroLamp'),heroF,lit); burstAt(heroF[lit-1],10,.45);
  if(lit<5){ gateText.textContent=GATE[lit-1]; gateText.classList.remove('swap'); void gateText.offsetWidth; gateText.classList.add('swap'); return; }
  opened=true; gate.classList.add('gone'); gate.inert=true; root.classList.remove('locked'); scrollTo(0,0);
  burstAt(heroF[2],130,1.7);
  $('#music').hidden=false; music(true);
}
gate.addEventListener('click',light);

// ---------- music ----------
const mb=$('#music');
function music(on){ on?Music.play():Music.stop(); }
Music.onchange=on=>{ mb.setAttribute('aria-pressed',on); $('#musicText').textContent=on?'Sound On':'Sound Off'; mb.setAttribute('aria-label',on?'Sound On. Tap to pause music':'Sound Off. Tap to play music'); };
// lift the button clear of the closing line at the very end
new IntersectionObserver(es=>mb.classList.toggle('lift',es[0].isIntersecting)).observe($('#cta'));
mb.onclick=()=>music(!Music.on);
let resume=false;
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ resume=Music.on; if(resume) Music.stop(); } else if(resume){ resume=false; music(true); } });

// ---------- scratch card ----------
{ const c=$('#scratch'), box=c.parentElement, g=c.getContext('2d'); let down=false, last=null, dist=0, fresh=true;
  const paint=()=>{ if(!fresh) return; const w=c.clientWidth,h=c.clientHeight; if(!w) return; const r=Math.min(devicePixelRatio||1,2); c.width=w*r; c.height=h*r; g.setTransform(r,0,0,r,0,0);
    const q=g.createLinearGradient(0,0,w,h); q.addColorStop(0,'#c9973a'); q.addColorStop(.5,'#f0d487'); q.addColorStop(1,'#bd8629'); g.fillStyle=q; g.fillRect(0,0,w,h);
    g.fillStyle='rgba(94,20,32,.92)'; g.font='600 18px "Crimson Pro",Georgia,serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('Scratch to reveal the date',w/2,h/2); };
  const done=()=>{ if(box.classList.contains('done')) return; box.classList.add('done'); c.tabIndex=-1; c.setAttribute('aria-hidden','true'); burstAt(box,46,.9); };
  const rub=e=>{ if(!down) return; const b=c.getBoundingClientRect(), p=[e.clientX-b.left,e.clientY-b.top]; fresh=false; g.globalCompositeOperation='destination-out'; g.lineWidth=36; g.lineCap='round'; g.beginPath(); g.moveTo(...(last||p)); g.lineTo(p[0]+.1,p[1]); g.stroke();
    if(last) dist+=Math.hypot(p[0]-last[0],p[1]-last[1]); last=p; if(dist>b.width*1.5) done(); };
  c.onpointerdown=e=>{ down=true; last=null; c.setPointerCapture(e.pointerId); rub(e); }; c.onpointermove=rub; c.onpointerup=c.onpointercancel=()=>{ down=false; last=null; };
  c.onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); done(); } };
  new ResizeObserver(paint).observe(c); document.fonts?.ready.then(paint); }

// ---------- reveal on scroll ----------
const seen=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); seen.unobserve(e.target); } }),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
$$('.reveal').forEach(e=>seen.observe(e)); seen.observe($('#pookalam'));

// ---------- countdown ----------
const digits=$$('#countdown b');
function tick(){ let s=Math.floor((MUHURTHAM-Date.now())/1000);
  if(s<=0){ $('#countdown').replaceChildren(el('p','lead','The lamp is lit. We are married!')); clearInterval(clock); return; }
  [Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].forEach((v,i)=>{ const t=String(v).padStart(2,'0'); if(digits[i].textContent!==t) digits[i].textContent=t; }); }
const clock=setInterval(tick,1000); tick();

// ---------- dialogs ----------
$$('dialog').forEach(d=>{ d.addEventListener('click',e=>{ if(e.target===d||e.target.closest('[data-close]')) d.close(); }); d.addEventListener('close',()=>root.style.overflow=''); });
const show=d=>{ d.showModal(); root.style.overflow='hidden'; };
let cur=0; const viewer=$('#viewer'), vimg=viewer.querySelector('img');
function setPhoto(i){ cur=(i+PHOTOS.length)%PHOTOS.length; vimg.src='img/'+PHOTOS[cur][0]; vimg.alt=PHOTOS[cur][1]; }
function openPhoto(i){ setPhoto(i); show(viewer); }
viewer.querySelector('.prev').onclick=()=>setPhoto(cur-1); viewer.querySelector('.next').onclick=()=>setPhoto(cur+1);
viewer.addEventListener('keydown',e=>{ if(e.key==='ArrowLeft') setPhoto(cur-1); if(e.key==='ArrowRight') setPhoto(cur+1); });
let sx=null; vimg.addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});
vimg.addEventListener('touchend',e=>{ const d=e.changedTouches[0].clientX-sx; if(Math.abs(d)>40) setPhoto(cur+(d<0?1:-1)); });

// ---------- lake, scroll and frame loop ----------
let lake=null, y=0, litNow=0, boat=-.3, start=performance.now(), prev=start, slow=0, quality=1, marks={g:1,f:1};
const measure=()=>{ const top=s=>$(s).getBoundingClientRect().top+scrollY; marks={g:Math.max(1,top('#gallery')-innerHeight*.35),f:Math.max(1,top('#float')-innerHeight*.1)}; lake?.resize(quality); };
new ResizeObserver(measure).observe($('#page')); addEventListener('resize',measure);

function toWater(cx,cy){ const r=$('#lake').getBoundingClientRect(); return [(cx-r.left-r.width/2)/r.height, 1-(cy-r.top)/r.height]; }
let floats=0;
function floatLamp(cx,cy){ if(!lake) return; const [x,yy]=toWater(cx,cy); lake.float(x,clamp(yy,.05,.445),(performance.now()-start)/1000);
  embers.burst(cx,Math.max(cy,innerHeight*.54),12,.4); $('#floatText').textContent=FLOAT[Math.min(floats++,2)]; }
$('#float').addEventListener('click',e=>{ if(e.target.closest('button')) floatLamp(innerWidth*(.15+Math.random()*.7),innerHeight*(.62+Math.random()*.28)); else floatLamp(e.clientX,e.clientY); });
// ripples wherever open water is touched
addEventListener('pointerdown',e=>{ if(!lake||!opened||e.target.closest('button,a,dialog,.kasavu,.card,#float')) return; const [x,yy]=toWater(e.clientX,e.clientY); if(yy<.47) lake.tap(x,yy,(performance.now()-start)/1000); embers.burst(e.clientX,e.clientY,6,.3); });

let lastWords=-1, lastEv=-1;
function onScroll(){
  const vh=innerHeight, r=story.getBoundingClientRect(), n=Math.round(clamp((vh*.86-r.top)/(r.height+vh*.28))*words.length);
  if(n!==lastWords){ words.forEach((w,i)=>w.classList.toggle('on',i<n)); lastWords=n; }
  const eb=$('#events').getBoundingClientRect().bottom/vh; $('#eventLamp').style.opacity=clamp((eb-.68)/.32);
  const ev=cards.filter(c=>{ const b=c.getBoundingClientRect(); return b.top+b.height*.5<vh*.82; }).length;
  if(ev!==lastEv){ setLit($('#eventLamp'),eventF,ev); lastEv=ev; }
}
addEventListener('scroll',onScroll,{passive:true}); onScroll();

function frame(now){
  const dt=Math.min(.1,(now-prev)/1000); prev=now;
  const ease=calm?1:1-Math.exp(-dt*5); y+=(scrollY-y)*ease; litNow+=(lit/5-litNow)*(1-Math.exp(-dt*2.2));
  const goal=opened?clamp(y/marks.f):-.16*(1-lit/5); boat+=(goal-boat)*(calm?1:1-Math.exp(-dt*(opened?3:1.1)));
  if(lake){ lake.night=clamp(y/marks.g); lake.lit=litNow; lake.boat=boat; lake.pan=y/marks.f*.42; lake.draw(calm?0:(now-start)/1000);
    // drop resolution on slow phones
    slow=dt>.034?slow+1:Math.max(0,slow-.5); if(slow>50&&quality>.5){ quality-=.17; slow=0; lake.resize(quality); } }
  embers.step(dt); requestAnimationFrame(frame);
}
Lake.create($('#lake')).then(l=>{ lake=l; measure(); }).catch(e=>console.warn('Lake scene unavailable',e)).finally(()=>requestAnimationFrame(frame));
window.__ready=()=>!!lake;
})();
