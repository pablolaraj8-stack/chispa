// Cada 10 min: envía los avisos de Chispa que tocan y recoge lo dictado a Siri.
// Lee y escribe solo en tu gist privado «Chispa · datos (no borrar)» con el secreto GIST_TOKEN.
import webpush from 'web-push';
const T=process.env.GIST_TOKEN;
if(!T){console.log('Falta el secreto GIST_TOKEN: nada que hacer.');process.exit(0)}
const H={Authorization:'Bearer '+T,Accept:'application/vnd.github+json','User-Agent':'chispa-avisos','X-GitHub-Api-Version':'2022-11-28'};
const api=async(u,o={})=>{const r=await fetch(u.startsWith('http')?u:'https://api.github.com'+u,{...o,headers:{...H,...(o.body?{'Content-Type':'application/json'}:{})}});if(!r.ok)throw new Error(r.status+' '+(await r.text()).slice(0,200));return r.json()};
let g=null;for(let page=1;page<=5&&!g;page++){const list=await api(`/gists?per_page=100&page=${page}`);g=list.find(x=>x.description==='Chispa · datos (no borrar)');if(list.length<100)break}
if(!g){console.log('No encuentro el gist de Chispa (activa la nube en la app).');process.exit(0)}
const full=await api('/gists/'+g.id);
const read=async f=>{const x=full.files[f];if(!x)return null;let c=x.content;if(x.truncated)c=await (await fetch(x.raw_url,{headers:H})).text();try{return JSON.parse(c)}catch(e){return null}};
const data=await read('chispa.json')||{};
const now=Date.now();
const sent=await read('chispa-sent.json')||{last:now-15*60e3,ids:[]};
const files={};
// 1) avisos
const P=data.push||{};
if(P.sub&&P.pub&&P.d){
  webpush.setVapidDetails('https://pablolaraj8-stack.github.io/chispa/',P.pub,P.d);
  const due=(data.remind||[]).filter(r=>r.at>Math.min(sent.last,now-12*60e3)&&r.at<=now+60e3&&r.at>now-3*3600e3&&!sent.ids.includes(r.id));
  for(const r of due){
    try{await webpush.sendNotification(P.sub,JSON.stringify({title:r.title,body:r.body,url:r.url,tag:r.id}),{TTL:3600,urgency:'high'});console.log('Enviado:',r.title)}
    catch(e){console.log('Error enviando',r.title,e.statusCode||'',e.body||e.message)}
    sent.ids.push(r.id)}
  sent.ids=sent.ids.slice(-300);
}else console.log('Avisos no activados en el móvil.');
sent.last=now;
// 2) buzón de Siri (ntfy)
const topic=data.meta&&data.meta.inTopic;
if(topic){try{
  const txt=await (await fetch(`https://ntfy.sh/${encodeURIComponent(topic)}/json?poll=1&since=${sent.inSince||'24h'}`)).text();
  const msgs=txt.split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l)}catch(e){return null}}).filter(m=>m&&m.event==='message');
  if(msgs.length){const inbox=await read('chispa-inbox.json')||{items:[]};
    for(const m of msgs)if(!inbox.items.some(i=>i.id===m.id))inbox.items.push({id:m.id,t:m.message,ts:m.time*1000});
    inbox.items=inbox.items.filter(i=>i.ts>now-30*864e5);files['chispa-inbox.json']={content:JSON.stringify(inbox)};sent.inSince=msgs[msgs.length-1].id;console.log('Siri:',msgs.length)}
}catch(e){console.log('ntfy:',e.message)}}
files['chispa-sent.json']={content:JSON.stringify(sent)};
await api('/gists/'+g.id,{method:'PATCH',body:JSON.stringify({files})});
console.log('Listo.');
