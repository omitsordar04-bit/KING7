'use strict';
toast=()=>{};$('toast').style.display='none';
const save=JSON.parse((()=>{try{return localStorage.bg}catch(e){}})()||'{"level":1,"q":2,"vol":0.8,"size":1,"sens":1}');
const store=()=>{try{localStorage.bg=JSON.stringify(save)}catch(e){}};
const I={door:ICON.door,jump:ICON.jump,torch:ICON.torch,hand:ICON.hand,map:ICON.map,
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>',
 goal:'<path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h3"/>'};
const svg=n=>'<svg viewBox="0 0 24 24">'+I[n]+'</svg>';
function btn(id,icon,fn){const o=$(id),b=o.cloneNode(false);o.replaceWith(b);b.style.display='';b.innerHTML=svg(icon);b.setAttribute('aria-label',icon);
 b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();Snd.init();fn();});}
const scr=$('screen');scr.addEventListener('pointerdown',e=>e.stopPropagation());
let paused=false,held=null;
function panel(html){paused=true;move=look=null;scr.innerHTML=html;scr.style.display='flex';}
function close(){paused=false;held=null;scr.style.display='none';scr.style.background='';}
const Q=[['স্মুথ',.75,30],['স্ট্যান্ডার্ড',1.25,36],['হাই',2,46],['আলট্রা',2.5,64]];
function apply(){SCALE=Q[save.q][1];FAR=Q[save.q][2];SENS=save.sens;Snd.set(save.vol);document.documentElement.style.setProperty('--b',save.size);store();}
function settings(){panel('<h1>সেটিং</h1><div class="seg">'+Q.map((q,i)=>`<b data-q="${i}" class="${i===save.q?'on':''}">${q[0]}</b>`).join('')+'</div>'+
 [['vol','শব্দ',0,1],['size','বাটনের আকার',.7,1.3],['sens','ঘোরানোর গতি',.4,2]].map(a=>`<label>${a[1]}<input type="range" data-k="${a[0]}" min="${a[2]}" max="${a[3]}" step="0.05" value="${save[a[0]]}"></label>`).join('')+'<b class="ok">খেলায় ফিরো</b>');
 scr.querySelectorAll('[data-q]').forEach(e=>e.onclick=()=>{save.q=+e.dataset.q;apply();settings();});
 scr.querySelectorAll('input').forEach(e=>e.oninput=()=>{save[e.dataset.k]=+e.value;apply();});
 scr.querySelector('.ok').onclick=close;}
const USE={key:'পুরোনো তালার চাবি',battery:'টর্চের শক্তি',book:'বাড়ির ইতিহাস লেখা',cup:'কেউ একটু আগে ব্যবহার করেছে',medicine:'ভয় কমানোর ওষুধ',candle:'আচারের আলো',coin:'আত্মার দক্ষিণা',photo:'হারানো মানুষের ছবি',doll:'ভূত এটা খোঁজে',bottle:'পড়া পানি রাখার পাত্র',clock:'অভিশাপের সময় দেখায়',phone:'অদ্ভুত কল আসে',ring:'বাঁধন ভাঙার আংটি',apple:'ভোগ দেওয়ার ফল',fuse:'বাতি জ্বালানোর অংশ',mask:'ভূতের মুখ',plate:'ভোগের থালা',paper:'কাগজের রোল',plant:'রক্ষাকবচ গাছ',lamp:'অন্ধকার তাড়ায়'};
const taken=new Set(),meshes={},mesh=k=>meshes[k]||(meshes[k]=itemMesh(k));
/* missions: random every time, harder every level */
let M,ghosts=[];
const rand=n=>Math.floor(Math.random()*n);
function newMission(){const L=save.level,pool=['candle','coin','photo','book','key','battery','clock','cup','medicine','fuse','doll','phone'].sort(()=>Math.random()-.5);
 const type=['ritual','memory','dark','quiet','hunt'][rand(5)],n=Math.min(10,3+Math.floor(L/2));
 let need=type==='hunt'?Array(n).fill(pool[0]):Array.from({length:n},(_,i)=>pool[i%Math.min(n,8)]);
 const mod=['none','battery','fog','fast','shuffle'][rand(L<2?3:5)];
 M={type,need,i:0,time:Math.max(150,n*75-L*6),mod,juice:45,t:0};taken.clear();
 ghosts=Array.from({length:Math.min(6,1+Math.floor(L/3))},()=>spawn());brief();}
/* ghosts wait at road crossings, never right next to the player */
function spawn(){const a=Math.random()*7,r=17+Math.random()*9;return{x:Math.round((P1.x+Math.cos(a)*r)/P)*P+1.5,z:Math.round((P1.z+Math.sin(a)*r)/P)*P+1.5};}
const RULE={ritual:'আচার: ঠিক এই ক্রমে জিনিস তোলো। ভুল জিনিস তুললে সময় ৩০ সেকেন্ড কমবে।',memory:'স্মৃতি: তালিকা একবারই দেখানো হবে, মনে রাখো। ভুল হলে শুরু থেকে।',dark:'আঁধার: টর্চ নিভিয়ে জিনিস তুলতে হবে।',quiet:'নিঃশব্দ: লাফ দিলেই সব ভূত তেড়ে আসবে। ক্রম মানতে হবে।',hunt:'শিকার: একই জিনিস অনেকগুলো জোগাড় করো।'};
const MOD={none:'',battery:'বিপদ: টর্চের ব্যাটারি মাত্র ৪৫ সেকেন্ড।',fog:'বিপদ: ঘন কুয়াশা, বেশি দূর দেখা যাবে না।',fast:'বিপদ: ভূতগুলো বেশি দ্রুত।',shuffle:'বিপদ: প্রতি ৪০ সেকেন্ডে বাকি ক্রম উল্টে যায়।'};
function brief(first=true){const hide=M.type==='memory'&&!first;
 panel(`<h1>মিশন ${save.level}</h1><p>${RULE[M.type]}</p><p>${MOD[M.mod]}</p><ol>${M.need.map((k,i)=>`<li>${i<M.i?'✓ ':''}${hide&&i>=M.i?'???':ITEMS[k][0]}</li>`).join('')}</ol><p>সময় বাকি ${Math.ceil(M.time)} সেকেন্ড</p><b class="ok">শুরু</b>`);scr.querySelector('.ok').onclick=close;}
function end(title){panel(`<h1>${title}</h1><b class="ok">পরের চেষ্টা</b>`);scr.querySelector('.ok').onclick=newMission;}
/* pick up by hand, then turn it around */
function near(){let best=null,d0=1.8;for(const b of blocks.values())for(const R of b.rooms)for(const it of R.items){const d=Math.hypot(it.x-P1.x,it.z-P1.z);if(!taken.has(it.id)&&d<d0){d0=d;best=it;}}return best;}
function grab(){const it=near();if(!it)return;held={it,ry:0};paused=true;move=look=null;
 scr.innerHTML=`<div class="card"><h1>${ITEMS[it.kind][0]}</h1><p>${USE[it.kind]}</p><b class="ok">রাখো ব্যাগে</b> <b class="no">ফেলে দাও</b></div>`;
 scr.style.display='flex';scr.style.background='transparent';
 scr.querySelector('.no').onclick=close;
 scr.querySelector('.ok').onclick=()=>{const k=it.kind;taken.add(it.id);close();
  if(M.type==='dark'&&P1.torch){M.time-=20;return;}
  if(k===M.need[M.i]){M.i++;if(M.i===M.need.length){save.level++;store();end('মিশন সফল');}}
  else if(M.type==='memory')M.i=0;else if(M.type!=='hunt')M.time-=30;};}
let lx=null;addEventListener('pointerdown',e=>lx=e.clientX,true);addEventListener('pointerup',()=>lx=null);
addEventListener('pointermove',e=>{if(held&&lx!==null){held.ry+=(e.clientX-lx)*.02;lx=e.clientX;}});
/* ghost */
const gm=(()=>{const B=new Builder(),w=[225,235,245],g=[150,165,185],k=[10,0,0],r=[255,20,20];
 for(let i=0;i<6;i++){const a=.34-i*.035;B.box(-a,.25+i*.2,-a*.6,a,.45+i*.2,a*.6,i<2?g:w);}
 B.box(-.21,1.45,-.19,.21,1.9,.19,w);B.box(-.25,1.55,-.24,.25,1.98,-.1,k);
 for(const s of[-1,1]){B.box(s*.45-.07,1.15,-.06,s*.45+.07,1.32,.45,g);B.box(s*.09-.045,1.68,.19,s*.09+.045,1.75,.21,r);}
 B.box(-.08,1.49,.19,.08,1.63,.21,k);return B.mesh();})();
const baseUpdate=update,baseDraw=draw,baseJump=jump;
jump=()=>{if(M.type==='quiet')ghosts.forEach(g=>{g.x=P1.x+(g.x-P1.x)*.4;g.z=P1.z+(g.z-P1.z)*.4;});baseJump();};
update=dt=>{if(paused)return;baseUpdate(dt);M.time-=dt;M.t+=dt;
 FAR=M.mod==='fog'?18:Q[save.q][2];
 if(M.mod==='battery'&&P1.torch){M.juice-=dt;if(M.juice<=0)torch();}
 if(M.mod==='battery'&&M.juice<=0&&P1.torch)torch();
 if(M.mod==='shuffle'&&M.t>40){M.t=0;M.need=M.need.slice(0,M.i).concat(M.need.slice(M.i).reverse());brief(false);}
 if(ghostAI(dt))return;
 if(M.time<=0)end('সময় শেষ');};
draw=()=>{baseDraw();const u=world.u,d=(m,X,a)=>{gl.uniformMatrix4fv(u.uM,false,X);gl.uniform1f(u.uAmb,a);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);};
 for(const b of blocks.values()){if(Math.hypot(b.bx*P+7.5-P1.x,b.bz*P+7.5-P1.z)>30)continue;for(const R of b.rooms)for(const it of R.items)if(!taken.has(it.id))d(mesh(it.kind),mat(it.x,it.y,it.z,0),b.dark?.3:1.15);}
 for(const g of ghosts)d(gm,mat(g.x,Math.sin(performance.now()/300)*.1,g.z,Math.atan2(P1.x-g.x,P1.z-g.z)),.8);
 if(held){const cp=1,r=.45;d(mesh(held.it.kind),mat(P1.x-Math.sin(P1.yaw)*cp*r,1.1+P1.y,P1.z-Math.cos(P1.yaw)*cp*r,held.ry,1.2),1.3);}};
btn('bHand','door',useDoor);btn('bJump','jump',()=>jump());btn('bTorch','torch',torch);btn('bUse','hand',grab);
btn('bMenu','gear',settings);btn('bPunch','goal',()=>brief(false));btn('bCrouch','map',mapToggle);
addEventListener('keydown',e=>{if(e.code==='KeyG')grab();});
['tW','tF','tC'].forEach((n,i)=>{const t=gl.createTexture(),img=new Image();gl.useProgram(world.p);gl.uniform1i(world.u[n],i);
 img.onload=()=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));};
 img.src=TEX[['wall','floor','ceil'][i]];});
window.DBG={save,apply,get far(){return FAR}};
apply();newMission();
