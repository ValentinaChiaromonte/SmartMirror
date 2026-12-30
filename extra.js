/* Extra v3: gesti, schermate a tutto schermo, timer, video, Spotify. Si carica DOPO app.js */
(function(){
var INVERTI=false; /* true se destra/sinistra risultano scambiate */
var MP="https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
var MODEL="https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

var st=document.createElement("style");
st.textContent="#ov{display:none;position:fixed;inset:0;background:#000;z-index:8;align-items:center;justify-content:center;text-align:center;font-weight:200;padding:2rem;line-height:1.15;white-space:pre-line;overflow-wrap:anywhere}"+
"#ov iframe,#ov video,#tap{position:absolute;inset:0;width:100%;height:100%;border:0}"+
"#tst{position:fixed;left:0;right:0;bottom:.6rem;text-align:center;z-index:20;color:#aaa;pointer-events:none}"+
"#dot{position:fixed;right:.5rem;top:.5rem;width:.5rem;height:.5rem;border-radius:50%;z-index:20}"+
".c2{position:relative}#mini{display:none;position:absolute;left:0;right:0;top:1.1rem;height:6.4rem;line-height:6.4rem;font-size:4.5rem;font-weight:100;text-align:center}";
document.head.appendChild(st);
function el(id){var d=document.createElement("div");d.id=id;document.body.appendChild(d);return d}
var ov=el("ov"),tst=el("tst"),dot=el("dot"),mini=el("mini"),tt;
document.querySelector(".c2").appendChild(mini);
function toast(t){tst.textContent=t;clearTimeout(tt);tt=setTimeout(function(){tst.textContent=""},3000)}

/* --- Schermate e timer --- */
var mode="",tEnd=ld("tend")||0,dur=30,evi=0,pl=null,vid=null;
if(tEnd&&tEnd<Date.now()-36e5)tEnd=0;
function mmss(ms){var s=Math.max(0,Math.ceil(ms/1000));return p(Math.floor(s/60))+":"+p(s%60)}
function setTimer(end){tEnd=end;sv("tend",end)}
function show(m,a){
 mode=m;pl=vid=null;ov.innerHTML="";ov.style.display=m?"flex":"none";
 if(m=="msg"){ov.textContent=a;ov.style.fontSize=a.length<30?"5rem":a.length<100?"3.5rem":"2rem"}
 if(m=="clock"||m=="timer")ov.style.fontSize="13rem";
 if(m=="set")ov.style.fontSize="10rem";
 if(m=="done"){ov.style.fontSize="6rem";ov.textContent="TIMER SCADUTO"}
 if(m=="next"){ov.style.fontSize="3.5rem";ov.textContent=eventText()}
 if(m=="yt")youtube(a);
 if(m=="file")file(a);
 if(m=="photo"){
  var img=document.createElement("img");img.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:contain";
  img.onerror=function(){toast("Foto non caricata")};
  img.src=C.td.replace("/list?","/v?")+"&f="+encodeURIComponent(a);ov.appendChild(img);
 }
 tick();
}
function tick(){
 var left=tEnd-Date.now();
 if(tEnd&&left<=0&&mode!="done"){show("done");return}
 mini.style.display=tEnd&&left>0?"block":"none";
 mini.textContent=mmss(left);
 if(mode=="clock"){var d=new Date();ov.textContent=p(d.getHours())+":"+p(d.getMinutes())}
 if(mode=="timer")ov.textContent=mmss(left);
 if(mode=="set")ov.textContent=mmss(dur*1000);
}
setInterval(tick,250);
function close(){
 if(mode=="done")setTimer(0);
 sv("xd",last);show("");
}

/* --- Impegni --- */
function eventText(){
 var now=new Date(),end=new Date(now.getTime()+60*864e5);
 var L=evIn(window._ev||[],now,end).concat(localEv(now,end)).filter(function(q){return q.e>now}).sort(function(a,b){return a.s-b.s});
 if(!L.length)return"Nessun impegno nei prossimi 60 giorni";
 evi=Math.max(0,Math.min(evi,L.length-1));
 var x=L[evi],day=x.s.toDateString()==now.toDateString()||x.s<now?"Oggi":G[x.s.getDay()]+" "+x.s.getDate()+" "+M[x.s.getMonth()];
 return x.t+"\n"+day+(x.a?", tutto il giorno":" alle "+p(x.s.getHours())+":"+p(x.s.getMinutes()));
}

/* --- Video --- */
function youtube(id){
 ov.innerHTML='<div id="ytp"></div><div id="tap"></div>';
 $("tap").onclick=function(){if(pl){pl.unMute();pl.playVideo()}};
 (function make(){
  if(mode!="yt")return;
  if(!window.YT||!YT.Player)return setTimeout(make,300);
  new YT.Player("ytp",{videoId:id,playerVars:{autoplay:1,playsinline:1,rel:0},events:{onReady:function(e){
   pl=e.target;pl.playVideo();
   setTimeout(function(){if(pl&&pl.getPlayerState()!=1){pl.mute();pl.playVideo();toast("Partito senza audio: tocca lo schermo per attivarlo")}},2500);
  }}});
 })();
}
var ys=document.createElement("script");ys.src="https://www.youtube.com/iframe_api";document.head.appendChild(ys);
/* un solo lettore, "sbloccato" dal primo tocco, che attiva anche lo schermo intero */
var player=document.createElement("video");
document.addEventListener("click",function(){
 var d=document.documentElement,fs=d.requestFullscreen||d.webkitRequestFullscreen;
 if(fs&&!document.fullscreenElement&&!document.webkitFullscreenElement){var r=fs.call(d);if(r)r.catch(function(){})}
 if(vid){vid.muted=false;vid.play()}else player.load();
});
function file(id){
 var v=player;v.muted=false;ov.appendChild(v);vid=v;
 v.autoplay=v.playsInline=v.controls=true;
 v.onerror=function(){toast("Video non riproducibile (errore "+(v.error&&v.error.code)+")")};
 v.onended=close;
 v.src=C.td.replace("/list?","/v?")+"&f="+encodeURIComponent(id);

 v.play().catch(function(){v.muted=true;v.play().catch(function(){});toast("Tocca lo schermo per attivare l'audio")});
}
function seek(s){
 if(pl)pl.seekTo(pl.getCurrentTime()+s,true);
 else if(vid)vid.currentTime+=s;

}
function videoToggle(){
 if(pl){pl.getPlayerState()==1?pl.pauseVideo():pl.playVideo()}
 else if(vid){vid.paused?vid.play():vid.pause()}
}

/* --- Telegram --- */
var last=null;
function poll(){
 return J(C.td.replace("/list?","/state?")).then(function(s){
  if(s.td){TD=s.td;sv("td",TD);tdR()}
  if(!s.id||s.id===last)return;
  last=s.id;if(s.id===ld("xd"))return;
  if(s.mode=="timer"){if(s.arg>Date.now()){setTimer(s.arg);show("timer")}}
  else show(s.mode,s.arg);
 }).catch(function(){});
}
if(C.td)(function again(){poll().then(function(){setTimeout(again,1200)})})();

/* --- Spotify (serve Premium) --- */
window.spAuth=function(){
 var v=b64(crypto.getRandomValues(new Uint8Array(48)));sv("spv",v);
 crypto.subtle.digest("SHA-256",new TextEncoder().encode(v)).then(function(h){
  location.href="https://accounts.spotify.com/authorize?response_type=code&client_id="+encodeURIComponent(C.sp)+
  "&scope="+encodeURIComponent("user-read-currently-playing user-read-playback-state user-modify-playback-state")+
  "&redirect_uri="+encodeURIComponent(rd())+"&code_challenge_method=S256&code_challenge="+b64(h)});
};
function api(method,path){
 return gt().then(function(a){return fetch("https://api.spotify.com/v1/me/player"+path,{method:method,headers:{Authorization:"Bearer "+a}})})
 .then(function(r){
  if(r.ok)return method=="GET"&&r.status!=204?r.json():null;
  return r.json().catch(function(){return{}}).then(function(j){var e=j.error||{};throw{s:r.status,m:e.reason||e.message||""}});
 });
}
function fail(e){toast(e&&e.s?"Spotify: errore "+e.s+" "+e.m:"Spotify non collegato")}
function skip(dir){
 api("POST","/"+dir)
 .catch(function(e){
  if(dir=="previous"&&e&&e.s==403)return api("PUT","/seek?position_ms=0").catch(fail);
  fail(e);
 });
}
/* destra: la prima volta riparte il brano; di nuovo entro 10 s: brano precedente */
var restarted="";
function back(){
 api("GET","").then(function(d){
  var id=d&&d.item&&d.item.id;
  if(id&&id===restarted&&d.progress_ms<10000){restarted="";return skip("previous")}
  restarted=id;return api("PUT","/seek?position_ms=0");
 }).catch(fail);
}
function playPause(){
 api("GET","").then(function(d){
  if(d&&d.device)sv("dev",d.device.id);
  if(d&&d.is_playing)return api("PUT","/pause");
  var id=d&&d.device?d.device.id:ld("dev");
  return api("PUT","/play"+(id?"?device_id="+id:""))
  .catch(function(e){
   if(e.s!=404)throw e;
   return api("GET","/devices").then(function(x){
    if(!x.devices.length)throw{s:404,m:"apri Spotify sul telefono"};
    return api("PUT","/play?device_id="+x.devices[0].id);
   });
  });
 }).catch(fail);
}
/* --- Gesti: ogni schermata accetta solo i propri. Tutte: mani che si avvicinano = chiudi --- */
var H=[],P=[],cool=0,both=0,hold=null,still=null,tee=0,teeAt=0,flat=0,armed=true,anchor=null,vAt=0,lastH=0,lastHAt=0,clockAt=0;
var vol=null,pend=0,busy=false,volAt=0;
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function fingers(h){return[8,12,16,20].map(function(t){return dist(h[t],h[0])>dist(h[t-2],h[0])*1.15})}
function isOpen(h){return fingers(h).every(Boolean)}
function done(n){cool=n+1200;H=[];P=[];hold=still=anchor=null;tee=0;armed=false}
function lean(h){var dx=Math.abs(h[12].x-h[0].x)*4/3,dy=Math.abs(h[12].y-h[0].y);return dy>dx*1.2?"V":dx>dy*1.2?"O":""}
function isT(a,b){
 var o=lean(a)=="O"?a:b,v=o==a?b:a;
 return lean(o)=="O"&&lean(v)=="V"&&o[9].y<v[9].y+.03&&dist(o[9],v[9])<.5;
}
function isVideo(){return mode=="yt"||mode=="file"}
function twoHands(a,b,n){
 both=n;H=[];hold=anchor=null;
 if(isT(a,b)){ /* timer: solo dalla schermata principale */
  P=[];still=null;flat=n;if(!tee||n-teeAt>400)tee=n;teeAt=n;
  if(n-tee>400&&!mode){if(tEnd>Date.now())show("timer");else{dur=30;show("set")}done(n)}
  return;
 }
 if(lean(a)=="O"||lean(b)=="O")flat=n;
 var front=isOpen(a)&&isOpen(b)&&lean(a)=="V"&&lean(b)=="V"&&Math.abs(a[9].y-b[9].y)<.2&&n-flat>1200;
 var d=dist(a[9],b[9]);P.push({t:n,d:d});
 while(n-P[0].t>1200)P.shift();
 var max=Math.max.apply(null,P.map(function(q){return q.d})),min=Math.min.apply(null,P.map(function(q){return q.d}));
 if(mode&&mode!="off"&&max-d>.15&&d<.3){close();done(n);return}
 /* impegni: dalla principale (o dall'orologio appena comparso mentre ti preparavi) */
 if(front&&(!mode||(mode=="clock"&&n-clockAt<2000))&&d-min>.2&&min<.35){evi=0;show("next");done(n);return}
 if(!mode&&armed&&front){
  if(!still||Math.abs(d-still.d)>.05)still={t:n,d:d};
  else if(n-still.t>500){show("clock");done(n);clockAt=n;P=[{t:n,d:d}];cool=n+200}
 }else still=null;
}
/* volume Spotify: accumula i passi e invia un comando alla volta */
function pump(){
 if(busy||!pend)return;busy=true;
 var get=vol!==null&&Date.now()-volAt<3000?Promise.resolve():api("GET","").then(function(d){
  if(!d||!d.device)throw{s:404,m:"nessun dispositivo attivo"};
  if(d.device.supports_volume===false)throw{s:403,m:"volume non comandabile su "+d.device.name};
  vol=d.device.volume_percent;
 });
 get.then(function(){
  vol=Math.max(0,Math.min(100,vol+pend));pend=0;volAt=Date.now();
  return api("PUT","/volume?volume_percent="+vol);
 }).catch(function(e){pend=0;vol=null;fail(e)}).then(function(){busy=false;setTimeout(pump,250)});
}
function vertical(s){ /* s = passi, positivo verso l'alto */
 var i;
 if(mode=="set"){for(i=0;i<Math.abs(s);i++)dur=s>0?(dur<60?60:Math.min(dur+60,10800)):(dur<=60?30:dur-60);tick()}
 else if(pl)pl.setVolume(Math.max(0,Math.min(100,pl.getVolume()+s*8)));
 else if(vid)vid.volume=Math.max(0,Math.min(1,vid.volume+s*.08));
 else if(!mode){pend+=s*8;pump()}
}
function twoFingers(x,y,n){
 if(!anchor||n-vAt>400)anchor={x:x,y:y,v:false};
 vAt=n;
 var dx=x-anchor.x,dy=anchor.y-y;
 if(!anchor.v){
  if(Math.abs(dx)>.15&&Math.abs(dx)>Math.abs(dy)*1.3){
   var r=(dx<0)!=INVERTI?1:-1;
   if(r!=lastH&&n-lastHAt<2500){anchor={x:x,y:y,v:false};return} /* ignora il ritorno della mano */
   lastH=r;lastHAt=n;
   if(mode=="next"){evi-=r;ov.textContent=eventText()}
   else if(isVideo())seek(r*10);
   else if(!mode){r>0?back():skip("next")}
   else return;
   done(n);return;
  }
  if(Math.abs(dy)>.06&&Math.abs(dy)>Math.abs(dx)*1.3)anchor.v=true;
 }
 if(anchor.v){
  var s=Math.trunc((anchor.y-y)/.035);
  if(s){anchor.y-=s*.035;vertical(s)}
 }
}
var cv=document.createElement("canvas");cv.width=320;cv.height=240;
cv.style.cssText="position:fixed;right:0;bottom:0;width:12rem;z-index:19;pointer-events:none";
document.body.appendChild(cv);
var cx=cv.getContext("2d"),BONES=[[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[0,17]];
function draw(hands){
 cx.clearRect(0,0,320,240);
 hands.forEach(function(h){
  cx.strokeStyle="#aaa";cx.lineWidth=7;cx.lineCap=cx.lineJoin="round";
  BONES.forEach(function(b){cx.beginPath();b.forEach(function(j,q){var X=(1-h[j].x)*320,Y=h[j].y*240;q?cx.lineTo(X,Y):cx.moveTo(X,Y)});cx.stroke()});
 });
}
var streak=0;
function gesture(hands,n){
 /* scarta le mani troppo piccole e le apparizioni di un istante (es. il viso) */
 hands=hands.filter(function(h){return dist(h[0],h[9])>.07});
 streak=hands.length?streak+1:0;
 if(streak&&streak<4)return;
 draw(hands);
 if(!hands.length){H=[];P=[];hold=still=anchor=null;tee=0;armed=true;return}
 if(n<cool)return;
 if(hands.length==2)return twoHands(hands[0],hands[1],n);
 P=[];still=null;
 if(n-both<600)return;
 var h=hands[0],f=fingers(h),k=f.filter(Boolean).length;
 if(f[0]&&f[1]&&!f[2]&&!f[3]){hold=null;twoFingers((h[8].x+h[12].x)/2,(h[8].y+h[12].y)/2,n);return}
 if(mode=="off"){ /* saluto */
  H.push({t:n,x:h[9].x,o:k==4});while(n-H[0].t>1500)H.shift();
  var turns=0,dir=0,ref=H[0].x;
  H.forEach(function(q){var m=q.x-ref;if(q.o&&Math.abs(m)>.05){var s=m>0?1:-1;if(dir&&s!=dir)turns++;dir=s;ref=q.x}});
  if(turns>=2){show("");done(n)}
  return;
 }
 if(k<4){armed=true;hold=null;return}
 if(!armed||(mode&&mode!="set"&&!isVideo()))return;
 if(!hold||dist(h[9],hold.p)>.06){hold={t:n,p:h[9]};return}
 if(n-hold.t>500){
  if(mode=="set"){setTimer(Date.now()+dur*1000);show("timer")}
  else if(isVideo())videoToggle();
  else playPause();
  done(n);
 }
}
function camera(){
 var v=document.createElement("video");v.muted=true;v.playsInline=true;
 Promise.all([import(MP+"/vision_bundle.mjs"),navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:320,height:240}})])
 .then(function(r){
  var V=r[0];v.srcObject=r[1];
  return v.play().then(function(){return V.FilesetResolver.forVisionTasks(MP+"/wasm")})
  .then(function(fs){return V.HandLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:MODEL},runningMode:"VIDEO",numHands:2,minHandDetectionConfidence:.65,minHandPresenceConfidence:.65,minTrackingConfidence:.5})});
 }).then(function(hl){
  (function loop(){
   try{gesture(hl.detectForVideo(v,performance.now()).landmarks,Date.now())}catch(e){console.error(e)}
   setTimeout(loop,80);
  })();
 }).catch(function(e){toast("Fotocamera non disponibile: "+(e.message||e))});
}
camera();
})();
/* Diagnostica calendari: apri la pagina con #diagnostica */
(function(){
 var box;
 function run(){
  if(location.hash!="#diagnostica"){if(box)box.remove();box=null;return}
  if(!box){box=document.createElement("div");box.style.cssText="position:fixed;left:0;right:0;top:0;max-height:70%;overflow:auto;background:#222;color:#fff;z-index:30;padding:1rem;white-space:pre-wrap;word-break:break-all;font-size:16px";document.body.appendChild(box)}
  var u=String(C.ical||"").split(/\s+/).filter(Boolean),px=C.proxy||"",R=[];
  var head="DIAGNOSTICA (extra v12)\napp.js con lettore calendario: "+(typeof ics=="function"?"sì":"NO")+"\nWorker: "+(px?px.replace(/k=[^&]*/,"k=***"):"NON IMPOSTATO")+"\nLink iCal inseriti: "+u.length+"\n";
  function draw(){box.textContent=head+R.join("\n")}
  u.forEach(function(x,i){
   var n="Calendario "+(i+1)+": ";R[i]=n+"controllo in corso…";
   if(!px){R[i]=n+"manca il Worker";return}
   fetch(px+encodeURIComponent(x)).then(function(r){return r.text().then(function(t){
    if(!r.ok)R[i]=n+"errore "+r.status;
    else if(t.indexOf("BEGIN:VCALENDAR")<0)R[i]=n+"la risposta non è un calendario (link sbagliato)";
    else{
     var ev=ics(t),a=new Date(),d=new Date(a.getFullYear(),a.getMonth(),a.getDate()-(a.getDay()+6)%7),f=new Date(d.getTime()+7*864e5);
     R[i]=n+"OK, "+ev.length+" eventi in totale, "+evIn(ev,d,f).length+" questa settimana";
    }
    draw();
   })}).catch(function(e){R[i]=n+"non risponde ("+e.message+")";draw()});
  });
  draw();
 }
 addEventListener("hashchange",run);run();
})();
/* Riquadro Spotify veloce: controllo ogni 1,5 s e subito dopo ogni comando */
(function(){
 var timer,busy=false;
 window.spPoll=function(){
  clearTimeout(timer);if(busy)return;busy=true;
  var w=1500;
  gt().then(function(a){return fetch("https://api.spotify.com/v1/me/player/currently-playing",{cache:"no-store",headers:{Authorization:"Bearer "+a}})})
  .then(function(r){
   if(r.status==429){w=1000*(+r.headers.get("Retry-After")||30);return}
   if(r.status==204){spIdle();w=C.lb?10000:2000;return}
   if(!r.ok)throw r.status;
   return r.json().then(function(d){
    if(!d.item){spIdle();w=C.lb?10000:2000;return}
    SP={t:Date.now(),p:d.progress_ms||0,d:d.item.duration_ms||1,on:d.is_playing};
    if(LT!=d.item.id){LT=d.item.id;spUI(d.item)}
    bar();
   });
  }).catch(function(){
   SP=null;LT="";w=15000;
   if(!ld("spt"))$("mu").innerHTML='<span onclick="spAuth()" style="text-decoration:underline">Tocca per collegare Spotify</span>';
   else if(C.lb)loadMu();else $("mu").textContent="Spotify non raggiungibile (doppio tocco per ricollegare)";
  }).then(function(){busy=false;timer=setTimeout(spPoll,w)});
 };
 /* dopo un comando (avanti, indietro, pausa) aggiorna subito */
 var f=window.fetch;
 window.fetch=function(u,o){
  var r=f.apply(window,arguments);
  if(o&&o.method&&o.method!="GET"&&String(u).indexOf("api.spotify.com/v1/me/player")>0)r.then(function(){setTimeout(spPoll,300);setTimeout(spPoll,900)},function(){});
  return r;
 };
 if(C.sp)spPoll();
 /* un colore diverso per ogni calendario, fino a 10 */
 var col=["#2f7f9e","#8a5fb0","#b0643c","#3f8f5b","#b04a6a","#9a8a2e","#4a62c0","#c0392b","#1f8a80","#7a7a7a"],old=window.cl;
 window.cl=function(x){return(window._nc||1)>1&&x.c!=null?col[x.c%10]:old(x)};
 showWk();
})();