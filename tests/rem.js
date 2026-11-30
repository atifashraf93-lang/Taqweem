const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');const root=path.join(__dirname,'..');
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.txt':'text/plain','.json':'application/json','.mp3':'audio/mpeg','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end()}else{r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(d)}})});
srv.listen(8199,async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__sched=[];window.__exact='denied';window.Capacitor={isNativePlatform:()=>true,Plugins:{LocalNotifications:{
 requestPermissions:async()=>({display:'granted'}),getPending:async()=>({notifications:[]}),cancel:async()=>{},createChannel:async()=>{},
 schedule:async o=>{window.__sched=o.notifications},checkExactNotificationSetting:async()=>({exact_alarm:window.__exact}),changeExactNotificationSetting:async()=>{window.__exact='granted';return {exact_alarm:'granted'}}}}};
 localStorage.setItem('taqweem.rem','true')});
await p.route(/github|googleapis/,r=>r.abort());
await p.goto('http://localhost:8199/index.html');await p.waitForTimeout(1800);
await p.evaluate(()=>{const d=document.getElementById('dpop');if(d)d.hidden=true});
await p.click('[data-tab=prayer], #t-prayer, nav button:first-child').catch(()=>{});
console.log('row',await p.evaluate(()=>!document.getElementById('remTimeRow').hidden));
await p.evaluate(()=>document.getElementById('remTimeBtn').click());await p.waitForTimeout(500);
console.log('warn',await p.evaluate(()=>document.getElementById('exWarn').textContent.slice(0,40)));
await p.screenshot({path:'/tmp/r_panel.png'});
await p.click('[data-pex]');await p.waitForTimeout(2000);console.log('warn2',await p.evaluate(()=>document.getElementById('exWarn').textContent.slice(0,30)));
await p.click('[data-ppre]');await p.click('[data-psave]');await p.waitForTimeout(800);
const r=await p.evaluate(()=>window.__sched.filter(n=>n.id<10).map(n=>n.id+':'+new Date(n.schedule.at).toTimeString().slice(0,5)+' '+n.body));
console.log(r.join('\n'));
const r2=await p.evaluate(()=>window.__sched.filter(n=>n.id>=10&&n.id<20).map(n=>n.id+':'+new Date(n.schedule.at).toTimeString().slice(0,5)));console.log('day2',r2.join(' '));
console.log('errors',JSON.stringify(errs));await b.close();srv.close();});
