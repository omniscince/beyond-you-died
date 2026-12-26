"""Validate the captured study and rebuild data.js and analysis.json without internet."""
import csv,json,statistics,pathlib
ROOT=pathlib.Path(__file__).resolve().parent
def load(n):return list(csv.DictReader((ROOT/n).open(encoding='utf-8')))
games=load('games.csv');ach=load('achievements.csv');coding={r['appid']:r for r in load('marker-coding.csv')}
assert len(games)==len({g['appid'] for g in games})
assert len(ach)==len({(a['appid'],a['achievement_id']) for a in ach})
assert all(0<=float(a['percent'])<=100 for a in ach)
lookup={(a['appid'],a['name'].strip()):float(a['percent']) for a in ach}
groupnames=['Soulslike','Other challenging','Story comparison']
number_cols=['early_percent','completion_low','completion_high','cap_percent','hours','positive_percent']
int_cols=['appid','achievements_count','hours_n','hltb_id','review_count']
for g in games:
    i=g['appid'];c=coding[i];ends=[lookup[i,n] for n in c['finish_achievements'].split('|') if n]
    cap=lookup[i,c['cap_achievement']] if c['cap_achievement'] else 100
    low=max(ends) if ends else None;high=round(min(100,sum(ends),cap),1) if ends else None
    for n,v in g.items():
        if n in number_cols:g[n]=float(v) if v else None
        elif n in int_cols:g[n]=int(v) if v else None
        elif not v:g[n]=None
    assert (g['completion_low'],g['completion_high'])==(low,high),(i,low,high)
    assert not ends or low<=high
    assert g['early_percent']==(lookup[i,c['early_achievement']] if c['early_achievement'] else None)
    assert g['achievements_count']==sum(a['appid']==i for a in ach)
stages=[dict(label=label,value=lookup['374320',name],achievement=name) for label,name in [('First bonfire','Enkindle'),('Iudex Gundyr','Iudex Gundyr'),('Vordt','Vordt of the Boreal Valley'),('Abyss Watchers','Lords of Cinder: Abyss Watchers'),('High Lord Wolnir','High Lord Wolnir'),('Pontiff Sulyvahn','Pontiff Sulyvahn'),('Twin Princes','Lord of Cinder: Lothric, Younger Prince')]]
summary={}
for group in groupnames:
 subset=[g for g in games if g['group']==group and g['completion_low'] is not None]
 strict=[g for g in subset if g['completion_kind'] in ['direct','ending interval']]
 boss=[g for g in games if g['group']==group and g['early_kind'] in ['boss','route boss']]
 summary[group]={'games':sum(g['group']==group for g in games),'complete_n':len(subset),'median_low':statistics.median(g['completion_low'] for g in subset),'median_high':statistics.median(g['completion_high'] for g in subset),'strict_n':len(strict),'strict_low':statistics.median(g['completion_low'] for g in strict),'strict_high':statistics.median(g['completion_high'] for g in strict),'boss_n':len(boss),'boss_median':statistics.median(g['early_percent'] for g in boss)}
def rank(vals):
    order=sorted(range(len(vals)),key=lambda i:vals[i]);r=[0]*len(vals);i=0
    while i<len(order):
        j=i+1
        while j<len(order) and vals[order[j]]==vals[order[i]]:j+=1
        for k in range(i,j):r[order[k]]=(i+j+1)/2
        i=j
    return r
def assoc(sub,key):
    sub=[g for g in sub if g[key] is not None and g['completion_low'] is not None]
    return {'n':len(sub),**{end:round(statistics.correlation(rank([g[key] for g in sub]),rank([g['completion_'+end] for g in sub])),2) for end in ['low','high']}}
associations={key:{'all':assoc(games,key),'groups':{group:assoc([g for g in games if g['group']==group],key) for group in groupnames}} for key in ['hours','review_count','positive_percent']}
counts={'games':len(games),'achievements':len(ach),'completion':sum(g['completion_low'] is not None for g in games),'hours':sum(g['hours'] is not None for g in games),'reviews':sum(g['review_count'] is not None for g in games),'direct_bosses':sum(g['early_kind'] in ['boss','route boss'] for g in games),'souls_bosses':sum(g['early_kind'] in ['boss','route boss'] and g['group']=='Soulslike' for g in games)}
data=dict(games=games,stages=stages,summary=summary,associations=associations,counts=counts)
(ROOT/'analysis.json').write_text(json.dumps({k:v for k,v in data.items() if k!='games'},indent=2,ensure_ascii=False),encoding='utf-8')
(ROOT/'data.js').write_text('window.STUDY = '+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
print('Validated:',counts)
