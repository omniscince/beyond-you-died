"""Collect a NEW Steam snapshot via public pages; does not update existing analysis."""
import csv, json, datetime, pathlib, re, html, urllib.request, concurrent.futures
ROOT=pathlib.Path(__file__).resolve().parent
OUT=ROOT/'fresh-snapshot';OUT.mkdir(exist_ok=True)
def get(url):
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=40) as f:return f.read().decode('utf-8','replace')
def capture(g):
    app=int(g['appid']);t=datetime.datetime.now(datetime.timezone.utc).isoformat();d={'appid':app,'collected_at':t,'steam_url':g['steam_url'],'store_url':g['store_url']}
    try:
        page=get(g['steam_url']);q=json.loads(json.JSONDecoder().raw_decode(page[page.index('"queryData":')+len('"queryData":'):])[0])
        vals={tuple(item['queryKey']):item['state']['data'] for item in q['queries'] if item['state']['data'] is not None}
        schema=vals[('achievements',app,'schema_v2')];percent=vals[('achievements',app,'globalpercentages')]['percentages']
        d['achievements']=[dict(achievement_id=a['api_name'],name=a['name'],description=a.get('description',''),percent=round(percent[str(a['internal_key'])],1),hidden=a.get('hidden',False)) for group in schema['groups'] for a in group['achievements'] if not a.get('archived') and str(a['internal_key']) in percent]
    except Exception as e:d['achievement_error']=str(e)
    try:
        page=get(g['store_url'])
        for m in re.finditer(r'<a[^>]*class="user_reviews_summary_row"[^>]*data-tooltip-html="([^"]+)"[^>]*>\s*<div[^>]*>\s*([^<]+)',page):
            if 'English Reviews' not in m.group(2):continue
            v=re.search(r'(\d+(?:\.\d+)?)% of the ([\d,]+) user reviews',html.unescape(m.group(1)))
            if v:d.update(positive_percent=float(v[1]),review_count=int(v[2].replace(',','')),review_scope='English Steam store reviews');break
        if 'review_count' not in d:d['review_error']='English review row not visible'
    except Exception as e:d['review_error']=str(e)
    (OUT/f'{app}.json').write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8');print(app,len(d.get('achievements',[])),d.get('review_count','missing'),flush=True)
if __name__=='__main__':
    with (ROOT/'games.csv').open(encoding='utf-8') as f:games=list(csv.DictReader(f))
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:list(ex.map(capture,games))
