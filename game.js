'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
const game=new PixelWorld.Game(),keys={left:false,right:false,jump:false,run:false},touchPointers=new Map();
const overlay=document.getElementById('overlay'),title=document.getElementById('title'),message=document.getElementById('message'),actions=document.getElementById('actions'),tip=document.getElementById('tip'),eyebrow=document.getElementById('eyebrow');
const SAVE='super7268-run-v2';let sound=true,audioContext,clock=0,particles=[],toastTimer,lastSave=0;let best=0;
try{best=Number(localStorage.getItem('super7268-best')||0)}catch{}
function save(){if(game.state==='ready')return;try{localStorage.setItem(SAVE,JSON.stringify(game.snapshot()))}catch{}}
function tone(freq,duration=.08,type='square',volume=.035){if(!sound||freq<=0)return;try{audioContext??=new(window.AudioContext||window.webkitAudioContext)();audioContext.resume();const o=audioContext.createOscillator(),g=audioContext.createGain();o.type=type;o.frequency.setValueAtTime(freq,audioContext.currentTime);o.frequency.exponentialRampToValueAtTime(freq*.6,audioContext.currentTime+duration);g.gain.setValueAtTime(volume,audioContext.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+duration);o.connect(g);g.connect(audioContext.destination);o.start();o.stop(audioContext.currentTime+duration)}catch{}}
function resetKeys(){for(const k in keys)keys[k]=false;for(const pointers of touchPointers.values())pointers.clear();for(const b of document.querySelectorAll('[data-key]'))b.classList.remove('held')}
function button(text,fn,secondary=false){const b=document.createElement('button');b.className=secondary?'secondary':'primary';b.textContent=text;b.onclick=()=>{resetKeys();fn()};actions.appendChild(b);return b}
function panel(head,body,label){overlay.classList.remove('hidden');title.textContent=head;message.textContent=body;eyebrow.textContent=label;actions.replaceChildren();tip.textContent='';resetKeys()}
function start(){game.newRun();particles=[];overlay.classList.add('hidden');save();tone(500,.13)}
document.getElementById('start').onclick=start;
function toast(t){const e=document.getElementById('toast');e.textContent=t;e.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('show'),2500)}
function burst(x,y,color){for(let i=0;i<12;i++)particles.push({x,y,vx:(Math.random()-.5)*200,vy:-Math.random()*200,life:.7,color})}
function showDeath(){
 if(game.lives>0){panel('还有 '+game.lives+' 条生命',game.check?'别灰心！从本关检查点继续冒险。':'再试一次，从本关起点继续冒险。','TRY AGAIN / 再来一次');button('继续本关 · ♥ '+game.lives,()=>{if(game.continueLife()){overlay.classList.add('hidden');save()}});tip.textContent='普通复活无需关注。顶问号砖可找到变大蘑菇。';return}
 if(game.bonusUsed){panel('本次冒险结束', '额外奖励已使用。重新出发，挑战更高分！','GAME OVER');button('重新开始 · 3 条生命',start);tip.textContent='每次新冒险可领取一次关注奖励。';return}
 panel('最后一次机会！','3 条生命已用完。去 X 关注作者，可获得本局唯一一次原地复活。','BONUS LIFE / 额外生命');
 if(game.bonusUnlocked){button('返回游戏 · 领取原地复活',()=>{if(game.claimBonus()){overlay.classList.add('hidden');save();tone(700,.2)}});tip.textContent='已打开作者主页。领取后在死亡处复活，掉坑则回到坑前安全位置。'}
 else{button('𝕏 去关注 @Super7268 · 奖励复活',()=>{if(!game.unlockBonus())return;save();showDeath();window.open('https://x.com/Super7268','_blank','noopener,noreferrer')});tip.textContent='打开作者主页后返回领取。网页无法验证实际关注；每局奖励仅一次。'}
 button('重新开始 · 3 条生命',start,true);
}
function showWin(){if(game.n<2){panel('关卡完成！','分数 '+game.score+' · 金币 '+game.total+' · 剩余生命 '+game.lives+'。下一站：'+PixelWorld.level(game.n+1).theme.name,'COURSE CLEAR / 通关');button('进入下一关',()=>{game.load(game.n+1);overlay.classList.add('hidden');save()})}else{best=Math.max(best,game.score);try{localStorage.setItem('super7268-best',best)}catch{}panel('三个世界，全部征服！','本次得分 '+game.score+' · '+game.total+' 枚金币 · '+game.deaths+' 次跌倒。','YOU DID IT! / 通关成功');button('再来一次',start);const share=document.createElement('a');share.className='secondary';share.textContent='𝕏 分享我的通关战绩';share.target='_blank';share.rel='noopener noreferrer';share.href='https://twitter.com/intent/tweet?text='+encodeURIComponent('我在 @Super7268 的《蘑菇冲冲冲》通关了！得分 '+game.score+'，你能超越吗？')+'&url='+encodeURIComponent(location.href);actions.appendChild(share)}tip.textContent='长按方向和跳跃连续操作；B 键加速，Shift 也可加速。'}
game.onEvent=function(event){
 if(event==='jump')tone(350,.1);
 if(event==='coin'){tone(1050,.1,'sine');burst(game.player.x+14,game.player.y,'#ffe580')}
 if(event==='stomp'){tone(160,.1);burst(game.player.x+14,game.player.y+game.player.h,'#f6d7a4')}
 if(event==='checkpoint'){toast('检查点已激活');tone(750,.25,'triangle')}
 if(event==='revive')toast(game.player.inv>=3?'奖励原地复活 · 3 秒无敌':'继续冒险 · 2 秒无敌');
 if(event==='power'){toast('变大了！可抵挡一次受伤、顶碎砖块');tone(900,.25,'triangle')}
 if(event==='hurt'){toast('受伤缩小 · 短暂无敌');tone(180,.2)}
 if(event==='block'||event==='break')tone(250,.1);
 if(event==='extraLife'){toast('100 枚金币 · 奖励 1 条生命');tone(1100,.3,'triangle')}
 if(event==='dead'){tone(140,.45,'sawtooth');showDeath()}
 if(event==='flag'){resetKeys();tone(880,.4,'triangle');toast('升旗成功！剩余时间折算分数')}
 if(event==='won')showWin();
 if(!['jump','coin'].includes(event))save();
};
function pause(){if(game.state==='playing'){game.state='paused';panel('歇一会儿','生命和进度已保存。准备好了，就继续下一跳。','PAUSED / 暂停');button('继续冒险',()=>{game.state='playing';overlay.classList.add('hidden');save()});button('重新开始',start,true);save()}else if(game.state==='paused'){game.state='playing';overlay.classList.add('hidden');save()}}
document.getElementById('pause').onclick=pause;
document.getElementById('sound').onclick=()=>{sound=!sound;document.getElementById('sound').textContent='音效 '+(sound?'开':'关');if(sound)tone(700)};
document.getElementById('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('可使用浏览器菜单进入全屏')}};
const mapping={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',ArrowUp:'jump',w:'jump',W:'jump',' ':'jump',Shift:'run',b:'run',B:'run'};
window.addEventListener('keydown',e=>{if(mapping[e.key]){e.preventDefault();keys[mapping[e.key]]=true}if((e.key==='p'||e.key==='Escape')&&!e.repeat)pause();if(e.key==='Enter'&&game.state==='ready')start()});
window.addEventListener('keyup',e=>{if(mapping[e.key]){e.preventDefault();keys[mapping[e.key]]=false}});
function leave(){resetKeys();if(game.state==='playing')pause();save()}
window.addEventListener('blur',leave);window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()});
for(const b of document.querySelectorAll('[data-key]')){const pointers=new Set();touchPointers.set(b,pointers);b.addEventListener('pointerdown',e=>{e.preventDefault();pointers.add(e.pointerId);b.setPointerCapture(e.pointerId);keys[b.dataset.key]=true;b.classList.add('held')});const up=e=>{e.preventDefault();pointers.delete(e.pointerId);keys[b.dataset.key]=pointers.size>0;if(!pointers.size)b.classList.remove('held')};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);b.addEventListener('contextmenu',e=>e.preventDefault())}
function resize(){const box=canvas.getBoundingClientRect();if(box.height<=0||box.width<=0)return;canvas.width=Math.round(Math.max(240,Math.min(1400,box.width/box.height*540)));canvas.height=540;ctx.imageSmoothingEnabled=false;game.viewWidth=canvas.width;game.updateCamera()}
new ResizeObserver(resize).observe(canvas);window.addEventListener('resize',resize);resize();
try{const saved=JSON.parse(localStorage.getItem(SAVE)||'null');if(game.restore(saved)){if(game.state==='dead')showDeath();else if(game.state==='won')showWin();else{const previousState=game.state;game.state='paused';panel('冒险还在这里','已保存到关卡 1–'+(game.n+1)+'，剩余 '+game.lives+' 条生命。','WELCOME BACK / 欢迎回来');button('继续上次冒险',()=>{game.state=previousState==='paused'?'playing':previousState;overlay.classList.add('hidden');save()});button('重新开始',start,true)}}}catch{}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function poly(points,c){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(const p of points.slice(1))ctx.lineTo(p[0],p[1]);ctx.closePath();ctx.fill()}
function cloud(x,y,s=1){for(const [a,b,w,h]of [[0,12,95,22],[17,0,29,25],[43,5,33,25],[70,14,42,20]])rect(x+a*s,y+b*s,w*s,h*s,'#fff9e5')}
function hero(p){if(p.inv>0&&Math.floor(clock*15)%2===0)return;const x=Math.round(p.x),y=Math.round(p.y),flip=p.vx<0;ctx.save();ctx.translate(x+(flip?28:0),y);if(flip)ctx.scale(-1,1);ctx.scale(1,p.h/38);const walk=p.ground&&p.vx?Math.sin(clock*18)*3:0;rect(4,0,20,5,'#e45c4c');rect(0,5,29,5,'#f46a53');rect(5,10,18,10,'#f6c98b');rect(2,10,7,6,'#6e4939');rect(19,11,3,4,'#24334a');rect(22,16,6,4,'#f6c98b');rect(4,20,20,10,'#df594a');rect(8,20,5,13,'#304b7c');rect(18,20,5,13,'#304b7c');rect(7,28,17,5,'#304b7c');rect(1,22,5,8,'#f6c98b');rect(24,22,4,8,'#f6c98b');rect(10,24,2,3,'#ffe396');rect(19,24,2,3,'#ffe396');rect(5,33+walk,10,5,'#493934');rect(18,33-walk,11,5,'#493934');ctx.restore()}
function draw(){const l=game.level,t=l.theme,cam=game.camera,W=canvas.width;rect(0,0,W,540,t.sky);if(game.n===2){for(let i=0;i<50;i++){let x=(i*137+40-cam*.12)%1000;rect(x,30+(i*71)%240,i%3?2:4,2,'#e8e7bd')}rect(W*.8-cam*.01,52,48,48,'#fff0bc');rect(W*.8-12-cam*.01,40,40,45,t.sky)}else{rect(W*.78-cam*.01,52,58,58,'#ffe6a5');cloud(75-cam*.15,68,.9);cloud(440-cam*.15,110,.65);cloud(900-cam*.15,52,1.1);cloud(1350-cam*.15,105,.8)}
 for(let i=-1;i<9;i++){const x=i*330-cam*.23;poly([[x,446],[x+120,220+(i%2)*50],[x+270,446]],t.far);poly([[x+125,446],[x+285,305],[x+420,446]],t.hill)}
 for(let i=0;i<18;i++){let x=i*245-cam*.55;rect(x,386,10,60,'#50866b');rect(x-24,346,58,44,t.hill);rect(x-13,330,36,30,t.hill)}
 ctx.save();ctx.translate(-Math.round(cam),0);
 for(const s of l.solids){if(s.broken||s.x+s.w<cam||s.x>cam+W)continue;if(s.kind==='ground'){rect(s.x,s.y,s.w,s.h,t.dirt);rect(s.x,s.y,s.w,12,t.grass);rect(s.x,s.y+12,s.w,5,'#3e654e');for(let x=s.x+12;x<s.x+s.w-6;x+=32){rect(x,s.y+32,9,7,'#ffffff19');rect(x+14,s.y+65,6,6,'#372e3e24')}for(let x=s.x;x<s.x+s.w;x+=24)rect(x,s.y+2,12,3,'#dcf3aa55')}else if(s.kind==='question'){const yy=s.y-(s.bump>0?Math.sin(s.bump/.2*Math.PI)*6:0);rect(s.x,yy,32,32,s.used?'#927d65':'#c17e30');rect(s.x+2,yy+2,28,27,s.used?'#b7a084':'#ffcb59');rect(s.x+4,yy+4,24,3,'#ffe59a');ctx.fillStyle='#744b31';ctx.font='bold 24px monospace';ctx.textAlign='center';ctx.fillText(s.used?'·':'?',s.x+16,yy+25);ctx.textAlign='left';}else if(s.kind==='brick'){rect(s.x,s.y,s.w,s.h,'#8f5147');for(let x=s.x;x<s.x+s.w;x+=32){rect(x+2,s.y+2,28,9,'#de9b69');rect(x+2,s.y+14,28,8,'#c4835a');rect(x+14,s.y+13,3,10,'#80504c')}}else{rect(s.x,s.y,s.w,s.h,'#337c66');rect(s.x+5,s.y+6,9,s.h-6,'#85c783');rect(s.x-4,s.y,s.w+8,14,'#4b9f72');rect(s.x,s.y+2,s.w,4,'#a4d990');rect(s.x+s.w-8,s.y+14,5,s.h-14,'#286153')}}
 for(const c of l.coins)if(!c.taken&&c.x>cam-20&&c.x<cam+W+20){const w=5+Math.abs(Math.sin(clock*5))*10;rect(c.x-w/2,c.y-10,w,20,'#ac792a');rect(c.x-w/2,c.y-10,w-2,17,'#ffd45c');rect(c.x-w/2+2,c.y-7,3,10,'#fff3a4')}
 const cp=l.checkpoint;rect(cp.x,320,4,126,'#f7efc4');poly([[cp.x+4,322],[cp.x+54,339],[cp.x+4,355]],game.check?'#ffdc64':'#ecebd8');rect(cp.x-8,438,20,8,'#69826b');
 const flagDrop=(game.state==='clearing'||game.state==='won')?Math.min(220,game.clearTimer*180):0;rect(l.flag,187,5,259,'#ffefba');rect(l.flag-4,180,13,10,'#ffe79a');poly([[l.flag+5,192+flagDrop],[l.flag+76,192+flagDrop],[l.flag+57,213+flagDrop],[l.flag+76,233+flagDrop],[l.flag+5,233+flagDrop]],'#e65e55');rect(l.flag-12,432,32,14,'#e7d5a9');const castle=l.flag+80;rect(castle,338,65,108,'#e8d9ba');rect(castle-7,324,79,16,'#b28e77');for(let i=0;i<3;i++)rect(castle-7+i*30,310,18,18,'#e8d9ba');rect(castle+20,392,27,54,'#333d56');rect(castle+24,355,16,22,'#6e7e90');
 for(const e of l.enemies)if(!e.dead){let w=Math.sin(clock*10)*2;rect(e.x+4,e.y,22,6,'#925442');rect(e.x,e.y+6,30,13,'#bb7754');rect(e.x+5,e.y+10,5,6,'#fff7dd');rect(e.x+20,e.y+10,5,6,'#fff7dd');rect(e.x+7,e.y+11,3,5,'#25334b');rect(e.x+20,e.y+11,3,5,'#25334b');rect(e.x+7,e.y+19,16,6,'#e8cda1');rect(e.x+w,e.y+24,11,4,'#523e3e');rect(e.x+19-w,e.y+24,11,4,'#523e3e')}
 for(const item of l.items)if(!item.taken){rect(item.x+4,item.y+12,18,14,'#ffe6b2');rect(item.x,item.y+5,26,12,'#e85d4e');rect(item.x+5,item.y,16,7,'#e85d4e');rect(item.x+5,item.y+5,5,6,'#fff4d7');rect(item.x+17,item.y+7,5,5,'#fff4d7');rect(item.x+8,item.y+18,3,5,'#273c50');rect(item.x+16,item.y+18,3,5,'#273c50')}hero(game.player);for(const p of particles)rect(p.x,p.y,4,4,p.color);ctx.restore();
 const progress=Math.min(1,game.player.x/l.flag);rect(16,516,W-32,4,'#102c4140');rect(16,516,(W-32)*progress,4,'#ffdf7b');ctx.font='bold 13px monospace';ctx.textAlign='right';ctx.fillStyle=game.n===2?'#bfcee0':'#204554';ctx.fillText('@Super7268',W-16,30);ctx.textAlign='left';ctx.fillText(l.theme.name,22,30);
 document.getElementById('world').textContent='1–'+(game.n+1);document.getElementById('coins').textContent='◆ '+String(game.total).padStart(3,'0');document.getElementById('time').textContent=Math.ceil(game.time);document.getElementById('lives').textContent='♥ '+game.lives;document.getElementById('score').textContent=String(game.score).padStart(6,'0');
}
let previous=0,acc=0;function frame(now){const dt=Math.min((now-previous)/1000||0,.05);previous=now;clock+=dt;acc+=dt;while(acc>=1/120){game.step(1/120,keys);acc-=1/120}if(game.state==='playing'){for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=400*dt;p.life-=dt}particles=particles.filter(p=>p.life>0)}if(clock-lastSave>2){save();lastSave=clock}draw();requestAnimationFrame(frame)}requestAnimationFrame(frame);
