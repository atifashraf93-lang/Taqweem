const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');const root=path.join(__dirname,'..');
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.txt':'text/plain','.json':'application/json','.mp3':'audio/mpeg','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end()}else{r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(d)}})});
srv.listen(8189,async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.route(/googleapis|script\.google|github/,r=>r.abort());
await p.goto('http://localhost:8189/index.html');await p.waitForTimeout(1500);
const log=(k,v)=>console.log(k,v);
await p.evaluate(()=>{const d=document.getElementById('dpop');if(d)d.hidden=true});await p.click('[data-tab=more]');await p.waitForTimeout(500);
log('tiles',await p.evaluate(()=>[...document.querySelectorAll('#mTiles [data-xtile]')].map(b=>b.innerText.trim())));
await p.screenshot({path:'/tmp/t_more.png'});
// search
await p.click('[data-xtile=search]');await p.waitForTimeout(1500);await p.click('[data-xi="0"]');await p.waitForTimeout(800);
log('search count',await p.evaluate(()=>document.getElementById('xsCount').textContent+' | '+document.querySelectorAll('#xsRes .hcard').length));
await p.screenshot({path:'/tmp/t_search.png'});
await p.fill('#xsIn','والدین احسان');await p.waitForTimeout(700);
log('search2',await p.evaluate(()=>document.getElementById('xsCount').textContent));
// quran open
const op=await p.$('[data-xqopen]');if(op){await op.click();await p.waitForTimeout(600);log('mushaf visible',await p.evaluate(()=>!document.getElementById('mushaf').hidden));await p.screenshot({path:'/tmp/t_mushaf.png'});}
await p.evaluate(()=>{document.getElementById('mushaf').hidden=true;document.getElementById('xsearch').hidden=true});
// card from search -> hadith
await p.click('[data-xtile=search]');await p.waitForTimeout(500);await p.fill('#xsIn','پڑوسی');await p.waitForTimeout(700);
const hc=await p.$('[data-xhcard]');if(hc){await hc.click();await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/t_card.png'});
 await p.click('[data-f=port]');await p.waitForTimeout(1500);await p.click('[data-s=gold]');await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/t_card2.png'});await p.click('#dqX');}
await p.evaluate(()=>{document.getElementById('xsearch').hidden=true});
// card maker
await p.click('[data-xtile=card]');await p.waitForTimeout(400);await p.selectOption('#cmS','94');await p.waitForTimeout(200);await p.fill('#cmA','5');await p.fill('#cmB','6');await p.click('#cmGo');await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/t_card3.png'});await p.click('#dqX');
await p.evaluate(()=>{document.getElementById('xcardmk').hidden=true});
// quiz
await p.click('[data-xtile=quiz]');await p.waitForTimeout(400);
for(const n of ['باپ','ماں','بیٹا']){await p.fill('#qzName',n);await p.click('#qzAdd');}
await p.screenshot({path:'/tmp/t_quiz1.png'});
await p.click('#qzDaily');await p.click('[data-qgo]');await p.waitForTimeout(800);
const qs=[];for(let i=0;i<10;i++){qs.push(await p.evaluate(()=>document.querySelector('.qzq').innerText.slice(0,70)));
 const deck=await p.evaluate(()=>0);const bs=await p.$$('[data-qa]');await bs[i%4].click();if(i===0)await p.screenshot({path:'/tmp/t_quiz2.png'});await p.click('#qzNext');await p.waitForTimeout(100);}
log('questions',qs.join(' || '));
await p.screenshot({path:'/tmp/t_quiz3.png'});
await p.click('#qzDone');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/t_quiz4.png'});
// same player cannot replay today
await p.click('#qzDaily');log('after daily choose',await p.evaluate(()=>document.querySelectorAll('[data-qgo]').length));
// determinism: same deck for same day
const d1=await p.evaluate(async()=>(await TaqweemPlus._deck('daily-2026-11-29',10)).map(x=>x.q.slice(0,20)).join('|'));const d2=await p.evaluate(async()=>(await TaqweemPlus._deck('daily-2026-11-29',10)).map(x=>x.q.slice(0,20)).join('|'));log('deterministic',d1===d2);
log('hadith total',await p.evaluate(()=>HADITH.length));
log('errors',JSON.stringify(errs));
await b.close();srv.close();});
