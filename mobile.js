'use strict';
/* Independent, touch-friendly inline graphics for narrow screens. */
(()=>{
const media=matchMedia('(max-width:760px)');
const W=340, M=5, BW=330;
const stepConfig=(i,j)=>({state:j,group:i===1?(j===1?'Other challenging':'Soulslike'):i===3&&j===1?'Soulslike':'all',mode:i===1?(j===2?'both':'early'):i===2?(j===2?'strict':'medians'):i===4?(j===2?'positive_percent':'review_count'):'default',page:0});
const axis=(y,label='Achievement recorded (%)')=>xAxis(M,BW,y,[0,25,50,75,100],null,label).replace('x="5" y="'+(y+17)+'"','x="5" y="'+(y+17)+'"');
const topLabel=(name,value,y,strong=false)=>txt(M,y,name,'class="svg-label" '+(strong?'font-weight="700"':''))+txt(W-M,y,value,'class="svg-label" text-anchor="end" font-weight="700"');
const sectionBar=(y,lo,hi,c,id,proxy=false)=>rect(M,y,BW,13,'fill="#eeeee8"')+bar(M,y,BW,13,lo,hi,c,id,proxy);
const legendFocus='<span><i style="background:'+accent+'"></i>Current focus</span><span><i style="background:#a0a297"></i>Other recorded rates</span><span><i class="range"></i>Plausible additional endings</span>';
const figSource=(i)=>document.querySelector('#figure-'+i+' .figure-caption').textContent;
function mobileProgress(f,c,id){
 const all=[{label:'Steam baseline',value:100},...stages,{label:'Any recorded ending',value:ds.completion_low,hi:ds.completion_high}];
 const indices=c.state===0?[0,1,2]:c.state===1?[1,2,3]:[0,2,3,4,8,9].filter(i=>i<all.length);
 // The last panel shows every selected milestone for a full, directly comparable sequence.
 const chosen=c.state===2?all.map((_,i)=>i):indices;
 let z='';chosen.forEach((i,j)=>{const a=all[i],y=13+j*39,highlight=c.state===0?i===2:c.state===1?i===2||i===3:i>=7,hi=a.hi??a.value,cc=highlight?accent:'#a0a297';z+=topLabel(a.label,bounded(a.value,hi),y,highlight)+sectionBar(y+6,a.value,hi,cc,'hatch-'+id+'-'+(highlight?0:3))});
 const bottom=chosen.length*39+4;z+=axis(bottom);
 fparts(f,c.state===0?'Most record the first boss':c.state===1?'The largest selected gap: '+fmt(gap)+' pp':'What we know about the ending','Dark Souls III · selected milestones',legendFocus,figSource(0),svg(W,bottom+41,id,z,'Recorded Dark Souls III progression'),c.state===0?'First boss: '+pct(stages[1].value):c.state===1?'Gundyr '+pct(stages[1].value)+' · Vordt '+pct(stages[2].value):'Any ending: '+range(ds));
 f.querySelector('.chart-hover').textContent='';
}
function mobileBoss(f,c,id){
 let list=G.filter(g=>['boss','route boss'].includes(g.early_kind)&&(c.group==='all'||g.group===c.group)).sort((a,b)=>a.early_percent-b.early_percent);
 const focus=['Thymesia','The Surge','Lies of P'];
 if(c.state===0&&c.group==='Soulslike'){list=[...focus.map(n=>list.find(g=>g.title===n)).filter(Boolean),...list.filter(g=>!focus.includes(g.title))]}
 const total=list.length,limit=5,pages=Math.max(1,Math.ceil(total/limit));c.page=Math.min(c.page,pages-1);const selected=list.slice(c.page*limit,(c.page+1)*limit);
 const both=c.mode==='both',rowH=both?78:42;let z='';
 selected.forEach((g,i)=>{const y=14+i*rowH,name=short(g.title)+(g.early_kind==='route boss'?' *':''),col=color(g);
  let inside=topLabel(name,pct(g.early_percent),y,focus.includes(g.title))+sectionBar(y+6,g.early_percent,g.early_percent,col,'');
  if(both&&g.completion_low!==null){inside+=txt(M,y+34,'Final marker','class="svg-tick"')+txt(W-M,y+34,range(g),'class="svg-tick" text-anchor="end" font-weight="700"')+sectionBar(y+40,g.completion_low,g.completion_high,ink,'hatch-'+id+'-3',!['direct','ending interval'].includes(g.completion_kind))}
  inside+=rect(0,y-13,W,rowH-2,'fill="transparent"');z+=mark(g,inside,g.early_name+' · '+pct(g.early_percent)+(both?' · final '+range(g):''))
 });
 const bottom=selected.length*rowH+4;z+=axis(bottom,'Recorded attainment (%)');
 const buttonsHtml=groupButtons(c)+buttons([['early','Early only'],['both','Include final']],c.mode,'mode');
 fparts(f,both?'Early and final markers':'Early recorded boss victories',total+' eligible titles · '+(c.group==='all'?'all three groups':c.group===groups[0]?'soulslike & adjacent':c.group),groupLegend()+(both?'<span><i style="background:'+ink+'"></i>Final marker</span>'+rangeLegend:''),figSource(1),svg(W,bottom+41,id,z,'Early boss achievement percentages'),(c.state===0&&c.group===groups[0]?'Highlighted examples first. ':'')+'Tap a row for achievement details.',buttonsHtml);
 f.querySelector('.chart-hover').textContent='Tap any game for the exact marker.';
 const pager=document.createElement('div');pager.className='mobile-pagination';pager.innerHTML='<button data-page="-1" '+(c.page===0?'disabled':'')+'>← Previous</button><span>'+Math.min(total,c.page*limit+1)+'–'+Math.min(total,(c.page+1)*limit)+' of '+total+'</span><button data-page="1" '+(c.page>=pages-1?'disabled':'')+'>Next →</button>';
 f.querySelector('.viz').after(pager);
}
function mobileMedians(strict,id){
 let z='';groups.forEach((g,i)=>{const m=D.summary[g],lo=strict?m.strict_low:m.median_low,hi=strict?m.strict_high:m.median_high,n=strict?m.strict_n:m.complete_n,y=15+i*56;z+=topLabel(g===groups[0]?'Soulslike & adjacent':g,bounded(lo,hi),y,true)+sectionBar(y+6,lo,hi,colors[i],'hatch-'+id+'-'+i)+txt(M,y+35,'n = '+n,'class="svg-tick"')});
 z+=axis(173,'Median final-marker attainment (%)');return svg(W,214,id,z,'Group medians with lower and upper bounds');
}
function mobileDistribution(id){
 let z='';groups.forEach((group,i)=>{const sel=G.filter(g=>g.group===group&&g.completion_low!==null).sort((a,b)=>a.completion_low-b.completion_low),y=18+i*91;z+=topLabel(group===groups[0]?'Soulslike & adjacent':group,'n = '+sel.length,y,true)+ln(M,y+63,W-M,y+63,'stroke="'+line+'"');sel.forEach((g,j)=>{const px=M+BW*g.completion_low/100,ex=M+BW*g.completion_high/100,cy=y+26+(j%4)*10,proxy=!['direct','ending interval'].includes(g.completion_kind);let a=g.completion_high>g.completion_low?rect(px,cy-2.5,ex-px,5,'fill="url(#hatch-'+id+'-'+i+')" stroke="'+colors[i]+'" stroke-opacity=".4"'):'';a+=circle(px,cy,4,'fill="'+(proxy?paper:colors[i])+'" stroke="'+colors[i]+'" stroke-width="'+(proxy?1.7:1)+'"')+circle(px,cy,9,'fill="transparent"');z+=mark(g,a)})});z+=axis(289,'Final-marker attainment (%)');return svg(W,330,id,z,'Each game as a mark with possible ending bounds');
}
function mobileGroups(f,c,id){
 const strict=c.mode==='strict',individual=c.mode==='individual';fparts(f,individual?'Each game tells a different story':strict?'Final markers excluding proxies':'Median recorded final marker',individual?'60 titles · one mark per game':strict?'Direct completion and ending bounds':'Equal weight per game',groupLegend()+rangeLegend,figSource(2),individual?mobileDistribution(id):mobileMedians(strict,id),individual?'Tap a point for game details.':strict?'47 games after excluding proxies.':'The challenging-game median ranges overlap.',buttons([['medians','Group medians'],['individual','Each game'],['strict','Exclude proxies']],c.mode,'mode'));
 if(!individual)f.querySelector('.chart-hover').textContent=''
}
function mobileScatter(f,c,id,i){
 const duration=i===3,key=duration?'hours':c.mode==='positive_percent'?'positive_percent':'review_count',log=key==='review_count',all=c.group==='all',sel=G.filter(g=>g.completion_low!==null&&g[key]!=null&&(all||g.group===c.group));
 const x=49,y=23,bw=274,bh=226, H=300,maxX=duration?70:100,xv=v=>x+v/maxX*bw,yv=v=>y+bh*(1-(log?(Math.log10(v)-2)/4:v/100));
 let z='';const xt=duration?[0,20,40,60,70]:[0,25,50,75,100],yt=log?[100,1000,10000,100000,1000000]:[0,25,50,75,100];
 xt.forEach(v=>{const a=xv(v);z+=ln(a,y,a,y+bh,'stroke="'+line+'" stroke-dasharray="2 4"')+txt(a,y+bh+15,duration?v:v+'%','class="svg-tick" text-anchor="middle"')});
 yt.forEach(v=>{const a=yv(v);z+=ln(x,a,x+bw,a,'stroke="'+line+'" stroke-dasharray="2 4"')+txt(x-6,a+4,log?(v===1e6?'1m':v>=1000?v/1000+'k':v):v+'%','class="svg-tick" text-anchor="end"')});
 z+=ln(x,y,x,y+bh,'stroke="'+muted+'"')+ln(x,y+bh,x+bw,y+bh,'stroke="'+muted+'"')+txt(x+bw/2,y+bh+35,duration?'Main-story duration (hours)':'Recorded final marker (%)','class="svg-axis-label" text-anchor="middle"')+txt(12,8,duration?'Final marker (%)':log?'English reviews (log scale)':'Positive English reviews (%)','class="svg-axis-label"');
 for(const g of sel){const cc=color(g),lo=g.completion_low,hi=g.completion_high,px=duration?xv(g.hours):xv(lo),py=duration?yv(lo):yv(g[key]),ex=duration?px:xv(hi),ey=duration?yv(hi):py,proxy=!['direct','ending interval'].includes(g.completion_kind);let a='';if(hi>lo)a+=ln(px,py,ex,ey,'stroke="'+cc+'" stroke-width="6" stroke-opacity=".24"')+ln(px,py,ex,ey,'stroke="'+cc+'" stroke-width="1.2" stroke-dasharray="2 2"');a+=circle(px,py,4.5,'fill="'+(proxy?paper:cc)+'" stroke="'+cc+'" stroke-width="'+(proxy?1.8:1)+'"')+circle(px,py,9,'fill="transparent"');z+=mark(g,a,range(g)+' · '+(duration?fmt(g.hours)+' h':log?num(g.review_count)+' reviews':pct(g.positive_percent)+' positive'))}
 const label=sel.find(g=>g.appid===1245620);if(label&&(duration||log)){const px=duration?xv(label.hours):xv(label.completion_low),py=duration?yv(label.completion_low):yv(label[key]);z+=txt(px>270?px-7:px+7,py-8,'Elden Ring','font-size="11" fill="'+ink+'" text-anchor="'+(px>270?'end':'start')+'" paint-order="stroke" stroke="'+paper+'" stroke-width="3"')}
 const assoc=all?as[key].all:as[key].groups[c.group],title=duration?'Time to beat vs final progress':log?'Review volume vs final progress':'Positive reviews vs final progress';
 fparts(f,title,sel.length+' games · '+(all?'all groups':c.group),groupLegend()+rangeLegend,figSource(i),svg(W,H,id,z,title),'Spearman ρ (lower / upper): '+rpair(assoc)+' · n = '+assoc.n,groupButtons(c)+(duration?'':buttons([['review_count','Review count'],['positive_percent','Positive %']],c.mode,'mode')));
 f.querySelector('.chart-hover').textContent='Tap a point to see its game and achievement.';
}
function render(f,c,i,id){
 f.querySelector('.mobile-pagination')?.remove();
 if(i===0)mobileProgress(f,c,id);else if(i===1)mobileBoss(f,c,id);else if(i===2)mobileGroups(f,c,id);else mobileScatter(f,c,id,i)
}
chapters.forEach((chapter,i)=>chapter.steps.forEach((step,j)=>{
 const article=document.getElementById('step-'+i+'-'+j),id='mobile-'+i+'-'+j,f=document.createElement('figure'),c=stepConfig(i,j);
 f.className='figure mobile-figure';f.setAttribute('aria-label',step.title);f.innerHTML='<h3 class="chart-title"></h3><p class="subtitle"></p><div class="figure-controls"></div><div class="chart-legend"></div><div class="viz"></div><p class="chart-status"></p><p class="chart-hover" aria-live="polite"></p><figcaption class="figure-caption"></figcaption>';
 article.appendChild(f);render(f,c,i,id);
 f.addEventListener('click',e=>{const b=e.target.closest('[data-field]'),p=e.target.closest('[data-page]'),m=e.target.closest('[data-id]');if(b){c[b.dataset.field]=b.dataset.value;c.page=0;render(f,c,i,id)}else if(p){c.page+=Number(p.dataset.page);render(f,c,i,id)}else if(m)inspect(f,m.dataset.id,m.dataset.extra)});
 f.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-id]')){e.preventDefault();inspect(f,e.target.dataset.id,e.target.dataset.extra)}})
}));
const final=document.getElementById('conclusion-viz');
function adaptFinal(){final.innerHTML=(media.matches?mobileMedians(false,'final-phone'):mediansMarkup(false,'final'))+'<p class="figure-note">The three group median ranges, repeated for the final takeaway. One game = one equal-weight observation.</p>'}
adaptFinal();media.addEventListener('change',adaptFinal);
})();
