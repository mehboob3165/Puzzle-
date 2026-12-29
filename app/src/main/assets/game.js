{
const {DX,DY,SHAPES,cfg,build,owners,blocker}=BEND,LV=BEND_LEVELS,WL=BEND_WORLDS.list;
const $=i=>document.getElementById(i),RM=matchMedia('(prefers-reduced-motion:reduce)').matches,APP=location.protocol==='file:';
const ic=n=>`<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`,CO='<svg class="cs" aria-hidden="true"><use href="#i-coin"/></svg>';
const rgba=(h,a)=>`rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`;
const css=(k,v)=>document.documentElement.style.setProperty(k,v);
if(APP){const t=/t=(\d+)/.exec(location.hash);css('--st',(t?t[1]/devicePixelRatio:0)+'px');css('--sb',window.AndroidAds?'6px':'0px')}
const AD=window.AndroidAds;let TEST=!AD;try{if(AD)TEST=!!AD.isTest()}catch{}

/* ---------- save ---------- */
const NEW={k:0,v:2,lvl:1,coins:60,hint:3,undo:2,mag:1,gd:0,gl:'',dl:'',ds:0,col:0,own:[0],sfx:1,mus:1,vib:1,mov:1,st:'',all:0,cur:null};
let S={...NEW};
try{const d=JSON.parse(localStorage.getItem('bendaway2'));if(d&&Number.isInteger(d.lvl)&&d.lvl>0)S={...NEW,...d};
  else{const o=JSON.parse(localStorage.getItem('bendaway'));if(o&&o.lvl)for(const k of['coins','hint','undo','mag'])if(Number.isInteger(o[k]))S[k]=Math.max(S[k],o[k])}}catch{}
function save(){S.k++;try{localStorage.setItem('bendaway2',JSON.stringify(S))}catch{}}
const day=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const starsOf=n=>+(S.st[n-1]||0),setStars=(n,v)=>{const a=S.st.padEnd(n,'0').split('');a[n-1]=Math.max(+a[n-1],v);S.st=a.join('')};

/* ---------- ads: sirf Android app mein, jahan AdMob mojood ho ---------- */
let adCb=null,dt=0;const VID=APP,adOk=k=>{if(!AD)return VID;try{return !!AD.ready(k)}catch{return false}};
function showAd(k,cb){adCb=cb;quiet();if(!AD)return demo();try{AD.show(k)}catch{window.onAd(false)}}
/* AdMob ke baghair video ki jagah saaf likha hua test */
function demo(){let n=5;$('dn').textContent=n;$('dx').hidden=true;$('demo').hidden=false;clearInterval(dt);dt=setInterval(()=>{if(--n>0){$('dn').textContent=n;return}clearInterval(dt);$('dn').textContent='OK';$('dx').hidden=false;$('dx').focus({preventScroll:true})},1000)}
function endDemo(ok){clearInterval(dt);$('demo').hidden=true;window.onAd(ok)}
$('dx').onclick=()=>endDemo(true);
const NOVID='No video is ready yet. Try again in a minute.';
const adInfo=()=>{try{return AD?AD.status():''}catch{return''}},where=()=>[$('ov').hidden,kind,V?V.n+'-'+V.date:''].join();let vw=0;
/* video tayyar na ho to 12 second tak khud mangwa kar chala do */
function video(f,no){const go=()=>showAd('reward',ok=>ok?f():no('Video closed early, so no reward.'));if(adOk('reward'))return go();if(vw)return;
  const at=where();let n=0;no('Loading video…');try{AD.load()}catch{}
  vw=setInterval(()=>{const here=where()===at;if(here&&!adOk('reward')&&++n<24)return;clearInterval(vw);vw=0;if(!here)return;if(adOk('reward'))return go();no(NOVID+(TEST?'\n'+adInfo():''))},500)}
window.onAd=ok=>{const f=adCb;adCb=null;music();f?.(!!ok)};

/* ---------- awaz ---------- */
let ac,out,wet,mt=0,mi=0;
function actx(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=.9;out.connect(ac.destination);wet=ac.createDelay(1);wet.delayTime.value=.29;const f=ac.createGain(),l=ac.createBiquadFilter();f.gain.value=.36;l.type='lowpass';l.frequency.value=2200;wet.connect(l);l.connect(f);f.connect(wet);f.connect(out)}if(ac.state==='suspended')ac.resume();return ac}catch{return null}}
function tone(f,f2,d,v,ty='triangle',w=0,echo=0){const c=actx();if(!c)return;try{const o=c.createOscillator(),q=c.createGain(),n=c.currentTime+w;o.type=ty;o.frequency.setValueAtTime(f,n);if(f2!==f)o.frequency.exponentialRampToValueAtTime(f2,n+d);q.gain.setValueAtTime(.0001,n);q.gain.linearRampToValueAtTime(v,n+.012);q.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(q);q.connect(out);if(echo)q.connect(wet);o.start(n);o.stop(n+d+.02)}catch{}}
const SC=[261.6,293.7,329.6,392,440,523.3,587.3,659.3,784,880,1046.5,1174.7];
const buzz=p=>{if(S.vib)try{navigator.vibrate?.(p)}catch{}};
function snd(k,i=0){if(k==='go')buzz(9);if(k==='no')buzz([28,30,28]);if(k==='win')buzz([15,60,15,60,40]);if(!S.sfx)return;
  if(k==='go'){const f=SC[Math.min(i,11)];tone(f,f*1.5,.2,.11,'triangle',0,1);tone(f*2,f*3,.12,.03,'sine',.02)}
  if(k==='no')tone(170,90,.2,.12,'square');if(k==='tap')tone(520,620,.07,.06);if(k==='coin'){tone(988,988,.1,.09);tone(1319,1319,.22,.09,'triangle',.09)}
  if(k==='win')[0,2,3,5,7,10].forEach((i,j)=>tone(SC[i],SC[i],.5,.1,'triangle',j*.1,1))}
/* naram dhun: chaar sur ki lehar aur kabhi kabhi ek ghanti */
const CH=[[130.8,196,329.6],[110,164.8,261.6],[87.3,174.6,261.6],[98,146.8,293.7]],TUNE=[4,-1,-1,7,-1,5,-1,-1,3,-1,4,-1,-1,-1,2,-1,3,-1,-1,5,-1,8,-1,7,-1,-1,5,-1,4,-1,-1,-1];
function quiet(){clearInterval(mt);mt=0}
function music(){quiet();if(S.mus&&!document.hidden&&ac)mt=setInterval(()=>{const n=TUNE[mi%32];if(mi%8===0)for(const f of CH[(mi>>3)%4])tone(f,f,3.6,.028,'sine');if(n>=0&&(mi>>5)%3<2)tone(SC[n],SC[n],1.1,.026,'sine',0,1);mi++},420)}
document.addEventListener('visibilitychange',()=>{music();loop()});

/* ---------- duniya: thehra manzar + hilti cheezein ---------- */
const WS=20,worldOf=n=>((n-1)/WS|0)%WL.length;let wd=-1,wkey='';const cache=new Map();
function world(i){
  const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,2),key=[i,w,h,d].join();if(key===wkey)return;
  const b=$('bg'),c=b.getContext('2d'),fade=wd>=0&&wd!==i&&!RM;let old=null;if(fade){old=b.cloneNode();old.id='';old.width=b.width;old.height=b.height;old.getContext('2d').drawImage(b,0,0);old.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none'}
  if(!cache.has(key)){const o=document.createElement('canvas');o.width=w*d;o.height=h*d;const q=o.getContext('2d');q.scale(d,d);BEND_WORLDS.paint(q,w,h,i);cache.set(key,o);if(cache.size>3)cache.delete(cache.keys().next().value)}
  b.width=w*d;b.height=h*d;c.drawImage(cache.get(key),0,0);wkey=key;
  if(old){b.after(old);old.animate([{opacity:1},{opacity:0}],{duration:450}).onfinish=()=>old.remove()}
  if(wd!==i){wd=i;const T=WL[i];css('--line',T.line);css('--acc',T.acc);css('--pan',T.pan);css('--bar',T.bar);css('--g',rgba(T.pan,.76));css('--g2',rgba(T.pan,.88));css('--mut',rgba(T.line,.78));css('--hair',rgba(T.line,.22));css('--dim',rgba(T.bar,.68));try{AD?.bars?.(T.bar)}catch{}}
  const f=$('fx');f.width=w;f.height=h}
let fr=0,last=0;
function loop(){if(fr||document.hidden||RM)return;const go=t=>{fr=0;if(document.hidden||!$('demo').hidden)return;if(t-last>31){last=t;if(S.mov&&wd>=0)BEND_WORLDS.live($('fx').getContext('2d'),$('fx').width,$('fx').height,wd,t/1000+40);if(!V&&$('ov').hidden)drawMap(t)}fr=requestAnimationFrame(go)};fr=requestAnimationFrame(go)}

/* ---------- home: levels ka rasta ---------- */
const PR=4,RH=86,GAP=132,TOP=210,BOT=330,ROWS=LV.count/PR,CHN=LV.count/WS,TOT=ROWS*RH+CHN*GAP+TOP+BOT;$('sp').style.height=TOT+'px';
const rowY=r=>TOT-BOT-r*RH-(r*PR/WS|0)*GAP;
const spot=n=>{const r=(n-1)/PR|0,i=(n-1)%PR,w=Math.min(innerWidth,520),m=(innerWidth-w)/2+w*.16,c=r%2?PR-1-i:i;return[m+c*(w*.68)/(PR-1),rowY(r)]};
const canPlay=n=>n<=S.lvl||S.all;
let hTop=70;
function poly(g,p,x,y,z,ar){g.beginPath();for(const q of p){for(let i=0;i<q.length;i+=2){const X=x+(q[i]/50-1)*z/Math.sqrt(ar),Y=y+(q[i+1]/50-1)*z*Math.sqrt(ar);i?g.lineTo(X,Y):g.moveTo(X,Y)}g.closePath()}}
function drawMap(t){
  const c=$('map'),w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,2);if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
  const g=c.getContext('2d'),T=WL[wd],y0=$('sc').scrollTop;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);g.lineCap=g.lineJoin='round';
  let r0=0,r1=ROWS-1;while(r0<r1&&rowY(r0)-y0>h+RH)r0++;while(r1>r0&&rowY(r1)-y0<-RH-GAP)r1--;
  /* line: ho chuka hissa roshan, baqi halka */
  const seg=(a,b,style,lw)=>{if(b<=a)return;g.beginPath();const[sx,sy]=spot(a);g.moveTo(sx,sy-y0);for(let n=a;n<b;n++){const[x,y]=spot(n),[x2,y2]=spot(n+1);if(y===y2)g.lineTo(x2,y2-y0);else{const o=x>w/2?1:-1,X=x+o*Math.min(34,w*.085);g.arcTo(X,y-y0,X,(y+y2)/2-y0,24);g.arcTo(X,y2-y0,x2,y2-y0,24);g.lineTo(x2,y2-y0)}}g.strokeStyle=rgba(T.bar,.4);g.lineWidth=lw+5;g.stroke();g.strokeStyle=style;g.lineWidth=lw;g.stroke()};
  const a=r0*PR+1,b=Math.min(LV.count,(r1+1)*PR),m=Math.min(Math.max(a,S.lvl),b);seg(m,b,rgba(T.line,.6),1.5);seg(a,m,T.acc,2.6);
  g.textAlign='center';g.textBaseline='middle';
  for(let n=a;n<=b;n++){const[x,Y]=spot(n),y=Y-y0;if(y<-40||y>h+40)continue;const done=n<S.lvl,now=n===S.lvl,k=cfg(n),sh=k.shape>=0,z=now?25:sh?21:15;
    if(now){const p=RM?0:(t/1500)%1;g.strokeStyle=rgba(T.acc,.7*(1-p));g.lineWidth=2;g.beginPath();g.arc(x,y,z+3+p*17,0,7);g.stroke()}
    if(sh&&!now){const s=SHAPES[k.shape];poly(g,s.p,x,y,z,s.ar);g.fillStyle=done?T.acc:T.pan;g.fill();g.strokeStyle=done?T.acc:rgba(T.line,.75);g.lineWidth=1.6;g.stroke()}
    else{g.fillStyle=rgba(T.bar,.45);g.beginPath();g.arc(x,y,z+3.5,0,7);g.fill();g.fillStyle=done||now?T.acc:T.pan;g.beginPath();g.arc(x,y,z,0,7);g.fill();if(!done&&!now){g.strokeStyle=rgba(T.line,.55);g.lineWidth=1.4;g.stroke()}}
    g.fillStyle=done||now?'#1d1030':T.line;g.font=`${now?700:500} ${now?20:n>999?12:14}px Outfit`;g.fillText(n,x,y+1);
    if(done){const v=starsOf(n);g.fillStyle=rgba(T.bar,.55);g.beginPath();g.roundRect(x-14,y+z+3.5,28,9,4.5);g.fill();for(let i=0;i<3;i++){g.fillStyle=i<v?T.acc:rgba(T.line,.35);g.beginPath();g.arc(x+(i-1)*8,y+z+8,i<v?2.4:1.8,0,7);g.fill()}}}
  for(let r=r0;r<=r1;r++)if(r*PR%WS===0){const q=r*PR/WS,y=rowY(r)+RH*.5+GAP*.38-y0,W=WL[q%WL.length];g.fillStyle=T.line;g.font='300 27px Outfit';g.fillText(W.n,w/2,y);g.font='500 14px Outfit';g.fillStyle=rgba(T.line,.85);g.fillText(`Levels ${q*WS+1} to ${q*WS+WS}`,w/2,y+25)}
  /* upar unwan ke neeche rasta ghayab ho jaye */
  const f=g.createLinearGradient(0,hTop-18,0,hTop+34);f.addColorStop(0,'#000');f.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='destination-out';g.fillStyle=f;g.fillRect(0,0,w,hTop+34);g.globalCompositeOperation='source-over'}
function onMap(){const mid=$('sc').scrollTop+innerHeight*.5;let q=0;while(q<CHN-1&&rowY((q+1)*WS/PR)+RH*.5+GAP*.5>mid)q++;if(!V)world(q%WL.length);
  const y=spot(Math.min(S.lvl,LV.count))[1]-$('sc').scrollTop;$('here').hidden=y>70&&y<innerHeight-150;if(RM||document.hidden)drawMap(0)}
$('sc').addEventListener('scroll',()=>{if(!V)onMap()},{passive:true});
function toLevel(smooth){hTop=$('home').querySelector('.top').getBoundingClientRect().bottom;$('sc').scrollTo({top:spot(Math.min(S.lvl,LV.count))[1]-innerHeight*.47,behavior:smooth&&!RM?'smooth':'auto'});onMap()}
$('sc').onclick=e=>{const y=e.clientY+$('sc').scrollTop;let best=0,bd=30;const r=Math.max(0,Math.min(ROWS-1,Math.round((TOT-BOT-y)/(RH+GAP*PR/WS))));for(let k=Math.max(0,r-6);k<=Math.min(ROWS-1,r+6);k++)for(let n=k*PR+1;n<=k*PR+PR;n++){const[a,b]=spot(n),d=Math.hypot(a-e.clientX,b-y);if(d<bd){bd=d;best=n}}
  if(!best)return;if(canPlay(best)){actx();music();snd('tap');start(best)}else{snd('tap');toLevel(true)}};
$('here').onclick=()=>{snd('tap');toLevel(true)};

/* ---------- khel ---------- */
const cv=$('cv'),c2=cv.getContext('2d'),COL=[['World',null],['Coral',['#ff9d8a']],['Mint',['#8ff0c8']],['Sky',['#93d4ff']],['Gold',['#ffd873']],['Rainbow',['#ff9d8a','#ffd873','#8ff0c8','#93d4ff','#cfaaff','#ffa8d4']]];
let V=null,W=0,H=0,s=30,ox=0,oy=0,dp=1,raf=0,Z=1,tx=0,ty=0,glass=null;
const total=()=>V.L.a.length,left=()=>total()-V.gone.size;
const start=n=>{const c=S.cur;open(n,null,c&&!c.d&&c.n===n?c:null)};
function open(n,date,cur){
  const nn=date?40+hash('n'+date)%160:n,L=build(cfg(nn),date?hash('day'+date)%9973+1:LV.seed(nn)),c=cfg(nn);
  V={L,n,nn,c,date,gone:new Set(cur?.g||[]),hp:cur?.h??3,slip:cur?.s||0,own:null,dot:new Float64Array(L.w*L.h),fly:[],bump:[],bad:new Set(),fx:[],hint:-1,sel:-1,paid:{},conf:null,done:0,wt:0,run:0,runT:0,born:performance.now(),pop:[]};
  V.own=owners(L,V.gone);V.own.forEach((o,i)=>V.dot[i]=o>=0?Infinity:L.m[i]?0:Infinity);Z=1;tx=ty=0;
  $('home').hidden=true;$('game').hidden=false;$('win').hidden=true;$('tools').style.visibility='';$('hd').style.visibility='';
  world(date?hash('w'+date)%WL.length:worldOf(n));hud();lay();
  say(cur?'':n===1&&!date?'Tap an arrow with nothing in front of it':n===2&&!date?'Blocked arrows cost a heart. Look where the tip points':date?'Win today’s challenge for 40 coins':c.boss?'Big one. Clear it for 25 coins':s*Z<17&&!S.pz?'Pinch to zoom in':'');if(s<17)S.pz=1;
  keep();nav()}
function keep(){if(V&&!V.done){S.cur=V.gone.size||V.slip?{n:V.n,d:V.date||null,g:[...V.gone],h:V.hp,s:V.slip}:null;save()}}
let mtm=0;function say(m){clearTimeout(mtm);$('msg').textContent=m;slot();if(m&&!(V&&V.n===1&&!V.date&&!V.done))mtm=setTimeout(()=>{$('msg').textContent='';slot()},3200)}
function slot(){$('help').hidden=!(VID&&V&&!V.done&&V.hp===1&&!$('msg').textContent)}
function hud(){
  for(const e of document.querySelectorAll('.cn'))e.textContent=S.coins;
  for(const[b,k]of[['tH','hint'],['tU','undo'],['tM','mag']])$(b).querySelector('em').textContent=S[k]||'+';
  if(V){$('ln').textContent=V.date?'Daily':V.n;$('ln').className=V.date?'w':'';$('lf').textContent=left()+' left';$('pb').firstChild.style.transform=`scaleX(${V.gone.size/total()})`;
    $('hs').innerHTML=[0,1,2].map(i=>`<svg class="${i<V.hp?'':'off'}"><use href="#i-hf"/></svg>`).join('')+(V.hp<3?ic('x').replace('class="i"','class="i" style="transform:rotate(45deg);width:19px;height:19px"'):'');$('hs').setAttribute('aria-label',V.hp+' of 3 hearts left. Get hearts')}}
function lay(){
  if(!V)return;const r=$('stg').getBoundingClientRect();if(!r.width||!r.height)return;W=r.width;H=r.height;dp=Math.min(devicePixelRatio||1,2.5);cv.width=Math.round(W*dp);cv.height=Math.round(H*dp);
  const L=V.L,b=.55;s=Math.min((W-20)/(L.w+2*b),(H-56)/(L.h+2*b),54);ox=(W-s*L.w)/2;oy=(H-42-s*L.h)/2;
  /* sheeshe ki takhti: board ki apni shakal mein */
  const p=s*b,q=Math.min(2,dp),k=document.createElement('canvas');k.width=(s*L.w+2*p+8)*q;k.height=(s*L.h+2*p+8)*q;const g=k.getContext('2d');g.scale(q,q);g.translate(p+4,p+4);
  const path=new Path2D();for(let y=0;y<L.h;y++)for(let x=0;x<L.w;x++)if(L.m[y*L.w+x])path.rect(x*s,y*s,s+.3,s+.3);
  g.lineJoin='round';g.strokeStyle=g.fillStyle=WL[wd].line;g.lineWidth=2*p+2;g.stroke(path);g.fill(path);g.globalCompositeOperation='destination-out';g.lineWidth=2*p;g.stroke(path);g.fill(path);
  const edge=document.createElement('canvas');edge.width=k.width;edge.height=k.height;edge.getContext('2d').drawImage(k,0,0);g.globalCompositeOperation='source-over';g.strokeStyle=g.fillStyle=WL[wd].pan;g.stroke(path);g.fill(path);
  glass={k,edge,x:ox-p-4,y:oy-p-4,w:k.width/q,h:k.height/q};clampView();paint()}
const paint=()=>{if(!raf)raf=requestAnimationFrame(tick)};
const X=x=>ox+(x+.5)*s,Y=y=>oy+(y+.5)*s;
function pts(i,ext){const a=V.L.a[i],p=a.p.map(([x,y])=>[X(x),Y(y)]),e=p[p.length-1];if(ext)p.push([e[0]+DX[a.d]*ext,e[1]+DY[a.d]*ext]);return p}
function cut(p,a,b){const o=[];let t=0;for(let i=1;i<p.length;i++){const[u,v]=[p[i-1],p[i]],l=Math.hypot(v[0]-u[0],v[1]-u[1]),f=k=>[u[0]+(v[0]-u[0])*k/l,u[1]+(v[1]-u[1])*k/l];
    if(t+l>=a&&t<=b){if(!o.length)o.push(f(Math.max(0,a-t)));o.push(f(Math.min(l,b-t)))}t+=l}return o}
const LW=()=>Math.max(1.5,Math.min(3.4,s*.095));
/* gol mor wali bareek line aur khuli nok */
function trace(g,p){const e=p[p.length-1];let q=p[p.length-2];for(let i=p.length-2;i>=0&&Math.hypot(e[0]-q[0],e[1]-q[1])<.5;i--)q=p[i];
  const l=Math.hypot(e[0]-q[0],e[1]-q[1])||1,u=[(e[0]-q[0])/l,(e[1]-q[1])/l],t=[e[0]+u[0]*s*.24,e[1]+u[1]*s*.24],z=Math.min(s*.25,11);
  g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length-1;i++){const m=Math.min(s*.38,Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]),Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]));g.arcTo(p[i][0],p[i][1],p[i+1][0],p[i+1][1],m)}
  g.lineTo(t[0],t[1]);g.moveTo(t[0]-u[0]*z-u[1]*z,t[1]-u[1]*z+u[0]*z);g.lineTo(t[0],t[1]);g.lineTo(t[0]-u[0]*z+u[1]*z,t[1]-u[1]*z-u[0]*z)}
const ink=i=>{const c=COL[S.col][1];return c?c[i%c.length]:WL[wd].line};
function tick(now){
  raf=0;if(!V)return;const g=c2,L=V.L,T=WL[wd];let live=false;const mw=dp*Z;g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,W,H);g.setTransform(mw,0,0,mw,tx*dp,ty*dp);g.lineCap=g.lineJoin='round';
  const wk=V.wt?RM?1:Math.min(1,(now-V.wt)/900):0,cx=ox+s*L.w/2,cy=oy+s*L.h/2,far=Math.hypot(s*L.w,s*L.h)/2;
  g.globalAlpha=.8;g.drawImage(glass.k,glass.x,glass.y,glass.w,glass.h);g.globalAlpha=.22+wk*.7;g.drawImage(glass.edge,glass.x,glass.y,glass.w,glass.h);g.globalAlpha=1;
  /* khali jagah ke nuqte; jeet par lehar */
  const r=Math.max(.8,s*.04);for(let i=0;i<V.dot.length;i++){if(V.dot[i]>now){if(V.dot[i]<Infinity)live=true;continue}const x=X(i%L.w),y=Y(i/L.w|0);
    if(wk){const k=(now-V.wt)/1000*2.1-Math.hypot(x-cx,y-cy)/far,b=RM?.6:k<0?0:Math.max(.55,Math.sin(Math.min(1,k/.8)*3.14)*1.7);if(k<1)live=true;g.fillStyle=T.acc;g.globalAlpha=Math.min(1,b);g.beginPath();g.arc(x,y,r+s*.17*b,0,7);g.fill();g.globalAlpha=1}
    else{g.fillStyle=rgba(T.line,.3);g.beginPath();g.arc(x,y,r,0,7);g.fill()}}
  const ray=(i,c,to)=>{const a=L.a[i],e=a.p[a.p.length-1];g.save();g.setLineDash([.1,s*.34]);g.lineWidth=Math.max(2.4,s*.1);g.strokeStyle=c;const x=X(e[0])+DX[a.d]*s*.8,y=Y(e[1])+DY[a.d]*s*.8,x2=to?X(to[0]):DX[a.d]>0?ox+s*L.w:DX[a.d]<0?ox:x,y2=to?Y(to[1]):DY[a.d]>0?oy+s*L.h:DY[a.d]<0?oy:y;if((x2-x)*DX[a.d]+(y2-y)*DY[a.d]>0){g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}g.restore()};
  /* thehre hue teeron ka raasta yaad rakho, sirf badalne par dobara banao */
  const lw=LW(),age=now-V.born,key=[V.gone.size,V.bump.map(b=>b.i),V.hint,V.sel,[...V.bad],S.col,wd,s,ox,oy].join(),keepit=V.pc&&V.pc.key===key,bare=keepit?V.pc.m:new Map(),add=(c,p)=>{if(keepit)return;if(!bare.has(c))bare.set(c,new Path2D());trace(bare.get(c),p)};
  L.a.forEach((a,i)=>{if(V.gone.has(i)||keepit&&V.hint!==i&&V.sel!==i||V.bump.some(b=>b.i===i))return;let p=pts(i);
    /* level khulte waqt lineen khud kheenchti hain */
    if(!RM&&age<620){const e=a.p[0],k=Math.min(1,Math.max(0,(age-(e[0]+e[1])/(L.w+L.h)*300)/320));live=true;if(k<=0)return;if(k<1)p=cut(p,0,(p.length-1)*s*k);if(p.length<2)return}
    if(V.hint===i){ray(i,T.acc);const h=new Path2D();trace(h,p);g.strokeStyle=rgba(T.acc,RM?.4:.28+.2*Math.sin(now/190));g.lineWidth=lw+s*.3;g.stroke(h);g.strokeStyle=T.acc;g.lineWidth=lw*1.25;g.stroke(h);live=!RM||live;return}
    if(V.sel===i&&document.activeElement===cv){const h=new Path2D();trace(h,p);g.strokeStyle=rgba(T.acc,.4);g.lineWidth=lw+s*.26;g.stroke(h)}
    add(V.bad.has(i)?'#ff8194':ink(i),p)});
  V.pc=RM||age>=620?{key,m:bare}:null;g.lineWidth=lw;for(const[c,p]of bare){g.strokeStyle=c;g.stroke(p)}
  V.bump=V.bump.filter(b=>{const k=(now-b.t)/1000;if(k>.62)return false;live=true;const len=(L.a[b.i].p.length-1)*s,o=RM?0:k<.12?k/.12:k<.42?1-(k-.12)/.3:0,p=new Path2D();ray(b.i,'#ff6f86',b.at);trace(p,cut(pts(b.i,b.g+s),o*b.g,o*b.g+len));g.strokeStyle='rgba(255,95,120,.28)';g.lineWidth=lw+s*.28;g.stroke(p);g.strokeStyle='#ff8194';g.lineWidth=lw*1.2;g.stroke(p);
    const[x,y]=[X(b.at[0]),Y(b.at[1])];g.globalAlpha=1-k/.62;g.strokeStyle='#ff6f86';g.lineWidth=2;g.beginPath();g.arc(x,y,s*(.3+k*.9),0,7);g.stroke();g.globalAlpha=1;return true});
  V.fly=V.fly.filter(f=>{const t=(now-f.t)/1000;if(t<0){live=true;const p=new Path2D();trace(p,pts(f.i));g.strokeStyle=T.acc;g.lineWidth=lw;g.stroke(p);return true}const d=s*(10*t+38*t*t),len=(L.a[f.i].p.length-1)*s,go=Math.max(W,H)*1.1;if(RM||d>len+go)return false;live=true;const p=new Path2D();trace(p,cut(pts(f.i,len+go+s),d,d+len));g.strokeStyle=rgba(T.acc,.22);g.lineWidth=lw+s*.34;g.stroke(p);g.strokeStyle=T.acc;g.lineWidth=lw*1.35;g.stroke(p);return true});
  V.fx=V.fx.filter(q=>{const t=(now-q.t)/1000;if(t<0)return live=true;if(t>q.l)return false;live=true;g.globalAlpha=1-t/q.l;g.fillStyle=q.c;g.beginPath();g.arc(q.x+q.vx*t,q.y+q.vy*t+60*t*t,q.r*(1-t/q.l*.5),0,7);g.fill();g.globalAlpha=1;return true});
  V.pop=V.pop.filter(q=>{const t=(now-q.t)/800;if(t>1)return false;live=true;g.globalAlpha=t<.6?1:(1-t)/.4;g.fillStyle=T.acc;g.strokeStyle=T.bar;g.lineWidth=5/Z;const z=RM?1:t<.16?.6+t*3.2:1.1-Math.min(.1,(t-.16));g.font=`700 ${24*z/Z}px Outfit`;g.textAlign='center';const x=Math.max(60,Math.min(W-60,q.x)),y=Math.max(26,q.y-26-t*22);g.strokeText(q.m,x,y);g.fillText(q.m,x,y);g.globalAlpha=1;return true});
  if(live)paint()}
function burst(x,y,n,c,v=110){if(RM)return;const t=performance.now();for(let i=0;i<n;i++){const a=Math.random()*6.28,k=v*(.3+Math.random());V.fx.push({x,y,vx:Math.cos(a)*k,vy:Math.sin(a)*k-30,r:1.3+Math.random()*2.4,l:.5+Math.random()*.5,t,c})}}
function leave(i,wait=0){
  const a=V.L.a[i],t0=performance.now(),now=t0+wait;V.gone.add(i);V.bad.delete(i);if(V.hint===i)V.hint=-1;if(V.sel===i)V.sel=-1;V.fly.push({i,t:now});
  a.p.forEach(([x,y],k)=>{const c=y*V.L.w+x;V.own[c]=-1;V.dot[c]=now+(RM?0:(-10+Math.sqrt(100+152*(k+.6)))/76*1000)});
  for(const b of V.bad)if(blocker(V.L,V.own,b)<0)V.bad.delete(b);
  V.run=t0-V.runT<2600?V.run+1:1;V.runT=t0+wait;const run=V.run,e=a.p[a.p.length-1],v=V;
  setTimeout(()=>{if(V!==v)return;snd('go',run-1);burst(X(e[0]),Y(e[1]),5,WL[wd].acc,70);if(run>=3&&!wait)V.pop=[{m:run+' in a row',x:X(e[0]),y:Y(e[1]),t:performance.now()}];paint()},wait);
  if(!left()){V.done=1;setTimeout(()=>V===v&&win(),wait+(RM?100:620))}keep();if(V.n!==1||V.date)say('');hud();paint()}
function tap(i){
  if(!V||V.done||V.gone.has(i)||V.hp<=0)return;const b=blocker(V.L,V.own,i);if(b<0){leave(i);return}
  const a=V.L.a[i],e=a.p[a.p.length-1];let x=e[0]+DX[a.d],y=e[1]+DY[a.d],n=0;while(V.own[y*V.L.w+x]!==b){x+=DX[a.d];y+=DY[a.d];n++}
  V.bump=V.bump.filter(q=>q.i!==i);V.bump.push({i,t:performance.now(),g:(n+.4)*s,at:[x,y]});snd('no');V.run=0;const old=V.bad.has(i);V.bad.add(i);
  if(V.n===1&&!V.date)say('Blocked. Clear the arrow in front first');
  else if(old)say('Still blocked. No heart lost this time');
  else{V.hp--;V.slip++;hud();keep();if(V.hp>1)say('Blocked. That cost a heart');else slot();if(V.hp<=0){const v=V;setTimeout(()=>V===v&&V.hp<=0&&dlg('lose'),700)}}
  paint()}
/* ungli ke qareeb tareen teer; do barabar hon to jo nikal sakta ho */
function near(px,py){const x0=(px-tx)/Z,y0=(py-ty)/Z,o=[];V.L.a.forEach((_,i)=>{if(V.gone.has(i))return;const p=pts(i,s*.4);let m=1e9;for(let k=1;k<p.length;k++){const[a,b]=[p[k-1],p[k]],l=(b[0]-a[0])**2+(b[1]-a[1])**2,t=Math.max(0,Math.min(1,((x0-a[0])*(b[0]-a[0])+(y0-a[1])*(b[1]-a[1]))/l));m=Math.min(m,Math.hypot(x0-a[0]-t*(b[0]-a[0]),y0-a[1]-t*(b[1]-a[1])))}o.push([m/s,i])});
  o.sort((a,b)=>a[0]-b[0]);if(!o.length||o[0][0]>Math.max(.65,24/(s*Z)))return-1;const lim=o[0][0]+Math.max(.18,5/(s*Z)),f=o.find(q=>q[0]<=lim&&blocker(V.L,V.own,q[1])<0);return(f||o[0])[1]}
/* ungliyan: ek se tap ya khisko, do se bara chhota */
const ptr=new Map();let drag=false,multi=false,pin=null;
function clampView(){Z=Math.max(1,Math.min(4,Z));const L=V.L,m=s*.8,a=(ox-m)*Z,b=(ox+s*L.w+m)*Z,c=(oy-m)*Z,d=(oy+s*L.h+m)*Z;tx=b-a<=W?(W-(a+b))/2:Math.min(-a,Math.max(W-b,tx));ty=d-c<=H-42?(H-42-(c+d))/2:Math.min(-c,Math.max(H-d,ty));if(Z===1){tx=ty=0}}
const loc=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch{}const p=loc(e);ptr.set(e.pointerId,{a:p,p});if(ptr.size===1)drag=multi=false;if(ptr.size===2){multi=true;const[q,r]=[...ptr.values()].map(v=>v.p);pin={d:Math.hypot(q[0]-r[0],q[1]-r[1]),z:Z,x:((q[0]+r[0])/2-tx)/Z,y:((q[1]+r[1])/2-ty)/Z}}actx();if(!mt)music()});
cv.addEventListener('pointermove',e=>{const o=ptr.get(e.pointerId);if(!o||!V)return;const p=loc(e),q=o.p;o.p=p;
  if(ptr.size===2&&pin){const[a,b]=[...ptr.values()].map(v=>v.p);Z=Math.max(1,Math.min(4,pin.z*Math.hypot(a[0]-b[0],a[1]-b[1])/Math.max(20,pin.d)));tx=(a[0]+b[0])/2-pin.x*Z;ty=(a[1]+b[1])/2-pin.y*Z;clampView();paint()}
  else if(ptr.size===1&&!multi){if(Math.hypot(p[0]-o.a[0],p[1]-o.a[1])>12)drag=true;if(drag&&Z>1){tx+=p[0]-q[0];ty+=p[1]-q[1];clampView();paint()}}});
cv.addEventListener('pointerup',e=>{const o=ptr.get(e.pointerId);ptr.delete(e.pointerId);if(ptr.size<2)pin=null;if(!o||drag||multi||!V||V.done||V.hp<=0)return;V.sel=-1;const i=near(...loc(e));if(i>=0)tap(i)});
cv.addEventListener('pointercancel',e=>{ptr.delete(e.pointerId);pin=null});
cv.addEventListener('wheel',e=>{if(!V)return;const[x,y]=loc(e),a=(x-tx)/Z,b=(y-ty)/Z;Z=Math.max(1,Math.min(4,Z*Math.exp(-e.deltaY/400)));tx=x-a*Z;ty=y-b*Z;clampView();paint()},{passive:true});
cv.addEventListener('keydown',e=>{if(!V||V.done)return;const a=V.L.a.map((_,i)=>i).filter(i=>!V.gone.has(i)),k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
  if(k){e.preventDefault();V.sel=a[(a.indexOf(V.sel)+k+a.length)%a.length]??a[0];paint()}else if((e.key==='Enter'||e.key===' ')&&V.sel>=0){e.preventDefault();tap(V.sel)}});
cv.addEventListener('blur',paint);

/* ---------- madad ---------- */
const frees=()=>V.L.a.map((_,i)=>i).filter(i=>!V.gone.has(i)&&blocker(V.L,V.own,i)<0),live_=()=>V&&!V.done&&V.hp>0;
$('tH').onclick=()=>{if(!live_())return;if(V.hint>=0){say('The glowing arrow can slide out');return}if(!S.hint)return dlg('shop');S.hint--;
  const un=i=>{const o=V.own.slice();for(const[x,y]of V.L.a[i].p)o[y*V.L.w+x]=-1;return V.L.a.filter((_,j)=>j!==i&&!V.gone.has(j)&&blocker(V.L,V.own,j)>=0&&blocker(V.L,o,j)<0).length};
  V.hint=frees().map(i=>[un(i),i]).sort((a,b)=>b[0]-a[0])[0][1];Z=1;clampView();snd('tap');save();hud();say('The glowing arrow can slide out');paint()};
function undo(){S.undo--;V.slip--;V.hp=Math.min(3,V.hp+1);snd('coin');keep();hud();say('Wrong tap undone, heart is back')}
$('tU').onclick=()=>{if(!live_())return;if(V.hp>=3||!V.slip){say('Undo takes back a wrong tap. None to undo yet');return}if(!S.undo)return dlg('shop');undo()};
$('tM').onclick=()=>{if(!live_())return;if(!S.mag)return dlg('shop');S.mag--;let n=0;for(;n<3&&left();n++)leave(frees()[0],n*200);save();hud();if(left())say('The magnet pulled out '+n+' arrows')};
$('tR').onclick=()=>{if(!V)return;snd('tap');S.cur=null;open(V.n,V.date)};
$('back').onclick=()=>{snd('tap');toHome()};
$('hs').onclick=()=>{if(!live_())return;V.hp>=3?say('All three hearts are full'):dlg('heart')};
/* video dekh kar level poora */
function finishAll(){V.slip=Math.max(1,V.slip);V.hp=Math.max(1,V.hp);V.bump=[];const g=Math.max(28,Math.min(90,2400/left()));for(let k=0;left();k++)leave(frees()[0],k*g)}
$('help').onclick=()=>{if(live_())video(finishAll,say)};
for(const b of document.querySelectorAll('button.coin'))b.onclick=()=>dlg(VID?'coins':'shop');
$('vidB').hidden=!VID;$('side').style.gridTemplateColumns=VID?'':'repeat(3,1fr)';$('vidB').onclick=()=>dlg('coins');

/* ---------- jeet ---------- */
const prize=n=>{const c=cfg(n);return c.boss?25:c.shape>=0?15:10};
function win(){
  const again=!V.date&&n0(V.n)>0,st=Math.max(1,3-Math.min(2,V.slip)),first=V.date?S.dl!==day():!again,p=first&&!V.slip?5:0,got=first?(V.date?40:prize(V.n))+p:0;S.coins+=got;S.cur=null;V.fly=[];
  if(V.date&&first){S.ds=S.dl===day(-1)||S.dl===day(-2)?S.ds+1:1;S.dl=day()}
  if(!V.date){setStars(V.n,st);if(!S.all||V.n===S.lvl)S.lvl=Math.max(S.lvl,V.n+1)}
  V.wt=performance.now();Z=1;clampView();for(let i=0;i<5;i++)setTimeout(()=>V&&V.wt&&(burst(W*(.15+Math.random()*.7),H*(.15+Math.random()*.4),18,[WL[wd].acc,'#fff',WL[wd].line][i%3],190),paint()),i*170);
  $('sr').innerHTML=[0,1,2].map(i=>`<svg viewBox="0 0 24 24" class="${i<st?'on':''}"><use href="#i-star"/></svg>`).join('');$('sr').setAttribute('aria-label',st+' of 3 stars');
  $('wh').textContent=V.date?'Challenge cleared':V.c.shape>=0?SHAPES[V.c.shape].n+' cleared':'Level '+V.n+' cleared';$('wp').innerHTML=got?`<span class="pr">${CO}+${got}</span>${p?'<span>5 extra for no mistakes</span>':''}`:V.date?'<span>Today’s coins are already yours</span>':'<span>Cleared again</span>';
  $('next').textContent=V.date?'Done':'Next level';say(V.date&&first&&S.ds>1?S.ds+' days in a row':'');$('dbl').hidden=!VID||!got;$('dbl').innerHTML=ic('play')+'Watch a video for '+got+' more';$('dbl').onclick=()=>video(()=>{S.coins+=got;snd('coin');save();hud();$('dbl').hidden=true;say('+'+got+' coins')},say);
  $('tools').style.visibility=$('hd').style.visibility='hidden';$('win').hidden=false;snd('win');save();hud();paint();$('next').focus({preventScroll:true})}
const n0=n=>starsOf(n);
$('next').onclick=()=>{snd('tap');if(V.date)return toHome();const n=V.n;if(n>=9&&n%3===0&&!$('dbl').hidden&&adOk('bonus'))return dlg('bonus');start(n+1)};
function toHome(){V=null;$('game').hidden=true;$('home').hidden=false;say('');hud();home();toLevel();nav()}
function home(){
  const c=S.cur&&!S.cur.d&&S.cur.n===S.lvl,k=cfg(S.lvl);
  $('pn').textContent=(c?'Continue level ':'Play level ')+S.lvl;$('ps').textContent=(k.shape>=0?SHAPES[k.shape].n+', ':'')+prize(S.lvl)+' coins';
  const d=S.dl!==day(),g=S.gl!==day();$('de').hidden=!d;$('ge').hidden=!g;$('ds').textContent=S.ds>1&&(!d||S.dl===day(-1)||S.dl===day(-2))?S.ds+' day streak':'Daily'}
$('play').onclick=()=>{actx();music();snd('tap');start(S.lvl)};
$('dayB').onclick=()=>{actx();music();snd('tap');const t=day(),c=S.cur;open(0,t,c&&c.d===t?c:null)};
$('giftB').onclick=()=>dlg('gift');$('shopB').onclick=()=>dlg('shop');$('setB').onclick=()=>dlg('set');

/* ---------- khirkiyan ---------- */
const GIFT=[20,30,45,60,80,100,200],SHOP=[['hint','hint','Hint','Shows an arrow that can leave',40],['undo','undo','Undo','Takes back a wrong tap',40],['mag','mag','Magnet','Pulls out 3 free arrows',80]];
let kind='',from=null,bt=0;
const head=(t,x=1)=>`<div class="bar"><h2 id="ct">${t}</h2>${x?`<button class="rd" data-x aria-label="Close">${ic('x')}</button>`:''}</div>`;
const POLICY=[['Bendaway, 30 December 2026','Bendaway is a puzzle game. You do not need an account, and we never ask for your name, email, photos or contacts.'],
['What stays on your phone','Your level, coins and settings are saved on your phone and are not sent to us. Clearing the app’s data or uninstalling the game deletes them. Android may include them in your own device backup.'],
['Ads','The game shows ads from Google AdMob. To show and measure ads and to prevent fraud, Google’s ad software collects and receives your IP address (used to estimate your general location), how you use the app and its ads, crash and performance details, and device identifiers such as the Android advertising ID. This data is encrypted while it is sent. Google explains how it uses it at policies.google.com/technologies/partner-sites.'],
['Your choices','You can reset or delete your advertising ID in your phone’s ad settings. Where the law asks for consent, the game asks before showing ads, and you can change your answer under Settings, Ad privacy choices.'],
['How long data is kept','We run no server and keep no data about you, so we have nothing to delete. Google keeps ad data under its own policy, at policies.google.com/privacy.'],
['Children','The game is not aimed at children under 13.'],
['Contact','Write to the developer email shown on the Bendaway page in Google Play.']];
const tg=(a,n)=>`<button class="tg" data-a="${a}" data-v="${S[a]?'On':'Off'}">${n}</button>`;
const DL={
gift(){const can=S.gl!==day(),i=S.gd%7;return head('Daily gift')+`<p>One gift a day. If you miss a day, you carry on from the same gift.</p><div class="days">${GIFT.map((c,k)=>`<div class="${k<i?'d':k===i&&can?'n':''}">Day ${k+1}${ic('gift')}<b>${c}</b>${k===6?'and a magnet':''}</div>`).join('')}</div>`+(can?`<button class="go" data-a="gift">Collect ${CO}${GIFT[i]}</button>`:`<p>You have today’s gift. Day ${i+1} opens tomorrow.</p>`)},
shop(){return head('Shop')+`<span class="pr">${CO}${S.coins}</span>`+(VID?`<button class="go" data-a="adcoin">${ic('play')}Video for 30 coins</button><button class="alt" data-a="adhint">${ic('play')}Video for 1 hint</button>`:'')+'<p id="sm" role="status"></p>'+SHOP.map(([k,i,n,d,c])=>`<div class="it">${ic(i)}<span><b>${n}</b>, you have ${S[k]}<small>${d}</small></span><button class="buy" data-a="buy" data-k="${k}" aria-label="Buy ${n} for ${c} coins" aria-disabled="${S.coins<c}">${CO}${c}</button></div>`).join('')+
  `<b>Arrow colour</b><div class="cols">${COL.map(([n,c],i)=>{const q=c||[WL[wd].line];return`<button class="${S.col===i?'on':''}" data-a="col" data-k="${i}"><svg viewBox="0 0 56 26" aria-hidden="true"><path d="M4 21V14Q4 9 9 9H24" stroke="${q[0]}"/><path d="M24 9H50M44 3L50 9L44 15" stroke="${q[q.length>1?3:0]}"/></svg>${n}<b>${S.col===i?'In use':S.own.includes(i)?'Use':(i===5?200:100)+' coins'}</b></button>`}).join('')}</div>`},
set(){return head('Settings')+tg('sfx','Sounds')+tg('mus','Music')+tg('vib','Vibration')+tg('mov','Moving background')+(TEST?tg('all','Unlock all levels (test version only)'):'')+`<p>Tap an arrow. If nothing sits in a straight line ahead of its tip, it slides out. If something blocks it, you lose a heart. Pinch to zoom on big boards.</p>`+(APP?'<button class="alt" data-a="policy">Privacy policy</button>':'')+(AD?'<button class="alt" data-a="privacy">Ad privacy choices</button><p id="ai"></p>':'')},
policy(){return head('Privacy policy')+POLICY.map(([h,t])=>`<div><b>${h}</b><p>${t}</p></div>`).join('')},
coins(){return head('Free coins')+`<span class="pr">${CO}${S.coins}</span><p>Watch a video and get 30 coins, as often as you like.</p><button class="go" data-a="adcoin">${ic('play')}Watch for 30 coins</button><button class="alt" data-a="shop">${ic('bag')}Open the shop</button><p id="sm" role="status"></p>`},
heart(){return head('Hearts')+`<p>You have ${V.hp} of 3 hearts.</p>`+(VID?`<button class="go" data-a="adheart">${ic('play')}Video to fill all hearts</button><button class="alt" data-a="adwin">${ic('play')}Video to finish the level</button>`:'')+`<button class="${VID?'alt':'go'}" data-a="more">${CO}1 heart for 40 coins</button><p id="sm" role="status"></p>`},
lose(){return head('Out of hearts',0)+`<p>${left()} arrow${left()>1?'s':''} to go. Starting again is always free.</p>`+(VID?`<button class="go" data-a="adheart">${ic('play')}Video for 3 hearts</button><button class="alt" data-a="adwin">${ic('play')}Video to finish the level</button>`:'')+`<button class="${VID?'alt':'go'}" data-a="again">${VID?ic('re'):''}Start again</button>`+(S.undo?`<button class="alt" data-a="undo">${ic('undo')}Undo last tap, ${S.undo} left</button>`:S.coins>=40?`<button class="alt" data-a="more">${CO}1 heart for 40 coins</button>`:'')+'<p id="sm" role="status"></p>'},
bonus(){return head('Bonus coins',0)+`<p>A short video gives you 25 coins. It starts in <b id="cd">5</b>.</p><button class="go" data-a="skip">No thanks</button>`}};
function dlg(k,keepFocus){
  clearInterval(bt);if($('ov').hidden)from=document.activeElement;kind=k;$('card').innerHTML=DL[k]();$('card').style.animation=keepFocus?'none':'';$('ov').hidden=false;$('home').inert=$('game').inert=true;
  if($('ai'))$('ai').textContent=adInfo();
  if(k==='bonus'){let n=5;bt=setInterval(()=>{if(--n>0){$('cd').textContent=n;return}clearInterval(bt);showAd('bonus',ok=>{if(ok){S.coins+=25;snd('coin');save()}shut();start(V.n+1)})},1000)}
  if(!keepFocus){$('card').scrollTop=0;snd('tap');($('card').querySelector('.go')||$('card').querySelector('button')).focus({preventScroll:true})}nav()}
function shut(){clearInterval(bt);$('ov').hidden=true;$('home').inert=$('game').inert=false;hud();if(V)paint();else home();try{from?.focus({preventScroll:true})}catch{}nav()}
const redo=q=>{const y=$('card').scrollTop;dlg(kind,1);$('card').scrollTop=y;$('card').querySelector(q)?.focus({preventScroll:true})},sure=()=>kind!=='lose'&&kind!=='bonus',poor='Not enough coins. Win levels or open your daily gift.';
function heart(){V.hp=Math.min(3,V.hp+1);snd('coin');shut();keep();hud();say('You got a heart')}
$('ov').onclick=e=>{const b=e.target.closest('button');if(e.target===$('ov')||b&&b.dataset.x!==undefined){if(sure())shut();return}if(!b)return;const a=b.dataset.a,k=b.dataset.k,no=m=>{if($('sm')){$('sm').textContent=m;$('sm').scrollIntoView({block:'nearest'})}};
  if(a==='gift'&&S.gl!==day()){const i=S.gd%7;S.coins+=GIFT[i];if(i===6)S.mag++;S.gd++;S.gl=day();snd('coin');save();shut()}
  if(a==='buy'){const c=SHOP.find(q=>q[0]===k);if(S.coins<c[4])return no(poor);S.coins-=c[4];S[k]++;snd('coin');save();redo(`[data-k=${k}]`)}
  if(a==='col'){const i=+k,c=i===5?200:100;if(!S.own.includes(i)){if(S.coins<c)return no(poor);S.coins-=c;S.own=[...S.own,i];snd('coin')}else snd('tap');S.col=i;save();redo(`[data-a=col][data-k="${i}"]`)}
  if(['sfx','mus','vib','mov','all'].includes(a)){S[a]=S[a]?0:1;save();actx();music();snd('tap');if(a==='mov'&&!S.mov)$('fx').getContext('2d').clearRect(0,0,9999,9999);redo(`[data-a=${a}]`)}
  if(a==='again'){shut();S.cur=null;open(V.n,V.date)}
  if(a==='undo'){shut();undo()}
  if(a==='more'){if(S.coins<40)return no(poor);S.coins-=40;heart()}
  if(a==='shop'||a==='policy')dlg(a);
  if(a==='adcoin')video(()=>{S.coins+=30;save();snd('coin');hud();redo('[data-a=adcoin]');no('30 coins added')},no);
  if(a==='adhint')video(()=>{S.hint++;save();snd('coin');hud();redo('[data-a=adhint]');no('1 hint added')},no);
  if(a==='adheart')video(()=>{V.hp=3;snd('coin');shut();keep();hud();say('All hearts are full')},no);
  if(a==='adwin')video(()=>{shut();finishAll()},no);
  if(a==='privacy')try{AD.privacy()}catch{}
  if(a==='skip'){shut();start(V.n+1)}};
addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('demo').hidden)endDemo(false);else if(!$('ov').hidden){if(sure())shut()}else if(V)toHome()}});

/* ---------- Android ka back button ---------- */
let deep=false,skip=false;
function nav(){if(!APP)return;const d=!!V||!$('ov').hidden;if(d&&!deep){deep=true;history.pushState(1,'')}else if(!d&&deep){deep=false;skip=true;history.back()}}
addEventListener('popstate',()=>{if(!APP)return;if(skip){skip=false;return}deep=false;if(!$('demo').hidden){endDemo(false);nav();return}if(!$('ov').hidden){if(kind==='lose'){shut();S.cur=null;save();toHome()}else if(kind==='bonus'){shut();start(V.n+1)}else shut()}else if(V)toHome();nav()});

/* ---------- shuru ---------- */
let rw=0;new ResizeObserver(()=>{if(wd>=0){wkey='';cache.clear();world(wd)}lay();if(!V&&rw!==innerWidth)toLevel();rw=innerWidth}).observe(document.body);new ResizeObserver(lay).observe($('stg'));
hud();home();toLevel();loop();document.fonts?.ready.then(()=>{if(!V)drawMap(0)});
}
