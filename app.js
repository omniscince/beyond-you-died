'use strict';
const ink='#242322', muted='#71706b', gray='#9b9890', faint='#dedbd4', accent='#a6412d';
const chapterData=[
{title:'The journey from first flame to final boss',nav:'The funnel',kicker:'REAL DATA · DARK SOULS III',steps:[
['At the starting line','Add the opening context and explain the denominator.'],
['Beyond the first boss','Add your analysis of the drop between early story milestones.'],
['How far do players get?','Add your interpretation of the late-game milestone and the ending bounds.']],titles:['Almost everyone lights a bonfire','The biggest selected gap is after Gundyr','Completion is an interval, not a number'],subs:['Achievement attainment (%) · all tracked players','The largest selected adjacent gap is 18.0 percentage points','Twin Princes bounds any recorded ending under standard progression'],note:'Real snapshot: Steam Global Achievements, 16 Dec 2026. Selected milestones on a conventional route; gaps are not churn. Ending interval assumes Twin Princes is mandatory and achievements are recorded correctly.'},
{title:'Which game has the highest wall?',nav:'First-boss barriers',kicker:'MIXED · REAL DS III + SYNTHETIC EXAMPLES',steps:[
['The early barrier','Add the selection criteria for soulslike games and define the first boss.'],
['From first boss to ending','Add your cross-game comparison and discuss gap sizes.'],
['Comparability matters','Add the limitations of optional bosses, nonlinear worlds and alternative endings.']],titles:['How many reach the first boss?','How much separates start from finish?','Some endings can only be bounded'],subs:['First-boss achievements · prototype comparison','First-boss rate and completion estimate (%)','DS III: completion interval, not a single measured value'],note:'Only DS III is measured. All other game values are synthetic layout examples. First-boss definitions and completion measures are not yet harmonised.'},
{title:'Is it really a soulslike problem?',nav:'Genre comparison',kicker:'ILLUSTRATIVE COMPARISON · NOT FINDINGS',steps:[
['Define the comparison group','Add the rationale for matching action RPGs and action-adventure games.'],
['Compare completion','Add your interpretation after collecting comparable completion data.'],
['Test the hypothesis','Add differences, uncertainty and alternative explanations.']],titles:['Completion is not guaranteed in either genre','Compare like with like','Look at the distribution, not just one game'],subs:['Example completion rates · synthetic except DS III interval','Soulslikes in rust, comparison titles in dark gray','The example points show the intended analysis only'],note:'Demonstration data, not actual genre rates. DS III interval 26.3–42.7% under the mandatory Twin Princes and achievement-recording assumptions.'},
{title:'Does a longer game mean a lower finish rate?',nav:'Time to finish',kicker:'ILLUSTRATIVE · SYNTHETIC HOURS AND RATES',steps:[
['Measuring duration','Add the HowLongToBeat main-story definition and collection method.'],
['Look for a relationship','Add your scatter plot analysis when real duration and completion values are available.'],
['Consider other factors','Add confounding factors such as release date, game structure and audience.']],titles:['Plot time against completion','Does a pattern emerge?','There may be more than one explanation'],subs:['Main story hours × completion rate (%)','Synthetic points illustrate a possible negative association','Genre, price and audience could confound the association'],note:'All values on this chart are synthetic examples. Replace with verified HowLongToBeat times and Steam achievement rates before analysis.'},
{title:'Does difficulty sell?',nav:'Popularity & reviews',kicker:'ILLUSTRATIVE · SYNTHETIC RATINGS AND RATES',steps:[
['Choose a popularity measure','Add the definition of review count, peak players or estimated popularity.'],
['Compare appreciation and completion','Add the result of the relationship analysis.'],
['Difficulty and accessibility','Add your interpretation and discussion of Easy Mode without assuming causation.']],titles:['Players may love a game they never finish','Popularity is a different metric','Correlation is not causation'],subs:['Completion rate × positive review share (%)','Switching the view to example review counts','Return to ratings and discuss the limitations'],note:'All values on this chart are synthetic. Review count is not sales; ratings and aggregate completion cannot identify the same players.'}
];
const exampleGames=[
{name:'Dark Souls III',first:85.7,low:26.3,high:42.7,real:true,soul:true},
{name:'Elden Ring',first:74,finish:40,soul:true},
{name:'Sekiro',first:83,finish:34,soul:true},
{name:'Lies of P',first:78,finish:45,soul:true},
{name:'Black Myth: Wukong',first:89,finish:58,soul:true},
{name:'Hogwarts Legacy',finish:39,soul:false},
{name:'Spider-Man',finish:62,soul:false},
{name:'God of War',finish:51,soul:false}
];
const xesc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg=(content, height=340)=>'<svg viewBox="0 0 600 '+height+'" role="img" xmlns="http://www.w3.org/2000/svg">'+content+'</svg>';
const txt=(x,y,s,opts='')=>'<text x="'+x+'" y="'+y+'" fill="'+ink+'" font-size="13" '+opts+'>'+xesc(s)+'</text>';
const line=(x1,y1,x2,y2,color=faint,w=1,extra='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" stroke-width="'+w+'" '+extra+'/>';
const circ=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const rect=(x,y,w,h,c,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+h+'" fill="'+c+'" '+extra+'/>';
function axisX(left,right,y,max=100,values=[0,25,50,75,100],suffix='%'){
 return values.map(v=>txt(left+(right-left)*v/max,y,v+suffix,'text-anchor="middle" fill="'+muted+'" font-size="11"')).join('');
}
function funnel(step){
 const vals=[100,93.9,85.7,67.7,55,42.7], labels=['Steam population','First bonfire','Iudex Gundyr','Vordt','Abyss Watchers','Twin Princes']; const focus=[[0,1,2],[2,3],[4,5]][step]; const left=170,right=530,w=right-left;
 let s='';
 vals.forEach((v,i)=>{let y=24+i*47,fill=focus.includes(i)?(step===1?accent:ink):gray;s+=txt(0,y+19,labels[i],'font-size="13"');s+=rect(left,y,w*v/100,26,fill);s+=txt(left+w*v/100+8,y+19,v.toFixed(i===0?0:1)+'%','font-size="12" font-weight="'+(focus.includes(i)?'700':'400')+'"');});
 if(step===1){s+=txt(left+4,331,'18.0 pp gap between the two boss achievements','fill="'+accent+'" font-weight="700" font-size="12"');}
 else if(step===2){let a=left+w*.263,b=left+w*.427;s+=txt(0,317,'Any recorded ending','font-size="13"');s+=line(a,312,b,312,accent,4)+line(a,305,a,319,accent,1.5)+line(b,305,b,319,accent,1.5);s+=txt(b+8,317,'26.3–42.7%','font-size="12" font-weight="700"');s+=axisX(left,right,342);}
 else s+=axisX(left,right,331);
 return svg(s,355);
}
function compare(step,genre=false){
 const rows=genre?exampleGames:exampleGames.slice(0,5),left=182,right=566,w=right-left;let s='';
 const y0=38,dy=genre?36:50;
 rows.forEach((g,i)=>{let y=y0+i*dy,first=left+w*(g.first||0)/100,finish=left+w*(g.finish||0)/100,em=genre?(step===0||step===2||!g.soul):(step!==2||g.real),c=genre?(g.soul?accent:ink):accent;
 s+=txt(0,y+5,g.name+(g.real?' *':''),'font-size="13" fill="'+(em?ink:muted)+'"');
 if(!genre&&g.first){if(step!==0){let end=g.real?left+w*g.high/100:finish;s+=line(end,y,first,y,faint,2);}s+=circ(first,y,5,step===0?ink:gray);s+=txt(first+8,y-8,g.first+'%','font-size="11" fill="'+muted+'"');}
 if(genre||step!==0){if(g.real){let a=left+w*g.low/100,b=left+w*g.high/100;s+=line(a,y,b,y,c,4);s+=line(a,y-6,a,y+6,c,1.5)+line(b,y-6,b,y+6,c,1.5);if(step===2||genre)s+=txt((a+b)/2,y-10,'26.3–42.7','text-anchor="middle" fill="'+c+'" font-size="10"');}else{s+=circ(finish,y,5,c);s+=txt(finish+8,y+4,g.finish+'%','font-size="11" fill="'+c+'"');}}
 });
 let bottom=y0+rows.length*dy+6;s+=axisX(left,right,bottom);
 return svg(s,bottom+14);
}
function scatter(step,type){
 const reviewCount=type===5&&step===1; const length=type===4;
 const points=[{n:'DS III',x:32,y:37,r:94,c:180},{n:'Elden Ring',x:57,y:40,r:92,c:630},{n:'Sekiro',x:30,y:34,r:96,c:120},{n:'Lies of P',x:28,y:45,r:91,c:80},{n:'Wukong',x:38,y:58,r:93,c:390},{n:'Hogwarts',x:29,y:39,r:90,c:210},{n:'Spider-Man',x:17,y:62,r:95,c:70},{n:'God of War',x:21,y:51,r:94,c:100}];
 let l=55,r=570,t=22,b=281,maxx=length?70:100,maxy=length?100:reviewCount?700:100;const X=v=>l+(r-l)*v/maxx,Y=v=>b-(b-t)*v/maxy;
 let s='';
 const ys=reviewCount?[0,200,400,600]:[0,25,50,75,100];ys.forEach(v=>{s+=line(l,Y(v),r,Y(v),v===0?gray:faint,1);s+=txt(l-8,Y(v)+4,v+(reviewCount?'k':'%'),'text-anchor="end" font-size="11" fill="'+muted+'"');});
 const xs=length?[0,10,20,30,40,50,60,70]:[0,25,50,75,100];
 xs.forEach(v=>s+=txt(X(v),b+17,v+(length?'h':'%'),'text-anchor="middle" font-size="11" fill="'+muted+'"'));
 const off=[[7,-9],[7,-9],[-7,17],[-9,-9],[7,-9],[8,18],[-8,-10],[8,17]];
 points.forEach((p,i)=>{let x=X(length?p.x:p.y),y=Y(length?p.y:reviewCount?p.c:p.r),highlight=step===1||step===2&&i>=5,c=highlight?(i>=5?ink:accent):gray;s+=circ(x,y,5,c);if(step!==0&&(length||reviewCount||i===1||i===2||i===6))s+=txt(x+off[i][0],y+off[i][1],p.n,'font-size="10" fill="'+c+'" text-anchor="'+(off[i][0]<0?'end':'start')+'"');});
 s+=txt((l+r)/2,322,length?'Main story duration (hours)':'Completion rate (%)','text-anchor="middle" font-size="12" fill="'+muted+'"');
 return svg(s,335);
}
function getChart(idx,step){if(idx===0)return funnel(step);if(idx===1)return compare(step);if(idx===2)return compare(step,true);return scatter(step,idx+1);}
function legend(idx,step){if(idx===1)return '<span><i style="background:'+gray+'"></i>First boss</span>'+(step!==0?'<span><i style="background:'+accent+'"></i>Completion / interval</span>':'')+'<span>* Real Steam snapshot</span>';if(idx===2)return '<span><i style="background:'+accent+'"></i>Soulslike / adjacent</span><span><i style="background:'+ink+'"></i>Other action games</span><span>* DS III interval</span>';if(idx>=3)return '<span><i style="background:'+gray+'"></i>Example game</span><span>All values synthetic</span>';return '';}
const chapters=document.getElementById('chapters');
chapterData.forEach((d,i)=>{
 const sec=document.createElement('section');sec.className='chapter';sec.id='chapter-'+(i+1);
 sec.innerHTML='<header class="chapter-heading"><span class="chapter-no">CHAPTER 0'+(i+1)+'</span><h2>'+xesc(d.title)+'</h2></header><div class="scrolly"><div class="steps">'+d.steps.map((st,j)=>'<article class="step'+(j===0?' active':'')+'" data-step="'+j+'"><div class="step-label">Writing space '+(j+1)+' of 3</div><h3>'+xesc(st[0])+'</h3><div class="blank" contenteditable="true" role="textbox" aria-multiline="true" aria-label="'+xesc(st[0])+' draft" data-key="'+i+'-'+j+'" data-placeholder="'+xesc(st[1])+'"></div></article>').join('')+'</div><aside class="chart-card" aria-label="Scroll-driven chart"><div class="chart-kicker">'+xesc(d.kicker)+'</div><h3 class="chart-title"></h3><p class="sub"></p><div class="chart-holder" role="img"></div><div class="legend"></div><div class="step-indicators">'+d.steps.map((_,j)=>'<button aria-label="Go to writing space '+(j+1)+'" data-jump="'+j+'"></button>').join('')+'</div><p class="figure-note">'+xesc(d.note)+'</p></aside></div>';
 chapters.append(sec);
 const activate=j=>{sec.querySelectorAll('.step').forEach((el,k)=>el.classList.toggle('active',j===k));sec.querySelector('.chart-title').textContent=d.titles[j];sec.querySelector('.sub').textContent=d.subs[j];sec.querySelector('.chart-holder').innerHTML=getChart(i,j);sec.querySelector('.chart-holder').setAttribute('aria-label',d.titles[j]+' — '+d.subs[j]);sec.querySelector('.legend').innerHTML=legend(i,j);sec.querySelectorAll('[data-jump]').forEach((el,k)=>{el.classList.toggle('active',j===k);el.setAttribute('aria-current',j===k?'step':'false');});};
 activate(0);sec.querySelectorAll('[data-jump]').forEach(b=>b.addEventListener('click',()=>sec.querySelector('[data-step="'+b.dataset.jump+'"]').scrollIntoView({block:'center',behavior:'smooth'})));
 let last=0;const update=()=>{let nearest=0,dist=Infinity;const target=window.innerHeight*(window.innerWidth<=800?.78:.5);sec.querySelectorAll('.step').forEach((el,j)=>{let r=el.getBoundingClientRect(),dd=Math.abs(r.top+r.height/2-target);if(dd<dist){dist=dd;nearest=j;}});if(nearest!==last){last=nearest;activate(last);}};
 window.addEventListener('scroll',update,{passive:true});
 const a=document.createElement('a');a.href='#'+sec.id;a.textContent=d.nav;document.getElementById('toc').append(a);
});
const blanks=document.querySelectorAll('.blank');
blanks.forEach(el=>{try{const text=localStorage.getItem('byd-draft-'+el.dataset.key);if(text)el.textContent=text;}catch{}el.addEventListener('input',()=>{try{localStorage.setItem('byd-draft-'+el.dataset.key,el.innerText);}catch{}});el.addEventListener('paste',e=>{e.preventDefault();let text=e.clipboardData.getData('text/plain');document.execCommand('insertText',false,text);});});
document.getElementById('reset-drafts').addEventListener('click',()=>{if(confirm('Clear all local research drafts?'))blanks.forEach(el=>{el.textContent='';try{localStorage.removeItem('byd-draft-'+el.dataset.key);}catch{}});});
function reading(){document.getElementById('progress').style.width=(100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'%';}window.addEventListener('scroll',reading,{passive:true});reading();
