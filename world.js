'use strict';
/* The city: a circle with 50 roads in each direction. Every block holds 4 rooms.
   Nothing is stored - each room is rebuilt from the seed, so walking back gives the same room. */
const S=.6, P=15, ROAD=3, H=3, HALF=25, RADIUS=HALF*P;
let SEED=1;
function rnd(...k){let h=SEED^0x9e3779b9;for(const v of k){h=Math.imul(h^(v|0),0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;}return (h>>>0)/4294967296;}
function rng(...k){let n=0;return()=>rnd(...k,n++);}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const blockExists=(bx,bz)=>true;
/* every crossing has one open road toward the centre, so no place is ever sealed off */
function towardCentre(a,b){if(!a&&!b)return null;let ax=rnd(1,a,b)<.5?0:1;if(!a)ax=1;if(!b)ax=0;return[ax,ax?-Math.sign(b):-Math.sign(a)];}
function opens(k,l,axis){const f=towardCentre(k,l);if(f&&f[0]===axis&&f[1]>0)return true;
 const g=towardCentre(k+(axis===0),l+(axis===1));if(g&&g[0]===axis&&g[1]<0)return true;
 return rnd(2,k,l,axis)<.38;}
const TYPES=['bed','living','kitchen','bath','study','store'];
const TYPE_BN={bed:'শোবার ঘর',living:'বসার ঘর',kitchen:'রান্নাঘর',bath:'বাথরুম',study:'পড়ার ঘর',store:'স্টোর রুম'};
const LAYOUT={
 bed:['Bed_King|Bed_Single|Bed_Bunk','NightStand_1|NightStand_2|NightStand_3','Drawer_1|Drawer_4|Drawer_5','Light_Floor1|Houseplant_8','Chair_1|Stool'],
 living:['Couch_L|Couch_Large1|Couch_Medium1|Couch_Medium2','Fireplace|Drawer_2','Table_RoundSmall|Table_RoundSmall2|Table_RoundLarge','Couch_Small1|Couch_Small2','Houseplant_6|Houseplant_7|Houseplant_1|Light_Stand1'],
 kitchen:['Kitchen_Fridge','Kitchen_Oven_Large','Kitchen_Sink','Table_RoundSmall','Chair_1|Chair_4','Chair_4|Stool','Trashcan_Small1|Trashcan_Small2|Trashcan_Cylindric','Drawer_1'],
 bath:['Bathroom_Bathtub','Bathroom_Toilet','Bathroom_Sink','Bathroom_WashingMachine','Trashcan_Small1|Trashcan_Small2'],
 study:['Shelf_Large','Drawer_3|Drawer_2','Table_RoundSmall2','Chair_1|Chair_4','Light_Floor3|Houseplant_4','Couch_Small2'],
 store:['Shelf_Large','Trashcan_Large|Trashcan_Green','Drawer_4','Stool','Column_Round1','Trashcan_Large|Trashcan_Cylindric']};
const SEARCHABLE=n=>/Drawer|NightStand|Fridge|Washing|Shelf_Large|Trashcan/.test(n);
const HIDE=n=>/Bed_|Couch_L|Couch_Large|Couch_Medium/.test(n);
const KNOCK=n=>/Trashcan|Stool|Chair|Houseplant/.test(n);
const FURN_BN=n=>/Bed_/.test(n)?'বিছানা':/Couch/.test(n)?'সোফা':/Table/.test(n)?'টেবিল':/Drawer/.test(n)?'ড্রয়ার':/NightStand/.test(n)?'সাইড টেবিল':/Fridge/.test(n)?'ফ্রিজ':/Oven/.test(n)?'চুলা':/Kitchen_Sink/.test(n)?'রান্নার বেসিন':/Bathroom_Sink/.test(n)?'বেসিন':/Toilet$/.test(n)?'টয়লেট':/Washing/.test(n)?'ওয়াশিং মেশিন':/Bathtub/.test(n)?'বাথটাব':/Shelf/.test(n)?'তাক':/Fireplace/.test(n)?'ফায়ারপ্লেস':/Chair/.test(n)?'চেয়ার':/Trashcan/.test(n)?'ডাস্টবিন':/Houseplant/.test(n)?'গাছ':/Stool/.test(n)?'টুল':null;
/* loose things: name, colour, optional model from the house pack */
const ITEMS={key:['চাবি',[235,190,50]],battery:['ব্যাটারি',[60,190,90]],book:['বই',[150,50,60]],cup:['কাপ',[235,235,240]],medicine:['ওষুধ',[220,60,60]],candle:['মোমবাতি',[240,225,180]],coin:['মুদ্রা',[255,205,40]],photo:['ছবি',[120,170,220]],doll:['পুতুল',[220,120,170]],bottle:['বোতল',[60,150,170]],clock:['ঘড়ি',[180,140,90]],phone:['ফোন',[50,60,80]],ring:['আংটি',[255,225,120]],apple:['আপেল',[200,35,30]],fuse:['ফিউজ',[240,140,30]],mask:['মুখোশ',[230,230,215]],
 plate:['থালা',[220,220,215],'Plate_2'],paper:['টিস্যু রোল',[240,240,240],'Bathroom_ToiletPaper'],plant:['ছোট গাছ',[60,140,60],'Houseplant_2'],lamp:['টেবিল বাতি',[230,200,120],'Light_Desk']};
const KINDS=Object.keys(ITEMS);
const ROOM_ITEMS={bed:['photo','doll','clock','phone','ring','candle','key','lamp','battery','mask'],living:['book','coin','cup','candle','phone','photo','battery','plant','clock'],kitchen:['cup','apple','bottle','plate','candle','apple','fuse'],bath:['medicine','paper','bottle','ring','medicine'],study:['book','key','clock','photo','lamp','coin','battery'],store:['fuse','battery','key','mask','doll','candle','medicine']};
const _rooms=new Map();
function room(bx,bz,i,j){const key=bx+','+bz+','+i+','+j;let R=_rooms.get(key);if(R)return R;
 const r=rng(10,bx,bz,i,j);const x=bx*P+ROAD+i*6,z=bz*P+ROAD+j*6;
 const type=pick(r,TYPES);
 const side=r()<.5?(i?'E':'W'):(j?'S':'N');
 const locked=rnd(11,bx,bz,i,j)<.08&&Math.hypot(bx,bz)>1.5;
 const hinge=side==='N'?[x+2.45,z+.05]:side==='S'?[x+3.55,z+5.95]:side==='W'?[x+.05,z+3.55]:[x+5.95,z+2.45];
 const door={x:side==='W'?x+.05:side==='E'?x+5.95:x+3,z:side==='N'?z+.05:side==='S'?z+5.95:z+3,side,hinge,ry:{N:0,S:Math.PI,W:Math.PI/2,E:-Math.PI/2}[side],model:'Door_'+pick(r,[1,3,4,'Y','Y','Y','Y'])};
 const furn=[];
 /* keep the way in clear */
 const used=[side==='N'?[x+2.1,z,x+3.9,z+1.9]:side==='S'?[x+2.1,z+4.1,x+3.9,z+6]:side==='W'?[x,z+2.1,x+1.9,z+3.9]:[x+4.1,z+2.1,x+6,z+3.9]];
 const free=b=>!used.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1]);
 for(const opt of LAYOUT[type]){const name=pick(r,opt.split('|'));const s=model(name).s;
  for(let t=0;t<14;t++){const wall=Math.floor(r()*4),ry=[0,Math.PI/2,Math.PI,-Math.PI/2][wall];
   const w=s[0]*S,d=s[2]*S,ex=wall%2?d:w,ez=wall%2?w:d;if(ex>5.6||ez>5.6)continue;
   const u=r(),g=.14;let cx,cz;
   if(wall===0){cx=x+g+ex/2+u*(6-2*g-ex);cz=z+g+ez/2;}else if(wall===2){cx=x+g+ex/2+u*(6-2*g-ex);cz=z+6-g-ez/2;}
   else if(wall===1){cx=x+g+ex/2;cz=z+g+ez/2+u*(6-2*g-ez);}else{cx=x+6-g-ex/2;cz=z+g+ez/2+u*(6-2*g-ez);}
   const b=[cx-ex/2,cz-ez/2,cx+ex/2,cz+ez/2];if(!free(b))continue;
   used.push(b);furn.push({name,x:cx,z:cz,ry,box:b,h:s[1]*S,id:key+':f'+furn.length});break;}}
 const items=[];const n=2+Math.floor(r()*3);
 for(let k=0;k<n;k++){const kind=pick(r,ROOM_ITEMS[type]);const tops=furn.filter(f=>/Table_|Drawer|NightStand|Washing/.test(f.name)&&f.h<1.3&&!items.some(q=>q.x===f.x&&q.z===f.z));
  if(tops.length&&r()<.65){const f=pick(r,tops);items.push({id:key+':i'+k,kind,x:f.x,y:f.h,z:f.z});}
  else for(let t=0;t<12;t++){const px=x+.6+r()*4.8,pz=z+.6+r()*4.8;if(!furn.some(f=>px>f.box[0]-.15&&px<f.box[2]+.15&&pz>f.box[1]-.15&&pz<f.box[3]+.15)){items.push({id:key+':i'+k,kind,x:px,y:0,z:pz});break;}}}
 R={key,bx,bz,i,j,x,z,type,door,locked,furn,items};_rooms.set(key,R);if(_rooms.size>1500)_rooms.delete(_rooms.keys().next().value);return R;}
/* dark fear zones, each with its own way of getting the lights back */
function darkBlock(bx,bz){return Math.max(Math.abs(bx),Math.abs(bz))>1&&rnd(20,bx,bz)<.13;}
function darkDevice(bx,bz){const t=Math.floor(rnd(21,bx,bz)*3); /* 0 switch, 1 generator, 2 candle stand */
 return{type:t,x:bx*P+.3,z:bz*P+5,need:t===0?1:3};}
/* walls of one block as boxes [x0,z0,x1,z1,height] */
function blockWalls(bx,bz){const w=[],x=bx*P,z=bz*P,T=.1;
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){const R=room(bx,bz,i,j),a=R.x,b=R.z;
  for(const side of 'NSWE'){const hor=side==='N'||side==='S';const c=side==='N'?b:side==='S'?b+5.9:side==='W'?a:a+5.9;const s=hor?a:b;
   const seg=(u,v)=>w.push(hor?[u,c,v,c+T,H]:[c,u,c+T,v,H]);
   if(R.door.side===side){seg(s,s+2.45);seg(s+3.55,s+6);}else seg(s,s+6);}}
 return w;}
function blockBarriers(bx,bz){const w=[],x=bx*P,z=bz*P;
 const add=(k,l,axis)=>{if(opens(k,l,axis))return;w.push(axis?[k*P,l*P+8.8,k*P+ROAD,l*P+9.2,H]:[k*P+8.8,l*P,k*P+9.2,l*P+ROAD,H]);};
 add(bx,bz,1);add(bx,bz,0);
 if(!blockExists(bx+1,bz))add(bx+1,bz,1);
 if(!blockExists(bx,bz+1))add(bx,bz+1,0);
 return w;}
const WALLCOL=[[206,190,162],[168,188,190],[190,170,176],[178,190,160],[200,182,150],[170,174,196]];
function buildBlock(bx,bz){const B=new Builder(),x=bx*P,z=bz*P;
 const walls=blockWalls(bx,bz),bars=blockBarriers(bx,bz),solids=walls.concat(bars);
 const floor=(x0,z0,x1,z1,col,y)=>B.quad([x0,y||0,z0],[x1,y||0,z0],[x1,y||0,z1],[x0,y||0,z1],col);
 const road=(x0,z0,x1,z1)=>{for(let a=x0;a<x1-.01;a+=1.5)for(let b=z0;b<z1-.01;b+=1.5){const k=(Math.round(a/1.5)+Math.round(b/1.5))&1;floor(a,b,a+1.5,b+1.5,k?[118,112,106]:[100,96,92]);}
  B.quad([x0,H,z0],[x0,H,z1],[x1,H,z1],[x1,H,z0],[128,122,116]);};
 road(x,z,x+ROAD,z+P);road(x+ROAD,z,x+P,z+ROAD);
 if(!blockExists(bx+1,bz))road(x+P,z,x+P+ROAD,z+P);
 if(!blockExists(bx,bz+1))road(x,z+P,x+P+ROAD,z+P+ROAD);
 for(const l of [z+6,z+12])B.box(x+1.25,H-.07,l-.35,x+1.75,H-.01,l+.35,[255,250,215]);
 for(const l of [x+6,x+12])B.box(l-.35,H-.07,z+1.25,l+.35,H-.01,z+1.75,[255,250,215]);
 const rooms=[];
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){const R=room(bx,bz,i,j),a=R.x,b=R.z;rooms.push(R);
  const fr=rng(30,bx,bz,i,j);pick(fr,WALLCOL);const wc=[255,0,255];
  if(R.type==='bath'||R.type==='kitchen'){for(let u=0;u<6;u++)for(let v=0;v<6;v++)floor(a+u,b+v,a+u+1,b+v+1,(u+v)&1?[150,160,168]:[196,202,206]);}
  else floor(a,b,a+6,b+6,[0,255,255]);
  B.quad([a,H,b],[a,H,b+6],[a+6,H,b+6],[a+6,H,b],[255,255,0]);
  for(const w of walls)if(w[0]>=a-.11&&w[2]<=a+6.11&&w[1]>=b-.11&&w[3]<=b+6.11)B.box(w[0],0,w[1],w[2],H,w[3],wc);
  const d=R.door,hor=d.side==='N'||d.side==='S';B.box(d.x-(hor?.55:.05),2.5,d.z-(hor?.05:.55),d.x+(hor?.55:.05),H,d.z+(hor?.05:.55),wc);
  for(const f of R.furn){}
  const lamp=pick(fr,['Light_Chandelier','Light_Ceiling1','Light_Ceiling2','Light_Cube','Light_Ceiling3','Light_Icosahedron','Light_Cube2']);
  B.model(lamp,a+3,H-model(lamp).s[1]*.5,b+3,0,.5);
  if(fr()<.6&&R.type!=='bath')B.model(pick(fr,['Carpet_1','Carpet_Round']),a+3,.012,b+3,fr()<.5?0:Math.PI/2,S);
  for(const side of 'NSWE'){if(side===d.side||fr()>.35)continue;const nm=pick(fr,['Window_Large2','Window_Round3','Window_Small2','Bathroom_Towel']);
   const pos=side==='N'?[a+3,b+.16,0]:side==='S'?[a+3,b+5.84,Math.PI]:side==='W'?[a+.16,b+3,Math.PI/2]:[a+5.84,b+3,-Math.PI/2];
   B.model(nm,pos[0],1.35,pos[1],pos[2],.5);}
 }
 for(const w of bars){B.box(w[0],0,w[1],w[2],H,w[3],[136,72,56]);}
 const dark=darkBlock(bx,bz);
 if(dark){const d=darkDevice(bx,bz);
  if(d.type===0)B.box(x+.01,1.05,d.z-.2,x+.14,1.55,d.z+.2,[250,235,60]);
  else{const h=d.type===1?.8:.9;B.box(x+.02,0,d.z-.4,x+.5,h,d.z+.4,d.type===1?[70,200,110]:[170,120,80]);solids.push([x+.02,d.z-.4,x+.5,d.z+.4,h]);
   for(let k=0;k<3;k++)B.box(x+.2,h,d.z-.3+k*.25,x+.3,h+.25,d.z-.2+k*.25,[235,232,215]);}}
 return{bx,bz,mesh:B.mesh(),solids,rooms,dark};}
function buildRim(){const B=new Builder(),n=360,r=RADIUS-1.5;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2;
 const ax=Math.cos(a)*r,az=Math.sin(a)*r,bx=Math.cos(b)*r,bz=Math.sin(b)*r;
 B.quad([ax,0,az],[bx,0,bz],[bx,H+1,bz],[ax,H+1,az],i&1?[100,78,100]:[76,60,82]);}return B.mesh();}
function buildGround(){const B=new Builder(),r=RADIUS;B.quad([-r,-.04,-r],[r,-.04,-r],[r,-.04,r],[-r,-.04,r],[70,70,66]);return B.mesh();}
function itemMesh(kind){const it=ITEMS[kind],B=new Builder(),c=it[1];
 if(it[2]){B.model(it[2],0,0,0,0,S*(kind==='plate'?1.3:1.1));return B.mesh();}
 const b=(x,y,z,w,h,d,col)=>B.box(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,col||c);
 if(kind==='key'){b(-.08,0,0,.12,.03,.12);b(.06,0,0,.18,.03,.03);b(.12,0,.035,.03,.03,.05);}
 else if(kind==='battery'){b(0,0,0,.1,.2,.1);b(0,.2,0,.04,.035,.04,[210,210,210]);}
 else if(kind==='book'){b(0,0,0,.26,.07,.2);b(.012,.014,0,.25,.042,.205,[240,235,210]);}
 else if(kind==='cup'){b(0,0,0,.11,.13,.11);b(.08,.03,0,.04,.07,.02);}
 else if(kind==='medicine'){b(0,0,0,.2,.13,.12,[240,240,240]);b(0,.13,0,.11,.01,.035);b(0,.13,0,.035,.012,.1);}
 else if(kind==='candle'){b(0,0,0,.07,.2,.07);b(0,.21,0,.03,.06,.03,[255,160,30]);}
 else if(kind==='coin'){b(0,0,0,.13,.025,.13);b(0,.025,0,.07,.008,.07,[200,150,20]);}
 else if(kind==='photo'){b(0,0,0,.2,.26,.03,[110,80,50]);b(0,.03,.018,.15,.2,.005);}
 else if(kind==='doll'){b(0,0,0,.13,.18,.09);b(0,.18,0,.13,.12,.11,[240,200,170]);b(-.03,.23,.058,.022,.022,.006,[20,20,20]);b(.03,.23,.058,.022,.022,.006,[20,20,20]);}
 else if(kind==='bottle'){b(0,0,0,.1,.22,.1);b(0,.22,0,.045,.09,.045);}
 else if(kind==='clock'){b(0,0,0,.22,.22,.08);b(0,.03,.043,.16,.16,.006,[245,245,235]);b(0,.11,.048,.014,.06,.006,[20,20,20]);}
 else if(kind==='phone'){b(0,0,0,.09,.02,.17);b(0,.02,0,.07,.004,.13,[90,170,230]);}
 else if(kind==='ring'){b(-.05,0,0,.03,.03,.12);b(.05,0,0,.03,.03,.12);b(0,0,.05,.12,.03,.03);b(0,0,-.05,.12,.03,.03);b(0,.03,-.05,.04,.04,.04,[120,220,255]);}
 else if(kind==='apple'){b(0,0,0,.12,.11,.12);b(0,.11,0,.015,.04,.015,[90,60,30]);}
 else if(kind==='fuse'){b(0,0,0,.2,.07,.07);b(-.1,0,0,.04,.08,.08,[190,190,190]);b(.1,0,0,.04,.08,.08,[190,190,190]);}
 else{b(0,0,0,.2,.26,.04);b(-.05,.15,.022,.045,.035,.006,[15,15,15]);b(.05,.15,.022,.045,.035,.006,[15,15,15]);b(0,.06,.022,.07,.02,.006,[120,20,20]);}
 return B.mesh();}
