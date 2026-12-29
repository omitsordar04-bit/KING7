'use strict';
/* দরজা-দেয়াল চিনে হাঁটার রাস্তা (A*) */
const PATH=(()=>{
const C=.4;
function search(sx,sz,tx,tz,r,M){
 const x0=Math.min(sx,tx)-M,z0=Math.min(sz,tz)-M,W=Math.ceil((Math.max(sx,tx)+M-x0)/C),H_=Math.ceil((Math.max(sz,tz)+M-z0)/C);
 if(W*H_>60000)return null;
 const wall=new Uint8Array(W*H_);
 const fill=q=>{const a=Math.max(0,Math.ceil((q[0]-r-x0)/C-.5)),b=Math.min(W-1,Math.floor((q[2]+r-x0)/C-.5)),c=Math.max(0,Math.ceil((q[1]-r-z0)/C-.5)),d=Math.min(H_-1,Math.floor((q[3]+r-z0)/C-.5));
  for(let k=c;k<=d;k++)for(let i=a;i<=b;i++)wall[k*W+i]=1;};
 for(const b of blocks.values()){const ox=b.bx*P,oz=b.bz*P;if(ox>x0+W*C||ox+P+3<x0||oz>z0+H_*C||oz+P+3<z0)continue;
  b.solids.forEach(fill);
  for(const R of b.rooms){for(const f of R.furn)if(!f.held&&f.h>.2)fill(f.box);
   if(R.locked&&!(doors[R.key]&&doors[R.key].open)){const d=R.door,h=d.side==='N'||d.side==='S';fill([d.x-(h?.55:.06),d.z-(h?.06:.55),d.x+(h?.55:.06),d.z+(h?.06:.55)]);}}}
 const cell=(x,z)=>Math.max(0,Math.min(H_-1,(z-z0)/C|0))*W+Math.max(0,Math.min(W-1,(x-x0)/C|0));
 const s=cell(sx,sz),t=cell(tx,tz),g=new Float32Array(W*H_).fill(1e9),from=new Int32Array(W*H_).fill(-1),done=new Uint8Array(W*H_);
 const heap=[],push=(f,n)=>{let i=heap.push([f,n])-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=f)break;heap[i]=heap[p];i=p;}heap[i]=[f,n];};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=last[0])break;heap[i]=heap[c];i=c;}heap[i]=last;}return top[1];};
 const tc=t%W,tr=t/W|0,est=n=>Math.hypot(n%W-tc,(n/W|0)-tr);
 g[s]=0;push(est(s),s);let best=s;
 while(heap.length){const n=pop();if(done[n])continue;done[n]=1;if(est(n)<est(best))best=n;if(n===t)break;
  const i=n%W,k=n/W|0;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const u=i+a,v=k+b;if(u<0||v<0||u>=W||v>=H_)continue;const m=v*W+u;
   if(wall[m]||done[m]||(a&&b&&(wall[k*W+u]||wall[v*W+i])))continue;const c=g[n]+(a&&b?1.414:1);if(c<g[m]){g[m]=c;from[m]=n;push(c+est(m),m);}}}
 if(est(best)*C>1.3)return null;
 const out=[];for(let n=best;n!==s&&n>=0;n=from[n])out.push([x0+(n%W+.5)*C,z0+((n/W|0)+.5)*C]);
 return out.reverse();}
/* কাছে রাস্তা না পেলে বড় করে ঘুরে খোঁজে */
const find=(sx,sz,tx,tz,r)=>search(sx,sz,tx,tz,r,8)||search(sx,sz,tx,tz,r,30);
return{find};
})();
