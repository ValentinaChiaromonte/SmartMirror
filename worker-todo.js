export default{
 async fetch(r,env){
  const u=new URL(r.url),O="https://valentinachiaromonte.github.io",H={"Access-Control-Allow-Origin":O,"Content-Type":"application/json"};
  const no=()=>new Response("no",{status:403});
  const S=async()=>JSON.parse(await env.KV.get("st")||"{}");
  const api="https://api.telegram.org/bot"+env.BOT_TOKEN;
  if(u.pathname=="/list"||u.pathname=="/state"||u.pathname=="/v"){
   if(u.searchParams.get("k")!==env.SECRET)return no();
   if(u.pathname=="/list")return new Response(await env.KV.get("td")||"[]",{headers:H});
   if(u.pathname=="/state")return new Response(JSON.stringify({...await S(),topic:env.LED_TOPIC||""}),{headers:H});
   /* video inviato al bot: il Worker fa da tramite, il token resta segreto */
   const s=await S();
   if(s.mode!="file")return new Response("no",{status:404});
   const g=await (await fetch(api+"/getFile?file_id="+s.file)).json();
   if(!g.ok)return new Response("no",{status:404});
   const range=r.headers.get("Range");
   const x=await fetch("https://api.telegram.org/file/bot"+env.BOT_TOKEN+"/"+g.result.file_path,{headers:range?{Range:range}:{}});
   const h=new Headers(x.headers);h.set("Content-Type","video/mp4");
   return new Response(x.body,{status:x.status,headers:h});
  }
  if(u.pathname=="/tg"&&r.method=="POST"){
   if(r.headers.get("X-Telegram-Bot-Api-Secret-Token")!==env.SECRET)return no();
   const m=(await r.json()).message;
   if(!m)return new Response("ok");
   let c=await env.KV.get("chat");
   if(!c){c=String(m.chat.id);await env.KV.put("chat",c)}
   if(String(m.chat.id)!==c)return new Response("ok");
   const s=await S();
   let t=cmd(m,s);
   if(t)await env.KV.put("st",JSON.stringify(s));
   else if(m.text){
    const L=JSON.parse(await env.KV.get("td")||"[]");t=run(m.text,L);
    await env.KV.put("td",JSON.stringify(L));
   }
   if(t)await fetch(api+"/sendMessage",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:c,text:t})});
   return new Response("ok");
  }
  return new Response("no",{status:404});
 }
};
function cmd(m,s){
 const set=(mode,arg)=>{s.id=Date.now();s.mode=mode;s.arg=arg};
 const vid=m.video||(m.document&&/^video\//.test(m.document.mime_type)&&m.document);
 if(vid){
  if(vid.file_size>20e6)return"Video troppo grande (massimo 20 MB). Caricalo su YouTube come 'non in elenco' e mandami il link.";
  s.file=vid.file_id;set("file",Date.now());return"Video sullo specchio. /chiudi per toglierlo.";
 }
 const x=(m.text||"").trim();
 const yt=x.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:\S*&)?v=|shorts\/|live\/))([\w-]{11})/);
 if(yt){set("yt",yt[1]);return"Video sullo specchio. /chiudi per toglierlo."}
 const r=x.match(/^\/(\w+)(?:@\w+)?\s*([\s\S]*)$/);
 if(!r)return null;
 const c=r[1].toLowerCase(),a=r[2].trim();
 if(c=="msg"){if(!a)return"Scrivi così: /msg Torno alle 8";set("msg",a.slice(0,300));return"Messaggio a schermo."}
 if(c=="chiudi"||c=="accendi"){set("","");return"Schermata normale."}
 if(c=="spegni"){set("off","");return"Schermo nero."}
 if(c=="ora"){set("clock","");return"Orologio a tutto schermo."}
 if(c=="timer"){
  const q=a.match(/^(\d+)(?::(\d\d))?\s*(s)?$/);
  if(!q)return"Esempi: /timer 10 (minuti), /timer 1:30, /timer 45s";
  const sec=q[2]?+q[1]*60+ +q[2]:q[3]?+q[1]:+q[1]*60;
  set("timer",Date.now()+sec*1000);return"Timer avviato.";
 }
 if(c=="luce"){
  if(!/^(on|off)$/i.test(a))return"Usa /luce on oppure /luce off";
  s.lid=Date.now();s.led=a.toUpperCase();return"Comando LED inviato.";
 }
 return null;
}
const T=L=>L.length?L.map((x,i)=>(i+1)+". "+x).join("\n"):"La lista è vuota.";
function run(t,L){
 const m=t.trim();let r;
 if(/^\/(start|help|aiuto)/i.test(m))return"Testo libero: aggiunge alla lista. 'fatto 2' toglie. /lista, /svuota.\nSchermo: /msg testo, /ora, /timer 10, /chiudi, /spegni, /accendi, /luce on|off. Video: manda un link YouTube o un video.\n\n"+T(L);
 if(/^\/lista/i.test(m))return T(L);
 if(/^\/svuota/i.test(m)){L.length=0;return"Lista svuotata."}
 if(r=m.match(/^(?:fatto|ok|x|-)\s*([\d\s,]+)$/i)){
  const d=[];
  [...new Set(r[1].split(/[\s,]+/).filter(Boolean).map(Number))].sort((a,b)=>b-a).forEach(n=>{if(n>=1&&n<=L.length)d.push(L.splice(n-1,1)[0])});
  return(d.length?"Fatto: "+d.join(", ")+"\n\n":"Numero non valido.\n\n")+T(L);
 }
 const a=m.split(/\n/).map(l=>l.replace(/^\s*[-•*+]\s+/,"").trim()).filter(l=>l&&l[0]!="/");
 if(!a.length)return"Comando non riconosciuto. Scrivi /start per l'aiuto.";
 a.forEach(l=>L.push(l.slice(0,120)));
 return"Aggiunto.\n\n"+T(L);
}
