'use strict';
/* শুধু পায়ের শব্দ আর আঘাতের শব্দ। কোনো অডিও ফাইল নেই, সব কোডে বানানো */
const SFX=(()=>{
let c=null,out=null,noise=null;
function open(){if(!c){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;c=new A();out=c.createGain();out.connect(c.destination);
  noise=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
 if(c.state==='suspended'&&!document.hidden)c.resume();}
addEventListener('pointerdown',open,true);addEventListener('keydown',open,true);
const ready=()=>{if(!c||c.state!=='running'||document.hidden)return false;out.gain.value=Math.max(0,Math.min(1,typeof save!=='undefined'&&save.vol!=null?save.vol:1));return true;};
/* একটা ছোট ধাক্কা: আওয়াজ (ফিল্টার করা) বা সুর */
function env(src,vol,dur,at,gen){const g=c.createGain(),t=c.currentTime+at;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);src.connect(g);g.connect(out);const o=gen||src;o.start(t);o.stop(t+dur);}
function hiss(type,freq,vol,dur,at=0){const s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=noise;f.type=type;f.frequency.value=freq*(.9+Math.random()*.2);s.connect(f);env(f,vol,dur,at,s);}
function tonal(type,f0,f1,vol,dur,at=0){const o=c.createOscillator(),t=c.currentTime+at;o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);env(o,vol,dur,at);}
/* পায়ের নিচে কী আছে: ব্লক, সুপার মার্কেটের টাইল, ঘরের ধরন, নইলে রাস্তা */
function surface(){if(P1.y>.1)return'wood';const x=P1.x,z=P1.z;if(x>18&&x<132&&z>-42&&z<87)return'tile';
 const bx=Math.floor(x/P),bz=Math.floor(z/P),u=x-bx*P-ROAD,v=z-bz*P-ROAD;if(u<0||v<0||u>=12||v>=12)return'road';
 const t=room(bx,bz,u/6|0,v/6|0).type;return t==='kitchen'||t==='bath'?'tile':t==='store'?'road':'wood';}
const STEP={
 tile:v=>{hiss('highpass',2500,v*.7,.04);tonal('triangle',900,500,v*.35,.05);},
 wood:v=>{tonal('sine',190,90,v,.09);hiss('lowpass',900,v*.6,.06);},
 road:v=>{hiss('bandpass',1100,v*.9,.11);hiss('lowpass',300,v*.7,.08,.02);}};
return{surface,
 step(v){if(ready())STEP[surface()](v*((window.CROUCH||0)>.2?.5:1));},
 /* ঘুষি: ভারী ভোঁতা "ধুপ" */
 punch(){if(!ready())return;tonal('sine',150,45,.9,.16);hiss('lowpass',700,.7,.09);},
 /* গুলি গায়ে লাগা: তীক্ষ্ণ "চটাস", তারপর ছোট ভেজা ধাক্কা */
 shot(){if(!ready())return;hiss('bandpass',3200,.8,.05,.03);tonal('square',420,80,.3,.08,.03);hiss('lowpass',450,.6,.12,.07);},
 /* গুলি দেয়ালে লাগা: ঠক আর হালকা টুং */
 wall(){if(!ready())return;hiss('highpass',4000,.5,.03,.05);tonal('triangle',2400,1300,.25,.12,.05);}};})();
Snd.step=SFX.step;
