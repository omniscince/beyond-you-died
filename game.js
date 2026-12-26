'use strict';
(()=> {
const canvas=document.getElementById('arena'),ctx=canvas.getContext('2d'),H=320,FLOOR=267;
const compactArena=matchMedia('(max-width: 600px)');
let W=960;const pos=x=>x*W/960;const speed=x=>x*(W===960?1:.70);
function fitArena(){W=compactArena.matches?520:960;canvas.width=W;canvas.height=H;canvas.style.aspectRatio=W+' / '+H;}
const ui=id=>document.getElementById(id);
const bosses=[
 {name:'The Cinder Crow',hits:6,color:'#57483c',hint:'Jump the fireballs. Move close and strike when the crow dives and lands.',windup:'Fireball incoming',damage:25},
 {name:'The Iron Tusk',hits:7,color:'#63654e',hint:'Read the charge warning, jump over the tusk, then strike during its recovery.',windup:'Charge incoming',damage:24},
 {name:'The Ash Sovereign',hits:8,color:'#69566b',hint:'Dodge the alternating spells. Strike when the shield drops.',windup:'Spell incoming',damage:26}
];
let mode='idle',stage=0,stageTime=0,score=0,health=100,defeated=0,hits=[0,0,0],elapsed=0,intermission=0,prev=performance.now(),frame=0,runId=null,started=false,runEnded=false,unlocked=false;
let player={x:160,y:FLOOR-43,vy:0,dir:1,attack:0,cooldown:0,inv:0};let boss={x:745,y:125,vulnerable:false,phase:'rest',t:0};let shots=[],particles=[],keys=new Set(),pulse=0,flash=0,notice='';
const $overlay=ui('overlay'),$start=ui('start'),$end=ui('end-trial'),$view=ui('view-result'),$root=ui('research-content');
function newId(){return typeof crypto.randomUUID==='function'?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')}
function resetBoss(){stageTime=0;shots=[];boss={x:pos(stage===1?755:stage===2?775:735),y:stage===0?128:FLOOR-62,vulnerable:false,phase:'watch',t:0};player.x=Math.min(player.x,pos(420));player.y=FLOOR-43;player.vy=0;player.attack=0;player.cooldown=0;player.inv=1.1;notice=bosses[stage].hint}
function resetRun(){fitArena();mode='playing';stage=0;score=0;health=100;defeated=0;hits=[0,0,0];elapsed=0;intermission=0;runId=newId();started=true;runEnded=false;player={x:pos(155),y:FLOOR-43,vy:0,dir:1,attack:0,cooldown:0,inv:.8};particles=[];keys.clear();resetBoss();$overlay.hidden=true;$end.hidden=false;$view.hidden=true;ui('accessible-entry').hidden=true;updateHud()}
function unlock(){if(unlocked)return;unlocked=true;document.body.classList.remove('trial-locked');$root.hidden=false;$root.inert=false;ui('locked-label').hidden=true;document.querySelectorAll('.unlocked').forEach(el=>el.hidden=false)}
function endRun(reason){if(runEnded||!started)return;runEnded=true;mode='ended';keys.clear();unlock();$overlay.hidden=false;$end.hidden=true;$view.hidden=false;ui('overlay-title').textContent=defeated===3?'Trial conquered.':reason==='ended'?'Attempt ended.':'You died.';ui('overlay-copy').textContent=defeated+' / 3 bosses defeated · Score '+score.toLocaleString();$start.textContent='Try again';renderResult(reason);updateHud()}
function renderResult(reason){const no=reason==='skip';ui('result-title').textContent=no?'You chose to read.':defeated===3?'You broke all three walls.':defeated===0?'The first wall stopped you.':defeated===1?'One wall behind you.':'So close to the end.';ui('result-score').textContent=no?'—':score.toLocaleString();ui('boss-total').textContent=no?'—':defeated+' / 3';ui('personal').textContent=no?'No trial attempt was recorded.':hits.reduce((a,b)=>a+b,0)+' successful strikes · '+Math.floor(elapsed)+' seconds'+(reason==='ended'?' · voluntarily ended':'');let copy=no?'The interactive trial is optional for accessibility. The research below does not depend on playing it.':defeated===3?'You completed the entire fictional trial. Your experience is not evidence about Steam players.':(bosses[defeated].hits-hits[defeated])+' additional successful strikes would have defeated '+bosses[defeated].name+'. But in real games, a missing achievement cannot tell us exactly why someone did not reach the next milestone.';ui('result-copy').textContent=copy;ui('people').innerHTML=bosses.map((b,i)=>{let state=no?'Not played':i<defeated?'Defeated':i===defeated?'Stopped here':'Not reached';return '<div class="boss-row"><div><b>'+b.name+'</b><small>'+state+'</small></div><div class="hit-cells" role="img" aria-label="'+(no?'Not played':hits[i]+' of '+b.hits+' strikes')+'">'+Array.from({length:b.hits},(_,j)=>'<i class="hit-cell '+(no?'':i<defeated?'defeated':j<hits[i]?'hit':i===defeated?'needed':'')+'"></i>').join('')+'</div><span>'+(no?'—':hits[i]+'/'+b.hits)+'</span></div>'}).join('');window.visitorResult?.(no?null:{runId,defeated})}
function scrollToResult(){ui('result').scrollIntoView({behavior:'smooth',block:'start'});ui('result').focus({preventScroll:true})}
$start.addEventListener('click',resetRun);$end.addEventListener('click',()=>endRun('ended'));$view.addEventListener('click',scrollToResult);ui('replay').addEventListener('click',()=>{window.scrollTo({top:0,behavior:'smooth'});resetRun()});
ui('accessible-entry').addEventListener('click',()=>{if(started&&!runEnded)return;unlock();renderResult('skip');scrollToResult()});
const keyMap={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',' ':'jump',ArrowUp:'jump',w:'jump',W:'jump',x:'attack',X:'attack',j:'attack',J:'attack'};
window.addEventListener('keydown',e=>{if(mode!=='playing')return;const act=keyMap[e.key];if(!act)return;e.preventDefault();if(!keys.has(act)){keys.add(act);if(act==='jump')jump();if(act==='attack')attack()}},{passive:false});
window.addEventListener('keyup',e=>{const act=keyMap[e.key];if(act)keys.delete(act)});
window.addEventListener('blur',()=>keys.clear());
document.addEventListener('visibilitychange',()=>{if(document.hidden)keys.clear()});
document.querySelectorAll('[data-act]').forEach(b=>{const act=b.dataset.act;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(mode!=='playing')return;keys.add(act);if(act==='jump')jump();if(act==='attack')attack()});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>keys.delete(act)))});
function jump(){if(player.y>=FLOOR-44&&mode==='playing')player.vy=-610}
function attack(){if(mode!=='playing'||player.cooldown>0||intermission>0)return;player.cooldown=.43;player.attack=.18;const distance=boss.x-player.x,vertical=Math.abs((boss.y+26)-(player.y+18));if(Math.abs(distance)<=(W===960?99:76)&&vertical<75&&boss.vulnerable){hits[stage]++;score+=100;flash=.13;for(let i=0;i<6;i++)particles.push({x:boss.x,y:boss.y+28,vx:(Math.random()-.5)*180,vy:-40-Math.random()*120,t:.38,color:'#a43e2a'});if(hits[stage]>=bosses[stage].hits){defeated++;score+=500;shots=[];intermission=1.35;boss.vulnerable=false;notice=stage===2?'All three walls broken.':'Victory. Recovering 20 health before the next boss.';if(stage<2)health=Math.min(100,health+20)}}}
function hurt(dmg){if(player.inv>0||mode!=='playing'||intermission>0)return;health=Math.max(0,health-dmg);player.inv=1.0;pulse=.22;player.vy=-150;if(health<=0)endRun('death')}
function fire(type,fromX,fromY,vx,vy=0){shots.push({type,x:fromX,y:fromY,vx:speed(vx),vy,t:0,life:4.5})}
function setPhase(phase,message){if(boss.phase!==phase){boss.phase=phase;boss.t=0;notice=message||bosses[stage].hint}else boss.t+=.016}
function bossAI(dt){const t=stageTime;
 if(stage===0){
  // Crow has a 6-second cycle: two clearly telegraphed horizontal shots, a dive, then exposed on the ground.
  const phase=t%6.2,cycle=Math.floor(t/6.2),old=(t-dt)%6.2;
  const cross=a=>phase>=a&&(old<a||old>phase);
  boss.x=pos(735);boss.vulnerable=phase>=3.15&&phase<5.85;
  boss.y=phase<2.75?126+Math.sin(t*4)*7:phase<3.15?126+(phase-2.75)/.4*(FLOOR-55-126):phase<5.85?FLOOR-55:FLOOR-55-(phase-5.85)/.35*(FLOOR-55-126);
  if(phase<1){setPhase('warning','Crow: fireball warning — jump!')}
  else if(phase<2.75){setPhase('shoot','Crow: jump the two fireballs.')}
  else if(phase<3.15){setPhase('dive','Crow is diving. Move in.')}
  else if(phase<5.85){setPhase('open','Crow exposed! Get close and strike.')}
  else setPhase('rise','Crow retreats. Prepare to dodge.');
  if(cross(1.0)||cross(2.05))fire('fire',boss.x-22,FLOOR-18,-325);
 }else if(stage===1){
  const cycle=t%6.3,old=(t-dt)%6.3,n=Math.floor(t/6.3),left=n%2===1,from=pos(left?145:815),to=pos(left?815:145),direction=left?1:-1;
  boss.y=FLOOR-59;
  if(cycle<1.45){boss.x=from;boss.vulnerable=false;setPhase('windup','Iron Tusk: charge winding up. Jump over him!')}
  else if(cycle<3.1){boss.x=from+(to-from)*((cycle-1.45)/1.65);boss.vulnerable=false;setPhase('charge','Iron Tusk: airborne dodge!');if(Math.abs(player.x-boss.x)<50&&player.y>FLOOR-82)hurt(bosses[stage].damage)}
  else if(cycle<6.0){boss.x=to;boss.vulnerable=true;setPhase('open','Iron Tusk exhausted — punish the opening.')}
  else{boss.x=to;boss.vulnerable=false;setPhase('windup','Iron Tusk: another charge is coming.')}
 }else{
  const phase=t%7.2,old=(t-dt)%7.2,cycle=Math.floor(t/7.2),cross=a=>phase>=a&&(old<a||old>phase);
  boss.x=pos(cycle%2===0?795:650);boss.y=FLOOR-61;boss.vulnerable=phase>=3.65&&phase<6.85;
  if(phase<.85)setPhase('warning','Sovereign: ground spell. Jump!');
  else if(phase<2.0)setPhase('shield','Sovereign: ground flame approaching.');
  else if(phase<3.65)setPhase('cast','Sovereign: second spell travels higher. Stay low.');
  else if(phase<6.85)setPhase('open','Sovereign shield down — strike!');
  else setPhase('warning','Shield returns. Prepare.');
  if(cross(.9))fire('wave',boss.x-27,FLOOR-19,-355);
  if(cross(2.35))fire('orb',boss.x-25,FLOOR-87,-285);
 }
}
function update(dt){if(mode!=='playing')return;elapsed+=dt;
 if(intermission>0){intermission-=dt;if(intermission<=0){if(defeated===3){endRun('victory');return}stage++;resetBoss()}return}
 stageTime+=dt;player.cooldown=Math.max(0,player.cooldown-dt);player.attack=Math.max(0,player.attack-dt);player.inv=Math.max(0,player.inv-dt);pulse=Math.max(0,pulse-dt);flash=Math.max(0,flash-dt);
 const dir=(keys.has('right')?1:0)-(keys.has('left')?1:0);
 if(dir){player.dir=dir;player.x=Math.max(42,Math.min(W-42,player.x+dir*speed(255)*dt))}
 if(keys.has('attack'))attack();
 player.vy+=1750*dt;player.y+=player.vy*dt;if(player.y>=FLOOR-43){player.y=FLOOR-43;player.vy=0}
 bossAI(dt);
 for(const p of shots){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;p.t+=dt;if(Math.abs(p.x-player.x)<23&&Math.abs(p.y-(player.y+20))<27){hurt(bosses[stage].damage);p.life=0}}
 shots=shots.filter(p=>p.life>0&&p.x>-50&&p.x<W+50);
 for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=450*dt;p.t-=dt}
 particles=particles.filter(p=>p.t>0);
}
function updateHud(){ui('score').textContent=score.toLocaleString();ui('hpnum').textContent=health;ui('health').style.width=health+'%';ui('health').style.background=health<=30?'#a43e2a':'#657745';ui('health').parentElement.setAttribute('aria-valuenow',health);ui('wave').textContent='BOSS 0'+(stage+1)+' / 03';ui('boss-name').textContent=bosses[stage].name;const remaining=Math.max(0,bosses[stage].hits-hits[stage]);ui('boss-health').style.width=remaining/bosses[stage].hits*100+'%';ui('boss-hpnum').textContent=remaining+' / '+bosses[stage].hits;if(ui('boss-hint').textContent!==notice)ui('boss-hint').textContent=notice||bosses[stage].hint}
function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function poly(points,c){ctx.fillStyle=c;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
function silhouette(){r(0,0,W,H,'#eeede4');r(0,FLOOR,W,H-FLOOR,'#d8d7ca');r(0,FLOOR,W,3,'#74776b'); // original distant ruined castle and mountain layers
 ctx.save();ctx.scale(W/960,1);poly([[0,218],[75,180],[140,217],[220,165],[312,215],[385,177],[480,215],[580,150],[670,210],[753,165],[850,210],[960,185],[960,267],[0,267]],'#e2e1d6');
 r(690,69,190,26,'#d8d8ca');r(665,95,25,152,'#d8d8ca');r(880,95,25,152,'#d8d8ca');r(710,60,28,17,'#d8d8ca');r(840,60,28,17,'#d8d8ca');
 r(62,184,60,82,'#d5d5c9');r(53,176,15,10,'#d5d5c9');r(78,176,16,10,'#d5d5c9');r(105,176,16,10,'#d5d5c9');ctx.restore();
 for(let i=0;i<70;i++){const x=(i*137+17)%W,y=FLOOR+7+(i*11)%36;r(x,y,10+(i*7)%23,2,'#c2c5b6')}
 if(stage===2){for(let i=0;i<5;i++)r(pos(100+i*190),244,20,23,'#cec7bc')}
}
function dino(){const x=player.x,y=player.y,dir=player.dir;ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(dir,1);if(player.inv>0&&Math.floor(player.inv*12)%2===1)ctx.globalAlpha=.46;
 // Tail, body, legs, original knight armor and tiny horned dinosaur
 r(-29,21,20,11,'#66784c');r(-38,16,14,8,'#66784c');r(-16,10,29,22,'#657745');r(-11,12,23,18,'#a5ab94');r(-8,14,19,4,'#d0d2c0');r(-15,32,10,9,'#3e4a32');r(6,32,10,11,'#3e4a32');r(-16,39,13,4,'#30362a');r(6,40,14,3,'#30362a');
 r(3,-1,20,21,'#66784c');r(2,-6,19,9,'#8b9188');r(0,-2,24,7,'#b5b8ae');r(19,6,13,11,'#66784c');r(26,14,6,3,'#37422b');r(16,4,4,5,'#272b25');r(4,-10,5,6,'#8b9188');r(-6,11,7,18,'#a43e2a');
 r(12,19,12,6,'#64774e');r(21,20,5,9,'#4a4e42');
 ctx.save();ctx.translate(24,23);ctx.rotate(player.attack>0?-Math.PI/2+(1-player.attack/.18)*1.9:.2);r(-2,-4,7,12,'#725c44');r(-7,-8,16,5,'#9c8262');r(0,-44,5,34,'#e9edeb');r(5,-39,4,27,'#bac4c2');r(1,-47,3,5,'#f5f5ec');ctx.restore();
 if(player.attack>0){ctx.strokeStyle='#b46e50';ctx.lineWidth=3;ctx.beginPath();ctx.arc(20,15,54,-1.45,.75);ctx.stroke()}
 ctx.restore()
}
function crow(){const x=boss.x,y=boss.y;ctx.save();ctx.translate(x,y);const c=flash>0?'#a43e2a':'#4d473e';r(-32,7,57,31,c);r(-14,-10,35,30,c);r(-30,-2,13,10,c);r(-37,6,13,10,'#a77b45');r(-19,-5,8,8,'#b94d30');r(-18,-4,3,3,'#f7d795');
 if(!boss.vulnerable){const wing=Math.sin(stageTime*12)*14;poly([[15,10],[34,-14+wing],[70,-21+wing],[55,11],[39,29],[14,29]],'#696259');poly([[4,12],[-8,-5-wing],[-37,-11-wing],[-32,23],[-9,27]],'#777064')}else{r(7,10,37,16,'#696259');r(-16,37,5,16,'#9c7545');r(15,37,5,16,'#9c7545')}
 if(boss.phase==='warning'){r(-42,3,5,18,'#a43e2a');r(-42,25,5,5,'#a43e2a')}ctx.restore()}
function boar(){const x=boss.x,y=boss.y;ctx.save();ctx.translate(x,y);const sign=Math.floor(stageTime/6.3)%2===0?-1:1;ctx.scale(sign,1);const c=flash>0?'#a43e2a':'#65654d';r(-41,13,70,40,c);r(-12,5,44,34,'#777964');r(16,22,30,24,'#62634d');r(35,38,14,12,'#dfd8b6');r(44,27,7,14,'#dfd8b6');r(20,18,6,6,'#a43e2a');r(-31,3,13,36,'#8f958b');r(-15,2,13,40,'#adb0a2');r(-35,53,11,9,'#424234');r(12,53,11,9,'#424234');r(-49,23,12,6,c);if(boss.phase==='windup'){r(17,-16,6,17,'#a43e2a');r(17,3,6,5,'#a43e2a')}ctx.restore()}
function mage(){const x=boss.x,y=boss.y;ctx.save();ctx.translate(x,y);const c=flash>0?'#a43e2a':'#65546b';poly([[-26,12],[16,10],[34,61],[-39,61]],c);r(-18,-11,28,24,'#5b4d61');r(-21,-15,34,9,'#a4a0aa');r(-16,-2,20,13,'#c4c2ae');r(-13,1,5,5,'#a43e2a');r(7,23,8,24,'#8c8293');r(-33,16,5,46,'#60513b');r(-37,7,13,12,'#b86435');r(-35,10,9,6,'#f2bd65');
 if(!boss.vulnerable){ctx.strokeStyle='#8d7792';ctx.globalAlpha=.8;ctx.lineWidth=3;ctx.beginPath();ctx.arc(-2,25,50,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;if(boss.phase==='warning')r(-42,1,6,19,'#a43e2a')}
 ctx.restore()}
function draw(){silhouette();if(pulse>0){r(0,0,W,H,'#ecc6b1')};if(mode!=='ended'||defeated<3){if(intermission<=0){if(stage===0)crow();else if(stage===1)boar();else mage()}}
 for(const p of shots){if(p.type==='wave'){r(p.x-14,p.y-10,28,20,'#ac4d2b');r(p.x-5,p.y-17,11,22,'#d78943');r(p.x-3,p.y-7,6,7,'#f7d78b')}else{r(p.x-7,p.y-7,14,14,p.type==='orb'?'#8a698e':'#b04d2c');r(p.x-3,p.y-3,7,7,p.type==='orb'?'#d8c9df':'#f5c668');r(p.x+9,p.y-3,8,6,p.type==='orb'?'#b3a0b8':'#d78a47')}}for(const p of particles)r(p.x,p.y,4,4,p.color);dino();
 if(mode==='playing'&&intermission>0){ctx.fillStyle='#242622';ctx.font='bold 22px Georgia';ctx.textAlign='center';ctx.fillText(defeated===3?'TRIAL CONQUERED':'BOSS DEFEATED',W/2,80);ctx.font='14px system-ui';ctx.fillText(defeated===3?'':'+500 score · +20 health',W/2,104);ctx.textAlign='start'}
 if(mode==='playing'&&boss.vulnerable&&intermission<=0){ctx.fillStyle='#657745';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText('OPEN',boss.x,Math.max(18,boss.y-20));ctx.textAlign='start'}
}
function loop(now){const dt=Math.min(.045,Math.max(0,(now-prev)/1000));prev=now;update(dt);draw();if(frame++%5===0)updateHud();requestAnimationFrame(loop)}
fitArena();player.x=pos(160);resetBoss();updateHud();compactArena.addEventListener('change',()=>{if(mode==='idle'){fitArena();player.x=pos(160);resetBoss();draw()}});requestAnimationFrame(loop);
})();
