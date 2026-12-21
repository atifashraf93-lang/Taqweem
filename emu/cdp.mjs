import {execSync} from 'child_process';
const sh=c=>execSync(c,{encoding:'utf8'});
try{
 const s=sh('adb shell cat /proc/net/unix').match(/webview_devtools_remote_\d+/g); if(!s) throw 'no webview';
 sh('adb forward tcp:9333 localabstract:'+s.at(-1));
 const l=await (await fetch('http://127.0.0.1:9333/json')).json(); const p=l.find(x=>x.type==='page');
 const w=new WebSocket(p.webSocketDebuggerUrl); await new Promise((r,j)=>{w.onopen=r;w.onerror=()=>j('ws')});
 const v=await new Promise((r,j)=>{setTimeout(()=>j('js timeout: page not answering'),8000);w.onmessage=e=>r(e.data);w.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:process.argv[2],awaitPromise:true,returnByValue:true}}))});
 const o=JSON.parse(v); console.log('   js:',JSON.stringify(o.result?.result?.value??o.result)); process.exit(0)
}catch(e){console.log('   js FAILED:',String(e).slice(0,200));process.exit(0)}
