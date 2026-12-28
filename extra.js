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
"#mini{display:none;font-size:2.2rem;text-align:center}";
document.head.appendChild(st);
function el(id){var d=document.createElement("div");d.id=id;document.body.appendChild(d);return d}
var ov=el("ov"),tst=el("tst"),dot=el("dot"),mini=el("mini"),tt;
var c3=document.querySelector(".c3");c3.insertBefore(mini,c3.firstChild);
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
 tick();
}
function tick(){
 var left=tEnd-Date.now();
 if(tEnd&&left<=0&&mode!="done"){show("done");return}
 mini.style.display=tEnd&&left>0?"block":"none";
 mini.textContent="⏱ "+mmss(left);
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
function file(id){
 var v=document.createElement("video");ov.appendChild(v);vid=v;
 v.autoplay=v.playsInline=v.controls=true;
 v.onerror=function(){toast("Video non riproducibile (errore "+(v.error&&v.error.code)+")")};
 v.onended=close;
 v.src=C.td.replace("/list?","/v?")+"&f="+encodeURIComponent(id);
 toast("Carico il video…");
 v.play().catch(function(){v.muted=true;v.play().catch(function(){});toast("Senza audio: usa il comando volume del video")});
}
function seek(s){
 if(pl)pl.seekTo(pl.getCurrentTime()+s,true);
 else if(vid)vid.currentTime+=s;
 toast((s>0?"+":"")+s+" secondi");
}
function videoToggle(){
 if(pl){pl.getPlayerState()==1?pl.pauseVideo():pl.playVideo()}
 else if(vid){vid.paused?vid.play():vid.pause()}
}

/* --- Telegram --- */
var last=null;
function poll(){
 J(C.td.replace("/list?","/state?")).then(function(s){
  if(!s.id||s.id===last)return;
  last=s.id;if(s.id===ld("xd"))return;
  if(s.mode=="timer"){if(s.arg>Date.now()){setTimer(s.arg);show("timer")}}
  else show(s.mode,s.arg);
 }).catch(function(){});
}
if(C.td){poll();setInterval(poll,4000)}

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
 api("POST","/"+dir).then(function(){toast(dir=="next"?"Brano successivo":"Brano precedente")})
 .catch(function(e){
  if(dir=="previous"&&e&&e.s==403)return api("PUT","/seek?position_ms=0").then(function(){toast("Brano dall'inizio")}).catch(fail);
  fail(e);
 });
}
function playPause(){
 api("GET","").then(function(d){
  if(d&&d.device)sv("dev",d.device.id);
  if(d&&d.is_playing)return api("PUT","/pause").then(function(){toast("Pausa")});
  var id=d&&d.device?d.device.id:ld("dev");
  return api("PUT","/play"+(id?"?device_id="+id:""))
  .catch(function(e){
   if(e.s!=404)throw e;
   return api("GET","/devices").then(function(x){
    if(!x.devices.length)throw{s:404,m:"apri Spotify sul telefono"};
    return api("PUT","/play?device_id="+x.devices[0].id);
   });
  }).then(function(){toast("Riprendo")});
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

/* --- Gesti --- */
var teeAt=0,flat=0,H=[],P=[],cool=0,both=0,hold=null,still=null,tee=0,armed=true,lastDir=0,lastAt=0;
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function fingers(h){return[8,12,16,20].map(function(t){return dist(h[t],h[0])>dist(h[t-2],h[0])*1.15})}
function isOpen(h){return fingers(h).every(Boolean)}
function done(n,w){cool=n+(w||1500);H=[];P=[];hold=still=null;tee=0;armed=false}
function lean(h){var dx=Math.abs(h[12].x-h[0].x)*4/3,dy=Math.abs(h[12].y-h[0].y);return dy>dx*1.2?"V":dx>dy*1.2?"O":""}
function isT(a,b){
 var o=lean(a)=="O"?a:b,v=o==a?b:a;
 return lean(o)=="O"&&lean(v)=="V"&&o[9].y<v[9].y+.03&&dist(o[9],v[9])<.5;
}
function twoHands(a,b,n){
 both=n;H=[];hold=null;
 if(isT(a,b)){ /* segno del timer */
  P=[];still=null;flat=n;if(!tee||n-teeAt>400)tee=n;teeAt=n;
  if(n-tee>400&&mode!="set"&&mode!="done"){if(tEnd>Date.now())show("timer");else{dur=30;show("set")}done(n)}
  return;
 }
 /* orologio e impegni: solo mani aperte, dritte e alla stessa altezza */
 if(lean(a)=="O"||lean(b)=="O")flat=n;
 var front=isOpen(a)&&isOpen(b)&&lean(a)=="V"&&lean(b)=="V"&&Math.abs(a[9].y-b[9].y)<.2&&n-flat>1200;
 var d=dist(a[9],b[9]);P.push({t:n,d:d});
 while(n-P[0].t>1200)P.shift();
 var max=Math.max.apply(null,P.map(function(q){return q.d})),min=Math.min.apply(null,P.map(function(q){return q.d}));
 if(mode&&mode!="off"&&max-d>.15&&d<.3){close();done(n);return}
 if(front&&(!mode||mode=="clock")&&d-min>.2&&min<.35){evi=0;show("next");done(n);return}
 if(!mode&&armed&&front){
  if(!still||Math.abs(d-still.d)>.05)still={t:n,d:d};
  else if(n-still.t>500){show("clock");done(n)}
 }else still=null;
}
function swipe(dx,dy,n){
 var horiz=Math.abs(dx)>.15&&Math.abs(dx)>Math.abs(dy)*1.3,vert=Math.abs(dy)>.15&&Math.abs(dy)>Math.abs(dx)*1.3;
 var right=(dx<0)!=INVERTI,up=dy<0; /* immagine non specchiata, y verso il basso */
 if(mode=="set"){
  if(!vert)return;
  var dir=up?1:-1;if(dir!=lastDir&&n-lastAt<1500)return; /* ignora il ritorno della mano */
  lastDir=dir;lastAt=n;
  dur=up?(dur<60?60:Math.min(dur+60,10800)):(dur<=60?30:dur-60);done(n,700);
 }else if(mode=="next"){
  if(!horiz)return;evi+=right?1:-1;ov.textContent=eventText();done(n);
 }else if(mode=="yt"||mode=="file"){
  if(!horiz)return;seek(right?10:-10);done(n);
 }else if(mode!="off"){
  if(horiz){toast(right?"→":"←");skip(right?"next":"previous");done(n)}
  else if(vert){volume(up?10:-10);done(n)}
 }
}
var cv=document.createElement("canvas");cv.width=320;cv.height=240;
cv.style.cssText="position:fixed;left:50%;bottom:2.4rem;transform:translateX(-50%);width:14rem;z-index:19;pointer-events:none";
document.body.appendChild(cv);
var cx=cv.getContext("2d"),BONES=[[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[0,17]],seen=0;
function label(h){var f=fingers(h),k=f.filter(Boolean).length;return k==4?"aperta":k==0?"pugno":f[0]&&f[1]&&k==2?"due dita":"mano"}
function draw(hands,n){
 if(hands.length)seen=n;
 cv.style.display=n-seen<800?"block":"none";
 cx.clearRect(0,0,320,240);
 cx.strokeStyle="#444";cx.lineWidth=1;cx.strokeRect(0,0,320,240);
 hands.forEach(function(h,i){
  var X=function(j){return(1-h[j].x)*320},Y=function(j){return h[j].y*240}; /* specchiata, come ti vedi */
  cx.strokeStyle=cx.fillStyle=i?"#6cf":"#fff";cx.lineWidth=7;cx.lineCap=cx.lineJoin="round";
  BONES.forEach(function(b){cx.beginPath();b.forEach(function(j,q){q?cx.lineTo(X(j),Y(j)):cx.moveTo(X(j),Y(j))});cx.stroke()});
 });
 var t=hands.length==2&&isT(hands[0],hands[1])?"T del timer":hands.map(label).join(" + ");
 cx.fillStyle="#aaa";cx.font="20px sans-serif";cx.textAlign="center";cx.fillText(t,160,230);
}
function gesture(hands,n){
 draw(hands,n);
 dot.style.background=hands.length?"#4a8":"transparent";
 if(!hands.length){H=[];P=[];hold=still=null;tee=0;armed=true;return}
 if(n<cool)return;
 if(hands.length==2)return twoHands(hands[0],hands[1],n);
 P=[];still=null;tee=0;
 if(n-both<600)return;
 var h=hands[0],f=fingers(h),k=f.filter(Boolean).length,V=f[0]&&f[1]&&!f[2]&&!f[3];
 H.push({t:n,x:h[9].x,v:V,o:k==4,fx:(h[8].x+h[12].x)/2,fy:(h[8].y+h[12].y)/2});
 while(H.length&&n-H[0].t>1500)H.shift();
 if(V){ /* si segue la punta delle due dita */
  var S=H.filter(function(q){return q.v&&n-q.t<1200}),a=S[0],z=S[S.length-1];
  swipe(z.fx-a.fx,z.fy-a.fy,n);return;
 }
 if(mode=="off"){ /* saluto */
  var turns=0,dir=0,ref=H[0].x;
  H.forEach(function(q){var m=q.x-ref;if(q.o&&Math.abs(m)>.05){var s=m>0?1:-1;if(dir&&s!=dir)turns++;dir=s;ref=q.x}});
  if(turns>=2){show("");toast("Ciao!");done(n)}
  return;
 }
 if(k<4){armed=true;hold=null;return}
 if(!armed)return;
 if(!hold||dist(h[9],hold.p)>.06){hold={t:n,p:h[9]};return}
 var t=n-hold.t;
 if(mode=="set"){if(t>500){setTimer(Date.now()+dur*1000);show("timer");done(n)}}
 else if(t>500){mode=="yt"||mode=="file"?videoToggle():playPause();done(n)}
}
function camera(){
 var v=document.createElement("video");v.muted=true;v.playsInline=true;
 Promise.all([import(MP+"/vision_bundle.mjs"),navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:320,height:240}})])
 .then(function(r){
  var V=r[0];v.srcObject=r[1];
  return v.play().then(function(){return V.FilesetResolver.forVisionTasks(MP+"/wasm")})
  .then(function(fs){return V.HandLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:MODEL},runningMode:"VIDEO",numHands:2,minHandDetectionConfidence:.4,minHandPresenceConfidence:.4,minTrackingConfidence:.4})});
 }).then(function(hl){
  toast("Gesti attivi");
  (function loop(){
   try{gesture(hl.detectForVideo(v,performance.now()).landmarks,Date.now())}catch(e){console.error(e)}
   setTimeout(loop,80);
  })();
 }).catch(function(e){toast("Fotocamera non disponibile: "+(e.message||e))});
}
camera();
})();
