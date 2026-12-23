const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');const root=path.join(__dirname,'..');
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.txt':'text/plain','.json':'application/json','.mp3':'audio/mpeg','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end()}else{r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(d)}})});
srv.listen(8193,async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.route(/googleapis|usercontent|github|google/,r=>r.abort());
await p.goto('http://localhost:8193/index.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{const d=document.getElementById('dpop');if(d)d.hidden=true;document.querySelector('[data-naat]').click()});await p.waitForTimeout(400);
const cnt=()=>p.evaluate(()=>[document.querySelectorAll('#nRowsBox .srow').length,[...document.querySelectorAll('#nRowsBox .srow .u')].map(b=>b.textContent).slice(-12,-8).join('|')]);
console.log('before',await cnt());
await p.click('.nadd summary');await p.fill('#nAddT','میری نعت');await p.fill('#nAddU','https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp/view?usp=sharing');await p.click('#nAddGo');await p.waitForTimeout(300);
console.log('after',await cnt());
await p.screenshot({path:'/tmp/n_list.png'});
await p.evaluate(()=>{[...document.querySelectorAll('#nRowsBox .srow')].filter(b=>b.textContent.includes('میری نعت'))[0].click()});await p.waitForTimeout(300);
console.log('src',await p.evaluate(()=>[document.querySelector('.noaudio')&&1,!!document.getElementById('nPlay'),!!document.querySelector('[data-ndel]')]));
await p.click('[data-ndel]');await p.waitForTimeout(300);console.log('deleted',await cnt());
// drive entries
await p.evaluate(()=>{[...document.querySelectorAll('#nRowsBox .srow')].filter(b=>b.textContent.includes('نعت ۲'))[0].click()});await p.waitForTimeout(300);
console.log('drive src',await p.evaluate(()=>document.querySelector('audio')?'':'')||'', await p.evaluate(()=>!!document.getElementById('nPlay')));
console.log('errors',JSON.stringify(errs));await b.close();srv.close();});
