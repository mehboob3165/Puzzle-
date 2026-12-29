/* 1000 levels chunta hai: har level ke liye kai namoone banata hai, naapta hai kitna mushkil hai, aur mushkil ki seerhi ke mutabiq ek rakhta hai.
   Chalane ke liye: node tools/make-levels.js   (natija: app/src/main/assets/levels.js, tools/levels.csv) */
const B=require('../app/src/main/assets/engine.js'),fs=require('fs'),{fork}=require('child_process'),os=require('os');
const N=1000,K=60;
/* mehnat: har qadam par bache teer / khule teer. Jitne kam khule, utna dhoondna. */
function measure(L){const own=B.owners(L),left=new Set(L.a.keys()),R=B.rng(5);let e=0,free0=0,step=0;
  while(left.size){const f=[];for(const i of left)if(B.blocker(L,own,i)<0)f.push(i);if(!f.length)return null;if(!step++)free0=f.length;e+=left.size/f.length;const i=f[Math.floor(R()*f.length)];left.delete(i);for(const[x,y]of L.a[i].p)own[y*L.w+x]=-1}
  let cells=0,two=0,plain=0;const dir=[0,0,0,0];for(const a of L.a){cells+=a.p.length;if(a.p.length<3)two++;dir[a.d]++;const p=a.p,z=p[p.length-1];if(p[0][0]===z[0]||p[0][1]===z[1])if(Math.abs(p[0][0]-z[0])+Math.abs(p[0][1]-z[1])===p.length-1)plain++}
  /* khoobsurti: zyada mor, chaaron simtein, kam se kam nanhe teer */
  const look=-two/L.a.length*.6-plain/L.a.length*.7-Math.max(...dir)/L.a.length*.8;
  let room=0;for(const v of B.mask(L.shape??-1,L.w,L.h))room+=v;return{look,e,free0,n:L.a.length,cells,fill:cells/room,two:two/L.a.length}}
/* har teer par ausat mehnat ka nishana, aur har das level ki lehar */
const T=[[1,1.2],[10,2.2],[30,3.2],[100,5.5],[300,9],[600,14],[1000,20]],WM=[1.35,.68,.8,.88,.96,1.08,.82,.92,1,1.12];
const lerp=n=>{for(let i=1;i<T.length;i++)if(n<=T[i][0]){const[a,b]=[T[i-1],T[i]];return a[1]+(b[1]-a[1])*(n-a[0])/(b[0]-a[0])}return T[T.length-1][1]};
function pick(n){const c=B.cfg(n),o=[];for(let s=1;s<=K;s++){const L=B.build(c,s);L.shape=c.shape;const m=measure(L);if(m)o.push({s,...m,w:c.w,h:c.h,shape:c.shape})}
  o.sort((a,b)=>(b.fill+b.look)-(a.fill+a.look));const good=o.slice(0,Math.ceil(o.length*.55));
  const t=lerp(n)*(n>7?WM[n%10]:1),off=m=>Math.abs(Math.log(m.e/m.n/t))-(m.fill+m.look)*.35;return good.sort((a,b)=>off(a)-off(b))[0]}
if(process.argv[2]==='w'){const[a,b]=process.argv.slice(3).map(Number);for(let n=a;n<=N;n+=b)process.send({n,r:pick(n)});}
else{const W=Math.max(1,os.cpus().length),R=[];let left=N;for(let i=0;i<W;i++)fork(__filename,['w',i+1,W]).on('message',({n,r})=>{R[n]=r;if(!--left)done()});
  function done(){const bad=R.slice(1).filter(r=>!r).length;if(bad)throw Error(bad+' unsolvable');
    fs.writeFileSync(__dirname+'/../app/src/main/assets/levels.js','(function(r){const T="'+R.slice(1).map(r=>r.s.toString(36)).join(',')+'".split(",");const X={count:T.length,seed:n=>n<=T.length?parseInt(T[n-1],36):1+n%36};r.BEND_LEVELS=X;if(typeof module!=="undefined")module.exports=X})(typeof window!=="undefined"?window:globalThis);\n');
    fs.writeFileSync(__dirname+'/levels.csv','level,seed,width,height,shape,arrows,free_at_start,effort,filled\n'+R.slice(1).map((r,i)=>[i+1,r.s,r.w,r.h,r.shape<0?'':B.SHAPES[r.shape].n,r.n,r.free0,r.e.toFixed(1),r.fill.toFixed(2)].join()).join('\n')+'\n');console.log('ok')}}
