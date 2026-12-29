/* Bendaway levels. Har level apne seed se banta hai: wahi number, hamesha wahi level.
   Game aur tools/ dono yehi file chalate hain. Sirf + - * / istemal hota hai taake har phone par ek jaisa bane. */
(function(root){
const DX=[0,1,0,-1],DY=[-1,0,1,0];
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* shaklein: 0..100 ke khane mein polygon, naam ke saath */
const SHAPES=root.BEND_SHAPES||(typeof require==='function'?require('./shapes.js'):[]);
function inside(poly,x,y){let c=false;for(let i=0,j=poly.length-2;i<poly.length;j=i,i+=2){const xi=poly[i],yi=poly[i+1],xj=poly[j],yj=poly[j+1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
function mask(shape,w,h){const m=new Uint8Array(w*h).fill(1);if(shape<0)return m;const s=SHAPES[shape];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const px=(x+.5)*100/w,py=(y+.5)*100/h;let on=0;for(const p of s.p)if(inside(p,px,py))on=1;for(const p of s.cut||[])if(inside(p,px,py))on=0;m[y*w+x]=on}
  /* dono taraf barabar */
  if(s.sym)for(let y=0;y<h;y++)for(let x=0;x<w>>1;x++)m[y*w+w-1-x]=m[y*w+x];
  return m}

/* mushkil ka naqsha: khane (cells) barhte jate hain, har 10 mein ek lehar */
const AREA=[[1,12],[3,20],[6,34],[10,48],[20,80],[50,135],[100,195],[200,280],[400,400],[700,520],[1000,640]];
const WAVE=[1.2,.8,.86,.92,.97,1.06,.88,.95,1.01,1.07];
function lerp(T,n){if(n>=T[T.length-1][0])return T[T.length-1][1];for(let i=1;i<T.length;i++)if(n<=T[i][0]){const[a,b]=[T[i-1],T[i]];return a[1]+(b[1]-a[1])*(n-a[0])/(b[0]-a[0])}}
function cfg(n){
  const boss=n>=10&&n%10===0,shaped=n>=15&&n%5===0,wave=n<8?1:WAVE[n%10];
  let shape=-1,cells=lerp(AREA,n)*wave,ar=1.32;
  /* bare levels mein bhari hui shaklein, taake board chhota na rahe */
  if(shaped&&SHAPES.length){let k=(n/5-3)*7;const big=n>250;do{shape=k++%SHAPES.length}while(big&&SHAPES[shape].fill*Math.min(1.32,SHAPES[shape].ar)<.62);const s=SHAPES[shape];ar=s.ar;cells=Math.max(cells,92)/s.fill}
  let w=Math.max(3,Math.round(Math.sqrt(cells/ar))),h=Math.max(4,Math.round(w*ar));const W=shape<0?25:29,H=shape<0?34:37;
  if(w>W){w=W;h=Math.round(w*ar)}if(h>H){h=H;w=Math.min(w,Math.round(h/ar))}
  const max=Math.round(lerp([[1,3],[5,5],[10,7],[30,11],[100,16],[300,22],[1000,30]],n));
  return{n,w,h,shape,boss,max,min:n<6?2:3,turn:lerp([[1,.12],[5,.3],[20,.4],[200,.48],[1000,.5]],n)}}

/* Ulti tarteeb se bharna: jis teer ke aage sab bhar chuka ho wahi rakho. Is liye level hamesha hal hota hai. */
function build(c,seed){
  const R=rng(seed*7919+c.n*104729|0),{w,h}=c,m=mask(c.shape,w,h),own=new Int16Array(w*h),L={w,h,a:[],m};
  for(let i=0;i<own.length;i++)own[i]=m[i]?-1:-3;
  const at=(x,y)=>x<0||y<0||x>=w||y>=h?-2:own[y*w+x],dep=[],want=[.15,.5,1,1.8,3][seed%5],side=R()*4|0;
  const near=(x,y)=>{let k=0;for(let d=0;d<4;d++)if(at(x+DX[d],y+DY[d])===-1)k++;return k};
  for(;;){
    let best=null;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(at(x,y)===-1)for(let d=0;d<4;d++){
      if(at(x-DX[d],y-DY[d])!==-1)continue;let X=x+DX[d],Y=y+DY[d],ok=1,mx=0,len=0,o;
      while((o=at(X,Y))!==-2){if(o===-1){ok=0;break}if(o>=0&&dep[o]>mx)mx=dep[o];len++;X+=DX[d];Y+=DY[d]}
      if(!ok)continue;const sc=mx*want+R()*2.6+(d===side?.6:0)-(near(x,y)<2?.7:0);
      if(!best||sc>best.s)best={x,y,d,m:mx,s:sc}}
    if(!best)break;
    const k=best,p=[[k.x,k.y]],i=L.a.length,u=R(),len=c.min+Math.floor((c.max-c.min+1)*(u*.55+u*u*.45));
    own[k.y*w+k.x]=i;let x=k.x-DX[k.d],y=k.y-DY[k.d],d=(k.d+2)%4;p.push([x,y]);own[y*w+x]=i;
    while(p.length<len){
      const o=[];for(const t of[0,1,3]){const e=(d+t)%4;if(at(x+DX[e],y+DY[e])===-1)o.push(e)}if(!o.length)break;
      let e=o[0]===d&&R()>c.turn?d:o[Math.floor(R()*o.length)];
      /* tang jagah pehle bharo, warna akele khane reh jate hain */
      let tight=9,te=e;for(const q of o){const z=near(x+DX[q],y+DY[q]);if(z<tight){tight=z;te=q}}if(tight<=1&&R()<.8)e=te;
      d=e;x+=DX[d];y+=DY[d];p.push([x,y]);own[y*w+x]=i}
    p.reverse();L.a.push({p,d:k.d});dep.push(k.m+1)}
  /* bache hue khane: kisi dum mein jor do, agar tarteeb na toote */
  const hits=(a,x,y)=>{const q=a.p[a.p.length-1];return DX[a.d]?y===q[1]&&(x-q[0])*DX[a.d]>0:x===q[0]&&(y-q[1])*DY[a.d]>0};
  for(let again=1;again;){again=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(at(x,y)===-1)for(let d=0;d<4;d++){
    const o=at(x+DX[d],y+DY[d]);if(o<0)continue;const t=L.a[o].p[0];if(t[0]!==x+DX[d]||t[1]!==y+DY[d])continue;
    let ok=1;for(let j=0;j<=o&&ok;j++)if(hits(L.a[j],x,y))ok=0;
    if(ok){L.a[o].p.unshift([x,y]);own[y*w+x]=o;again=1;break}}}
  return L}

function owners(L,gone){const o=new Int16Array(L.w*L.h).fill(-1);L.a.forEach((a,i)=>{if(!gone||!gone.has(i))for(const[x,y]of a.p)o[y*L.w+x]=i});return o}
/* sar ke aage seedhi line mein pehla rukawat wala teer, warna -1 */
function blocker(L,own,i){const a=L.a[i],q=a.p[a.p.length-1];let x=q[0]+DX[a.d],y=q[1]+DY[a.d];
  while(x>=0&&y>=0&&x<L.w&&y<L.h){const o=own[y*L.w+x];if(o>=0)return o;x+=DX[a.d];y+=DY[a.d]}return-1}

root.BEND={DX,DY,rng,SHAPES,cfg,build,owners,blocker,mask};
if(typeof module!=='undefined')module.exports=root.BEND;
})(typeof window!=='undefined'?window:globalThis);
