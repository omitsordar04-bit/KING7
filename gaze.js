'use strict';
/* এনপিসির তাকানো: মাথা-ঘাড় ঘোরানো আর শব্দ শোনা */
const GAZE=(()=>{
const NOISES=window.NOISES=[],RANGE=[4,8,15],D=Math.PI/180,doorWas={};
let nid=0,lastP=null,stepT=0,lastScan=0;
const sec=()=>performance.now()/1000;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function noise(x,z,p=2){const t=sec();while(NOISES.length&&t-NOISES[0].t>3)NOISES.shift();NOISES.push({id:++nid,x,z,t,জোর:p});}
/* প্রতিজনের আলাদা স্বভাব: q.id থেকে ০..১ */
const seed=(q,k)=>{const s=Math.sin((+q.id||0)*12.9898+k*78.233)*43758.5453;return s-Math.floor(s);};
const off=q=>q.down||q.fear>0||q.stun>0;
/* দরজা আর দৌড়ের শব্দ; সেকেন্ডে ১০ বার দেখা যথেষ্ট */
function scan(){const t=sec();if(t-lastScan<.1)return;
 for(const k in doors){const o=!!doors[k].open;if(k in doorWas&&doorWas[k]!==o){const[bx,bz,i,j]=k.split(',').map(Number);noise(bx*P+ROAD+i*6+3,bz*P+ROAD+j*6+3,2);}doorWas[k]=o;}
 if(lastP&&t-lastScan<.5){const v=Math.hypot(P1.x-lastP[0],P1.z-lastP[1])/(t-lastScan);if(v>4.5&&v<20&&t>stepT){stepT=t+.6;noise(P1.x,P1.z,1);}}
 lastP=[P1.x,P1.z];lastScan=t;}
function hear(q){const t=sec(),g=q.g||(q.g={ni:nid,cool:0,y:0,p:0,vy:0,vp:0,next:0,w:0});
 for(const n of NOISES){if(n.id<=g.ni)continue;g.ni=n.id;
  const d=Math.hypot(n.x-q.x,n.z-q.z),r=RANGE[n.জোর-1]*(.85+.3*seed(q,1))*(NPCS.roomAt&&NPCS.roomAt(n.x,n.z)!==NPCS.roomAt(q.x,q.z)?.5:1);
  if(off(q)||d<.8||d>r||t<g.cool)continue;
  g.cool=t+2+seed(q,2);const from=t+.15+.15*seed(q,3);
  g.heard={x:n.x,z:n.z,p:n.জোর,from,until:from+1+seed(q,4)};
  const behind=Math.abs(wrap(Math.atan2(q.x-n.x,q.z-n.z)-q.face))>2;
  if(n.জোর>2&&window.LIFE&&LIFE.tell)LIFE.tell(q,'('+(behind?'পেছনে':'কাছে')+' একটা জোর শব্দ হলো)');}}
/* জোর শব্দ হলে হাঁটা থামিয়ে তাকায়; মাথার সীমার বাইরে হলে ০.৫ সেকেন্ড পরে শরীর ঘোরে */
function alert(q,dt){scan();hear(q);const h=q.g.heard,t=sec();
 if(!h||h.p<3||t<h.from||t>h.until||off(q)||q.task||q.foe||q.sit>0)return false;
 if(t>h.from+.5){const a=wrap(Math.atan2(q.x-h.x,q.z-h.z)-q.face);if(Math.abs(a)>40*D)q.face+=a*Math.min(1,dt*6);}
 return true;}
/* কোথায় তাকাবে: অগ্রাধিকার ক্রমে */
function target(q,t){const g=q.g;
 const me=()=>[P1.x,P1.y+1.6,P1.z],head=o=>[o.x,o.y+1.55,o.z];
 if(q.buddy&&q.buddy.talk)return head(q.buddy);
 if(q.talk||q.mouthUntil>performance.now())return q.buddy?head(q.buddy):me();
 if(Math.hypot(P1.x-q.x,P1.z-q.z)<5&&Math.abs(wrap(Math.atan2(q.x-P1.x,q.z-P1.z)-q.face))<2.1&&NPCS.sees(q))return me();
 const h=g.heard;if(h&&t>=h.from&&t<h.until)return[h.x,q.y+.8,h.z];
 if(q.reach&&q.reach.at)return q.reach.at;
 const f=q.face,dir=(a,dist,y)=>[q.x-Math.sin(f+a)*dist,q.y+y,q.z-Math.cos(f+a)*dist];
 if(q.hold)return dir(0,.8,1);
 if(t>g.next){g.next=t+2+4*Math.random();g.rand=[(Math.random()-.5)*1.6,Math.random()<.25?.5:1.3+Math.random()*.4];}
 return dir(g.rand[0],3,g.rand[1]);}
/* হাড় ৩ (ঘাড়) আর ৪ (মাথা) ঘোরানো; B-এর কপি ফেরত দেয় */
function apply(q,B,G,M,size,dt){const t=sec();if(!q.g)hear(q);const g=q.g,sit=q.sit>0;
 let y=0,p=0,raw=0;g.w=off(q)?0:1;
 const C=new Float32Array(B);
 if(g.w){const at=target(q,t),h=IK.at(C,3,G.head),d=[0,1,2].map(i=>at[i]-M[12+i]);
  const l=[0,4,8].map(k=>(M[k]*d[0]+M[k+1]*d[1]+M[k+2]*d[2])/(size*size));
  y=Math.atan2(l[0]-h[0],l[2]-h[2]);if(Math.abs(y)>2.4)y=0;raw=y;
  p=Math.atan2(l[1]-h[1]-.08,Math.hypot(l[0]-h[0],l[2]-h[2]));
  const k=sit?.7:1;y=clamp(y,-70*D*k,70*D*k);p=clamp(p,-30*D*k,25*D*k);
  g.at=at;}
 /* স্প্রিং: শুরুতে আস্তে, মাঝে দ্রুত, শেষে আস্তে, সামান্য বেশি ঘুরে ফেরে */
 const w=16+4*seed(q,5);
 for(let left=Math.min(dt,.05);left>1e-6;left-=1/120){const s=Math.min(left,1/120);
  g.vy+=(w*w*(y-g.y)-1.5*w*g.vy)*s;g.y+=g.vy*s;g.vp+=(w*w*(p-g.p)-1.5*w*g.vp)*s;g.p+=g.vp*s;}
 const k=sit?.7:1,sway=off(q)?0:.5*D*Math.sin(t*1.6+seed(q,6)*6.28);
 const yaw=clamp(g.y,-70*D*k,70*D*k),pit=clamp(g.p,-30*D*k,25*D*k)+sway;
 const lim=G.lim||[1,1,1];
 /* চোখের মণি মাথার আগে যায়: লক্ষ্যে পৌঁছাতে যতটা বাকি */
 g.eye=(g.eye||0)+((g.w?clamp((raw-g.y)/.35,-1,1):0)-(g.eye||0))*Math.min(1,dt*20);
 turnHead(C,G,clamp(yaw,-70*D*lim[2],70*D*lim[2]),clamp(pit,-30*D*lim[0],25*D*lim[1]));
 return C;}
/* পলক: ০ খোলা, ১ বন্ধ */
function blink(q,t,dt){const b=q.bl||(q.bl={next:t+Math.random()*4,t0:-9,lid:0,aim:0});
 const yaw=q.g?q.g.y:0,aim=q.g&&q.g.w?q.g.vy:0;
 /* মাথা জোরে ঘোরা শুরু হলেই পলক */
 if(Math.abs(aim)>1.5&&Math.abs(b.aim)<=1.5&&t-b.t0>.5)b.next=t;b.aim=aim;
 if(t>=b.next){b.t0=t;const quick=q.fear>0?.4:q.talk?.7:1;b.next=t+(!b.twin&&Math.random()<.2?(b.twin=true,.25):(b.twin=false,(2.5+3.5*Math.random())*quick));}
 const a=t-b.t0,shut=a<.06?a/.06:a<.15?1-(a-.06)/.09:0;
 const rest=q.down?1:q.sit>0&&q.wc?.45:q.sit>0||q.hp<40?.25:0;
 b.lid+=(rest-b.lid)*Math.min(1,dt*(rest>b.lid?14:3));
 return Math.max(0,Math.min(1,Math.max(shut,b.lid)));}
/* প্রতি মডেলে একবার: মাথা কতটা ঘুরলে/নুইলে বুকে ঢোকে না। ফেরত: [নিচে, উপরে, ডানে-বাঁয়ে] গুণক */
function limits(G,V,J,W,rest){const head=[];for(let i=0;i<V.length/3;i++)if(J[i*4]===4&&W[i*4]>.9)head.push([V[i*3],V[i*3+1],V[i*3+2]]);
 const inside=(yaw,pit)=>{const B=turnHead(new Float32Array(rest),G,yaw,pit);let n=0;for(const v of head){const p=IK.at(B,4,v),o=IK.outside(B,G,p);if(Math.hypot(o[0]-p[0],o[1]-p[1],o[2]-p[2])>.02)n++;}return n/(head.length||1);};
 const base=inside(0,0),ok=(y,p)=>inside(y,p)-base<=.01&&inside(-y,p)-base<=.01,S=[1,.85,.7,.55,.4,.25,.1,0];
 const both=(y,p)=>ok(70*D*y,-30*D*p)&&ok(70*D*y,25*D*p)&&ok(70*D*y,0)&&ok(0,-30*D*p)&&ok(0,25*D*p);
 /* আগে ডানে-বাঁয়ে আর উপর-নিচ দুটোই রাখার চেষ্টা; না হলে উপর-নিচ কমে */
 for(const lift of[0,.01,.02,.035])for(const pv of[0,.04,.08,-.04]){G.lift=lift;G.pv=pv;for(const p of[1,.7,.4])for(const y of S)if(y>=.55&&both(y,p))return[p,p,y];}
 /* কোনো কেন্দ্রেই ভেদ ছাড়া না হলে সামান্য ভেদ মেনে ৪০% উপর-নিচ */
 G.pv=0;G.lift=.035;return[.4,.4,.55];}
function turnHead(C,G,yaw,pit){
 IK.turn(C,[3,4],IK.at(C,3,G.neck),[0,1,0],yaw*2/7);IK.turn(C,[4],IK.at(C,3,G.head),[0,1,0],yaw*5/7);
 const x=[C[48],C[52],C[56]],n=Math.hypot(...x)||1;
 /* মডেল জায়গায় ধনাত্মক কোণ মানে নিচে */
 IK.turn(C,[4],IK.at(C,3,[G.head[0],G.head[1]+(G.pv||0),G.head[2]]),[x[0]/n,x[1]/n,x[2]/n],-pit);
 /* ঘোরার সময় মাথা সামান্য ওঠে, যাতে বুকে না ঢোকে */
 C[55]+=(G.lift||0)*Math.min(1,Math.max(Math.abs(yaw)/.6,Math.abs(pit)/.4));return C;}
return{noise,alert,apply,blink,limits,turnHead};})();
