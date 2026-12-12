'use strict';
const http=require('http');
const PORT=process.env.PORT||3000;
const TOKEN=process.env.INGEST_TOKEN||'';
let shortest=null; // {at, positions, comparison}
async function jget(u){const r=await fetch(u,{headers:{accept:'application/json'}});if(!r.ok)throw new Error(u+' '+r.status);return r.json();}
const HTML=`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>PAPER OPS — Jarvis</title><link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700&family=Share+Tech+Mono&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}body{margin:0;background:#020810;color:#cfefff;font-family:'Share Tech Mono',ui-monospace,monospace;padding:14px 12px 40px;background-image:radial-gradient(600px 300px at 50% -50px,rgba(0,180,255,.18),transparent),linear-gradient(rgba(0,160,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(0,160,255,.04) 1px,transparent 1px);background-size:auto,36px 36px,36px 36px}
h1{font-family:Orbitron,sans-serif;font-size:17px;letter-spacing:.35em;text-align:center;color:#7fdcff;margin:6px 0 2px;text-shadow:0 0 12px #00b7ff}
.sub{text-align:center;font-size:10px;letter-spacing:.2em;color:#5b87a3}
#clock{text-align:center;font-size:11px;color:#9fd8f5;margin-top:4px}
.ringwrap{display:flex;justify-content:center;margin:10px 0 2px}
.panel{position:relative;border:1px solid rgba(34,211,238,.3);border-radius:2px;padding:12px;margin:12px 0;background:rgba(4,18,31,.7);backdrop-filter:blur(4px);box-shadow:0 0 18px rgba(0,160,255,.12) inset,0 0 10px rgba(0,160,255,.08)}
.panel::before,.panel::after{content:'';position:absolute;width:14px;height:14px;border:2px solid #22d3ee}.panel::before{top:-2px;left:-2px;border-right:0;border-bottom:0}.panel::after{bottom:-2px;right:-2px;border-left:0;border-top:0}
.panel h2{font-family:Orbitron,sans-serif;font-size:11px;letter-spacing:.28em;color:#7fdcff;margin:0 0 10px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.kpi{border:1px solid rgba(34,211,238,.22);border-radius:2px;padding:9px;background:rgba(0,40,70,.35)}
.kpi .l{font-size:9px;letter-spacing:.18em;color:#6fa8c4}.kpi .v{font-size:21px;color:#eaf7ff;margin-top:2px}
.pos{color:#3dffa0}.neg{color:#ff5d73}
.row{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px dashed rgba(0,190,255,.15);font-size:11px}
.row:last-child{border-bottom:0}.t{color:#e6f5ff}.m{color:#6fa8c4;font-size:10px;margin-top:2px}
.badge{font-size:9px;border:1px solid rgba(0,220,255,.5);border-radius:99px;padding:1px 7px;color:#8fe6ff;white-space:nowrap}
.bar{height:8px;border-radius:99px;background:rgba(0,80,120,.5);overflow:hidden;display:flex}
.bar i{display:block;height:100%}
.note{font-size:10px;color:#5b87a3;text-align:center;line-height:1.6}
canvas#spark{width:100%;height:90px;display:block}
.cd{color:#f59e0b;white-space:nowrap}
body::after{content:'';position:fixed;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.16) 0 1px,transparent 1px 3px);z-index:9}
#boot{position:fixed;inset:0;background:#020810;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;transition:opacity .5s}
#boot .bt{font-family:Orbitron,sans-serif;letter-spacing:.4em;color:#67e8f9;font-size:13px}
.seg{display:flex;gap:3px}.seg i{width:14px;height:8px;background:#164e63}.seg i.on{background:#22d3ee;box-shadow:0 0 8px #22d3ee}
#bootlog{font-size:10px;color:#5b87a3;height:44px;text-align:center;line-height:1.7}
@media(prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;transition-duration:.01ms!important}}
</style></head><body>
<div id="boot"><div class="bt">INITIATING SYSTEM</div><div class="seg" id="seg"></div><div id="bootlog"></div></div>
<h1>PAPER OPS</h1><div class="sub">KALSHI + POLYMARKET · PAPER ONLY · NO REAL MONEY</div>
<div id="clock">—</div>
<div class="ringwrap"><canvas id="ring" width="240" height="240" style="width:240px;height:240px"></canvas></div>
<div id="app"><div class="note">ESTABLISHING UPLINK…</div></div>
<div class="note" id="foot"></div>
<script>
const $=id=>document.getElementById(id);
(function(){const seg=$('seg');for(let i=0;i<16;i++)seg.innerHTML+='<i></i>';
const lines=['kernel init … ok','telemetry uplink … ok','kalshi feed … ok','polymarket feed … ok','PAPER OPS READY'];
lines.forEach((l,i)=>setTimeout(()=>{$('bootlog').innerHTML+=l+'<br>';
[...seg.children].forEach((e,j)=>{if(j<=(i+1)*3)e.className='on';});},i*260));
setTimeout(()=>{const b=$('boot');b.style.opacity=0;setTimeout(()=>b.remove(),550);},lines.length*260+350);})();
const money=n=>(n<0?'-$':'+$')+Math.abs(n).toFixed(2);
const pc=n=>n==null?'—':(n*100).toFixed(1)+'%';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function until(t){let s=(Date.parse(t)-Date.now())/1e3;if(s<0)return 'closing';let h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h>0?h+'h '+m+'m':m+'m';}
function stats(pos){const set=pos.filter(p=>p.settled),open=pos.filter(p=>!p.settled);
 const pnl=set.reduce((a,p)=>a+(p.pnl||0),0),wins=set.filter(p=>(p.pnl||0)>0).length;
 const staked=set.reduce((a,p)=>a+(p.cost||0),0),expo=open.reduce((a,p)=>a+(p.cost||0),0);
 const fees=pos.reduce((a,p)=>a+(p.fee||0),0);
 const first=pos.length?Math.min(...pos.map(p=>Date.parse(p.opened))):Date.now();
 const days=Math.max((Date.now()-first)/864e5,.01);
 const avgH=open.length?open.reduce((a,p)=>a+(Date.parse(p.close_time)-Date.parse(p.opened))/36e5,0)/open.length:null;
 return{set,open,pnl,wins,wr:set.length?wins/set.length:null,staked,expo,fees,days,avgH,
  roi:staked?pnl/staked:null,perDay:pnl/days,setPerDay:set.length/days};}
function kpis(s,cap){return '<div class="grid">'
 +k('PAPER P&L','<span class="'+(s.pnl>=0?'pos':'neg')+'">'+money(s.pnl)+'</span>')
 +k('WIN RATE',pc(s.wr)+' <span class="m">'+s.wins+'/'+s.set.length+'</span>')
 +k('OPEN / EXPOSURE',s.open.length+' · $'+s.expo.toFixed(2))
 +k('ROI ON STAKED',pc(s.roi))
 +k('SETTLED / DAY',s.setPerDay.toFixed(1))
 +k('P&L / DAY',money(s.perDay))
 +k('AVG HRS TO CLOSE',s.avgH==null?'—':s.avgH.toFixed(1)+'h')
 +k('FEES PAID (PAPER)','$'+s.fees.toFixed(2))
 +'</div>';}
function k(l,v){return '<div class="kpi"><div class="l">'+l+'</div><div class="v">'+v+'</div></div>';}
function posRows(list,venue){if(!list.length)return '<div class="note">none</div>';
 return list.slice().sort((a,b)=>Date.parse(a.close_time)-Date.parse(b.close_time)).map(p=>
 '<div class="row"><div><div class="t">'+esc(p.title)+'</div><div class="m">'+(venue?esc(p.venue||'kalshi')+' · ':'')+esc(p.side)+' @ '+Math.round(p.price*100)+'¢ × '+p.contracts+' · cost $'+(p.cost||0).toFixed(2)+' · to win $'+(p.contracts-(p.cost||0)).toFixed(2)+'</div></div><span class="cd">'+until(p.close_time)+'</span></div>').join('');}
function setRows(list){if(!list.length)return '<div class="note">none settled yet</div>';
 return list.slice().sort((a,b)=>Date.parse(b.settled_at||b.close_time)-Date.parse(a.settled_at||a.close_time)).slice(0,15).map(p=>
 '<div class="row"><div><div class="t">'+esc(p.title)+'</div><div class="m">'+esc(p.venue||'kalshi')+' · '+esc(p.side)+' @ '+Math.round(p.price*100)+'¢</div></div><span class="'+((p.pnl||0)>=0?'pos':'neg')+'">'+money(p.pnl||0)+'</span></div>').join('');}
let DATA=null;
function drawRing(pnl,wr){const c=$('ring'),x=c.getContext('2d');x.clearRect(0,0,240,240);
 const t=Date.now()/1400;
 // researched arc-reactor: many concentric segmented rings, counter-rotating, tick marks
 const rings=[[112,72,.5,4],[100,44,-.8,3],[88,108,.35,2],[76,30,-1.2,3.5],[64,60,.7,2]];
 rings.forEach(([r,ticks,sp,w],ri)=>{for(let i=0;i<ticks;i++){if(i%7===3)continue;
  const a=t*sp+i/ticks*Math.PI*2;x.beginPath();
  x.strokeStyle='rgba(103,232,249,'+(1-ri*.12)+')';x.lineWidth=w+1.5;x.shadowColor='#22d3ee';x.shadowBlur=8;
  x.arc(120,120,r,a,a+(Math.PI*2/ticks)*.62);x.stroke();}});
 const g=x.createRadialGradient(120,120,2,120,120,52);
 g.addColorStop(0,'rgba(4,30,48,.92)');g.addColorStop(.75,'rgba(4,30,48,.75)');g.addColorStop(1,'rgba(34,211,238,0)');
 x.beginPath();x.fillStyle=g;x.arc(120,120,52,0,7);x.fill();
 x.fillStyle='#eaf7ff';x.shadowColor='#22d3ee';x.shadowBlur=12;x.font='700 24px Orbitron,sans-serif';x.textAlign='center';
 x.fillText(money(pnl),120,118);x.font='9px "Share Tech Mono",monospace';x.shadowBlur=0;x.fillStyle='#67e8f9';
 x.fillText('TOTAL PAPER P&L',120,136);x.fillText('WIN '+pc(wr),120,150);}
function spark(set){const c=$('spark');if(!c)return;const x=c.getContext('2d');
 c.width=c.clientWidth*2;c.height=180;let cum=0;const pts=[0,...set.slice().sort((a,b)=>Date.parse(a.settled_at||a.close_time)-Date.parse(b.settled_at||b.close_time)).map(p=>cum+=(p.pnl||0))];
 const mx=Math.max(...pts,1),mn=Math.min(...pts,0);
 x.beginPath();pts.forEach((v,i)=>{const px=10+i*(c.width-20)/Math.max(pts.length-1,1),py=c.height-14-(v-mn)/(mx-mn||1)*(c.height-28);i?x.lineTo(px,py):x.moveTo(px,py);});
 x.strokeStyle='#3dffa0';x.lineWidth=3;x.shadowColor='#00ff9d';x.shadowBlur=10;x.stroke();}
async function load(){try{const r=await fetch('/api/data');DATA=await r.json();render();}
 catch(e){$('app').innerHTML='<div class="note">UPLINK FAILED — retrying</div>';}}
function render(){const d=DATA,k25=stats(d.kalshi.trades||[]),
 s10=d.shortest?stats(d.shortest.positions||[]):null;
 const totPnl=k25.pnl+(s10?s10.pnl:0),totSet=k25.set.length+(s10?s10.set.length:0),
 totWins=k25.wins+(s10?s10.wins:0);
 TOT={pnl:totPnl,wr:totSet?totWins/totSet:null};drawRing(TOT.pnl,TOT.wr);
 let h='<div class="panel"><h2>◈ EQUITY CURVE — SETTLED</h2><canvas id="spark"></canvas></div>';
 h+='<div class="panel"><h2>◈ BOT 1 — KALSHI 25-OPEN · 48H · $250 CAP</h2>'+kpis(k25)
   +'<h2 style="margin-top:14px">OPEN POSITIONS ('+k25.open.length+')</h2>'+posRows(k25.open,false)
   +'<h2 style="margin-top:14px">RECENT SETTLED</h2>'+setRows(k25.set)+'</div>';
 if(s10){const byV=v=>stats((d.shortest.positions||[]).filter(p=>(p.venue||'kalshi')===v));
  const kv=byV('kalshi'),pv=byV('polymarket');
  h+='<div class="panel"><h2>◈ BOT 2 — SHORTEST-10 · 5 KALSHI + 5 POLYMARKET · 12H · $100</h2>'+kpis(s10)
   +'<div class="row"><span><span class="badge">KALSHI</span> open '+kv.open.length+'/5 · settled '+kv.set.length+'</span><span class="'+(kv.pnl>=0?'pos':'neg')+'">'+money(kv.pnl)+'</span></div>'
   +'<div class="row"><span><span class="badge">POLYMARKET</span> open '+pv.open.length+'/5 · settled '+pv.set.length+'</span><span class="'+(pv.pnl>=0?'pos':'neg')+'">'+money(pv.pnl)+'</span></div>'
   +'<h2 style="margin-top:14px">OPEN POSITIONS ('+s10.open.length+')</h2>'+posRows(s10.open,true)
   +'<h2 style="margin-top:14px">RECENT SETTLED</h2>'+setRows(s10.set)
   +'<div class="m" style="margin-top:8px">state pushed '+esc(d.shortest.at||'')+'</div></div>';}
 else h+='<div class="panel"><h2>◈ BOT 2 — SHORTEST-10</h2><div class="note">awaiting first state push</div></div>';
 const bp=d.kalshi.summary&&d.kalshi.summary.by_entry_price||{};
 h+='<div class="panel"><h2>◈ BOT 1 BY ENTRY PRICE</h2>'+(Object.keys(bp).sort().map(p=>
   '<div class="row"><span>'+esc(p)+' · '+bp[p].n+' settled · '+bp[p].wins+' wins</span><span class="'+(bp[p].pnl>=0?'pos':'neg')+'">'+money(bp[p].pnl)+'</span></div>').join('')||'<div class="note">—</div>')+'</div>';
 $('app').innerHTML=h;spark([...k25.set,...(s10?s10.set:[])]);
 $('foot').innerHTML='Updated '+new Date(d.at).toLocaleTimeString()+' · auto-refresh 30s<br>Under 100 settled = noise, not evidence. Paper only — no order code, no real money.';}
let TOT={pnl:0,wr:null};setInterval(()=>{$('clock').textContent=new Date().toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit'});drawRing(TOT.pnl,TOT.wr);},1000);
load();setInterval(load,30000);
</script></body></html>`;
const srv=http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://x');
 if(u.pathname==='/healthz'){res.end('ok');return;}
 if(u.pathname==='/ingest'&&req.method==='POST'){
   if(!TOKEN||req.headers['x-ingest-token']!==TOKEN){res.writeHead(401);res.end('no');return;}
   let b='';req.on('data',c=>{b+=c;if(b.length>2e6)req.destroy();});
   req.on('end',()=>{try{shortest=JSON.parse(b);res.end('ok');}catch(e){res.writeHead(400);res.end('bad');}});return;}
 if(u.pathname==='/api/data'){
   try{const[summary,trades]=await Promise.all([
     jget('https://kalshi-paper-trader.lockeddoor.workers.dev/'),
     jget('https://kalshi-paper-trader.lockeddoor.workers.dev/trades')]);
    res.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});
    res.end(JSON.stringify({at:new Date().toISOString(),kalshi:{summary,trades},shortest}));}
   catch(e){res.writeHead(502,{'content-type':'application/json'});res.end(JSON.stringify({error:String(e)}));}
   return;}
 res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});res.end(HTML);
});
srv.listen(PORT,()=>console.log('paper-dashboard on '+PORT));
