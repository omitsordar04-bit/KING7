'use strict';
/* minimap and tidy button layout */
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
 #mini{display:block!important;left:8px;right:auto;top:24px;width:118px;height:118px;border:2px solid #fff9;background:#10131acc;z-index:4;pointer-events:none}
 #hpb{left:8px;right:auto!important;top:148px!important;width:118px!important}
 #note{position:fixed;left:50%;top:27%;transform:translateX(-50%);background:#000b;padding:6px 14px;border-radius:14px;font-size:14px;max-width:84%;text-align:center;pointer-events:none;z-index:4}
 #ammo{right:calc(26px*var(--b))!important;bottom:calc(228px*var(--b))!important}
 #hb{left:10px!important;transform:none!important;bottom:calc(200px*var(--b))!important}
 </style>`);
document.body.insertAdjacentHTML('beforeend','<div id="note"></div>');
const tb=document.createElement('button');tb.id='bTools';tb.className='act';tb.setAttribute('aria-label','tools');
tb.innerHTML='<svg viewBox="0 0 24 24"><path d="M14 6a5 5 0 006 6l-8 8a2.800 2.800 0 01-4-4l8-8a5 5 0 01-2-2zM14 6a5 5 0 016-3l-3 3 1 3 3-3"/></svg>';
$('hud').appendChild(tb);tb.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();document.body.classList.toggle('tools');});
/* ---------- minimap and big map ---------- */
function paint(g,size,scale,turn){g.clearRect(0,0,size,size);g.save();g.translate(size/2,size/2);g.rotate(turn);g.scale(scale,scale);g.translate(-P1.x,-P1.z);
 const span=size/scale;g.fillStyle='#8a93a8';
 for(const b of blocks.values()){if(Math.hypot(b.bx*P+7.5-P1.x,b.bz*P+7.5-P1.z)>span)continue;for(const q of b.solids)g.fillRect(q[0],q[1],Math.max(q[2]-q[0],2/scale),Math.max(q[3]-q[1],2/scale));}
 const pt=(x,z,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,z,r/scale,0,7);g.fill();};
 for(const o of HUNT.around())pt(o.x,o.z,size*.012,'#4d8');
 g.restore();g.save();g.translate(size/2,size/2);g.rotate(turn-P1.yaw);g.fillStyle='#fff';g.beginPath();g.moveTo(0,-size*.06);g.lineTo(size*.04,size*.045);g.lineTo(-size*.04,size*.045);g.fill();g.restore();}
const mini=$('mini').getContext('2d');
drawMap=()=>{const m=$('map'),s=m.width=m.height=Math.min(innerWidth,innerHeight)*1.6|0;paint(m.getContext('2d'),s,s/70,0);};
/* ---------- messages and minimap ---------- */
let uiT=0;
const um=update;update=dt=>{um(dt);if(paused)return;uiT-=dt;if(uiT>0)return;uiT=.1;
 paint(mini,220,220/34,P1.yaw);
 $('note').textContent=msgT>0?msg:'';$('note').style.display=msgT>0?'block':'none';};
})();
