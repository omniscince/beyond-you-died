'use strict';
(()=>{
const data=window.STUDY,games=data.games,ds=games.find(g=>g.appid===374320);
const groups=['Soulslike','Other challenging','Story comparison'];
const fmt=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:1});
const num=v=>Number(v).toLocaleString('en-US');
const pct=v=>fmt(v)+'%';
const bounds=(l,h)=>l===h?pct(l):fmt(l)+'–'+pct(h);
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const item=name=>games.find(g=>g.title===name);
const stage=name=>data.stages.find(s=>s.label===name);
const el=id=>document.getElementById(id);
const a=data.stages[1].value,b=data.stages[2].value;
el('gap-number').innerHTML=fmt(a-b)+'<span> pp</span>';
el('steam-bridge').innerHTML='Your run is fictional. In real games we can follow recorded achievements, but we cannot see the instant a player gives up.';
el('elden-reviews').textContent=num(item('Elden Ring').review_count);

function drawBars(target,rows){
 target.innerHTML=rows.map(r=>'<div class="story-bar '+(r.focus?'focus':'')+'" style="--bar-color:'+r.color+'"><div class="story-bar-label"><span>'+escape(r.label)+(r.note?' <small>'+escape(r.note)+'</small>':'')+'</span><b>'+bounds(r.lo,r.hi??r.lo)+'</b></div><div class="story-bar-track" role="img" aria-label="'+escape(r.label+': '+bounds(r.lo,r.hi??r.lo))+'"><div class="story-bar-fill" style="width:'+r.lo+'%"></div>'+((r.hi??r.lo)>r.lo?'<div class="story-bar-bound" style="left:'+r.lo+'%;width:'+(r.hi-r.lo)+'%"></div>':'')+'</div></div>').join('')+'<div class="bar-axis" aria-hidden="true">'+[0,25,50,75,100].map(n=>'<span>'+n+'%</span>').join('')+'</div>';
}
const neutral='#899184',focus='var(--accent)';
drawBars(el('progress-chart'),[
 {label:'First bonfire',lo:data.stages[0].value,color:neutral},
 {label:'Iudex Gundyr',lo:a,color:focus,note:'first boss',focus:true},
 {label:'Vordt',lo:b,color:focus,note:'second boss',focus:true},
 {label:'Twin Princes',lo:data.stages.find(s=>s.label.includes('Lothric')||s.label.includes('Twin Princes'))?.value??ds.completion_high,color:neutral},
 {label:'Any recorded ending',lo:ds.completion_low,hi:ds.completion_high,color:neutral}
]);
drawBars(el('boss-chart'),['Thymesia','The Surge','Dark Souls III','Lies of P'].map((name,i)=>{const g=item(name);return{label:name,lo:g.early_percent,color:i===0||i===3?focus:'#899184',focus:i===0||i===3}}));
const groupColors=['#a0442e','#657745','#426b79'];
drawBars(el('genre-chart'),groups.map((g,i)=>({label:g===groups[0]?'Soulslike & adjacent':g,note:'n = '+data.summary[g].complete_n,lo:data.summary[g].median_low,hi:data.summary[g].median_high,color:groupColors[i]})));

const mq=matchMedia('(max-width:760px)');
const t=(x,y,s,cls,align='start')=>'<text x="'+x+'" y="'+y+'" class="'+cls+'" text-anchor="'+align+'">'+escape(s)+'</text>';
const l=(x1,y1,x2,y2,cls)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="'+cls+'"/>';
const c=(x,y,r,cls)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="'+cls+'"/>';
function scatter(id,duration){
 const mobile=mq.matches,W=mobile?340:630,H=mobile?298:342, x=mobile?40:52,y=28,bw=W-x-18,bh=H-y-47;
 const xMax=duration?70:100, xv=v=>x+v/xMax*bw, yv=v=>y+bh*(1-(duration?v/100:(Math.log10(v)-2)/4));
 const selected=duration?[
  {title:'Getting Over It',label:'Getting Over It',align:'start',dx:10,dy:-10},
  {title:"Marvel's Spider-Man Miles Morales",label:'Miles Morales',align:'start',dx:10,dy:-12},
  {title:'Elden Ring',label:'Elden Ring',align:'end',dx:-9,dy:-11}
 ]:[
  {title:'Elden Ring',label:'Elden Ring',align:'start',dx:10,dy:17},
  {title:"Marvel's Spider-Man Miles Morales",label:'Miles Morales',align:'end',dx:-10,dy:19},
  {title:'Furi',label:'Furi',align:'end',dx:-8,dy:18}
 ];
 const selectedIds=new Set(selected.map(o=>item(o.title)?.appid));
 const rows=games.filter(g=>g.completion_low!==null&&(duration?g.hours!=null:g.review_count>0));
 let z='';
 const xt=duration?(mobile?[0,20,40,60,70]:[0,10,20,30,40,50,60,70]):[0,25,50,75,100];
 const yt=duration?[0,25,50,75,100]:[100,1000,10000,100000,1000000];
 xt.forEach(v=>{const p=xv(v);z+=l(p,y,p,y+bh,'gridline')+t(p,y+bh+17,duration?fmt(v):pct(v),'tick-label','middle')});
 yt.forEach(v=>{const p=yv(v);z+=l(x,p,x+bw,p,'gridline')+t(x-6,p+4,duration?pct(v):(v===1000000?'1m':v>=1000?v/1000+'k':v),'tick-label','end')});
 z+=l(x,y,x,y+bh,'axis-line')+l(x,y+bh,x+bw,y+bh,'axis-line');
 z+=t(x,12,duration?'Recorded final marker (%)':'English reviews (log scale)','axis-label')+t(x+bw/2,H-7,duration?'Main-story duration (hours)':'Recorded final marker (%)','axis-label','middle');
 const pos=g=>duration?[xv(g.hours),yv(g.completion_low)]:[xv(g.completion_low),yv(g.review_count)];
 for(const g of rows){if(selectedIds.has(g.appid))continue;const [p,q]=pos(g);z+=c(p,q,mobile?2.4:3.3,'context-point')}
 for(const s of selected){
  const g=item(s.title);if(!g)continue;const [p,q]=pos(g);
  if(g.completion_high>g.completion_low){
   const end=duration?[p,yv(g.completion_high)]:[xv(g.completion_high),q];z+=l(p,q,end[0],end[1],'selected-range');
  }
  z+=c(p,q,mobile?5:6,'selected-point');
  let tx=p+s.dx,ty=q+s.dy,align=s.align;
  // Keep selected labels within the plot on narrow viewports.
  if(!duration&&s.title==='Furi'){align='start';tx=p+9;ty=q+18}
  if(!duration&&s.title.includes('Miles')){align='start';tx=p+9;ty=q+20}
  z+=l(p,q,tx+(align==='end'?2:-2),ty+(s.dy<0?4:-8),'leader');
  z+=t(tx,ty,s.label,'point-name',align);
  if(!mobile) z+=t(tx,ty+13,duration?fmt(g.hours)+' h · '+bounds(g.completion_low,g.completion_high):num(g.review_count)+' reviews','point-value',align);
 }
 const title=duration?'Final-marker attainment vs main-story duration':'English Steam review count vs final-marker attainment';
 el(id).innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+escape(title+'. '+rows.length+' games; three named illustrative examples, all others muted. Selected intervals marked with dashed lines.')+'">'+z+'</svg>';
}
function renderScatter(){scatter('duration-chart',true);scatter('reviews-chart',false)}
renderScatter();mq.addEventListener('change',renderScatter);
let queued=false;addEventListener('scroll',()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;const max=document.documentElement.scrollHeight-innerHeight;el('reading-progress').style.width=(max>0?scrollY/max*100:0)+'%'})},{passive:true});
})();
