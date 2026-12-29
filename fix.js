'use strict';
/* full missions, dark-zone devices, city rim, ghost sounds */
let lit=M.lit||{},hold=0,holdId='',sndT=4;
const dark0=darkBlock;darkBlock=(a,b)=>!lit[a+','+b]&&dark0(a,b);
function inject(R){for(const i of (M.spawn||[]))if(i.room===R.key&&!R.items.some(q=>q.id===i.id))R.items.push(world2[i.id]?Object.assign(i,world2[i.id]):i);return R;}
const room1=room;room=(...a)=>inject(room1(...a));
const syncRooms=()=>{for(const b of blocks.values())for(const R of b.rooms)inject(R);};
setTask=()=>{};
newMission=()=>{if(H1)drop();pushing=null;taken.clear();
 const m=makeMission(save.level,P1.x,P1.z,Math.random,lit);
 M={...m,type:'hunt',need:[],i:0,task:'',lit};
 ghosts=Array.from({length:m.ghosts},()=>spawn());syncRooms();brief();};
brief=()=>{panel(`<h1>মিশন ${bn(save.level)}</h1><ol>${M.steps.map((s,i)=>`<li>${i<M.cur?'✓ ':''}${s.text}</li>`).join('')}</ol><p>সময় ${bn(Math.ceil(M.time))} সেকেন্ড · মনস্টার ${bn(ghosts.length)}টা</p><b class="ok">শুরু</b>`);scr.querySelector('.ok').onclick=()=>{Snd.init();close();};};
const near2=(q,d)=>Math.hypot(P1.x-Math.max(q[0],Math.min(P1.x,q[2])),P1.z-Math.max(q[1],Math.min(P1.z,q[3])))<d;
function holding(id,need,dt){if(holdId!==id){holdId=id;hold=0;}hold+=dt;say(`কাজ চলছে… ${bn(Math.min(100,hold/need*100|0))}%`);if(hold<need)return false;holdId='';return true;}
function step(dt){const s=M.steps[M.cur];if(!s)return;let busy=false;
 const once=id=>{if(!s.seen.includes(id)){s.seen.push(id);s.have=s.seen.length;Snd.play('ui_confirm',.6);}};
 if(s.t==='collect')s.have=M.spawn.filter(i=>i.kind===s.kind&&taken.has(i.id)).length;
 else if(s.t==='deliver'){for(const i of M.spawn)if(i.kind===s.kind)taken.delete(i.id);
  s.have=M.spawn.filter(i=>i.kind===s.kind&&!(H1&&H1.o===i)&&inBox([s.fbox[0]-1,s.fbox[1]-1,s.fbox[2]+1,s.fbox[3]+1],i.x,i.z)).length;
  if(H1&&!H1.isF&&H1.o.kind===s.kind)$('bag').style.display='none';}
 else if(s.t==='search'){const f=furn().find(f=>f.id===s.hide);if(f&&near2(f.box,.8)){busy=true;if(holding(s.hide,3,dt))s.have=1;}}
 else if(s.t==='visit'){for(const R of rooms())if(R.type===s.type&&inBox([R.x,R.z,R.x+6,R.z+6],P1.x,P1.z))once(R.key);}
 else if(s.t==='knock'){for(const f of furn())if(KNOCK(f.name)&&(f.broken||f.hp<3))once(f.id);}
 else if(s.t==='light')s.have=s.list.filter(k=>lit[k]).length;
 else if(s.t==='survive'){s.have+=dt;}
 else if(s.t==='kill'||s.t==='supply'){}
 else{const f=furn().find(f=>HIDE(f.name)&&!s.seen.includes(f.id)&&near2(f.box,.6));if(f){busy=true;if(holding(f.id,3,dt))once(f.id);}}
 if(!busy&&!holdId.startsWith('dev'))holdId='';
 if(s.have>=s.n){M.cur++;Snd.play('discovery_sting',.7);say('ধাপ শেষ!');
  if(M.cur>=M.steps.length){save.wood+=5;save.iron+=2;save.level++;store();end('মিশন সফল');}}}
function devices(dt){const bx=Math.floor(P1.x/P),bz=Math.floor(P1.z/P),k=bx+','+bz,d=darkDevice(bx,bz);
 if(!darkBlock(bx,bz)||Math.hypot(d.x-P1.x,d.z-P1.z)>1.4){if(holdId.startsWith('dev'))holdId='';return;}
 if(!holding('dev'+k,d.need*1.2,dt))return;lit[k]=1;const b=blocks.get(k);if(b)b.dark=false;Snd.play('light_switch_click');say('আলো ফিরে এসেছে!');}
function ghostSound(dt){const d=Math.min(99,...ghosts.map(g=>Math.hypot(g.x-P1.x,g.z-P1.z)));
 Snd.loop('amb_heartbeat_loop',d<12?(12-d)/12:0);sndT-=dt;
 if(sndT<0){sndT=5+Math.random()*7;if(d<10)Snd.play('creature_growl_low',.7);else if(d<22)Snd.play('whisper_texture',.4);}}
const updF=update;
update=dt=>{updF(dt);const r=Math.hypot(P1.x,P1.z),max=RADIUS-2;if(r>max){P1.x*=max/r;P1.z*=max/r;}
 if(paused)return;devices(dt);step(dt);if(!paused)ghostSound(dt);};
const rim=buildRim(),ground=buildGround();
for(const b of blocks.values())b.dark=darkBlock(b.bx,b.bz);
const drawF=draw;
draw=()=>{drawF();gl.useProgram(world.p);const u=world.u;gl.uniformMatrix4fv(u.uM,false,ID);gl.uniform1f(u.uAmb,.8);
 for(const m of[rim,ground]){gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);}
 const s=M.steps&&M.steps[M.cur];if(s)$('res').innerHTML+=`<br><b>${s.text}</b> (${bn(Math.floor(s.have))}/${bn(s.n)}) · ⏱${bn(Math.ceil(M.time))}`;};
const endF=end;
end=t=>{Snd.loop('amb_heartbeat_loop',0);endF(t);
 if(t==='মিশন সফল')return Snd.play('ui_confirm');
 Snd.play('stinger_strings_screech');if(t.startsWith('ভূত')){scr.insertAdjacentHTML('afterbegin','<div style="font-size:120px">👻</div>');scr.style.background='#500d';}};
if(M.steps){syncRooms();brief();}else newMission();
