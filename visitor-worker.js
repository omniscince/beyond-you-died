// Optional public Cloudflare Worker, D1 binding DB. Deploy only after reviewing
// request-log policy and abuse controls. Anonymous attempt IDs are not user IDs.
const ALLOWED='https://omniscince.github.io';
const headers={'Content-Type':'application/json','Access-Control-Allow-Origin':ALLOWED,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store','Vary':'Origin'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
export default {async fetch(request,env){
 const url=new URL(request.url),origin=request.headers.get('Origin');
 if(request.method==='OPTIONS')return origin===ALLOWED?new Response(null,{status:204,headers}):json({error:'origin'},403);
 if(request.method==='GET'&&url.pathname==='/stats'){
  const rows=await env.DB.prepare('SELECT bosses, COUNT(*) AS n FROM attempts GROUP BY bosses').all();
  const counts=[0,0,0,0];for(const row of rows.results)counts[row.bosses]=row.n;return json({counts});
 }
 if(request.method==='POST'&&url.pathname==='/attempt'){
  if(origin!==ALLOWED)return json({error:'origin'},403);
  if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'content-type'},415);
  const input=await request.text();if(input.length>200)return json({error:'body too large'},413);
  let data;try{data=JSON.parse(input)}catch{return json({error:'invalid JSON'},400)}
  if(!data||typeof data.run_id!=='string'||!/^([a-f0-9]{32}|[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})$/i.test(data.run_id)||!Number.isInteger(data.bosses)||data.bosses<0||data.bosses>3)return json({error:'invalid attempt'},400);
  await env.DB.prepare('INSERT OR IGNORE INTO attempts (run_id, bosses) VALUES (?, ?)').bind(data.run_id.toLowerCase(),data.bosses).run();
  return json({ok:true});
 }
 return json({error:'not found'},404);
}};
