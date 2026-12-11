//---------- © itzstalker@subdict
//---------- ᴘʀᴏJᴇᴄᴛ - Cinematic Portfolio
//---------- Made by t.me/subdict
//-------------------------------------------------------
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
// feature flags come from portfolio.config.js -> <body data-*>
const FL=document.body.dataset,on=k=>FL[k]!=='0';
const root=document.documentElement,css=k=>getComputedStyle(root).getPropertyValue(k).trim();
const HI=css('--hi'),HI_RGB=css('--hi-rgb').split(/\s+/).join(',');

// content protection (optional): no zoom gestures, copy, context menu
if(on('protect')){const stop=e=>e.preventDefault();
['gesturestart','gesturechange','contextmenu','copy','cut','dragstart','dblclick'].forEach(n=>document.addEventListener(n,stop));
addEventListener('wheel',e=>e.ctrlKey&&e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>e.touches.length>1&&e.preventDefault(),{passive:false})}

const NAME=$('h1').textContent.trim().toUpperCase();
$('[data-split]').innerHTML=[...NAME].map(c=>'<span>'+c+'</span>').join('');
if($('#words'))$('#words').innerHTML=$('#words').textContent.split(' ').map(w=>'<span>'+w+'</span>').join(' ');
const words=$$('#words span');

// intro: dust gathers into a pixel version of the name, then every pixel flies into the real title
let done=false,opened=false,t0,H0=0;
const R=Math.random;let mx=0,my=0;
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
const opening=()=>{if(opened)return;opened=true;document.body.classList.add('opening');sp.on=true};
const open=()=>{if(done)return;done=true;opening();document.body.classList.add('go')};
const ice=$('#ice'),x=ice.getContext('2d');let W,H,D=1,W0=innerWidth;
const fit=()=>{D=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;ice.width=W*D;ice.height=H*D;x.setTransform(D,0,0,D,0,0)};
fit();addEventListener('resize',()=>{if(!done&&Math.abs(innerWidth-W0)>40)open();else if(!done)fit()});
const sample=(w,h,step,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const k=c.getContext('2d',{willReadFrequently:true});draw(k);
  const d=k.getImageData(0,0,w,h).data,out=[];for(let yy=0;yy<h;yy+=step)for(let xx=0;xx<w;xx+=step)if(d[(yy*w+xx)*4+3]>110)out.push([xx,yy]);return out};
const cl=(v)=>Math.min(1,Math.max(0,v)),eo=t=>1-(1-t)**3,eio=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
let P=[],cell=6,NB=0;
const build=()=>{
  // 1) the low-res pixel word that the dust forms
  const rows=22,fam="Anton,Impact,sans-serif",m=document.createElement('canvas').getContext('2d');m.font=`${rows}px ${fam}`;
  const cols=Math.ceil(m.measureText(NAME).width)+4;
  const A=sample(cols,rows+6,1,k=>{k.font=`${rows}px ${fam}`;k.fillStyle='#fff';k.textBaseline='middle';k.fillText(NAME,2,(rows+6)/2)});
  const x0=Math.min(...A.map(a=>a[0])),x1=Math.max(...A.map(a=>a[0])),y0=Math.min(...A.map(a=>a[1])),y1=Math.max(...A.map(a=>a[1]));
  const bw=x1-x0+1,bh=y1-y0+1;cell=Math.max(3,Math.min(W*.84/bw,H*.5/bh,14));
  const ox=W/2-bw*cell/2,oy=H/2-bh*cell/2-H*.02;
  A.forEach(a=>{a[0]=ox+(a[0]-x0)*cell;a[1]=oy+(a[1]-y0)*cell});A.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);
  // 2) the real h1 title, measured where it actually sits
  const h1=$('h1'),r=h1.getBoundingClientRect(),cs=getComputedStyle(h1),font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const tm=document.createElement('canvas').getContext('2d');tm.font=font;const fm=tm.measureText(NAME);
  const base=r.top+(r.height-(fm.fontBoundingBoxAscent+fm.fontBoundingBoxDescent))/2+fm.fontBoundingBoxAscent;
  let B,st=2;for(st=2;st<=6;st++){B=sample(Math.ceil(W),Math.ceil(H),st,k=>{k.font=font;k.fillStyle='#fff';k.textBaseline='alphabetic';k.fillText(NAME,r.left,base)});if(B.length<=3400)break}
  B.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);NB=st;
  P=B.map((b,i)=>{const a=A[Math.min(A.length-1,Math.floor(i*A.length/B.length))];const ang=R()*6.283,dist=Math.max(W,H)*(.25+R()*.6);
    return{ax:a[0],ay:a[1],bx:b[0],by:b[1],sx:W/2+Math.cos(ang)*dist,sy:H/2+Math.sin(ang)*dist,vx:(R()-.5)*14,vy:(R()-.5)*14,d:R()*.55,d2:b[0]/W*.25,red:(a[0]*7+a[1]*13|0)%9===0,sw:R()*6.283,ar:(i%5-2)*14}})};
const frame=t=>{if(done)return;t0??=t;const s=(t-t0)/1000;x.clearRect(0,0,W,H);
  if(s>=2.6)opening();
  const gl=s>2.0&&s<2.6&&((s*12|0)%3===0),band=(s*7|0)%5;
  for(const p of P){let X,Y,S,al=1;
    if(s<2.6){const g=eo(cl((s-p.d)/1.5)),sx=p.sx+p.vx*s,sy=p.sy+p.vy*s,sw=(1-g)*Math.sin(s*2.4+p.sw)*18;
      X=sx+(p.ax-sx)*g+sw;Y=sy+(p.ay-sy)*g+sw*.6;S=1.4+(cell-1.4)*g;al=.35+.65*g;
      if(gl&&((p.ay/cell|0)%5===band)){X+=cell*(R()<.5?-3:3)}
    }else{const m=eio(cl((s-2.6-p.d2)/.85));X=p.ax+(p.bx-p.ax)*m;Y=p.ay+(p.by-p.ay)*m-Math.sin(m*3.1416)*p.ar;S=cell+(NB*1.25-cell)*m}
    x.globalAlpha=al;x.fillStyle=p.red&&s<2.6?HI:'#fff';x.fillRect(X-S/2+(s<2.6?0:.5*S*0),Y-S/2,S,S)}
  x.globalAlpha=1;
  if(s>=3.7)return open();requestAnimationFrame(frame)};
const init=()=>{try{build();t0=undefined;requestAnimationFrame(frame)}catch(e){open()}};

/* ROOTXAKSHIT original PHONK soundtrack — fast 150 BPM drift beat, no visible controls */
let audioCtx=null,musicOn=false,musicTimer=null,nextStepTime=0,step=0,master=null,noiseBuffer=null;
const BPM=150,BEAT=60/BPM,STEP=BEAT/4;
const cowbellNotes=[587.33,698.46,783.99,698.46,523.25,587.33,783.99,880];
const makeNoise=()=>{const b=audioCtx.createBuffer(1,audioCtx.sampleRate,audioCtx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b};
const kick=t=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.setValueAtTime(155,t);o.frequency.exponentialRampToValueAtTime(42,t+.16);g.gain.setValueAtTime(.95,t);g.gain.exponentialRampToValueAtTime(.001,t+.34);o.connect(g);g.connect(master);o.start(t);o.stop(t+.36);const sub=audioCtx.createOscillator(),sg=audioCtx.createGain();sub.type='sine';sub.frequency.setValueAtTime(52,t);sg.gain.setValueAtTime(.28,t);sg.gain.exponentialRampToValueAtTime(.001,t+.24);sub.connect(sg);sg.connect(master);sub.start(t);sub.stop(t+.25)};
const snare=t=>{const src=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain();src.buffer=noiseBuffer;f.type='highpass';f.frequency.value=1400;g.gain.setValueAtTime(.32,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);src.connect(f);f.connect(g);g.connect(master);src.start(t);src.stop(t+.17);const o=audioCtx.createOscillator(),og=audioCtx.createGain();o.type='triangle';o.frequency.setValueAtTime(190,t);og.gain.setValueAtTime(.18,t);og.gain.exponentialRampToValueAtTime(.001,t+.11);o.connect(og);og.connect(master);o.start(t);o.stop(t+.12)};
const hat=(t,accent=false)=>{const src=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain();src.buffer=noiseBuffer;f.type='highpass';f.frequency.value=accent?9000:10500;g.gain.setValueAtTime(accent?.12:.055,t);g.gain.exponentialRampToValueAtTime(.001,t+.045);src.connect(f);f.connect(g);g.connect(master);src.start(t);src.stop(t+.05)};
const cowbell=(t,freq)=>{const a=audioCtx.createOscillator(),b=audioCtx.createOscillator(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain();a.type='square';b.type='square';a.frequency.value=freq;b.frequency.value=freq*1.48;f.type='bandpass';f.frequency.value=1800;f.Q.value=1.2;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.19,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+.19);a.connect(f);b.connect(f);f.connect(g);g.connect(master);a.start(t);b.start(t);a.stop(t+.2);b.stop(t+.2)};
const bass=(t,freq)=>{const o=audioCtx.createOscillator(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain();o.type='sawtooth';o.frequency.setValueAtTime(freq,t);f.type='lowpass';f.frequency.setValueAtTime(170,t);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.22,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(f);f.connect(g);g.connect(master);o.start(t);o.stop(t+.2)};
const scheduleStep=(n,t)=>{const s=n%16;if([0,6,8,14].includes(s))kick(t);if([4,12].includes(s))snare(t);if(s%2===0)hat(t,s%4===0);else if(s===7||s===15)hat(t,false);if([0,3,6,8,11,14].includes(s))cowbell(t,cowbellNotes[(n*3+s)%cowbellNotes.length]);if([0,6,8,14].includes(s))bass(t,[55,55,65.41,49][Math.floor(n/16)%4])};
const scheduler=()=>{if(!musicOn||!audioCtx||audioCtx.state!=='running')return;while(nextStepTime<audioCtx.currentTime+.12){scheduleStep(step++,nextStepTime);nextStepTime+=STEP}};
const startMusic=async()=>{try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC||musicOn)return;if(!audioCtx){audioCtx=new AC();master=audioCtx.createGain();master.gain.value=.82;master.connect(audioCtx.destination);noiseBuffer=makeNoise()}if(audioCtx.state!=='running')await audioCtx.resume();if(audioCtx.state!=='running'||musicOn)return;musicOn=true;nextStepTime=audioCtx.currentTime+.04;step=0;scheduler();if(musicTimer)clearInterval(musicTimer);musicTimer=setInterval(scheduler,25)}catch(e){/* Browsers may require a first visitor gesture before audible playback. */}};
startMusic();
const unlockMusic=()=>{if(!musicOn)startMusic()};
document.addEventListener('pointerdown',unlockMusic,{capture:true,passive:true});
document.addEventListener('keydown',unlockMusic,{capture:true});
document.addEventListener('touchstart',unlockMusic,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&audioCtx&&audioCtx.state!=='running')startMusic()});
$('#intro').onclick=open;$('#intro').onkeydown=open;setTimeout(()=>done||open(),7000);
// fixed 3D star field behind the page; scroll speed pushes you through it
const sp={on:false},spc=$('#space'),sx=spc.getContext('2d');let SW,SH,SD=1,lastY=scrollY,vel=0,pmx=0,pmy=0;
const sfit=()=>{SD=Math.min(2,devicePixelRatio||1);SW=innerWidth;SH=innerHeight;spc.width=SW*SD;spc.height=SH*SD;sx.setTransform(SD,0,0,SD,0,0)};sfit();addEventListener('resize',sfit);
const SZ=1000,dust=[...Array(calm||!on('stars')?0:(innerWidth<700?90:170))].map(()=>({x:(R()-.5)*2000,y:(R()-.5)*2000,z:R()*SZ,h:R()<.12}));
const spin=()=>{vel+=((scrollY-lastY)-vel)*.15;lastY=scrollY;pmx+=(mx-pmx)*.05;pmy+=(my-pmy)*.05;
  sx.clearRect(0,0,SW,SH);
  if(sp.on){const f=Math.min(SW,SH)*.9;
    for(const d of dust){const oz=d.z;d.z-=.6+vel*.9;
      if(d.z<10){d.z+=SZ;d.x=(R()-.5)*2000;d.y=(R()-.5)*2000;continue}if(d.z>SZ)d.z-=SZ;
      const k=f/d.z,X=SW/2+(d.x-pmx*160)*k,Y=SH/2+(d.y-pmy*160)*k;if(X<-20||X>SW+20||Y<-20||Y>SH+20)continue;
      const k0=f/Math.max(10,oz),X0=SW/2+(d.x-pmx*160)*k0,Y0=SH/2+(d.y-pmy*160)*k0,a=Math.min(.8,k*3);
      sx.strokeStyle=d.h?`rgba(${HI_RGB},${a})`:`rgba(255,255,255,${a*.7})`;sx.lineWidth=Math.min(2.2,.4+k*1.4);
      sx.beginPath();sx.moveTo(X0,Y0);sx.lineTo(X,Y);sx.stroke()}}
  requestAnimationFrame(spin)};
if(!calm)requestAnimationFrame(spin);

// pointer tilt: cards lean toward the finger or cursor, hero art follows
const tilt=el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();
    el.style.setProperty('--tx',((e.clientX-r.left)/r.width-.5)*2);el.style.setProperty('--ty',((e.clientY-r.top)/r.height-.5)*2)});
  el.addEventListener('pointerleave',()=>{el.style.setProperty('--tx',0);el.style.setProperty('--ty',0)})};
if(!calm){addEventListener('DOMContentLoaded',()=>0);
  addEventListener('pointermove',e=>{const st=$('#hero .stage');st.style.setProperty('--mx',e.clientX/innerWidth-.5);st.style.setProperty('--my',e.clientY/innerHeight-.5)},{passive:true});
  $$('#reel .frame,.pile article').forEach(tilt)}

history.scrollRestoration='manual';scrollTo(0,0);
(calm||!on('intro'))?open():Promise.race([document.fonts.load('400 100px Anton'),new Promise(r=>setTimeout(r,1000))]).then(init,init);

// water ripple on every button
$$('.cut').forEach(el=>el.addEventListener('pointerdown',e=>{const r=el.getBoundingClientRect(),d=document.createElement('i');
  d.style.left=e.clientX-r.left+'px';d.style.top=e.clientY-r.top+'px';el.append(d);setTimeout(()=>d.remove(),700)}));
const v=$('video');if(v)new IntersectionObserver(a=>a[0].isIntersecting?v.play().catch(()=>{}):v.pause()).observe(v);
const ph=$('.phone');if(ph&&ph.dataset.aspect)ph.style.aspectRatio=ph.dataset.aspect;

// eased follow: values chase their scroll target so the reel and the profile scene glide
const E={};let going=false;
const ease=(k,t,f,eps)=>{let e=E[k];if(!e){e=E[k]={c:t,t,f,eps};f(t)}e.t=t;e.f=f;e.eps=eps;if(!going){going=true;requestAnimationFrame(tick)}};
const tick=()=>{let busy=false;for(const k in E){const e=E[k],d=e.t-e.c;if(Math.abs(d)<e.eps)e.c=e.t;else{e.c+=d*.14;busy=true}e.f(e.c)}more();busy?requestAnimationFrame(tick):going=false};

// scroll drives the scenes
const clamp=v=>Math.min(1,Math.max(0,v)),hero=$('#hero'),story=$('#story'),work=$('#work'),reel=$('#reel');
let far=0;
const through=s=>clamp(-s.getBoundingClientRect().top/Math.max(1,s.offsetHeight-innerHeight));
const update=()=>{
  $('#line').style.transform=`scaleX(${clamp(scrollY/(document.documentElement.scrollHeight-innerHeight))})`;
  const pg=clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));document.documentElement.style.setProperty('--lx',(15+pg*70+Math.sin(pg*12)*14).toFixed(1));
  if(calm)return;
  $$('.scene').forEach(s=>{const st=s.firstElementChild,v=through(s);if(s.id==='showcase')ease('show',v,n=>st.style.setProperty('--p',n),.0004);else st.style.setProperty('--p',v)});
  const n=story?Math.floor(through(story)*1.15*words.length):0;
  words.forEach((w,i)=>{w.classList.toggle('on',i<n);w.classList.toggle('now',i===n-1&&n<words.length)});
  if(reel)ease('reel',-through(work)*far,n=>reel.style.setProperty('--x',n+'px'),.2);
};
const size=()=>{if(!calm&&reel){const wc=getComputedStyle(work.firstElementChild);far=Math.max(0,reel.scrollWidth+parseFloat(wc.paddingLeft)+parseFloat(wc.paddingRight)-innerWidth);work.style.height=far*1.3+innerHeight+'px'}update()};
addEventListener('scroll',update,{passive:true});addEventListener('resize',size);size();document.fonts.ready.then(size);

$$('.rise').forEach(el=>{el.style.transition=calm?'none':'';
  // watch the parent: a fully clipped element never counts as visible
  const p=document.createElement('div');el.before(p);p.append(el);
  new IntersectionObserver(a=>a[0].isIntersecting&&el.classList.add('in')).observe(p)});

// shutter wipe between scenes
$$('[data-go]').forEach(b=>b.onclick=()=>{const s=$('#shut'),jump=()=>$(b.dataset.go).scrollIntoView();
  if(calm)return jump();s.classList.add('on');setTimeout(()=>{jump();update();setTimeout(()=>s.classList.remove('on'),150)},470)});

// extra scroll effects
const fx=$$('.pile article h3,.pile article p').map(e=>(e.dataset.fx=e.tagName==='H3'?'flip':'up',e));
const cards=$$('.pile article'),frames=$$('#reel .frame'),runs=$$('.band p');
const more=()=>{if(calm)return;const H=innerHeight;
  fx.forEach(e=>e.style.setProperty('--e',clamp((H-e.parentElement.getBoundingClientRect().top)/(H*.55))));
  cards.forEach((c,i)=>{const n=cards[i+1];c.style.setProperty('--c',n?clamp(1-(n.getBoundingClientRect().top-c.getBoundingClientRect().top)/(H*.45)):0)});
  frames.forEach(f=>{const r=f.getBoundingClientRect(),d=Math.max(-1,Math.min(1,(r.left+r.width/2-innerWidth/2)/innerWidth));f.style.setProperty('--r',d);f.style.setProperty('--a',Math.abs(d))});
  runs.forEach(p=>{const t=p.parentElement.getBoundingClientRect().top;p.style.setProperty('--m',(p.dataset.run>0?t*.5-p.scrollWidth*.4:-t*.5-p.scrollWidth*.2)+'px')})};
addEventListener('scroll',more,{passive:true});addEventListener('resize',more);more();

// rise-in: Profile and Work glide up from below when they come into view
if(!calm)[$('#showcase'),$('#work')].filter(Boolean).forEach(s=>{s.classList.add('pre');
  new IntersectionObserver(a=>s.classList.toggle('in',a[0].isIntersecting),{rootMargin:'0px 0px -35% 0px'}).observe(s)});

// film grain
const c=$('#grain'),g=c.getContext('2d'),img=g.createImageData(c.width,c.height);let last=0;
const grain=t=>{if(t-last>90){last=t;for(let i=0;i<img.data.length;i+=4){const v=Math.random()*255;img.data[i]=img.data[i+1]=img.data[i+2]=v;img.data[i+3]=255}g.putImageData(img,0,0)}requestAnimationFrame(grain)};
if(!calm&&on('grain'))requestAnimationFrame(grain);

// header tag: types each name from config.typing, glitches, hard cut, next name
const tt=$('#tt'),tag=$('#tag'),nap=ms=>new Promise(r=>setTimeout(r,ms)),junk='▚▞▛▟▙▜';
const typeTo=async(txt,ms)=>{for(const ch of txt){tt.textContent+=ch;await nap(ms)}};
const cut=async()=>{for(let i=0;i<3;i++){tt.textContent=[...Array(7)].map(()=>junk[R()*junk.length|0]).join('');await nap(55)}tt.textContent='';await nap(90)};
const names=JSON.parse(tag.dataset.names||'[]').filter(Boolean);
(async()=>{if(!names.length)return;if(calm){tt.textContent=names[0];return}
  while(true){for(let n=0;n<names.length;n++){
    tt.textContent='';await typeTo(names[n],n?85:75);
    if(!n){for(let i=0;i<3;i++){tt.textContent+='!';await nap(150)}
      tag.classList.add('glitch');await nap(1200);tag.classList.remove('glitch')}
    else{for(let i=0;i<2;i++){tt.textContent+='!';await nap(170)}await nap(1700)}
    await cut()}}})();
})();
