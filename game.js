'use strict';
(function(){
const canvas=document.getElementById('arena'),ctx=canvas.getContext('2d'),W=960,H=300,ground=253;
const colors={paper:'#f6f5f1',black:'#343330',rust:'#a6412d',gray:'#7c7970',pale:'#e2dfd6',light:'#eeeae2',red:'#b64b31'};
let mode='ready',keys={},state,stamp=0, resultTimer=0;
const totalBosses=3, requiredHits=[6,7,8], strikePoints=100, bossPoints=500;
const storageKey='byd-trial-result-v2';
function init(){return {x:170,y:ground,vx:0,vy:0,face:1,hp:100,boss:60,bossHits:[0,0,0],birdx:730,birdy:181,birdFace:-1,wave:1,cleared:0,shots:[],time:0,nextShot:1.4,attack:0,cooldown:0,flash:0,birdflash:0,swings:0,hits:0,hitTaken:0,defeatWait:0};}
state=init();
function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function pixelSprite(pattern,x,y,palette,scale,flip=false){for(let row=0;row<pattern.length;row++)for(let col=0;col<pattern[row].length;col++){let v=pattern[row][col];if(v!=='.')box(x+(flip?pattern[row].length-1-col:col)*scale,y+row*scale,scale,scale,palette[v]||colors.black);}}
const dino=[
'.............####....',
'............######...',
'...........###e####..',
'...........#########.',
'...........######....',
'..........######.....',
'..#......######......',
'.###....#######......',
'..#####.########.....',
'...#############.....',
'.....##########......',
'.......#######.......',
'........####.........',
'........##.##........',
'........##.##........',
'........###.###......'];
const bird=[
'..............##.........',
'.............####........',
'....##......##e###.......',
'...####.....#########....',
'..######...#####.........',
'.########.#####..........',
'..#############..........',
'...############..........',
'....###########..........',
'.....##########..........',
'......#######............',
'........##.##............',
'.......###.###...........'];
function drawDino(s,t){let flip=s.face<0,scale=4;let x=s.x-42,y=s.y-64;let c=s.flash>0&&Math.floor(t*20)%2?'#b64b31':colors.black;
pixelSprite(dino,x,y,{'#':c,'e':colors.paper},scale,flip);const handX=s.x+s.face*17,handY=s.y-28;
ctx.save();ctx.translate(handX,handY);ctx.scale(s.face,1);
if(s.attack>0){ctx.strokeStyle=colors.rust;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-4,64,-1.3,0.65);ctx.stroke();ctx.rotate(-.20);}else ctx.rotate(-.85);
box(0,-3,16,7,colors.black);box(13,-8,5,16,colors.black);box(18,-3,s.attack>0?53:35,6,'#69665d');box(s.attack>0?71:53,-1,5,2,'#69665d');ctx.restore();}
function drawBird(s,t){let bx=s.birdx-44,by=s.birdy-28;pixelSprite(bird,bx,by,{'#':s.birdflash>0?colors.red:'#48453e','e':colors.paper},4,true);
let flutter=Math.sin(t*13)>0;const wing=[['...###','.######','#######','..#####','....##.'],['...###','..#####','...#####','....#####','.....#####']][flutter?0:1];pixelSprite(wing,s.birdx+2,s.birdy-14,{'#':'#757168'},4,false);
box(s.birdx-53,s.birdy-63,106,5,colors.pale);box(s.birdx-53,s.birdy-63,106*Math.max(0,s.boss)/(60+10*(s.wave-1)),5,colors.rust);
ctx.fillStyle=colors.gray;ctx.font='10px monospace';ctx.textAlign='center';ctx.fillText('ASH WING '+s.wave,s.birdx,s.birdy-70);}
function drawLandscape(t){
 box(0,0,W,H,colors.paper);
 // A sparse, original pixel landscape, with a ruined arch and distant ridge.
 for(let i=0;i<11;i++){let xx=i*97+15,yy=209-((i*37)%47);box(xx,yy,86,48+(209-yy),colors.light);box(xx+18,yy-10,49,10,colors.light);}
 box(655,92,16,ground-92,colors.pale);box(872,92,16,ground-92,colors.pale);box(655,77,233,15,colors.pale);box(671,61,201,16,colors.pale);box(695,47,153,14,colors.pale);
 box(662,97,9,35,colors.paper);box(879,120,9,43,colors.paper);box(694,69,12,8,colors.paper);
 box(0,ground,W,2,'#77736b');box(0,ground+2,W,H-ground-2,'#eae7df');
 for(let i=0;i<25;i++){let x=(i*91+33)%W,y=ground+9+(i*11)%27;box(x,y,10+(i%4)*5,2,'#d4d0c6');}
 for(let i=0;i<13;i++){let x=(i*167+49)%W,y=24+(i*53)%155;box(x,y,2,2,'#d5d0c7');}
}
function draw(s,t){ctx.imageSmoothingEnabled=false;drawLandscape(t);drawDino(s,t);if(s.boss>0)drawBird(s,t);s.shots.forEach(p=>{box(p.x-14,p.y-3,13,6,'#df9a6c');box(p.x-6,p.y-6,12,12,colors.rust);box(p.x-3,p.y-3,6,6,'#eac08c');});}
function scoreOf(s){return s.hits*strikePoints+s.cleared*bossPoints;}
function hud(){
  document.getElementById('health').style.width=state.hp+'%';
  document.querySelector('.hp').setAttribute('aria-valuenow',state.hp);
  document.getElementById('hpnum').textContent=state.hp;
  document.getElementById('wave').textContent='BOSS '+String(state.wave).padStart(2,'0')+' / 03';
  document.getElementById('score').textContent=String(scoreOf(state)).padStart(4,'0');
}
const start=document.getElementById('start'),overlay=document.getElementById('overlay'),viewResult=document.getElementById('view-result'),research=document.getElementById('research-content'),gateStatus=document.getElementById('gate-status'),lockLabel=document.getElementById('lock-label');
function setLocked(locked){
  document.body.classList.toggle('trial-locked',locked);
  research.hidden=locked;research.inert=locked;
  lockLabel.hidden=!locked;
  document.querySelectorAll('.research-nav').forEach(el=>{el.hidden=locked;});
  viewResult.hidden=locked;
  gateStatus.hidden=!locked;
  if(locked)gateStatus.textContent='Complete a run to unlock the research.';
}
function gotoResult(){
  if(mode!=='finished')return;
  document.getElementById('result').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
  document.getElementById('result').focus({preventScroll:true});
}
function startRun(){
  clearTimeout(resultTimer);
  state=init(); mode='playing';keys={};setLocked(true);
  overlay.hidden=true;gateStatus.textContent='Trial in progress · finish or fall to continue.';
  hud();window.scrollTo({top:0,behavior:'instant'});canvas.focus({preventScroll:true});
  if(!activeViewport())canvas.scrollIntoView({block:'center',behavior:'instant'});
}
canvas.tabIndex=0;
function jump(){if(mode==='playing'&&state.y>=ground-0.1){state.vy=-560;}}
function attack(){
  if(mode!=='playing'||state.cooldown>0)return;
  state.cooldown=.36;state.attack=.18;state.swings++;
  let targetX=state.birdx-state.x,targetY=state.birdy-(state.y-35);
  if(state.boss>0&&Math.abs(targetX)<105&&Math.abs(targetY)<83&&Math.sign(targetX)===state.face){
    state.boss=Math.max(0,state.boss-10);state.birdflash=.16;state.hits++;state.bossHits[state.wave-1]++;
    if(state.boss===0){state.cleared++;state.defeatWait=.7;state.shots=[];}
    hud();
  }
}
function renderResult(run){
  const score=scoreOf(run), seconds=Math.floor(run.time);
  document.getElementById('result-score').textContent=score.toLocaleString('en-US');
  document.getElementById('boss-total').textContent=run.cleared+' / '+totalBosses;
  document.getElementById('personal').textContent=run.hits+' successful strikes · '+seconds+'s survived';
  document.getElementById('result-title').textContent=run.cleared===0?'The first wall stopped you.':run.cleared===1?'You made it past the first boss.':run.cleared===2?'The final boss stopped you.':'You conquered every boss.';
  const remaining=run.cleared<totalBosses?requiredHits[run.cleared]-(run.bossHits[run.cleared]||0):0;
  document.getElementById('result-copy').textContent=run.cleared===totalBosses?'You cleared all three encounters. How many other players make it this far when the challenge is a full game?':remaining+' more '+(remaining===1?'strike':'strikes')+' would have defeated the boss where your run ended. In real games, an achievement can mark the distance between two milestones—but it cannot tell us exactly why someone stopped.';
  const grid=document.getElementById('people');grid.replaceChildren();
  const labels=[];
  requiredHits.forEach((required,i)=>{
    const hits=Math.min(required,run.bossHits[i]||0), completed=i<run.cleared, reached=i<=run.cleared;
    const row=document.createElement('div');row.className='personal-row'+(completed?' is-cleared':reached?' is-current':' is-unreached');
    const label=document.createElement('div');label.className='boss-row-name';label.innerHTML='<strong>Boss 0'+(i+1)+'</strong><span>'+ (completed?'Defeated':reached?'Stopped here':'Not reached')+'</span>';row.append(label);
    const cells=document.createElement('div');cells.className='hit-cells';
    for(let j=0;j<required;j++){const cell=document.createElement('i');cell.className=j<hits?(completed?'passed':'gap'):'not';cells.append(cell);}
    row.append(cells);
    const count=document.createElement('span');count.className='hit-count';count.textContent=hits+'/'+required;row.append(count);
    grid.append(row);labels.push('Boss '+(i+1)+': '+hits+' of '+required+' strikes, '+(completed?'defeated':reached?'stopped here':'not reached'));
  });
  grid.setAttribute('aria-label',labels.join('; '));
}
function result(reason){
  if(mode!=='playing')return;
  const s=state;mode='finished';keys={};overlay.hidden=false;
  document.getElementById('overlay-title').textContent=reason==='victory'?'Trial conquered.':'You died.';
  document.getElementById('overlay-copy').textContent=s.cleared+' of 3 bosses defeated · Score '+scoreOf(s).toLocaleString('en-US');
  start.textContent='Try again';
  const run={cleared:s.cleared,bossHits:[...s.bossHits],hits:s.hits,time:s.time,reason};
  try{sessionStorage.setItem(storageKey,JSON.stringify(run));}catch{}
  renderResult(run);setLocked(false);hud();
  resultTimer=setTimeout(gotoResult,950);
}
start.addEventListener('click',startRun);viewResult.addEventListener('click',gotoResult);
document.getElementById('replay').addEventListener('click',startRun);
function restoreResult(){
  try{
    const run=JSON.parse(sessionStorage.getItem(storageKey)||'null');
    if(!run||!Array.isArray(run.bossHits)||run.bossHits.length!==3||!Number.isInteger(run.cleared)||run.cleared<0||run.cleared>3)return;
    mode='finished';state.hits=run.hits;state.cleared=run.cleared;state.bossHits=run.bossHits;state.wave=Math.min(3,run.cleared+1);state.hp=run.reason==='victory'?100:0;state.boss=run.cleared===3?0:requiredHits[state.wave-1]*10-(run.bossHits[state.wave-1]||0)*10;
    document.getElementById('overlay-title').textContent='Your trial is complete.';
    document.getElementById('overlay-copy').textContent=run.cleared+' of 3 bosses defeated · Score '+scoreOf(run).toLocaleString('en-US');
    start.textContent='Try again';renderResult(run);setLocked(false);
  }catch{}
}
function activeViewport(){const r=canvas.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;}
window.addEventListener('keydown',e=>{if(e.target.closest?.('[contenteditable]')||!activeViewport())return;const k=e.key.toLowerCase();if(mode!=='playing'){if(k==='enter'&&e.target===canvas)startRun();return;}if([' ','arrowup','arrowleft','arrowright','x','a','d','w'].includes(k)){e.preventDefault();keys[k]=true;if(!e.repeat&&[' ','arrowup','w'].includes(k))jump();if(!e.repeat&&k==='x')attack();}});
window.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});window.addEventListener('blur',()=>keys={});
document.querySelectorAll('[data-act]').forEach(b=>{const a=b.dataset.act;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(a==='jump')jump();else if(a==='attack')attack();else keys[a]=true;});['pointerup','pointercancel','lostpointercapture'].forEach(k=>b.addEventListener(k,()=>keys[a]=false));});
function tick(dt){
 const s=state;s.time+=dt;s.attack=Math.max(0,s.attack-dt);s.cooldown=Math.max(0,s.cooldown-dt);s.flash=Math.max(0,s.flash-dt);s.birdflash=Math.max(0,s.birdflash-dt);
 const direction=(keys.arrowright||keys.d||keys.right?1:0)-(keys.arrowleft||keys.a||keys.left?1:0);if(direction){s.face=direction;s.x=Math.max(48,Math.min(W-48,s.x+direction*280*dt));}
 s.vy+=1200*dt;s.y+=s.vy*dt;if(s.y>=ground){s.y=ground;s.vy=0;}
 if(s.boss<=0){s.defeatWait-=dt;if(s.defeatWait<=0){if(s.wave===3){result('victory');return;}s.wave++;s.boss=60+10*(s.wave-1);s.nextShot=s.time+1.0;s.hp=Math.min(100,s.hp+15);hud();}return;}
 s.birdx=720+Math.sin(s.time*1.05+s.wave*.7)*130;s.birdy=181+Math.sin(s.time*2.3)*23;
 if(s.time>=s.nextShot){s.nextShot=s.time+Math.max(.7,1.65-.18*s.wave);const dx=s.x-s.birdx;let vx=(dx>=0?1:-1)*(300+s.wave*42);s.shots.push({x:s.birdx+(dx>=0?20:-20),y:ground-29,vx});}
 for(const p of s.shots){p.x+=p.vx*dt;if(Math.abs(p.x-s.x)<33&&p.y>s.y-60&&p.y<s.y+3&&!p.dead){p.dead=true;if(s.flash<=0){s.hp=Math.max(0,s.hp-35);s.hitTaken++;s.flash=.45;hud();if(s.hp===0){result('death');return;}}}}
 s.shots=s.shots.filter(p=>!p.dead&&p.x>-30&&p.x<W+30);
}
function loop(now){let dt=Math.min(.04,(now-stamp)/1000||0);stamp=now;if(mode==='playing'&&activeViewport()&&!document.hidden)tick(dt);draw(state,mode==='playing'?state.time:0);requestAnimationFrame(loop);}
restoreResult();if(mode==='ready'&&location.hash&&location.hash!=='#top'){history.replaceState(null,'',location.pathname+location.search);window.scrollTo(0,0);}hud();requestAnimationFrame(loop);
})();
