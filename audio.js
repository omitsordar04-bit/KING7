'use strict';
const Snd={ctx:null,master:null,buf:{},loops:{},vol:.8,
 init(){if(this.ctx){this.ctx.resume();return;}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  this.ctx=new C();this.master=this.ctx.createGain();this.master.gain.value=this.vol;this.master.connect(this.ctx.destination);
  for(const n in SOUNDS){const a=b64bytes(SOUNDS[n]).buffer;this.ctx.decodeAudioData(a,b=>{this.buf[n]=b;},()=>{});}},
 set(v){this.vol=v;if(this.master)this.master.gain.value=v;},
 play(n,vol,pan,rate){const b=this.buf[n];if(!b)return;const c=this.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=rate||1;g.gain.value=vol===undefined?1:vol;s.connect(g);
  if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);p.connect(this.master);}else g.connect(this.master);s.start();},
 rand(prefix,count,vol){this.play(prefix+'_0'+(1+Math.floor(Math.random()*count)),vol,0,.95+Math.random()*.1);},
 loop(n,vol){let l=this.loops[n];if(!l){const b=this.buf[n];if(!b||vol<=0)return;const s=this.ctx.createBufferSource(),g=this.ctx.createGain();s.buffer=b;s.loop=true;g.gain.value=0;s.connect(g);g.connect(this.master);s.start();l=this.loops[n]={g};}
  l.g.gain.value+=(vol-l.g.gain.value)*.05;},
 pause(){if(this.ctx)this.ctx.suspend();},resume(){if(this.ctx)this.ctx.resume();}};
