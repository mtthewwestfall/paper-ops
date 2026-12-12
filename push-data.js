const fs=require('fs');
(async()=>{
 const j=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(u+r.status);return r.json();};
 const[summary,trades]=await Promise.all([j('https://kalshi-paper-trader.lockeddoor.workers.dev/'),j('https://kalshi-paper-trader.lockeddoor.workers.dev/trades')]);
 let shortest=null;
 try{const p=JSON.parse(fs.readFileSync(process.env.HOME+'/workspace/kalshi-shortest10/data/paper.json','utf8'));
  const c=JSON.parse(fs.readFileSync(process.env.HOME+'/workspace/kalshi-shortest10/comparison.json','utf8'));
  shortest={at:c.at,positions:p.positions,comparison:c};}catch(e){}
 fs.writeFileSync(__dirname+'/data.json',JSON.stringify({at:new Date().toISOString(),kalshi:{summary,trades},shortest}));
 console.log('data.json written');
})().catch(e=>{console.error(e);process.exit(1);});
