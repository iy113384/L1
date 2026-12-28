'use strict';
const $=id=>document.getElementById(id), canvas=$('world'), ctx=canvas.getContext('2d',{alpha:false});
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), sin=Math.sin, cos=Math.cos;
const goal=3600, art=makeSprites(), keys=new Set(), fingers=new Map();
let w,h,sky,mode='menu',prev,record=0,seed=31337;
const rnd=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
const format=t=>[Math.floor(t/60),Math.floor(t%60)].map(v=>String(v).padStart(2,'0')).join(':')+'.'+String(Math.floor(t*1000)%1000).padStart(3,'0');
try{record=Number(localStorage.dustlineBest)||0}catch{}
function resize(){
  w=innerWidth; h=innerHeight;
  const d=Math.min(2,devicePixelRatio,Math.sqrt(2300000/(w*h)));
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);
  sky=makeSky(Math.round(canvas.width*1.12),Math.round(canvas.height*.52));draw();
}
// A repeatable 48 m x 32 m gravel tile, projected strip by strip.
function gravel(){
 const c=document.createElement('canvas');c.width=1536;c.height=1024;
 const g=c.getContext('2d'), im=g.createImageData(c.width,c.height);
 for(let j=0;j<1024;j++)for(let i=0;i<1536;i++){
  const x=Math.abs(i-768)/32, p=(j*1536+i)*4, y=j*Math.PI/512;
  const edge=x+sin(y*4)*.04+sin(y*11)*.03+rnd()*.09;
  const road=edge<6.15,track=x+sin(y*2)*.055;
  let k=(rnd()+rnd()-1)*(road?33:66)+5*sin(i*.07+sin(y*3))+4*cos(i*.14+sin(y*5));
  if(road){k+=17*Math.pow(x/6,5)-16*Math.exp(-((track%3-1.5)**2)*3)+5*sin(i*.013+y*2);if(edge>5.61&&edge<5.75&&rnd()>.12)k+=86;if(x<.075&&j%256<115)k+=71;}
  else k+=10*sin(.014*i+sin(y*4))+8*sin(.05*i+sin(y*3));
  const base=road?[110,99,85]:edge<6.8?[158,123,83]:[152,118,68];
  for(let a=0;a<3;a++)im.data[p+a]=base[a]+k;im.data[p+3]=255;
 }
 g.putImageData(im,0,0);
 for(let i=0;i<24000;i++){
  const x=rnd()*1536,y=rnd()*1024,s=Math.abs(x-768)>215?9:2;
  g.fillStyle=rnd()<.5?'#ffdc952d':'#24170740';g.fillRect(x,y,rnd()*s,rnd()*s);
 }
 return c;
}
const tile=gravel();
const bends=[[110,380,1],[430,710,-1],[720,910,.8],[980,1380,-1],[1400,1660,1],[1700,1880,-.86],[1930,2160,1],[2210,2610,-1],[2660,2870,1],[2870,3040,-1],[3090,3390,1]];
function curve(z){for(const [a,b,c] of bends)if(z>a&&z<b)return c*sin(Math.PI*(z-a)/(b-a));return 0}
const scenery=[];
function add(type,z,x,size,flip=false){scenery.push({type,z,x,size,flip})}
for(let z=1;z<goal+360;z+=2.3)for(const s of [-1,1]){
 add('bush',z,s*(6.65+rnd()*10),.26+rnd()*.76,rnd()<.5);
 if(rnd()<.48)add('pine',z,s*(16+rnd()*47),4+rnd()*12,rnd()<.5);
 if(rnd()<.12)add('rock',z,s*(9+rnd()*14),.6+rnd()*3);
 if(rnd()<.06)add('pine',z,s*(9+rnd()*9),4+rnd()*6);
}
for(let z=28;z<goal+320;z+=49)add('pole',z,-9,9);
for(let z=62;z<goal+300;z+=420){add('tower',z,23,15);add('crate',z-16,8.6,1.7);add('crate',z-12,9.5,1.2)}
for(const [a,b,c] of bends)for(let z=a+15;z<b;z+=27)add('sign',z,-Math.sign(c)*7,2.1,c<0);
for(const gate of [0,900,1800,2700,3600])for(const s of [-1,1])for(let i=0;i<5;i++)add('flag',gate+(gate?i*-10:18+i*10),s*6.6,4.3,s<0);
add('finish',goal,0,6);scenery.sort((a,b)=>a.z-b.z);
let z,x,v,steer,time,count,nitro,boost,hit,rivals,place,clock=0;
function reset(){
 z=x=v=steer=time=hit=0;count=3;nitro=1;boost=false;place=6;
 rivals=[[-3,11,31],[2.9,10,33],[-2.7,23,36],[2.7,23,38],[0,37,40]].map(([x,z,max],i)=>({x,z,max,lane:x,vel:0,type:i%2?'truck':'jeep',size:1.95}));
 if(record)$('record').textContent=format(record);
}
function clearKeys(){keys.clear();fingers.clear();document.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'))}
function setMode(m){mode=document.body.dataset.mode=m;clearKeys();prev=performance.now();audioUpdate();draw()}
function start(){audioStart();reset();setMode('run')}
function pause(){if(mode!=='run')return;$('title').textContent='比赛暂停';$('detail').textContent='';$('result').textContent='DUSTLINE / 落日峡谷';setMode('pause')}
function finish(){
 const best=!record||time<record;
 if(best){record=time;try{localStorage.dustlineBest=time}catch{}}
 $('title').textContent=place===1?'冠军冲线':'第 '+place+' 名';$('result').textContent=best?'新个人最佳':'落日峡谷 / 完赛';
 $('detail').textContent='本次用时  '+format(time)+'\n个人最佳  '+format(record);setMode('end');
}
const down=k=>keys.has(k)||[...fingers.values()].includes(k);
function step(dt){
 count-=dt;if(count>0)return;
 time+=dt;hit=Math.max(0,hit-dt);
 const turn=Number(down('right'))-Number(down('left')),off=Math.abs(x)>5.65;
 steer+=(turn-steer)*(1-Math.exp(-10*dt));
 boost=down('boost')&&nitro>.002&&!down('brake')&&(!off)&&v>6;
 nitro=clamp(nitro+dt*(boost?-.22:down('boost')?0:.043),0,1);
 const accel=down('brake')?-23:boost?17:down('gas')?11-v*.185:-3;
 v=clamp(v+dt*(accel-(off?v*.66:0)-(v>45&&!boost?9:0)),0,60);
 x=clamp(x+dt*(steer*Math.min(10,v*.53)-curve(z)*v*v*.0028),-8,8);
 z+=v*dt;
 for(const car of rivals){
  car.vel=Math.min(car.vel+dt*8.6,car.max-3*Math.abs(curve(car.z))+1.6*sin(car.z*.018));
  car.z+=dt*car.vel;car.x=car.lane+.78*sin(car.z*.018+car.max);
  if(Math.abs(car.z-z)<4.1&&Math.abs(car.x-x)<2.04&&hit<=0){
   if(car.z>=z){v=Math.min(v*.68,car.vel*.84);z=car.z-4.2}else car.z=z-4.2;
   x=clamp(car.x+(x<car.x?-2.18:2.18),-8,8);hit=.55;
  }
 }
 place=1+rivals.filter(c=>c.z>z).length;
 if(z>=goal)finish();
}
function renderRoad(cx,hy,f){
 // Integrate the next 320 metres of curvature in camera space.
 const road=new Float32Array(322);let slope=0;
 for(let n=1;n<322;n++){slope+=curve(z+n)*.0037;road[n]=road[n-1]+slope}
 const center=d=>cx+(road[d|0]+(road[(d|0)+1]-road[d|0])*(d%1)-x)*f/d;
 const eye=1.64*f;
 ctx.fillStyle='#97734a';ctx.fillRect(0,hy-1,w,h);
 for(let y=1;y<h-hy;y+=1){
  const d=Math.min(320,eye/y),mid=center(d),width=f*48/d;
  const source=1023-((z+d)*32%1024|0),thick=Math.min(source+1,Math.max(1,eye*32/(y*(y+1))));
  ctx.drawImage(tile,0,source+1-thick,1536,thick,mid-width/2,hy+y-1,width,1.5);
 }
 const mist=ctx.createLinearGradient(0,hy,0,hy+h*.09);mist.addColorStop(0,'#ffd699bf');mist.addColorStop(1,'#f5c58000');ctx.fillStyle=mist;ctx.fillRect(0,hy,w,h*.09);
 const visible=rivals.slice();
 for(const o of scenery){if(o.z<=z+1)continue;if(o.z>z+319)break;visible.push(o)}
 visible.sort((a,b)=>b.z-a.z);
 for(const o of visible){
  const d=o.z-z;if(d<=1||d>=319)continue;
  const k=f/d,px=center(d)+o.x*k,py=hy+eye/d,sh=o.size*k;
  if(o.type==='finish'){
   ctx.fillStyle='#161919';ctx.fillRect(px-7*k,py-sh,14*k,k*1.7);for(const s of [-1,1])ctx.fillRect(px+s*6.55*k,py-sh,.32*k,sh);
   ctx.fillStyle='#ffb526';ctx.textAlign='center';ctx.font='900 '+(1.45*k)+'px Arial';ctx.fillText('FINISH',px,py-sh+1.4*k);continue;
  }
  const img=art[o.type],sw=sh*img.width/img.height;
  if(px+sw*.6<0||px-sw*.6>w||sh<1.3)continue;
  ctx.globalAlpha=clamp(1-(d-20)/330,0,1);
  ctx.fillStyle='#22190965';ctx.beginPath();ctx.ellipse(px-sw*.19,py,sw*.68,Math.max(.45,sw*.075),0,0,Math.PI*2);ctx.fill();
  if(o.flip){ctx.save();ctx.translate(px,0);ctx.scale(-1,1);ctx.drawImage(img,-sw/2,py-sh,sw,sh);ctx.restore()}
  else ctx.drawImage(img,px-sw/2,py-sh,sw,sh);
 }
 ctx.globalAlpha=1;
}
function draw(){
 if(!sky)return;
 const menu=mode==='menu',f=Math.max(.65*h,w*.65)*(boost?.91:1),hy=Math.round(h*(menu?.52:.495)+(v?sin(clock*40)*v*.024:0));
 const cx=w*(menu&&w>h?.645:.5)-steer*w*.025;
 ctx.drawImage(sky,-w*(.06+.042*sin(z*.006)),0,w*1.12,hy+1);
 renderRoad(cx,hy,f);
 const glow=ctx.createRadialGradient(.74*w,.32*h,0,.74*w,.32*h,.51*h);glow.addColorStop(0,'#ffcb7244');glow.addColorStop(1,'#ff920000');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 if(!menu)cockpit(ctx,w,h,steer,v*3.6,clock);
 if(mode!=='run')return;
 $('count').textContent=count>0?Math.ceil(count):count>-.7?'GO!':'';
 $('timer').textContent=format(time);$('place').textContent=place;$('distance').textContent=Math.floor(z)+' M';
 document.querySelector('#progress b').style.width=z/goal*100+'%';document.querySelector('#nitro b').style.width=nitro*100+'%';
 const bend=curve(z+40);
 $('hint').textContent=count>0?'按住油门准备出发':hit?'碰撞！':Math.abs(x)>5.65?'驶回赛道':boost?'N₂O 加速':Math.abs(bend)>.55?(bend<0?'❮❮ 左弯':'右弯 ❯❯'):v<1?'按住油门加速':'';
}
let ac,engine,gain,sound=true;
function audioStart(){
 if(!sound||!window.AudioContext)return;
 if(!ac){ac=new AudioContext();gain=ac.createGain();gain.gain.value=0;engine=ac.createOscillator();engine.type='sawtooth';const filter=ac.createBiquadFilter();filter.frequency.value=240;engine.connect(filter).connect(gain).connect(ac.destination);engine.start()}
 ac.resume().catch(()=>{});
}
function audioUpdate(){if(!ac)return;gain.gain.setTargetAtTime(sound&&mode==='run'?.035+v*.0009:0,ac.currentTime,.04);engine.frequency.setTargetAtTime(38+v*1.25+(v%11)*3+sin(clock*28)*1.1,ac.currentTime,.04)}
$('sound').onclick=()=>{sound=!sound;$('sound').classList.toggle('silent',!sound);audioStart();audioUpdate()};
if(!document.fullscreenEnabled)$('full').style.display='none';
$('full').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})};
$('start').onclick=$('retry').onclick=start;$('resume').onclick=()=>setMode('run');$('home').onclick=()=>{reset();setMode('menu')};$('pause').onclick=pause;
const mapping={ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'boost'};
onkeydown=e=>{if(e.repeat)return;if(e.code==='Escape'||e.code==='KeyP'){if(mode==='pause')setMode('run');else pause()}else if(mode==='run'&&mapping[e.code]){e.preventDefault();keys.add(mapping[e.code])}else if(mode==='menu'&&e.code==='Enter'&&e.target===document.body)start()};
onkeyup=e=>keys.delete(mapping[e.code]);
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);fingers.set(e.pointerId,b.dataset.key);b.classList.add('pressed')};
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{fingers.delete(e.pointerId);if(!down(b.dataset.key))b.classList.remove('pressed')};
 b.oncontextmenu=e=>e.preventDefault();
}
onblur=pause;document.onvisibilitychange=()=>{if(document.hidden)pause()};
let delay;onresize=()=>{clearTimeout(delay);delay=setTimeout(resize,120)};
function frame(now){
 if(mode==='run'){
  let dt=clamp((now-prev)/1000,0,.12);clock+=dt;
  while(dt>0&&mode==='run'){const part=Math.min(dt,1/90);step(part);dt-=part}
  draw();audioUpdate();
 }
 prev=now;requestAnimationFrame(frame);
}
reset();resize();requestAnimationFrame(frame);
