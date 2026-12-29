'use strict';
const Snd={ctx:null,master:null,buf:{},loops:{},vol:.8,
 init(){if(this.ctx){this.ctx.resume();return;}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  this.ctx=new C();this.master=this.ctx.createGain();this.master.gain.value=this.vol;this.master.connect(this.ctx.destination);
  for(const n in SOUNDS){const a=b64bytes(SOUNDS[n]).buffer;this.ctx.decodeAudioData(a,b=>{this.buf[n]=b;},()=>{});}},
 set(v){this.vol=v;if(this.master)this.master.gain.value=v;},
 play(n,vol,pan,rate){const b=this.buf[n];if(!b)return;const c=this.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=rate||1;g.gain.value=vol===undefined?1:vol;s.connect(g);
  if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);p.connect(this.master);}else g.connect(this.master);s.start();},
 rand(prefix,count,vol){this.play(prefix+'_0'+(1+Math.floor(Math.random()*count)),vol,0,.95+Math.random()*.1);},
 /* one soft padded footfall: the same buffer every time, so no step is louder or sharper */
 step(vol){const c=this.ctx;if(!c)return;if(!this.foot){const sr=c.sampleRate,n=sr*.14|0,b=c.createBuffer(1,n,sr),a=b.getChannelData(0);let l=0,l2=0,seed=7;
   for(let i=0;i<n;i++){seed=(seed*16807)%2147483647;const x=seed/1073741824-1,t=i/sr,env=Math.min(1,t/.018)*Math.exp(-t/.032);l+=(x-l)*.06;l2+=(l-l2)*.06;a[i]=l2*env*3.2;}this.foot=b;}
  const s=c.createBufferSource(),g=c.createGain();s.buffer=this.foot;g.gain.value=vol;s.connect(g);g.connect(this.master);s.start();},
 loop(n,vol){let l=this.loops[n];if(!l){const b=this.buf[n];if(!b||vol<=0)return;const s=this.ctx.createBufferSource(),g=this.ctx.createGain();s.buffer=b;s.loop=true;g.gain.value=0;s.connect(g);g.connect(this.master);s.start();l=this.loops[n]={g};}
  l.g.gain.value+=(vol-l.g.gain.value)*.05;},
 pause(){if(this.ctx)this.ctx.suspend();},resume(){if(this.ctx)this.ctx.resume();}};
