(function(root){
'use strict';
const floor=446;
const themes=[{name:'晴空草原',sky:'#83cddd',hill:'#76bda1',far:'#a0d8b3',dirt:'#b7724d',grass:'#53a96b'},{name:'落日峡谷',sky:'#eeb59d',hill:'#a6809c',far:'#c99ca4',dirt:'#9e665a',grass:'#e1a353'},{name:'星光城堡',sky:'#182c50',hill:'#34456a',far:'#273c62',dirt:'#53647c',grass:'#9ab1b8'}];
function level(n){
 const length=2800+n*480,gaps=n===0?[[900,1020],[1680,1800]]:n===1?[[720,850],[1390,1530],[2210,2350]]:[[830,970],[1580,1730],[2480,2630],[2920,3050]];
 const solids=[];let cursor=0;
 for(const[a,b]of gaps){solids.push({x:cursor,y:floor,w:a-cursor,h:140,kind:'ground'});cursor=b}
 solids.push({x:cursor,y:floor,w:length-cursor,h:140,kind:'ground'});
 const platforms=[[360,340,160],[660,285,120],[1120,345,170],[1480,290,120],[1930,345,180],[2420,330,140]];
 if(n>0)platforms.push([2730,320,160]);if(n>1)platforms.push([3180,345,130]);
 for(const[x,y,w]of platforms)if(x<length-200&&!gaps.some(([a,b])=>x+w>a-100&&x<b+30))solids.push({x,y,w,h:24,kind:'brick'});
 for(const x of[200,1340])if(!gaps.some(([a,b])=>x+140>a&&x-90<b))solids.push({x,y:floor-52,w:48,h:52,kind:'pipe'});
 for(const[x,content]of[[285,'mushroom'],[600,'coin'],[1870,'coin']])if(!gaps.some(([a,b])=>x+32>a-80&&x<b+80))solids.push({x,y:316,w:32,h:32,kind:'question',content,used:false,bump:0});
 const coins=[];
 for(const s of solids)if(s.kind==='brick')for(let x=s.x+22;x<s.x+s.w;x+=35)coins.push({x,y:s.y-37,r:9,taken:false});
 for(let x=220;x<length-180;x+=180)if(!gaps.some(([a,b])=>x>a-25&&x<b+25))coins.push({x,y:402,r:9,taken:false});
 const enemies=[];
 for(const x of[450,1190,1950,2520]){const s=solids.find(s=>s.kind==='brick'&&x>=s.x&&x+30<=s.x+s.w);if(s)enemies.push({x,y:s.y-28,w:30,h:28,vx:-(45+n*12),min:s.x,max:s.x+s.w-30,dead:false})}
 const danger=n===0?2200:n===1?1800:2180;
 enemies.push({x:danger,y:floor-28,w:30,h:28,vx:-50,min:danger-35,max:danger+35,dead:false});
 return{length,solids,coins,enemies,items:[],checkpoint:{x:Math.round(length*.5),y:floor-38},flag:length-130,theme:themes[n]};
}
function hit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
class Game{
 constructor(){this.viewWidth=420;this.newRun();this.state='ready'}
 newRun(){this.total=0;this.score=0;this.deaths=0;this.lives=3;this.bonusUsed=false;this.bonusUnlocked=false;this.big=false;this.load(0)}
 load(n){this.n=n;this.level=level(n);this.time=180;this.check=false;this.spawn={x:70,y:floor-38};this.player={x:70,y:floor-38,w:28,h:38,vx:0,vy:0,ground:false,inv:0};this.lastSafe={x:70,y:floor-38};this.deathSpot=null;this.camera=0;this.jumpBuffer=0;this.coyote=0;this.lastJump=false;this.clearTimer=0;this.state='playing';if(this.big)this.resizePlayer(true)}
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
 snapshot(){const data={version:2};for(const k of['total','score','deaths','lives','bonusUsed','bonusUnlocked','big','n','level','time','check','spawn','player','lastSafe','deathSpot','state','clearTimer'])data[k]=this[k];return JSON.parse(JSON.stringify(data))}
 restore(data){if(!data||data.version!==2||!Number.isInteger(data.n)||data.n<0||data.n>2||!['playing','paused','dead','clearing','won'].includes(data.state)||!data.player||!data.level||!Array.isArray(data.level.solids)||!Number.isFinite(data.player.x)||!Number.isFinite(data.player.y)||!Number.isFinite(data.lives)||!data.spawn||!data.lastSafe)return false;for(const k of['total','score','deaths','lives','bonusUsed','bonusUnlocked','big','n','level','time','check','spawn','player','lastSafe','deathSpot','state','clearTimer'])this[k]=data[k];this.jumpBuffer=0;this.lastJump=false;this.coyote=0;this.updateCamera();return true}
 step(dt,input={}){
  dt=Math.min(dt,1/30);
  if(this.state==='clearing'){this.clearTimer+=dt;this.player.x=Math.min(this.level.flag+100,this.player.x+80*dt);this.updateCamera();if(this.clearTimer>1.7){this.score+=Math.ceil(this.time)*10;this.state='won';this.event('won')}return}
  if(this.state!=='playing')return;
  const p=this.player,l=this.level;this.time-=dt;
  if(this.time<=0){this.time=0;this.die();return}
  p.inv=Math.max(0,p.inv-dt);
  if(input.jump&&!this.lastJump)this.jumpBuffer=.14;
  if(!input.jump&&this.lastJump&&p.vy<-300)p.vy=-300;
  this.lastJump=!!input.jump;this.jumpBuffer-=dt;this.coyote=p.ground?.11:this.coyote-dt;
  if(this.jumpBuffer>0&&this.coyote>0){p.vy=-635;p.ground=false;this.jumpBuffer=0;this.coyote=0;this.event('jump')}
  p.vx=((input.right?1:0)-(input.left?1:0))*(input.run?340:270);
  p.x=Math.max(0,Math.min(l.length-p.w,p.x+p.vx*dt));
  for(const s of l.solids)if(!s.broken&&hit(p,s)&&p.vx!==0)p.x=p.vx>0?s.x-p.w:s.x+s.w;
  const oldBottom=p.y+p.h;p.vy+=1770*dt;p.y+=p.vy*dt;p.ground=false;
  for(const s of l.solids){s.bump=Math.max(0,(s.bump||0)-dt);if(s.broken||!hit(p,s))continue;
   if(p.vy>=0&&oldBottom<=s.y+3){p.y=s.y-p.h;p.ground=true;p.vy=0}
   else if(p.vy<0){p.y=s.y+s.h;p.vy=0;if(s.kind==='question'&&!s.used){s.used=true;s.bump=.2;if(s.content==='coin')this.coin();else{l.items.push({x:s.x+3,y:s.y-27,w:26,h:26,vx:65,vy:0});this.event('block')}}else if(s.kind==='brick'&&this.big){s.broken=true;this.score+=50;this.event('break')}}
  }
  for(const c of l.coins)if(!c.taken&&p.x+p.w>c.x-10&&p.x<c.x+10&&p.y+p.h>c.y-10&&p.y<c.y+10){c.taken=true;this.coin()}
  for(const item of l.items){if(item.taken)continue;item.x+=item.vx*dt;for(const s of l.solids)if(!s.broken&&hit(item,s)){item.x=item.vx>0?s.x-item.w:s.x+s.w;item.vx*=-1}const old=item.y+item.h;item.vy+=1770*dt;item.y+=item.vy*dt;for(const s of l.solids)if(!s.broken&&hit(item,s)&&old<=s.y+3){item.y=s.y-item.h;item.vy=0}if(hit(p,item)){item.taken=true;this.resizePlayer(true);this.score+=1000;this.event('power')}if(item.y>650)item.taken=true}
  for(const e of l.enemies){if(e.dead)continue;e.x+=e.vx*dt;if(e.x<e.min||e.x>e.max){e.x=Math.max(e.min,Math.min(e.max,e.x));e.vx*=-1}if(hit(p,e)){if(p.vy>0&&oldBottom<e.y+14){e.dead=true;p.vy=-420;this.score+=200;this.event('stomp')}else{this.hurt();if(this.state==='dead')return}}}
  if(p.ground){const support=l.solids.find(s=>!s.broken&&Math.abs(s.y-p.y-p.h)<1&&p.x>=s.x+16&&p.x+p.w<=s.x+s.w-28);if(support)this.lastSafe={x:p.x,y:p.y,bottom:support.y}}
  if(!this.check&&p.x>l.checkpoint.x){this.check=true;this.spawn={x:l.checkpoint.x+24,y:floor-38};this.event('checkpoint')}
  if(p.y>620){this.die();return}
  if(p.x>l.flag-15){this.state='clearing';this.clearTimer=0;this.event('flag')}
  this.updateCamera();
 }
}
const api={Game,level,hit,floor};if(typeof module!=='undefined')module.exports=api;root.PixelWorld=api;
})(typeof window!=='undefined'?window:globalThis);
