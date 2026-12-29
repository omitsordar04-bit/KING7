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
 [['size','বাটনের আকার',.7,1.3],['sens','ঘোরানোর গতি',.4,2]].map(a=>`<label>${a[1]}<input type="range" data-k="${a[0]}" min="${a[2]}" max="${a[3]}" step="0.05" value="${save[a[0]]}"></label>`).join('')+'<b class="ok">খেলায় ফিরো</b>');
 scr.querySelectorAll('[data-q]').forEach(e=>e.onclick=()=>{save.q=+e.dataset.q;apply();settings();});
 scr.querySelectorAll('input').forEach(e=>e.oninput=()=>{save[e.dataset.k]=+e.value;apply();});
 scr.querySelector('.ok').onclick=close;}
const USE={key:'পুরোনো তালার চাবি',battery:'টর্চের শক্তি',book:'বাড়ির ইতিহাস লেখা',cup:'কেউ একটু আগে ব্যবহার করেছে',medicine:'ভয় কমানোর ওষুধ',candle:'আচারের আলো',coin:'আত্মার দক্ষিণা',photo:'হারানো মানুষের ছবি',doll:'ভূত এটা খোঁজে',bottle:'পড়া পানি রাখার পাত্র',clock:'অভিশাপের সময় দেখায়',phone:'অদ্ভুত কল আসে',ring:'বাঁধন ভাঙার আংটি',apple:'ভোগ দেওয়ার ফল',fuse:'বাতি জ্বালানোর অংশ',mask:'ভূতের মুখ',plate:'ভোগের থালা',paper:'কাগজের রোল',plant:'রক্ষাকবচ গাছ',lamp:'অন্ধকার তাড়ায়'};
const taken=new Set(),meshes={},mesh=k=>meshes[k]||(meshes[k]=itemMesh(k));
let M={lit:{}},ghosts=[];
const rand=n=>Math.floor(Math.random()*n);
/* ghosts wait at road crossings, never right next to the player */
function spawn(){const a=Math.random()*7,r=17+Math.random()*9;return{x:Math.round((P1.x+Math.cos(a)*r)/P)*P+1.5,z:Math.round((P1.z+Math.sin(a)*r)/P)*P+1.5};}
/* pick up by hand, then turn it around */
function near(){let best=null,d0=1.8;for(const b of blocks.values())for(const R of b.rooms)for(const it of R.items){const d=Math.hypot(it.x-P1.x,it.z-P1.z);if(!taken.has(it.id)&&d<d0){d0=d;best=it;}}return best;}
function grab(){const it=near();if(!it)return;held={it,ry:0};paused=true;move=look=null;
 scr.innerHTML=`<div class="card"><h1>${ITEMS[it.kind][0]}</h1><p>${USE[it.kind]}</p><b class="ok">রাখো ব্যাগে</b> <b class="no">ফেলে দাও</b></div>`;
 scr.style.display='flex';scr.style.background='transparent';
 scr.querySelector('.no').onclick=close;
 scr.querySelector('.ok').onclick=()=>{taken.add(it.id);close();};}
let lx=null;addEventListener('pointerdown',e=>lx=e.clientX,true);addEventListener('pointerup',()=>lx=null);
addEventListener('pointermove',e=>{if(held&&lx!==null){held.ry+=(e.clientX-lx)*.02;lx=e.clientX;}});
/* ghost */
const gm=(()=>{const B=new Builder(),w=[225,235,245],g=[150,165,185],k=[10,0,0],r=[255,20,20];
 for(let i=0;i<6;i++){const a=.34-i*.035;B.box(-a,.25+i*.2,-a*.6,a,.45+i*.2,a*.6,i<2?g:w);}
 B.box(-.21,1.45,-.19,.21,1.9,.19,w);B.box(-.25,1.55,-.24,.25,1.98,-.1,k);
 for(const s of[-1,1]){B.box(s*.45-.07,1.15,-.06,s*.45+.07,1.32,.45,g);B.box(s*.09-.045,1.68,.19,s*.09+.045,1.75,.21,r);}
 B.box(-.08,1.49,.19,.08,1.63,.21,k);return B.mesh();})();
const baseUpdate=update,baseDraw=draw;
update=dt=>{if(paused)return;baseUpdate(dt);};
draw=()=>{baseDraw();const u=world.u,d=(m,X,a)=>{gl.uniformMatrix4fv(u.uM,false,X);gl.uniform1f(u.uAmb,a);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);};
 for(const b of blocks.values()){if(Math.hypot(b.bx*P+7.5-P1.x,b.bz*P+7.5-P1.z)>30)continue;for(const R of b.rooms)for(const it of R.items)if(!taken.has(it.id))d(mesh(it.kind),mat(it.x,it.y,it.z,0),b.dark?.3:1.15);}
 for(const g of ghosts)d(gm,mat(g.x,Math.sin(performance.now()/300)*.1,g.z,Math.atan2(P1.x-g.x,P1.z-g.z)),.8);
 if(held){const cp=1,r=.45;d(mesh(held.it.kind),mat(P1.x-Math.sin(P1.yaw)*cp*r,1.1+P1.y,P1.z-Math.cos(P1.yaw)*cp*r,held.ry,1.2),1.3);}};
btn('bHand','door',useDoor);btn('bJump','jump',()=>jump());btn('bTorch','torch',torch);btn('bUse','hand',grab);
btn('bMenu','gear',settings);btn('bCrouch','map',mapToggle);
addEventListener('keydown',e=>{if(e.code==='KeyG')grab();});
['tW','tF','tC'].forEach((n,i)=>{const t=gl.createTexture(),img=new Image();gl.useProgram(world.p);gl.uniform1i(world.u[n],i);
 img.onload=()=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));};
 img.src=TEX[['wall','floor','ceil'][i]];});
window.DBG={save,apply,get far(){return FAR}};
apply();
