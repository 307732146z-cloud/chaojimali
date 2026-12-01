(function(root){
'use strict';
const floor=446;
const stages=[
 {code:'1–1',name:'晴空草原',type:'grass',length:2800,gaps:[[900,1020],[1680,1800]],sky:'#83cddd',hill:'#76bda1',far:'#a0d8b3',dirt:'#b7724d',grass:'#53a96b'},
 {code:'1–2',name:'地下管道',type:'underground',length:3040,gaps:[[860,980],[1660,1800],[2430,2560]],sky:'#101b39',hill:'#263a5c',far:'#1e2c49',dirt:'#315a80',grass:'#60a2b3'},
 {code:'1–3',name:'树顶云桥',type:'treetop',length:3200,gaps:[[760,900],[1430,1570],[2140,2280],[2710,2850]],sky:'#9cdded',hill:'#5da889',far:'#89c9a4',dirt:'#95613f',grass:'#57a66d'},
 {code:'1–4',name:'熔岩城堡',type:'castle',length:3360,gaps:[[850,980],[1570,1710],[2320,2460]],sky:'#1c1930',hill:'#49314b',far:'#30243d',dirt:'#686473',grass:'#a19aa1'},
 {code:'2–1',name:'黄昏远野',type:'grass',length:3520,gaps:[[800,930],[1510,1650],[2250,2390],[2920,3060]],sky:'#eeb59d',hill:'#a6809c',far:'#c99ca4',dirt:'#9e665a',grass:'#e1a353'},
 {code:'2–2',name:'珊瑚海底',type:'water',length:3100,gaps:[],sky:'#165b8b',hill:'#236f9e',far:'#1d638e',dirt:'#d6b58b',grass:'#ead9a5'},
 {code:'2–3',name:'长桥飞鱼',type:'bridge',length:3520,gaps:[[780,910],[1430,1570],[2160,2300],[2860,3000]],sky:'#7bc6de',hill:'#4c95ad',far:'#66aec2',dirt:'#a77a51',grass:'#e5c18a'},
 {code:'2–4',name:'最终要塞',type:'castle',length:3760,gaps:[[820,960],[1580,1720],[2340,2480],[2940,3080]],sky:'#141c35',hill:'#383653',far:'#272a46',dirt:'#51596e',grass:'#939db3'}
];
function level(n){
 const theme=stages[n];if(!theme)throw Error('Unknown stage');const{length,gaps,type}=theme;const solids=[];let cursor=0;
 for(const[a,b]of gaps){solids.push({x:cursor,y:floor,w:a-cursor,h:140,kind:'ground'});cursor=b}solids.push({x:cursor,y:floor,w:length-cursor,h:140,kind:'ground'});
 const platformData=type==='underground'?[[350,330,160],[1120,330,160],[1950,320,160],[2650,335,160]]:type==='castle'?[[360,335,128],[1130,335,128],[1900,335,128],[2640,335,128]]:[[360,340,160],[660,285,120],[1120,345,170],[1480,290,120],[1930,345,180],[2420,330,140],[3140,340,150]];
 if(type!=='water')for(const[x,y,w]of platformData)if(x<length-240&&!gaps.some(([a,b])=>x+w>a-110&&x<b+40))solids.push({x,y,w,h:24,kind:'brick'});
 if(type==='water'){for(const[x,h]of[[440,75],[880,115],[1340,85],[1840,140],[2360,105]])solids.push({x,y:floor-h,w:55,h,kind:'reef'});solids.push({x:0,y:0,w:length,h:24,kind:'ceiling'})}
 else{
  for(const x of[200,1340,2660])if(x<length-300&&!gaps.some(([a,b])=>x+140>a&&x-90<b)&&!solids.some(s=>s.kind==='brick'&&x+60>s.x&&x<s.x+s.w+70))solids.push({x,y:floor-52,w:48,h:52,kind:'pipe'});
  for(const[x,content]of[[285,'mushroom'],[600,'coin'],[1870,'coin']])if(!gaps.some(([a,b])=>x+32>a-90&&x<b+80))solids.push({x,y:316,w:32,h:32,kind:'question',content,used:false,bump:0});
 }
 if(type==='underground')solids.push({x:0,y:0,w:length-120,h:48,kind:'ceiling'});
 if(type==='treetop')for(const[a,b]of gaps)solids.push({x:(a+b)/2-30,y:390,w:60,h:16,kind:'moving',baseY:390,phase:a*.01});
 const coins=[];for(const s of solids)if(s.kind==='brick')for(let x=s.x+22;x<s.x+s.w;x+=35)coins.push({x,y:s.y-37,r:9,taken:false});
 for(let x=220;x<length-180;x+=180)if(!gaps.some(([a,b])=>x>a-25&&x<b+25))coins.push({x,y:type==='water'?235+Math.sin(x*.01)*90:402,r:9,taken:false});
 const enemies=[];
 for(const s of solids.filter(s=>s.kind==='brick')){if(s.w<140)continue;enemies.push({x:s.x+40,y:s.y-28,w:30,h:28,vx:-48,min:s.x,max:s.x+s.w-30,dead:false})}
 const ground=solids.filter(s=>s.kind==='ground'&&s.w>300&&s.x>1000);const safeEnemy=ground.find(s=>s.w>450)||ground[0];
 if(safeEnemy&&type!=='water'){const x=safeEnemy.x+Math.min(170,safeEnemy.w-160);if(!solids.some(s=>s.kind==='pipe'&&Math.abs(s.x-x)<160))enemies.push({x,y:floor-28,w:30,h:28,vx:-50,min:x-35,max:x+35,dead:false})}
 if(type==='water')for(let i=0;i<7;i++)enemies.push({x:600+i*320,y:170+i%3*65,baseY:170+i%3*65,w:34,h:26,vx:-45,min:520+i*320,max:740+i*320,fish:true,dead:false});
 if(type==='bridge')for(let i=0;i<3;i++)enemies.push({x:1000+i*740,y:floor-28,baseY:floor-28,w:30,h:26,vx:-40,min:950+i*740,max:1060+i*740,fly:true,dead:false});
 const boss=type==='castle'?{x:length-380,y:floor-50,w:52,h:50,vx:-30,min:length-460,max:length-300,boss:true,dead:false}:null;if(boss)enemies.push(boss);
 let cp=solids.filter(s=>s.kind==='ground'&&s.w>140).sort((a,b)=>Math.abs(a.x+a.w/2-length*.5)-Math.abs(b.x+b.w/2-length*.5))[0];let checkpointX=Math.max(cp.x+32,Math.min(cp.x+cp.w-100,Math.round(length*.5)));
 if(solids.some(s=>s.kind==='pipe'&&Math.abs(s.x-checkpointX)<110))checkpointX+=120;
 return{length,solids,coins,enemies,items:[],gaps,water:type==='water',castle:type==='castle',clock:0,projectiles:[],checkpoint:{x:checkpointX,y:floor-38},flag:length-130,theme};
}
function hit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
class Game{
 constructor(){this.viewWidth=420;this.newRun();this.state='ready'}
 newRun(){this.total=0;this.elapsed=0;this.score=0;this.deaths=0;this.lives=3;this.bonusUsed=false;this.bonusUnlocked=false;this.big=false;this.load(0)}
 load(n){this.n=n;this.level=level(n);this.time=180;this.check=false;this.spawn={x:70,y:floor-38};this.player={x:70,y:floor-38,w:28,h:38,vx:0,vy:0,ground:false,inv:0};this.lastSafe={x:70,y:floor-38};this.deathSpot=null;this.camera=0;this.jumpBuffer=0;this.coyote=0;this.lastJump=false;this.clearTimer=0;this.swimCooldown=0;this.state='playing';if(this.big)this.resizePlayer(true)}
 event(name){if(this.onEvent)this.onEvent(name)}
 resizePlayer(big){const p=this.player,bottom=p.y+p.h;this.big=big;p.h=big?54:38;p.y=bottom-p.h}
 coin(){this.total++;this.score+=100;if(this.total%100===0){this.lives++;this.event('extraLife')}this.event('coin')}
 safeAtDeath(){const p=this.player;if(p.y<floor){const supports=this.level.solids.filter(s=>!s.broken&&p.x>=s.x&&p.x+p.w<=s.x+s.w&&s.y>=p.y+p.h-14).sort((a,b)=>a.y-b.y);if(supports.length)return{x:p.x,y:supports[0].y-38}}return{x:this.lastSafe.x,y:(this.lastSafe.bottom??this.lastSafe.y+38)-38}}
 die(){if(this.state!=='playing')return false;this.deathSpot=this.safeAtDeath();this.deaths++;this.lives=Math.max(0,this.lives-1);this.state='dead';this.event('dead');return true}
 hurt(){if(this.player.inv>0)return;if(this.big){this.resizePlayer(false);this.player.inv=2;this.event('hurt')}else this.die()}
 respawn(at,inv){this.big=false;Object.assign(this.player,{x:at.x,y:at.y,w:28,h:38,vx:0,vy:0,inv,ground:false});this.jumpBuffer=0;this.coyote=0;this.lastJump=false;this.state='playing';this.updateCamera();this.event('revive')}
 continueLife(){if(this.state!=='dead'||this.lives<=0)return false;this.time=180;this.respawn(this.spawn,2);return true}
 unlockBonus(){if(this.state!=='dead'||this.lives!==0||this.bonusUsed)return false;this.bonusUnlocked=true;return true}
 claimBonus(){if(this.state!=='dead'||this.lives!==0||this.bonusUsed||!this.bonusUnlocked)return false;this.bonusUsed=true;this.bonusUnlocked=false;this.lives=1;this.time=Math.max(this.time,60);this.respawn(this.deathSpot||this.lastSafe,3);return true}
 updateCamera(){this.camera=Math.max(0,Math.min(Math.max(0,this.level.length-this.viewWidth),this.player.x-this.viewWidth*.28))}
 snapshot(){const data={version:3};for(const k of['elapsed','total','score','deaths','lives','bonusUsed','bonusUnlocked','big','n','level','time','check','spawn','player','lastSafe','deathSpot','state','clearTimer'])data[k]=this[k];return JSON.parse(JSON.stringify(data))}
 restore(data){if(!data||data.version!==3||!Number.isInteger(data.n)||data.n<0||data.n>=stages.length||!['playing','paused','dead','clearing','won'].includes(data.state)||!data.player||!data.level||!Array.isArray(data.level.solids)||!Number.isFinite(data.player.x)||!Number.isFinite(data.player.y)||!Number.isFinite(data.lives)||!data.spawn||!data.lastSafe)return false;for(const k of['elapsed','total','score','deaths','lives','bonusUsed','bonusUnlocked','big','n','level','time','check','spawn','player','lastSafe','deathSpot','state','clearTimer'])this[k]=data[k];this.jumpBuffer=0;this.lastJump=false;this.coyote=0;this.updateCamera();return true}
 step(dt,input={}){
  dt=Math.min(dt,1/30);
  if(this.state==='playing'||this.state==='clearing')this.elapsed+=dt;
  if(this.state==='clearing'){this.clearTimer+=dt;this.player.x=Math.min(this.level.flag+100,this.player.x+80*dt);this.updateCamera();if(this.clearTimer>1.7){this.score+=Math.ceil(this.time)*10;this.state='won';this.event('won')}return}
  if(this.state!=='playing')return;
  const p=this.player,l=this.level;this.time-=dt;l.clock+=dt;this.swimCooldown=Math.max(0,(this.swimCooldown||0)-dt);
  for(const s of l.solids)if(s.kind==='moving'){const old=s.y;s.y=s.baseY+Math.sin(l.clock*1.5+s.phase)*14;if(p.ground&&p.x+p.w>s.x&&p.x<s.x+s.w&&Math.abs(p.y+p.h-old)<2)p.y+=s.y-old}
  if(this.time<=0){this.time=0;this.die();return}
  p.inv=Math.max(0,p.inv-dt);
  if(input.jump&&!this.lastJump)this.jumpBuffer=.14;
  if(!input.jump&&this.lastJump&&p.vy<-300)p.vy=-300;
  this.lastJump=!!input.jump;this.jumpBuffer-=dt;this.coyote=p.ground?.11:this.coyote-dt;
  if(!l.water&&this.jumpBuffer>0&&this.coyote>0){p.vy=-635;p.ground=false;this.jumpBuffer=0;this.coyote=0;this.event('jump')}
  if(l.water&&(input.jump||input.swim)&&this.swimCooldown<=0){p.vy=-220;this.swimCooldown=.25;this.event('swim')}
  const axis=Number.isFinite(input.axis)?Math.max(-1,Math.min(1,input.axis)):((input.right?1:0)-(input.left?1:0));
  p.vx=axis*(l.water?(input.run?205:165):(input.run?340:270));
  p.x=Math.max(0,Math.min(l.length-p.w,p.x+p.vx*dt));
  for(const s of l.solids)if(!s.broken&&hit(p,s)&&p.vx!==0)p.x=p.vx>0?s.x-p.w:s.x+s.w;
  const oldBottom=p.y+p.h;p.vy+=(l.water?400:1770)*dt;if(l.water)p.vy=Math.min(p.vy,150);p.y+=p.vy*dt;p.ground=false;
  for(const s of l.solids){s.bump=Math.max(0,(s.bump||0)-dt);if(s.broken||!hit(p,s))continue;
   if(p.vy>=0&&oldBottom<=s.y+3){p.y=s.y-p.h;p.ground=true;p.vy=0}
   else if(p.vy<0){p.y=s.y+s.h;p.vy=0;if(s.kind==='question'&&!s.used){s.used=true;s.bump=.2;if(s.content==='coin')this.coin();else{l.items.push({x:s.x+3,y:s.y-27,w:26,h:26,vx:65,vy:0});this.event('block')}}else if(s.kind==='brick'&&this.big){s.broken=true;this.score+=50;this.event('break')}}
  }
  for(const c of l.coins)if(!c.taken&&p.x+p.w>c.x-10&&p.x<c.x+10&&p.y+p.h>c.y-10&&p.y<c.y+10){c.taken=true;this.coin()}
  for(const item of l.items){if(item.taken)continue;item.x+=item.vx*dt;for(const s of l.solids)if(!s.broken&&hit(item,s)){item.x=item.vx>0?s.x-item.w:s.x+s.w;item.vx*=-1}const old=item.y+item.h;item.vy+=1770*dt;item.y+=item.vy*dt;for(const s of l.solids)if(!s.broken&&hit(item,s)&&old<=s.y+3){item.y=s.y-item.h;item.vy=0}if(hit(p,item)){item.taken=true;this.resizePlayer(true);this.score+=1000;this.event('power')}if(item.y>650)item.taken=true}
  for(const e of l.enemies){if(e.dead)continue;if(e.fish)e.y=e.baseY+Math.sin(l.clock*2+e.min)*35;if(e.fly)e.y=e.baseY-Math.max(0,Math.sin(l.clock*1.8+e.min))*160;e.x+=e.vx*dt;if(e.x<e.min||e.x>e.max){e.x=Math.max(e.min,Math.min(e.max,e.x));e.vx*=-1}if(hit(p,e)){if(!l.water&&!e.boss&&p.vy>0&&oldBottom<e.y+14){e.dead=true;p.vy=-420;this.score+=200;this.event('stomp')}else{this.hurt();if(this.state==='dead')return}}}
  if(l.castle){if(l.clock%2.7<dt&&p.x>l.length-900&&p.x<l.flag)l.projectiles.push({x:l.length-350,y:382,w:18,h:12});for(const fire of l.projectiles){fire.x-=150*dt;if(hit(p,fire))this.hurt();if(this.state==='dead')return}l.projectiles=l.projectiles.filter(f=>f.x>this.camera-100)}
  if(l.water){p.y=Math.max(30,p.y);if(p.y<=30)p.vy=Math.max(0,p.vy)}
  if(p.ground){const support=l.solids.find(s=>!s.broken&&s.kind!=='moving'&&Math.abs(s.y-p.y-p.h)<1&&p.x>=s.x+16&&p.x+p.w<=s.x+s.w-28);if(support)this.lastSafe={x:p.x,y:p.y,bottom:support.y}}
  if(!this.check&&p.x>l.checkpoint.x){this.check=true;this.spawn={x:l.checkpoint.x+24,y:floor-38};this.event('checkpoint')}
  if(p.y>620){this.die();return}
  if(p.x>l.flag-15){this.state='clearing';this.clearTimer=0;if(l.castle)for(const e of l.enemies)if(e.boss)e.dead=true;this.event('flag')}
  this.updateCamera();
 }
}
const api={Game,level,hit,floor,stages};if(typeof module!=='undefined')module.exports=api;root.PixelWorld=api;
})(typeof window!=='undefined'?window:globalThis);
