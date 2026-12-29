'use strict';
/* mission guide: objective card, target marker, route, minimap, tidy button layout */
(()=>{
const PI=Math.PI;
const place=(id,r,b,s)=>`#${id}{right:calc(${r}px*var(--b))!important;bottom:calc(${b}px*var(--b))!important;top:auto!important;left:auto!important;width:calc(${s}px*var(--b))!important;height:calc(${s}px*var(--b))!important}`;
const top=(id,t)=>`#${id}{position:absolute!important;right:8px!important;top:${t}px!important;bottom:auto!important;left:auto!important;width:36px!important;height:36px!important}`;
const DRAW=['bRun','bDrop','bBuild','bSmash','bLad','bTrap'];
document.head.insertAdjacentHTML('beforeend','<style>'+
 place('bFire',14,84,74)+place('bJump',20,14,60)+place('bUse',92,20,60)+place('bHand',100,92,54)+place('bReload',22,170,52)+
 place('bTorch',162,14,50)+place('bHeal',162,74,50)+place('bInv',162,134,50)+place('bTools',92,158,50)+
 DRAW.map((id,i)=>place(id,14+(i%3)*60,254+(i/3|0)*60,50)).join('')+
 '@media (orientation:landscape){'+DRAW.map((id,i)=>place(id,224+(i%2)*60,14+(i/2|0)*60,50)).join('')+'}'+
 DRAW.map(id=>'#'+id).join(',')+'{display:none!important}'+DRAW.map(id=>'body.tools #'+id).join(',')+'{display:flex!important}body.tools #bTools{background:#ffc23c99}'+
 top('bMenu',8)+top('bCrouch',50)+top('bPunch',92)+top('bFace',134)+
 `#res,#compass{display:none!important}
 #mini{display:block!important;left:8px;right:auto;top:8px;width:118px;height:118px;border:2px solid #fff9;background:#10131acc;z-index:4;pointer-events:none}
 #hpb{left:8px;right:auto!important;top:132px!important;width:118px!important}
 #obj{position:fixed;left:134px;top:8px;width:min(330px,calc(100vw - 184px));background:#000a;border-left:3px solid #ffc23c;border-radius:6px;padding:6px 9px;font-size:13px;line-height:1.45;z-index:4;pointer-events:none}
 #obj small{color:#ffd27a;font-size:11px}#obj .nx{color:#aaa;font-size:11px;margin-top:3px}
 #obj .pb{height:5px;background:#fff3;border-radius:3px;margin:4px 0;overflow:hidden}#obj .pb i{display:block;height:100%;background:#ffc23c}
 #obj .ar{display:inline-block;color:#ffc23c;font-size:15px}
 #note{position:fixed;left:50%;top:27%;transform:translateX(-50%);background:#000b;padding:6px 14px;border-radius:14px;font-size:14px;max-width:84%;text-align:center;pointer-events:none;z-index:4}
 #banner{position:fixed;left:0;right:0;top:35%;text-align:center;pointer-events:none;z-index:4;opacity:0;transition:opacity .4s;text-shadow:0 2px 8px #000,0 0 3px #000}
 #banner b{display:block;color:#ffc23c;font-size:28px}#banner span{display:block;font-size:15px;padding:0 20px}
 #ammo{right:calc(26px*var(--b))!important;bottom:calc(228px*var(--b))!important}
 #hb{left:10px!important;transform:none!important;bottom:calc(200px*var(--b))!important}
 </style>`);
document.body.insertAdjacentHTML('beforeend','<div id="obj"></div><div id="note"></div><div id="banner"></div>');
const tb=document.createElement('button');tb.id='bTools';tb.className='act';tb.setAttribute('aria-label','tools');
tb.innerHTML='<svg viewBox="0 0 24 24"><path d="M14 6a5 5 0 006 6l-8 8a2.800 2.800 0 01-4-4l8-8a5 5 0 01-2-2zM14 6a5 5 0 016-3l-3 3 1 3 3-3"/></svg>';
$('hud').appendChild(tb);tb.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();document.body.classList.toggle('tools');});
/* ---------- where is the current objective? ---------- */
const nearest=list=>{let best=null,bd=1e9;for(const o of list){const d=Math.hypot(o.x-P1.x,o.z-P1.z);if(d<bd){bd=d;best=o;}}return best;};
const centre=R=>({x:R.x+3,z:R.z+3});
const open=key=>{const p=key.split(',').map(Number);return!room(...p).locked;};
let visitCache=null;
function target_(){const s=M.steps&&M.steps[M.cur];if(!s)return null;
 const loose=k=>M.spawn.filter(i=>i.kind===k&&!taken.has(i.id)&&open(i.room));
 if(s.t==='supply')return nearest(HUNT.around());
 if(s.t==='collect')return nearest(loose(s.kind));
 if(s.t==='deliver'){const dest={x:s.fx,z:s.fz};if(H1&&H1.o.kind===s.kind)return dest;
  const q=[s.fbox[0]-1,s.fbox[1]-1,s.fbox[2]+1,s.fbox[3]+1];return nearest(M.spawn.filter(i=>i.kind===s.kind&&!inBox(q,i.x,i.z)&&open(i.room)))||dest;}
 if(s.t==='search')return{x:s.fx,z:s.fz};
 if(s.t==='visit'){if(!visitCache||visitCache.step!==s||visitCache.have!==s.have||Math.hypot(P1.x-visitCache.px,P1.z-visitCache.pz)>6){
   const l=nearbyRooms(P1.x,P1.z,70).filter(r=>r.type===s.type&&!r.locked&&!s.seen.includes(r.key)).map(centre);visitCache={step:s,have:s.have,px:P1.x,pz:P1.z,t:nearest(l)};}return visitCache.t;}
 if(s.t==='knock')return nearest(furn().filter(f=>KNOCK(f.name)&&!f.broken&&!(f.hp<3)&&!s.seen.includes(f.id)));
 if(s.t==='hide')return nearest(furn().filter(f=>HIDE(f.name)&&!s.seen.includes(f.id)));
 if(s.t==='light')return nearest(s.list.filter(k=>!lit[k]).map(k=>{const[a,b]=k.split(',').map(Number);return darkDevice(a,b);}));
 if(s.t==='kill')return nearest(ghosts);
 return null;}
const HOW={supply:'হলুদ চিহ্নে যাও, হাত বাটন চাপো',collect:'জিনিসের কাছে গিয়ে হাত বাটন, তারপর ব্যাগে রাখো',deliver:'হাত বাটনে তোলো, জায়গায় নিয়ে নামাও',search:'আসবাবের গা ঘেঁষে দাঁড়িয়ে থাকো',visit:'চিহ্ন ধরে ঘরের ভেতরে ঢোকো',knock:'যন্ত্রপাতি বাটন খুলে ভাঙো চাপো',light:'সুইচ বা বাতির কাছে দাঁড়িয়ে থাকো',survive:'দৌড়াও, দরজা বন্ধ করো, দরকারে গুলি করো',hide:'সোফা বা বিছানার পাশে দাঁড়িয়ে থাকো',kill:'পিস্তল বাটন চাপো, গুলি ফুরালে রিলোড'};
/* ---------- marker and route on the floor ---------- */
const mesh_=f=>{const B=new Builder();f(B);return B.mesh();};
const beam=mesh_(B=>B.box(-.04,0,-.04,.04,3,.04,[255,200,40]));
const gem=mesh_(B=>{const c=[255,215,50],c2=[255,150,20],t=[0,.22,0],b=[0,-.22,0],p=[[.16,0,0],[0,0,.16],[-.16,0,0],[0,0,-.16]];
 for(let i=0;i<4;i++){const a=p[i],d=p[(i+1)%4];B.quad(t,a,d,t,i&1?c:c2);B.quad(b,d,a,b,i&1?c2:c);}});
const dot=mesh_(B=>B.box(-.07,0,-.07,.07,.025,.07,[255,200,40]));
let goal=null,route=[],goalT=0;
const dm=draw;draw=()=>{dm();if(!goal||paused)return;const u=world.u,now=performance.now()/1000;gl.useProgram(world.p);gl.uniform1f(u.uGlow,.9);
 const d=(m,X)=>{gl.uniformMatrix4fv(u.uM,false,X);gl.uniform1f(u.uAmb,1);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);};
 const far=Math.hypot(goal.x-P1.x,goal.z-P1.z);if(far>2.5)d(beam,mat(goal.x,0,goal.z,0));d(gem,mat(goal.x,2.1+Math.sin(now*3)*.12,goal.z,now*2));
 route.forEach((p,i)=>d(dot,mat(p[0],.02,p[1],0,.8+.4*Math.max(0,Math.sin(now*6-i*.8)))));
 gl.uniform1f(u.uGlow,0);gl.bindVertexArray(null);};
/* ---------- minimap and big map ---------- */
function paint(g,size,scale,turn){g.clearRect(0,0,size,size);g.save();g.translate(size/2,size/2);g.rotate(turn);g.scale(scale,scale);g.translate(-P1.x,-P1.z);
 const span=size/scale;g.fillStyle='#8a93a8';
 for(const b of blocks.values()){if(Math.hypot(b.bx*P+7.5-P1.x,b.bz*P+7.5-P1.z)>span)continue;for(const q of b.solids)g.fillRect(q[0],q[1],Math.max(q[2]-q[0],2/scale),Math.max(q[3]-q[1],2/scale));}
 const pt=(x,z,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,z,r/scale,0,7);g.fill();};
 if(route.length>1){g.strokeStyle='#ffc23c';g.lineWidth=4/scale;g.beginPath();g.moveTo(P1.x,P1.z);for(const p of route)g.lineTo(p[0],p[1]);g.stroke();}
 for(const o of HUNT.around())pt(o.x,o.z,size*.012,'#4d8');
 for(const m of ghosts)pt(m.x,m.z,size*.025,'#f33');
 if(goal){let x=goal.x-P1.x,z=goal.z-P1.z;const d=Math.hypot(x,z),max=size*.44/scale;if(d>max){x*=max/d;z*=max/d;}pt(P1.x+x,P1.z+z,size*.038,'#000');pt(P1.x+x,P1.z+z,size*.028,'#ffc23c');}
 g.restore();g.save();g.translate(size/2,size/2);g.rotate(turn-P1.yaw);g.fillStyle='#fff';g.beginPath();g.moveTo(0,-size*.06);g.lineTo(size*.04,size*.045);g.lineTo(-size*.04,size*.045);g.fill();g.restore();}
const mini=$('mini').getContext('2d');
drawMap=()=>{const m=$('map'),s=m.width=m.height=Math.min(innerWidth,innerHeight)*1.6|0;paint(m.getContext('2d'),s,s/70,0);};
/* ---------- objective card ---------- */
let shown=null,bannerT=0,uiT=0;
const um=update;update=dt=>{um(dt);if(paused)return;
 const s=M.steps&&M.steps[M.cur];
 if(s&&s!==shown){shown=s;goalT=0;bannerT=3.5;$('banner').innerHTML=`<b>ধাপ ${bn(M.cur+1)}</b><span>${s.text}</span>`;Snd.play('ui_confirm',.5);}
 $('banner').style.opacity=(bannerT-=dt)>0?1:0;
 goalT-=dt;if(goalT<=0){goalT=.3;goal=target_();route=goal?HUNT.path(goal.x,goal.z):[];}
 uiT-=dt;if(uiT>0)return;uiT=.1;
 paint(mini,220,220/34,P1.yaw);
 $('note').textContent=msgT>0?msg:'';$('note').style.display=msgT>0?'block':'none';
 if(!s){$('obj').innerHTML='';return;}
 let way='';if(goal){const dx=goal.x-P1.x,dz=goal.z-P1.z,a=Math.atan2(-dx,-dz)-P1.yaw;way=`<span class="ar" style="transform:rotate(${-a}rad)">▲</span> ${bn(Math.round(Math.hypot(dx,dz)))} মিটার · `;}
 const t=Math.max(0,Math.ceil(M.time)),next=M.steps[M.cur+1];
 $('obj').innerHTML=`<small>মিশন ${bn(save.level)} · ধাপ ${bn(M.cur+1)}/${bn(M.steps.length)} · <span style="color:${t<30?'#f55':'#fff'}">⏱ ${bn(t/60|0)}:${bn(String(t%60).padStart(2,'0'))}</span></small>
  <div><b>${s.text}</b></div><div class="pb"><i style="width:${Math.min(100,s.have/s.n*100)}%"></i></div>
  <div>${way}${bn(Math.floor(s.have))}/${bn(s.n)}</div><div class="nx">উপায়: ${HOW[s.t]||''}</div>${next?`<div class="nx">এরপর: ${next.text}</div>`:''}`;};
const nm=newMission;newMission=()=>{shown=null;goal=null;route=[];visitCache=null;nm();};
})();
