var C={lat:41.0,lon:16.8,city:"Sannicandro di Bari",ical:"",proxy:"",ntfy:"",lb:"",sp:"",td:"",
 rss:"https://www.ansa.it/sito/notizie/topnews/topnews_rss.xml",
 ev:[] /* eventi tuoi: {m:12,d:25,t:"Natale"} oppure {date:"2026-12-31",time:"20:30",t:"Cena"} */};
var G=["Domenica","Lunedì","Martedì","Mercoledì","Giovedì","Venerdì","Sabato"],
M=["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"],
PH=["Una cosa alla volta.","Bevi un bicchiere d'acqua.","Oggi è un buon giorno per iniziare.","Respira, hai tempo.","Piccoli passi, ogni giorno.","Ricordati di sorridere.","Prenditi una pausa."];
function $(i){return document.getElementById(i)}
function p(n){return n<10?"0"+n:""+n}
function E(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function sv(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function ld(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function J(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.json()})}
var S=ld("cfg")||{};["ntfy","lb","sp","td","ical","proxy"].forEach(function(k){if(S[k])C[k]=S[k]});
function fit(){var w=innerWidth,h=innerHeight;document.documentElement.style.fontSize=Math.min(w*.0145,h*.023)+"px";$("g").style.height=h+"px"}
function tick(){
 var d=new Date(),h=d.getHours();
 $("clock").textContent=p(h)+":"+p(d.getMinutes());
 $("date").textContent=G[d.getDay()]+" "+d.getDate()+" "+M[d.getMonth()];
 $("greet").textContent=h<6?"Buonanotte":h<13?"Buongiorno":h<18?"Buon pomeriggio":"Buonasera";
 $("phrase").textContent=PH[Math.floor(Date.now()/864e5)%PH.length];
}
function wc(c,nt){if(nt&&c<3)return c==0?["🌙","Sereno"]:["☁️","Poco nuvoloso"];return c==0?["☀️","Sereno"]:c<3?["⛅","Poco nuvoloso"]:c==3?["☁️","Coperto"]:c<50?["🌫️","Nebbia"]:c<60?["🌦️","Pioggerella"]:c<70?["🌧️","Pioggia"]:c<80?["❄️","Neve"]:c<90?["🌧️","Rovesci"]:["⛈️","Temporale"]}
function moon(){
 var f=((Date.now()-947182440000)/864e5/29.530588853)%1;if(f<0)f+=1;
 return["Luna nuova","Luna crescente","Primo quarto","Gibbosa crescente","Luna piena","Gibbosa calante","Ultimo quarto","Luna calante"][Math.round(f*8)%8];
}
/* Meteo */
function W(d,off){
 var c=d.current,q=wc(c.weather_code,c.is_day===0),k;
 $("wt").textContent="Meteo a "+C.city+(off?" (dati non aggiornati)":"");
 $("wnow").innerHTML='<div style="display:flex;align-items:center;gap:2.2rem"><div class="big">'+q[0]+" "+Math.round(c.temperature_2m)+'°</div><div class="wl"><div>'+q[1]+"</div><div>Percepita "+Math.round(c.apparent_temperature)+"°</div><div>Vento "+Math.round(c.wind_speed_10m)+" km/h</div><div>Umidità "+c.relative_humidity_2m+"%</div></div></div>";
 var n=new Date(),s=n.getFullYear()+"-"+p(n.getMonth()+1)+"-"+p(n.getDate())+"T"+p(n.getHours())+":00",i=d.hourly.time.indexOf(s),h="",y="";
 if(i<0)i=0;
 for(k=0;k<5;k++){var j=i+k,w=wc(d.hourly.weather_code[j],d.hourly.is_day&&d.hourly.is_day[j]===0);
  h+="<div>"+d.hourly.time[j].slice(11)+"<br>"+w[0]+"<br>"+Math.round(d.hourly.temperature_2m[j])+"°<br><span class=n>"+d.hourly.precipitation_probability[j]+"%</span></div>"}
 $("hr").innerHTML=h;
 for(k=0;k<3;k++){var t=new Date(d.daily.time[k]+"T12:00"),z=wc(d.daily.weather_code[k]);
  y+='<div class="r"><span>'+(k?G[t.getDay()].slice(0,3):"Oggi")+" "+z[0]+"</span><span>"+Math.round(d.daily.temperature_2m_max[k])+"° / <span class=d>"+Math.round(d.daily.temperature_2m_min[k])+"°</span> <span class=n>"+d.daily.precipitation_probability_max[k]+"%</span></span></div>"}
 $("dy").innerHTML=y;
 window._sun=d.daily.sunrise[0].slice(11)+"|"+d.daily.sunset[0].slice(11);I();
}
function loadW(){
 J("https://api.open-meteo.com/v1/forecast?latitude="+C.lat+"&longitude="+C.lon+"&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m,is_day&hourly=temperature_2m,weather_code,precipitation_probability,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max&timezone=Europe%2FRome&forecast_days=3")
 .then(function(d){sv("w",d);W(d,0)})
 .catch(function(){var d=ld("w");if(d)W(d,1);else $("wnow").textContent="Meteo non disponibile"});
}
function aq(){
 J("https://air-quality-api.open-meteo.com/v1/air-quality?latitude="+C.lat+"&longitude="+C.lon+"&current=european_aqi")
 .then(function(d){var a=d.current.european_aqi;window._aq=a+" ("+(a<=20?"ottima":a<=40?"buona":a<=60?"discreta":a<=80?"scadente":"pessima")+")";I()}).catch(function(){});
}
function I(){
 var s=(window._sun||"--:--|--:--").split("|");
 $("info").innerHTML='<div class="r"><span>Alba</span><span>'+s[0]+'</span></div><div class="r"><span>Tramonto</span><span>'+s[1]+'</span></div><div class="r"><span>Luna</span><span>'+moon()+'</span></div><div class="r"><span>Qualità dell\'aria</span><span>'+(window._aq||"n.d.")+"</span></div>";
}
/* Agenda settimanale da Google Calendar (iCal) */
function pd(v){
 var m=v.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)(Z)?)?$/);if(!m)return null;
 if(!m[4])return{d:new Date(+m[1],m[2]-1,+m[3]),a:1};
 return{d:m[7]?new Date(Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5])):new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]),a:0};
}
function un(s){return s.replace(/\\n/gi," ").replace(/\\([,;\\])/g,"$1")}
function ics(t){
 var o=[],e=null,m={};
 t.replace(/\r?\n[ \t]/g,"").split(/\r?\n/).forEach(function(l){
  if(l=="BEGIN:VEVENT")e={ex:[]};
  else if(l=="END:VEVENT"){if(e&&e.s)o.push(e);e=null}
  else if(e){
   var i=l.indexOf(":");if(i<0)return;
   var k=l.slice(0,i).split(";")[0],v=l.slice(i+1),q;
   if(k=="DTSTART")e.s=pd(v);else if(k=="DTEND")e.e=pd(v);
   else if(k=="SUMMARY")e.t=un(v);else if(k=="UID")e.u=v;else if(k=="STATUS")e.st=v;else if(k=="RRULE")e.r=v;
   else if(k=="EXDATE")v.split(",").forEach(function(x){q=pd(x);if(q)e.ex.push(q.d.getTime())});
   else if(k=="RECURRENCE-ID"){q=pd(v);if(q)e.rid=q.d.getTime()}
  }
 });
 o.forEach(function(e){if(e.r)m[e.u]=e});
 o.forEach(function(e){if(e.rid&&m[e.u])m[e.u].ex.push(e.rid)});
 return o.filter(function(e){return e.st!="CANCELLED"});
}
var DN={SU:0,MO:1,TU:2,WE:3,TH:4,FR:5,SA:6};
function rec(e,from,to){ /* occorrenze di un evento ripetuto in [from,to) */
 var R={},out=[],n=0,g=0,s=e.s.d,h=s.getHours(),mi=s.getMinutes(),y=s.getFullYear(),mo=s.getMonth(),dd=s.getDate();
 e.r.split(";").forEach(function(x){var a=x.split("=");R[a[0]]=a[1]});
 var iv=+R.INTERVAL||1,cnt=R.COUNT?+R.COUNT:1e9,u=R.UNTIL?pd(R.UNTIL):null,
 lim=Math.min(to.getTime(),u?u.d.getTime()+(u.a?864e5:1):1e15);
 function add(d){if(d<s)return 1;if(d.getTime()>=lim||n>=cnt)return 0;n++;if(d>=from&&e.ex.indexOf(d.getTime())<0)out.push(d);return 1}
 var f=R.FREQ,i,w;
 if(f=="DAILY"){for(i=0;g++<6000;i+=iv)if(!add(new Date(y,mo,dd+i,h,mi)))break}
 else if(f=="WEEKLY"){
  var ds=(R.BYDAY?R.BYDAY.split(",").map(function(x){return(DN[x.slice(-2)]+6)%7}):[(s.getDay()+6)%7]).sort(),ws=dd-((s.getDay()+6)%7),ok=1;
  for(w=0;ok&&g++<2000;w+=iv)ds.forEach(function(o){if(ok&&!add(new Date(y,mo,ws+w*7+o,h,mi)))ok=0});
 }
 else if(f=="MONTHLY"){var md=R.BYMONTHDAY?+R.BYMONTHDAY:dd;for(i=0;g++<1500;i+=iv){var q=new Date(y,mo+i,md,h,mi);if(q.getDate()==md&&!add(q))break;if(q.getDate()!=md&&q.getTime()>=lim)break}}
 else if(f=="YEARLY"){for(i=0;g++<200;i+=iv)if(!add(new Date(y+i,mo,dd,h,mi)))break}
 return out;
}
function evIn(list,a,b){
 var o=[];
 list.forEach(function(e){
  var dur=e.e?e.e.d-e.s.d:(e.s.a?864e5:0),st=e.r?rec(e,new Date(a.getTime()-dur),b):[e.s.d];
  st.forEach(function(s){var en=new Date(s.getTime()+dur);
   if(e.s.a){if(s<b&&en>a)o.push({s:s,e:en,a:1,c:e.c,t:e.t||"(senza titolo)"})}
   else if(s>=a&&s<b)o.push({s:s,e:new Date(s.getTime()+(dur||36e5)),a:0,c:e.c,t:e.t||"(senza titolo)"});
  });
 });
 return o;
}
function localEv(ws,we){
 var o=[],ys=ws.getFullYear()==we.getFullYear()?[ws.getFullYear()]:[ws.getFullYear(),we.getFullYear()];
 C.ev.forEach(function(e){
  (e.date?[0]:ys).forEach(function(y){
   var d,a=1,q;
   if(e.date){q=e.date.split("-");d=new Date(+q[0],q[1]-1,+q[2])}else d=new Date(y,e.m-1,e.d);
   if(e.time){q=e.time.split(":");d.setHours(+q[0],+q[1]);a=0}
   if(d>=ws&&d<we)o.push({s:d,e:new Date(d.getTime()+864e5),a:a,t:e.t});
  });
 });
 return o;
}
var P=["#2f7f9e","#8a5fb0","#b0643c","#3f8f5b","#b04a6a","#9a8a2e"];
function pa(t){window._nc=t.length;return[].concat.apply([],t.map(function(x,i){return ics(x).map(function(e){e.c=i;return e})}))}
function cl(x){if((window._nc||1)>1&&x.c!=null)return P[x.c%6];var h=0,s=x.t||"",i;for(i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return P[h%6]}
function lay(L){
 var cs=[],cur=null;
 L.forEach(function(x){if(!cur||x.a>=cur.e){cur={e:0,i:[]};cs.push(cur)}cur.i.push(x);cur.e=Math.max(cur.e,x.b)});
 cs.forEach(function(c){var ln=[];c.i.forEach(function(x){var k=0;while(ln[k]>x.a)k++;ln[k]=x.b;x.k=k});c.i.forEach(function(x){x.m=ln.length})});
}
function showWk(){
 var n=new Date(),t0=new Date(n.getFullYear(),n.getMonth(),n.getDate()),
 ws=new Date(t0.getFullYear(),t0.getMonth(),t0.getDate()-((t0.getDay()+6)%7)),we=new Date(ws.getFullYear(),ws.getMonth(),ws.getDate()+7),
 all=evIn(window._ev||[],ws,we).concat(localEv(ws,we)),N=["Lun","Mar","Mer","Gio","Ven","Sab","Dom"],
 D=[],H0=8,H1=20,i,h,hasA=0,hd="",ad="",hl="",cols="";
 function hr(d){return d.getHours()+d.getMinutes()/60}
 for(i=0;i<7;i++){
  var d0=new Date(ws.getFullYear(),ws.getMonth(),ws.getDate()+i),d1=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+1),
  A=all.filter(function(x){return x.a&&x.s<d1&&x.e>d0}),
  T=all.filter(function(x){return!x.a&&x.s>=d0&&x.s<d1}).sort(function(a,b){return a.s-b.s}).map(function(x){var a=hr(x.s),b=x.e>=d1?24:hr(x.e);return{a:a,b:Math.max(b,a+.5),x:x}});
  T.forEach(function(q){H0=Math.min(H0,Math.floor(q.a));H1=Math.max(H1,Math.ceil(q.b))});
  if(A.length)hasA=1;
  D.push({d:d0,A:A,T:T,t:d0.getTime()==t0.getTime()});
 }
 H1=Math.min(H1,24);var R=H1-H0,st=R>13?2:1;
 D.forEach(function(o,i){
  hd+='<div class="'+(o.t?"t":"")+'">'+N[i]+"<span>"+o.d.getDate()+"</span></div>";
  ad+="<div>"+o.A.slice(0,2).map(function(x){return'<div class="ch" style="background:'+cl(x)+'">'+E(x.t)+"</div>"}).join("")+(o.A.length>2?'<div class="n">+'+(o.A.length-2)+"</div>":"")+"</div>";
  lay(o.T);
  cols+='<div class="gc'+(o.t?" t":"")+'">'+o.T.map(function(q){return'<div class="vt" style="top:'+((q.a-H0)/R*100)+"%;height:"+((q.b-q.a)/R*100)+"%;left:"+(q.k/q.m*100)+"%;width:"+(100/q.m)+"%;background:"+cl(q.x)+'">'+E(q.x.t)+"</div>"}).join("")+
   (o.t&&hr(n)>=H0&&hr(n)<=H1?'<div class="nl" style="top:'+((hr(n)-H0)/R*100)+'%"></div>':"")+"</div>";
 });
 for(h=H0;h<=H1;h++){var tp=(h-H0)/R*100;hl+='<div class="hl" style="top:'+tp+'%"></div>';if((h-H0)%st==0&&h<H1)hl+='<div class="hb" style="top:'+tp+'%">'+h+"</div>"}
 $("wk").innerHTML='<div class="gh">'+hd+"</div>"+(hasA?'<div class="ga">'+ad+"</div>":"")+'<div class="gb">'+hl+'<div class="gd">'+cols+"</div></div>";
}
function loadCal(){
 var u=(C.ical||"").split(/\s+/).filter(function(x){return x});
 if(!u.length||!C.proxy){window._ev=[];$("agh").textContent="Agenda · 5 tocchi sull'orologio per collegarla";showWk();return}
 Promise.all(u.map(function(x){return fetch(C.proxy+encodeURIComponent(x)).then(function(r){if(!r.ok)throw r.status;return r.text()})}))
 .then(function(t){sv("ics",t);$("agh").textContent="Agenda della settimana";window._ev=pa(t);showWk()})
 .catch(function(e){var t=ld("ics");window._ev=t?pa(t):[];$("agh").textContent="Agenda della settimana (non aggiornata: "+(typeof e=="number"?"errore "+e:"nessuna risposta")+")";showWk()});
}
/* Lista da fare (gestita da Telegram, salvata su Cloudflare) */
var TD=ld("td")||[];
function tdR(msg){
 $("td").innerHTML=!C.td?"<li class=d>Non attiva · 5 tocchi sull'orologio</li>":msg?"<li class=d>"+E(msg)+"</li>":TD.length?TD.slice(0,7).map(function(x,i){return'<li><div class="cl2">'+(i+1)+". "+E(x)+"</div></li>"}).join(""):"<li class=d>Niente da fare! Scrivi al bot per aggiungere</li>";
}
function tdLoad(){
 if(!C.td)return;
 J(C.td).then(function(d){TD=d;sv("td",d);tdR()}).catch(function(){TD=ld("td")||[];tdR(TD.length?null:"Lista non raggiungibile")});
}
/* Notifiche con ntfy.sh */
function startN(){
 var L=[];
 function r(){$("nt").innerHTML=L.length?L.map(function(x){var t=new Date(x.time*1000);
  return'<li><div class="cl2"><span class=n>'+p(t.getHours())+":"+p(t.getMinutes())+"</span> "+(x.title?"<b>"+E(x.title)+"</b> ":"")+E(x.message)+"</div></li>"}).join(""):"<li class=d>Nessuna notifica</li>"}
 if(!C.ntfy){$("nt").innerHTML="<li class=d>Non attive · 5 tocchi sull'orologio</li>";return}
 r();
 var es=new EventSource("https://ntfy.sh/"+encodeURIComponent(C.ntfy)+"/sse?since=12h");
 es.onmessage=function(m){var j;try{j=JSON.parse(m.data)}catch(e){return}
  if(j.event!="message")return;L.unshift(j);L=L.slice(0,4);r()};
}
/* Brano in ascolto (Spotify tramite ListenBrainz) */
function loadMu(){
 var el=$("mu");
 if(!C.lb){el.textContent="Non attivo · 5 tocchi sull'orologio";return}
 var b="https://api.listenbrainz.org/1/user/"+encodeURIComponent(C.lb);
 function show(l,on){
  var m=l.track_metadata,mb=(m.mbid_mapping||{}).release_mbid||(m.additional_info||{}).release_mbid,
  im=mb?"https://coverartarchive.org/release/"+mb+"/front-250":"";
  el.innerHTML='<div class="mrow">'+(im?'<img src="'+E(im)+'" alt="" onerror="this.style.display=\'none\'">':"")+"<div>"+(on?"":"<span class=n>Ultimo brano</span><br>")+"<span style='color:#f2f2f2'>"+E(m.track_name)+"</span><br>"+E(m.artist_name)+"</div></div>";
 }
 J(b+"/playing-now").then(function(d){
  var l=d.payload.listens;
  if(l&&l.length)return show(l[0],1);
  return J(b+"/listens?count=1").then(function(d2){var l2=d2.payload.listens;if(l2&&l2.length)show(l2[0],0);else el.textContent="Nessun ascolto registrato"});
 }).catch(function(){el.textContent="ListenBrainz non raggiungibile o utente non trovato"});
}
/* Spotify diretto (tempo reale, richiede Premium sul proprietario dell'app) */
var SP=null,LT="";
function b64(b){return btoa(String.fromCharCode.apply(null,new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function rd(){return location.origin+location.pathname}
function spAuth(){
 var v=b64(crypto.getRandomValues(new Uint8Array(48)));sv("spv",v);
 crypto.subtle.digest("SHA-256",new TextEncoder().encode(v)).then(function(h){
  location.href="https://accounts.spotify.com/authorize?response_type=code&client_id="+encodeURIComponent(C.sp)+"&scope="+encodeURIComponent("user-read-currently-playing user-read-playback-state")+"&redirect_uri="+encodeURIComponent(rd())+"&code_challenge_method=S256&code_challenge="+b64(h)});
}
function tok(body){
 return fetch("https://accounts.spotify.com/api/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:body+"&client_id="+encodeURIComponent(C.sp)})
 .then(function(r){if(!r.ok)throw 0;return r.json()})
 .then(function(d){var o=ld("spt")||{};sv("spt",{a:d.access_token,e:Date.now()+d.expires_in*1000-6e4,r:d.refresh_token||o.r});return ld("spt")});
}
function exch(){
 var q=location.search.match(/[?&]code=([^&]+)/);
 if(!q||!C.sp)return;
 history.replaceState(null,"",location.pathname);
 tok("grant_type=authorization_code&code="+q[1]+"&redirect_uri="+encodeURIComponent(rd())+"&code_verifier="+encodeURIComponent(ld("spv")||"")).catch(function(){});
}
function gt(){
 var t=ld("spt");
 if(!t)return Promise.reject(0);
 if(Date.now()<t.e)return Promise.resolve(t.a);
 if(!t.r)return Promise.reject(0);
 return tok("grant_type=refresh_token&refresh_token="+encodeURIComponent(t.r)).then(function(x){return x.a});
}
function mm(x){var q=Math.round(x/1e3);return Math.floor(q/60)+":"+p(q%60)}
function bar(){
 var s=SP;if(!s||!$("pi"))return;
 var q=Math.min(s.d,s.p+(s.on?Date.now()-s.t:0));
 $("pi").style.width=(q/s.d*100)+"%";
 $("pt").textContent=mm(q)+" / "+mm(s.d)+(s.on?"":" · in pausa");
}
function spUI(i){
 var im=i.album.images[1]||i.album.images[0];
 $("mu").innerHTML='<div class="mrow">'+(im?'<img src="'+E(im.url)+'" alt="">':"")+"<div><span style='color:#f2f2f2'>"+E(i.name)+"</span><br>"+E(i.artists.map(function(a){return a.name}).join(", "))+'</div></div><div class="pb"><i id="pi"></i></div><div class="n" id="pt"></div>';
}
function spIdle(){SP=null;LT="";if(C.lb)loadMu();else $("mu").textContent="Nessun brano in riproduzione"}
function spPoll(){
 var w=5000;
 gt().then(function(a){return fetch("https://api.spotify.com/v1/me/player/currently-playing",{headers:{Authorization:"Bearer "+a}})})
 .then(function(r){
  if(r.status==429){w=30000;return}
  if(r.status==204){spIdle();w=10000;return}
  if(!r.ok)throw r.status;
  return r.json().then(function(d){
   if(!d.item){spIdle();w=10000;return}
   SP={t:Date.now(),p:d.progress_ms||0,d:d.item.duration_ms||1,on:d.is_playing};
   if(LT!=d.item.id){LT=d.item.id;spUI(d.item)}
   bar();w=d.is_playing?4000:10000;
  });
 })
 .catch(function(){
  SP=null;LT="";w=30000;
  if(!ld("spt"))$("mu").innerHTML='<span onclick="spAuth()" style="text-decoration:underline">Tocca per collegare Spotify</span>';
  else if(C.lb)loadMu();else $("mu").textContent="Spotify non raggiungibile (doppio tocco per ricollegare)";
 })
 .then(function(){setTimeout(spPoll,w)});
}
$("mu").ondblclick=function(){if(C.sp)spAuth()};
/* Impostazioni (salvate solo su questo dispositivo) */
function openSet(){
 $("s_ntfy").value=C.ntfy;$("s_lb").value=C.lb;$("s_sp").value=C.sp;$("s_td").value=C.td;$("s_px").value=C.proxy;$("s_ic").value=C.ical;
 $("set").style.display="block";
}
$("s_no").onclick=function(){$("set").style.display="none"};
$("s_ok").onclick=function(){
 function v(i){return $(i).value.replace(/^\s+|\s+$/g,"")}
 sv("cfg",{ntfy:v("s_ntfy"),td:v("s_td"),lb:v("s_lb"),sp:v("s_sp"),proxy:v("s_px"),ical:$("s_ic").value.replace(/^\s+|\s+$/g,"")});
 location.hash="";location.reload();
};
var tp=0,tt;
$("clock").onclick=function(){tp++;clearTimeout(tt);tt=setTimeout(function(){tp=0},1500);if(tp>=5){tp=0;openSet()}};
/* Avvio */
fit();addEventListener("resize",fit);
exch();tick();I();loadW();aq();loadCal();startN();tdR();tdLoad();C.sp?spPoll():loadMu();
if(location.hash=="#impostazioni")openSet();
setInterval(tick,5000);setInterval(showWk,60000);
setInterval(loadW,15*60000);setInterval(aq,30*60000);
setInterval(loadCal,10*60000);setInterval(function(){if(C.lb&&!SP||!C.sp)loadMu()},20000);setInterval(bar,1000);setInterval(tdLoad,20000);
(function(){var n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate()+(n.getHours()>=4?1:0),4,0,5);
 setTimeout(function(){location.reload()},t-n)})();
