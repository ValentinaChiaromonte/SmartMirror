/* Extra: gesti, comandi Telegram a tutto schermo, video, LED. Si carica DOPO app.js */
(function(){
var INVERTI=false; /* metti true se avanti/indietro risultano scambiati */
var MP="https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
var MODEL="https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

var st=document.createElement("style");
st.textContent="#ov{display:none;position:fixed;inset:0;background:#000;z-index:8;align-items:center;justify-content:center;text-align:center;font-weight:200;padding:2rem;line-height:1.15;overflow-wrap:anywhere}"+
"#ov iframe,#ov video{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}"+
"#tst{position:fixed;left:0;right:0;bottom:.6rem;text-align:center;z-index:20;color:#aaa;pointer-events:none}"+
"#dot{position:fixed;right:.5rem;top:.5rem;width:.5rem;height:.5rem;border-radius:50%;z-index:20}";
document.head.appendChild(st);
function el(id){var d=document.createElement("div");d.id=id;document.body.appendChild(d);return d}
var ov=el("ov"),tst=el("tst"),dot=el("dot"),tt;
function toast(t){tst.textContent=t;clearTimeout(tt);tt=setTimeout(function(){tst.textContent=""},2500)}

/* --- Schermate --- */
var mode="",timer;
function show(m,a){
 clearInterval(timer);mode=m;ov.innerHTML="";ov.style.display=m?"flex":"none";
 if(!m||m=="off")return;
 if(m=="next"){
  ov.style.background="#000";ov.style.fontSize="3.5rem";ov.style.whiteSpace="pre-line";ov.textContent=nextText();
  timer=setTimeout(function(){show("")},20000);return;
 }
 ov.style.whiteSpace="";
 if(m=="msg"){ov.textContent=a;ov.style.fontSize=a.length<30?"5rem":a.length<100?"3.5rem":"2rem"}
 if(m=="clock"||m=="timer"){
  ov.style.fontSize="11rem";
  var f=function(){
   if(m=="clock"){var d=new Date();ov.textContent=p(d.getHours())+":"+p(d.getMinutes());return}
   var s=Math.max(0,Math.ceil((a-Date.now())/1000));
   ov.textContent=p(Math.floor(s/60))+":"+p(s%60);
   ov.style.background=s==0&&Date.now()%1000<500?"#fff":"#000";
  };
  f();timer=setInterval(f,250);
 } else ov.style.background="#000";
 if(m=="yt")ov.innerHTML='<iframe src="https://www.youtube.com/embed/'+encodeURIComponent(a)+'?autoplay=1&playsinline=1&rel=0" allow="autoplay; encrypted-media"></iframe>';
 if(m=="file"){
  ov.innerHTML='<video autoplay playsinline src="'+E(C.td.replace("/list?","/v?"))+"&id="+a+'"></video>';
  var v=ov.firstChild;v.onended=function(){show("")};
  v.play().catch(function(){v.muted=true;v.play();toast("Audio bloccato dal browser")});
 }
}
if(C.td)setInterval(poll,4000);
var last=null,lled=null;
function poll(){
 J(C.td.replace("/list?","/state?")).then(function(s){
  if(s.id&&s.id!==last){last=s.id;if(s.id!==ld("xd"))
   {if(s.mode=="timer"&&s.arg<Date.now()-60000)show("");else show(s.mode,s.arg)}}
  if(lled!==null&&s.lid!==lled)led(s.led);
  lled=s.lid||0;topic=s.topic;
 }).catch(function(){});
}

/* --- LED (WLED via MQTT) --- */
var topic="",mq=null;
var sc=document.createElement("script");sc.src="https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js";
sc.onload=function(){mq=mqtt.connect("wss://broker.hivemq.com:8884/mqtt")};document.head.appendChild(sc);
function led(v){if(mq&&topic){mq.publish(topic,v);toast("LED "+v)}else toast("LED non configurati")}

/* --- Spotify avanti/indietro (serve Premium) --- */
window.spAuth=function(){
 var v=b64(crypto.getRandomValues(new Uint8Array(48)));sv("spv",v);
 crypto.subtle.digest("SHA-256",new TextEncoder().encode(v)).then(function(h){
  location.href="https://accounts.spotify.com/authorize?response_type=code&client_id="+encodeURIComponent(C.sp)+
  "&scope="+encodeURIComponent("user-read-currently-playing user-read-playback-state user-modify-playback-state")+
  "&redirect_uri="+encodeURIComponent(rd())+"&code_challenge_method=S256&code_challenge="+b64(h)});
};
function api(method,path){
 return gt().then(function(a){return fetch("https://api.spotify.com/v1/me/player"+path,{method:method,headers:{Authorization:"Bearer "+a}})})
 .then(function(r){if(!r.ok)throw r.status;return r.status==204||method!="GET"?null:r.json()});
}
function fail(e){toast(typeof e=="number"?"Spotify rifiuta ("+e+"): ricollega o controlla Premium":"Spotify non collegato")}
function skip(dir){api("POST","/"+dir).then(function(){toast(dir=="next"?"Brano successivo":"Brano precedente")}).catch(fail)}
function playPause(){
 api("GET","").then(function(d){
  if(!d)return toast("Nessun dispositivo Spotify attivo");
  var on=d.is_playing;return api("PUT",on?"/pause":"/play").then(function(){toast(on?"Pausa":"Riprendo")});
 }).catch(fail);
}
function volume(step){
 api("GET","").then(function(d){
  if(!d||!d.device)return toast("Nessun dispositivo Spotify attivo");
  if(d.device.supports_volume===false)return toast("Il volume di "+d.device.name+" non si può comandare");
  var v=Math.max(0,Math.min(100,d.device.volume_percent+step));
  return api("PUT","/volume?volume_percent="+v).then(function(){toast("Volume "+v+"%")});
 }).catch(fail);
}

/* --- Prossimo impegno --- */
function nextText(){
 var now=new Date(),end=new Date(now.getTime()+30*864e5);
 var x=evIn(window._ev||[],now,end).concat(localEv(now,end)).filter(function(q){return q.e>now}).sort(function(a,b){return a.s-b.s})[0];
 if(!x)return"Nessun impegno nei prossimi 30 giorni";
 var day=x.s.toDateString()==now.toDateString()||x.s<now?"Oggi":G[x.s.getDay()]+" "+x.s.getDate()+" "+M[x.s.getMonth()];
 return x.t+"\n"+day+(x.a?", tutto il giorno":" alle "+p(x.s.getHours())+":"+p(x.s.getMinutes()));
}

/* --- Gesti --- */
var H=[],cool=0,fistT=0,openT=0,two=0,both=0,hold=null,pair=null,armed=true;
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function fingers(h){return[8,12,16,20].map(function(t){return dist(h[t],h[0])>dist(h[t-2],h[0])*1.15})}
function done(n){cool=n+1500;H=[];fistT=openT=two=0;hold=pair=null;armed=false}
function isOpen(h){return fingers(h).every(Boolean)}
function gesture(hands,n){
 dot.style.background=hands.length?"#4a8":"transparent";
 if(n<cool)return;
 if(!hands.length){H=[];hold=pair=null;armed=true;return}
 /* due mani che si avvicinano: chiude il messaggio o la schermata */
 if(hands.length==2){
  var d=dist(hands[0][9],hands[1][9]);H=[];hold=null;both=n;
  /* due mani aperte e ferme per 1 secondo: prossimo impegno */
  if(!mode&&armed&&isOpen(hands[0])&&isOpen(hands[1])){
   if(!pair||Math.abs(d-pair.d)>.06)pair={t:n,d:d};
   else if(n-pair.t>1000){show("next");done(n);return}
  }else pair=null;
  if(d>.4)two=n;
  else if(d<.2&&n-two<1500&&mode&&mode!="off"){sv("xd",last);show("");done(n)}
  return;
 }
 pair=null;
 if(n-both<600)return;
 var h=hands[0],f=fingers(h),k=f.filter(Boolean).length,V=f[0]&&f[1]&&!f[2]&&!f[3];
 H.push({t:n,x:h[9].x,y:h[9].y,v:V,o:k==4});
 /* mano aperta ferma per 2 secondi: pausa / riprendi. Dopo un gesto va prima chiusa o tolta */
 if(k<4){armed=true;hold=null}
 else if(armed){
  if(!hold||dist(h[9],hold.p)>.05)hold={t:n,p:h[9]};
  else if(n-hold.t>2000){playPause();done(n);return}
 }
 while(H.length&&n-H[0].t>1500)H.shift();
 /* due dita che scorrono */
 var S=H.filter(function(q){return q.v&&n-q.t<900});
 if(V&&S.length>2){
  var dx=S[S.length-1].x-S[0].x,dy=S[S.length-1].y-S[0].y; /* y cresce verso il basso */
  if(Math.abs(dx)>.18&&Math.abs(dx)>Math.abs(dy)*1.5){skip((dx<0)!=INVERTI?"next":"previous");done(n);return}
  if(Math.abs(dy)>.18&&Math.abs(dy)>Math.abs(dx)*1.5){volume(dy<0?10:-10);done(n);return}
 }
 /* saluto: mano aperta che cambia direzione almeno 2 volte */
 var O=H.filter(function(q){return q.o}),turns=0,dir=0,ref=O.length?O[0].x:0;
 O.forEach(function(q){var m=q.x-ref;if(Math.abs(m)>.05){var s=m>0?1:-1;if(dir&&s!=dir)turns++;dir=s;ref=q.x}});
 if(turns>=2){if(mode=="off"){show("");toast("Ciao!")}done(n);return}
 /* pugno -> mano aperta: LED accesi. Aperta -> pugno: spenti */
 if(k==0){if(n-openT<1000&&openT){led("OFF");done(n);return}fistT=n}
 if(k==4){if(n-fistT<1000&&fistT){led("ON");done(n);return}openT=n}
}
function camera(){
 var v=document.createElement("video");v.muted=true;v.playsInline=true;
 Promise.all([import(MP+"/vision_bundle.mjs"),navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:320,height:240}})])
 .then(function(r){
  var V=r[0];v.srcObject=r[1];
  return v.play().then(function(){return V.FilesetResolver.forVisionTasks(MP+"/wasm")})
  .then(function(fs){return V.HandLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:MODEL},runningMode:"VIDEO",numHands:2})});
 }).then(function(hl){
  toast("Gesti attivi");
  (function loop(){
   try{gesture(hl.detectForVideo(v,performance.now()).landmarks,Date.now())}catch(e){}
   setTimeout(loop,120);
  })();
 }).catch(function(e){toast("Fotocamera non disponibile: "+(e.message||e))});
}
camera();
})();
