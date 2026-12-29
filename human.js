'use strict';
/* human motion layered on the walk/run clips. Posed space: y up, +z forward, right arm is -x */
(()=>{
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const UPPER=range(9,53),CHEST=range(10,53),HEAD=range(31,34),ARMR=range(36,53),FORER=range(37,53),ARML=range(13,30),FOREL=range(14,30);
const LEG=[[1,range(1,4),range(2,4),[3,4]],[5,range(5,8),range(6,8),[7,8]]];
/* [keyframe time 0..1, values] */
const CLIP={
 flinch:{d:.45,k:[[0,{}],[.2,{ln:-.35,tw:.35,up:-.5,el:-1.2,oup:-.7,oel:-1.5,cr:.15,step:-.3}],[.55,{ln:-.15,tw:.15,up:-.3,el:-1,oup:-.4,oel:-1,cr:.1}],[1,{}]]},
 gut:{d:.6,k:[[0,{}],[.22,{ln:.55,cr:.45,up:-.5,el:-1.7,oup:-.5,oel:-1.7,step:-.25}],[.65,{ln:.3,cr:.25,up:-.4,el:-1.5,oup:-.4,oel:-1.5}],[1,{}]]},
 guard:{d:.7,k:[[0,{}],[.2,{up:-1.2,el:-2.2,in:.3,oup:-1.2,oel:-2.2,cr:.2,ln:-.05}],[.75,{up:-1.2,el:-2.2,in:.3,oup:-1.2,oel:-2.2,cr:.2}],[1,{}]]},
 hook:{d:.65,k:[[0,{}],[.22,{up:-.7,el:-1.6,tw:-.55,cr:.15,oup:-.9,oel:-2}],[.42,{up:-1.5,el:-1.0,in:.75,tw:.65,ln:.2,cr:.2,step:.4,oup:-.7,oel:-2}],[.65,{up:-1.1,el:-1.3,in:.5,tw:.4,cr:.1,oup:-.6,oel:-1.8}],[1,{}]]},
 punch:{d:.6,k:[[0,{}],[.18,{up:.15,el:-2,tw:-.35,cr:.14,step:.08,oup:-.7,oel:-1.9}],[.3,{up:-.65,el:-1.3,in:.12,tw:.2,ln:.1,cr:.2,step:.36,oup:-.65,oel:-2}],[.42,{up:-1.5,el:-.08,in:.25,tw:.62,ln:.18,cr:.19,step:.46,oup:-.55,oel:-2.1}],[.55,{up:-1.45,el:-.15,in:.25,tw:.55,ln:.15,cr:.17,step:.42,oup:-.55,oel:-2.1}],[.76,{up:-.4,el:-1.8,tw:.08,cr:.09,step:.15,oup:-.5,oel:-1.7}],[1,{}]]},
 pick:{d:1.15,k:[[0,{}],[.4,{cr:1.2,ln:.3,up:-1.1,el:-.15,oup:-.35,oel:-.4}],[.55,{cr:1.2,ln:.3,up:-1.0,el:-.5,oup:-.4,oel:-.6}],[1,{}]]},
 drop:{d:1,k:[[0,{up:-.4,el:-1.3,oup:-.4,oel:-1.3}],[.45,{cr:1.1,ln:.28,up:-.8,el:-.2,oup:-.8,oel:-.2}],[1,{}]]},
 shove:{d:.7,k:[[0,{}],[.25,{up:.2,el:-1.9,oup:.2,oel:-1.9,cr:.3,ln:-.05}],[.45,{up:-1.35,el:-.2,oup:-1.35,oel:-.2,cr:.25,ln:.35,step:.45}],[1,{}]]}};
let piv;
/* joint = centre of the vertices shared by two neighbouring bones */
function joints(V,J,W){const o={};for(const[a,b]of[[0,1],[1,2],[2,3],[0,5],[5,6],[6,7],[0,9],[9,10],[11,31],[12,13],[13,14],[35,36],[36,37]]){
 const p=[0,0,0];let s=0;for(let v=0;v<V.length/3;v++){let x=0,y=0;for(let k=0;k<4;k++){if(J[v*4+k]===a)x+=W[v*4+k];if(J[v*4+k]===b)y+=W[v*4+k];}const w=x*y;if(w){s+=w;for(let i=0;i<3;i++)p[i]+=V[v*3+i]*w;}}
 if(s)o[b]=p.map(x=>x/s);}return o;}
/* rotate a limb (list of bones) around one joint; axis 0 = bend, 1 = twist, 2 = side tilt */
function rot(P,j,list,a,axis){const q=piv[j];if(!q||Math.abs(a)<.001)return;
 const o=j*12,c=Math.cos(a),s=Math.sin(a),C=[0,1,2].map(r=>P[o+r*4]*q[0]+P[o+r*4+1]*q[1]+P[o+r*4+2]*q[2]+P[o+r*4+3]);
 const u=axis===0?1:axis===1?2:0,v=axis===0?2:axis===1?0:1;
 for(const b of list)for(let n=0;n<4;n++){const one=n===3?1:0,i=b*12+u*4+n,k=b*12+v*4+n,y=P[i]-C[u]*one,z=P[k]-C[v]*one;P[i]=y*c-z*s+C[u]*one;P[k]=y*s+z*c+C[v]*one;}}
function sample(c,t){let i=0;while(i<c.k.length-2&&t>c.k[i+1][0])i++;const[a,A]=c.k[i],[b,B]=c.k[i+1];let x=Math.max(0,Math.min(1,(t-a)/(b-a)));x=x*x*(3-2*x);
 const out={};for(const n of new Set([...Object.keys(A),...Object.keys(B)]))out[n]=(A[n]||0)+((B[n]||0)-(A[n]||0))*x;return out;}
/* NPCs: stooped back and a small head nod while talking; keeps none of the player's state */
window.STOOP=(P,a,nod,V,J,W)=>{piv||(piv=joints(V,J,W));rot(P,9,UPPER,a*.6,0);rot(P,10,CHEST,a*.4,0);rot(P,31,HEAD,-a*.7+nod,0);};
/* every body (player and NPCs) gets its own state but the same moves */
window.MOTION=player=>{let cur=null,at=0,left=false,carry=0,aim=0,push=0,air=0,land=0,fallV=0,clock=0,pyaw=0,bank=0,gest=0;const sm={};
const act=n=>{if(cur===n&&at<.3)return;cur=n;at=0;if(n==='punch')left=!left;if(player)window.ACTING=true;};
const step=(P,dt,s,V,J,W)=>{piv||(piv=joints(V,J,W));clock+=dt;
 const ease=(x,to,r)=>x+(to-x)*Math.min(1,dt*r);
 let m={};if(cur){at+=dt/CLIP[cur].d;if(at>=1){cur=null;if(player)window.ACTING=false;}else m=sample(CLIP[cur],at);}
 carry=ease(carry,s.carry&&cur!=='pick'?1:0,7);aim=ease(aim,s.aim?1:0,16);push=ease(push,s.push?1:0,6);
 if(s.vy!==0){fallV=Math.min(fallV,s.vy);air=ease(air,1,9);}else{if(fallV<-2)land=Math.min(.6,-fallV*.1);fallV=0;air=ease(air,0,14);}
 land=ease(land,0,6);
 let turn=s.yaw-pyaw;turn=Math.atan2(Math.sin(turn),Math.cos(turn));pyaw=s.yaw;
 bank=ease(bank,Math.max(-.13,Math.min(.13,turn/Math.max(dt,.001)*.035*s.run)),6);
 const lf=left,T={tw:(m.tw||0)*(lf?-1:1),ln:m.ln||0,cr:m.cr||0,stepL:(m.step||0)*(lf?-.45:1),stepR:(m.step||0)*(lf?1:-.45)};
 for(const[side,lead]of[['L',lf],['R',!lf]]){T['up'+side]=(lead?m.up:m.oup)||0;T['el'+side]=(lead?m.el:m.oel)||0;T['in'+side]=lead?(m.in||0):0;}
 for(const n in T)sm[n]=ease(sm[n]||0,T[n],n==='cr'||n==='ln'?14:n==='tw'?28:22);
 const still=1-s.move,br=Math.sin(clock*1.7),sway=Math.sin(clock*.55)*still;
 const cr=Math.min(1.2,Math.max(s.crouch,sm.cr)+land+push*.3),ln=sm.ln+.17*s.run+.05*s.move+push*.4+s.crouch*.15;
 /* legs: real knee and ankle bend; the caller keeps the soles on the floor */
 LEG.forEach(([hip,all,shin,foot],i)=>{const step=i?sm.stepR:sm.stepL,tuck=air*(i?.55:.9);
  rot(P,hip,all,-1.15*cr-step*.7-tuck,0);rot(P,shin[0],shin,2*cr+Math.abs(step)*.35+tuck*1.5,0);rot(P,foot[0],foot,-.85*cr+step*.3-tuck*.3,0);});
 rot(P,9,UPPER,ln*.6+cr*.3+br*.008*still,0);rot(P,10,CHEST,ln*.4+cr*.25+br*.014*still,0);
 rot(P,9,UPPER,bank+sway*.018,2);
 /* ঘুষিতে কোমর থেকে ঘোরে, তার ওপর বুক */
 rot(P,9,UPPER,sm.tw*.5,1);
 const tw=sm.tw+Math.sin((s.phase||0)*6.2832)*s.move*(.05+.05*s.run);rot(P,10,CHEST,tw,1);
 /* head stays level and keeps looking ahead */
 rot(P,31,HEAD,-(ln*.7+cr*.4)-br*.006,0);rot(P,31,HEAD,-(tw+sm.tw*.5)*.85+Math.sin(clock*.33)*.12*still,1);
 const arm=(isL,up,el,inw)=>{const j=isL?13:36,all=isL?ARML:ARMR,fo=isL?FOREL:FORER;rot(P,j,all,up,0);rot(P,j,all,isL?-inw:inw,1);rot(P,fo[0],fo,el,0);};
 /* কথা বলার সময় হাত: আস্তে শুরু, আস্তে শেষ; হাঁটা বা অন্য কাজের সময় নয় */
 gest=ease(gest,s.talk&&!cur&&!s.carry&&!s.aim&&!s.push&&!air&&s.move<.3?1:0,4);
 for(const isL of[false,true]){const d=isL?'L':'R',free=1-carry;
  let up=sm['up'+d],el=sm['el'+d];const inw=sm['in'+d];
  up+=-.45*carry-.9*push+air*-.5+br*.012*still;el+=-1.3*carry-.5*push-.35*s.run*free-.4*air-.08*still;
  if(!isL){up+=-1.45*aim;el*=1-aim;}
  /* দুই হাত আলাদা ছন্দে, ডান হাত একটু বেশি */
  const ph=isL?2.6:0,lift=Math.max(0,Math.sin(clock*2.1+ph)*.7+Math.sin(clock*1.3+ph*.6)*.3),beat=Math.sin(clock*6.3+ph)*lift,g=gest*(isL?.65:1);
  up-=g*(.12+.3*lift);el-=g*(.55+.65*lift+.14*beat);
  arm(isL,up,el,inw+g*.22*lift);
   /* হাত যেন কোমর-পেটে না ঢোকে: একটু বাইরে ছড়ানো */
   rot(P,isL?13:36,isL?ARML:ARMR,(isL?1:-1)*(.09*(1-carry)+.27*Math.min(1,cr)+.08*push+.1*carry),2);}
};
return{act,step};};
const me=MOTION(true);window.ACT=me.act;window.HUMAN=me.step;
})();
