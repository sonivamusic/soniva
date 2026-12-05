// Playlist'i doğrudan Spotify / YouTube Music'e aktarma (resmi API'ler, OAuth 2.0, sunucusuz).
// Erişim belirteci yalnızca bellekte tutulur. Client ID ayarlanmamış platformda eski elle aktarma kullanılır.
(()=>{
`Tür veya sanatçı: örn. yolculuk, Tarkan|Genre or artist: e.g. road trip, Tarkan|Genre oder Künstler: z. B. Roadtrip, Tarkan|Genre ou artiste : ex. road trip, Tarkan|Género o artista: ej. viaje, Tarkan|نوع أو فنان: مثال رحلة، Tarkan
Spotify hesabına yönlendiriliyorsun…|Redirecting to Spotify…|Weiterleitung zu Spotify…|Redirection vers Spotify…|Redirigiendo a Spotify…|جارٍ التحويل إلى Spotify…
Google hesabına bağlan ve aktar|Connect Google account and export|Google-Konto verbinden und übertragen|Connecter Google et exporter|Conectar Google y exportar|اربط حساب Google وصدّر
Google bağlantısı hazırlanıyor…|Preparing Google sign-in…|Google-Anmeldung wird vorbereitet…|Préparation de Google…|Preparando Google…|جارٍ تجهيز Google…
YouTube'un günlük kotası sınırlıdır; büyük listelerde bazı şarkılar ertesi güne kalabilir.|YouTube's daily quota is limited; in big lists some songs may have to wait until tomorrow.|YouTubes Tageskontingent ist begrenzt; manche Songs gehen erst morgen.|Le quota quotidien de YouTube est limité ; certains titres attendront demain.|La cuota diaria de YouTube es limitada; algunas canciones quedarán para mañana.|حصة YouTube اليومية محدودة؛ قد تؤجل بعض الأغاني للغد.
Playlist oluşturuluyor…|Creating playlist…|Playlist wird erstellt…|Création de la playlist…|Creando la playlist…|جارٍ إنشاء القائمة…
Playlist hazır!|Playlist ready!|Playlist fertig!|Playlist prête !|¡Playlist lista!|القائمة جاهزة!
Playlist'i aç|Open playlist|Playlist öffnen|Ouvrir la playlist|Abrir playlist|افتح القائمة
Tekrar dene|Try again|Erneut versuchen|Réessayer|Reintentar|أعد المحاولة
Bulunamayan şarkılar:|Songs not found:|Nicht gefundene Songs:|Titres introuvables :|Canciones no encontradas:|أغانٍ غير موجودة:
Hiçbir şarkı bulunamadı; playlist oluşturulmadı.|No songs were found; no playlist created.|Keine Songs gefunden; keine Playlist erstellt.|Aucun titre trouvé ; aucune playlist créée.|No se encontró ninguna; no se creó la playlist.|لم يتم العثور على أغانٍ؛ لم تُنشأ قائمة.
Aktarılacak şarkı yok.|Nothing to export.|Nichts zu übertragen.|Rien à exporter.|Nada que exportar.|لا شيء للتصدير.
Bağlantı izni verilmedi.|Permission was not granted.|Zugriff wurde nicht erlaubt.|Autorisation refusée.|No se concedió el permiso.|لم يُمنح الإذن.
Giriş penceresi açılamadı veya kapatıldı.|The sign-in window was blocked or closed.|Anmeldefenster blockiert oder geschlossen.|Fenêtre de connexion bloquée ou fermée.|La ventana se bloqueó o cerró.|تم حظر نافذة الدخول أو إغلاقها.
Oturum doğrulanamadı. Aktarma düğmesine tekrar bas.|Sign-in could not be verified. Press export again.|Anmeldung nicht bestätigt. Erneut übertragen.|Connexion non vérifiée. Relance l'export.|No se pudo verificar. Pulsa exportar otra vez.|تعذر التحقق. اضغط تصدير مجددًا.
Oturumun süresi doldu. Aktarma düğmesine tekrar bas.|Session expired. Press export again.|Sitzung abgelaufen. Erneut übertragen.|Session expirée. Relance l'export.|Sesión caducada. Pulsa exportar otra vez.|انتهت الجلسة. اضغط تصدير مجددًا.
Spotify bu hesaba izin vermedi. Hesap uygulamanın kullanıcı listesinde olmalı.|Spotify refused this account. It must be on the app's user list.|Spotify lehnt dieses Konto ab. Es muss auf der Nutzerliste stehen.|Spotify refuse ce compte. Il doit figurer dans la liste des utilisateurs.|Spotify rechazó la cuenta. Debe estar en la lista de usuarios.|رفض Spotify الحساب. يجب إضافته لقائمة المستخدمين.
YouTube günlük kotası doldu. Yarın tekrar dene.|YouTube's daily quota is used up. Try again tomorrow.|YouTube-Tageskontingent erschöpft. Morgen erneut versuchen.|Quota YouTube épuisé. Réessaie demain.|Cuota de YouTube agotada. Inténtalo mañana.|نفدت حصة YouTube اليومية. حاول غدًا.
Önce bu Google hesabında bir YouTube kanalı oluşturmalısın.|First create a YouTube channel on this Google account.|Erstelle zuerst einen YouTube-Kanal für dieses Konto.|Crée d'abord une chaîne YouTube sur ce compte.|Primero crea un canal de YouTube en esta cuenta.|أنشئ أولًا قناة YouTube على هذا الحساب.
İnternet bağlantısı kurulamadı.|Could not connect.|Keine Verbindung.|Connexion impossible.|No se pudo conectar.|تعذر الاتصال.
Listeyi kopyalayıp TuneMyMusic ile aktar|Copy the list and transfer with TuneMyMusic|Liste kopieren und mit TuneMyMusic übertragen|Copier la liste et transférer avec TuneMyMusic|Copiar la lista y transferir con TuneMyMusic|انسخ القائمة وانقلها عبر TuneMyMusic
Aktarım tamamlanamadı.|The export could not be completed.|Übertragung nicht abgeschlossen.|L'export n'a pas abouti.|No se completó la exportación.|تعذر إكمال التصدير.`.split("\n").forEach(x=>{const p=x.split("|");DILLER.forEach((l,i)=>SOZ[l][p[0]]=p[i+1])});
KALIP.push([/^Şarkılar aranıyor: (\d+)\/(\d+)$/,["Searching songs: $1/$2","Suche Songs: $1/$2","Recherche : $1/$2","Buscando: $1/$2","جارٍ البحث: $1/$2"]],
[/^Şarkılar ekleniyor: (\d+)\/(\d+)$/,["Adding songs: $1/$2","Füge hinzu: $1/$2","Ajout : $1/$2","Añadiendo: $1/$2","جارٍ الإضافة: $1/$2"]],
[/^(\d+)\/(\d+) şarkı eklendi\.$/,["$1/$2 songs added.","$1/$2 Songs hinzugefügt.","$1/$2 titres ajoutés.","$1/$2 canciones añadidas.","تمت إضافة $1/$2."]]);

const AYAR=window.SONIVA_AKTARIM||{};
const kimlik=h=>(h=="youtube"?AYAR.youtubeClientId:AYAR.spotifyClientId)||"";
const ADLAR={spotify:"Spotify",youtube:"YouTube Music"};
const bekle=ms=>new Promise(z=>setTimeout(z,ms));
class Hata extends Error{constructor(m,tur){super(m);this.tur=tur}}

// ---- sanatçıya göre otomatik playlist ----
const sanatciPl=new Map();
const tekil=l=>{const g=new Set();return l.filter(p=>{const a=duz(p.artist.name)+"|"+duz(p.title);if(g.has(a)||g.has(p.id))return false;g.add(a).add(p.id);return true})};
const plYap0=plYap;plYap=async(q,n)=>{const a=sanatciPl.get(q);if(!a)return plYap0(q,n);oneriSil();const bu=++is;$("izgara").replaceChildren();$("ilerleme").hidden=true;durum("Playlist hazırlanıyor…");
try{const l=tekil((await api("artist/"+a.id+"/top?limit=50")).data.filter(t=>t.preview)).slice(0,n);if(bu!=is)return;if(!l.length){durum("Playlist için şarkı bulunamadı.");return}plGoster(q,l)}catch(h){if(bu==is)durum("Hata: "+h.message)}};
$("plf").onsubmit=async e=>{e.preventDefault();$("plsoru").hidden=true;const q=$("pl").value.trim(),n=+$("adet").value;if(!q)return;const bu=++is;durum("Playlist hazırlanıyor…");
try{const a=(await api("search/artist?limit=5&q="+encodeURIComponent(q))).data.find(x=>duz(x.name||"")==duz(q)&&!(x.nb_fan<1000));if(a)sanatciPl.set(q,a);else sanatciPl.delete(q)}catch{}if(bu==is)plYap(q,n)};
$("pl").placeholder="Tür veya sanatçı: örn. yolculuk, Tarkan";

// ---- aktarma düğmeleri playlist'in altında ----
const altaTasi=(ad,l)=>{const ust=$("izgara").querySelector(".plust");if(!ust||!l.length)return;
const alt_=el("div","",{className:"plust aktarsatir"});alt_.dataset.ad=ad;
alt_.append(...[...ust.querySelectorAll("button")].filter(b=>/Spotify|YouTube/.test(b.textContent)||b.dataset.aktar));$("izgara").append(alt_);if(kimlik("youtube"))gis().catch(()=>{})};
const plG=plGoster;plGoster=(ad,l)=>{plG(ad,l);altaTasi(ad,l)};
const lsA=listeAc;listeAc=x=>{lsA(x);altaTasi(x.ad,x.l)};

// ---- ortak API isteği ----
async function iste(url,belirtec,govde,deneme=0){let r;
try{r=await fetch(url,{method:govde?"POST":"GET",headers:{Authorization:"Bearer "+belirtec,...(govde?{"Content-Type":"application/json"}:{})},body:govde&&JSON.stringify(govde)})}catch{throw new Hata("İnternet bağlantısı kurulamadı.","ag")}
if(r.status==429&&deneme<3){await bekle(Math.min(+r.headers.get("Retry-After")||2,30)*1000);return iste(url,belirtec,govde,deneme+1)}
const v=await r.json().catch(()=>({}));if(r.ok)return v;
const neden=v.error?.errors?.[0]?.reason||"";
if(r.status==401)throw new Hata("Oturumun süresi doldu. Aktarma düğmesine tekrar bas.","oturum");
if(/quota|rateLimit|dailyLimit/i.test(neden))throw new Hata("YouTube günlük kotası doldu. Yarın tekrar dene.","kota");
if(neden=="youtubeSignupRequired")throw new Hata("Önce bu Google hesabında bir YouTube kanalı oluşturmalısın.","kanal");
if(r.status==403&&url.includes("spotify"))throw new Hata("Spotify bu hesaba izin vermedi. Hesap uygulamanın kullanıcı listesinde olmalı.","izin");
throw new Hata("Aktarım tamamlanamadı.","diger")}

// ---- eşleştirme: yanlış şarkı eklemektense "bulunamadı" demek ----
const yalin=t=>duz(String(t).replace(/\([^)]*\)|\[[^\]]*\]| - .*$/g,""))||duz(String(t));
const html=t=>String(t).replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&amp;/g,"&");
const SP="https://api.spotify.com/v1",YT="https://www.googleapis.com/youtube/v3";
const ONBELLEK="ytbul",AY=30*864e5;
const onbellek=()=>{try{return JSON.parse(localStorage.getItem(ONBELLEK))||{}}catch{return{}}};
const platform={
spotify:{
 async bul(p,t){const ad=yalin(p.title),san=duz(p.artist.name),tirnaksiz=s=>s.replace(/"/g," ");
 for(const q of['track:"'+tirnaksiz(p.title)+'" artist:"'+tirnaksiz(p.artist.name)+'"',p.artist.name+" "+p.title]){
 const v=await iste(SP+"/search?type=track&limit=5&q="+encodeURIComponent(q.slice(0,240)),t);
 const x=(v.tracks?.items||[]).find(s=>{const b=yalin(s.name);return(b.includes(ad)||ad.includes(b))&&s.artists.some(a=>{const c=duz(a.name);return c&&(c.includes(san)||san.includes(c))})});if(x)return x.uri}return null},
 async olustur(ad,t){const v=await iste(SP+"/me/playlists",t,{name:ad,description:"SONİVA ile oluşturuldu",public:false});return{id:v.id,url:"https://open.spotify.com/playlist/"+encodeURIComponent(v.id)}},
 parti:100,ekle:(id,u,t)=>iste(SP+"/playlists/"+encodeURIComponent(id)+"/items",t,{uris:u})},
youtube:{
 async bul(p,t){const c=onbellek(),e=c[p.id];if(e&&Date.now()-e.t<AY)return e.v;
 const v=await iste(YT+"/search?part=snippet&type=video&videoCategoryId=10&maxResults=5&q="+encodeURIComponent(p.artist.name+" "+p.title),t);
 const ad=yalin(p.title),san=duz(p.artist.name);
 const x=(v.items||[]).find(s=>{const b=duz(html(s.snippet.title)),k=duz(html(s.snippet.channelTitle));return b.includes(ad)&&(b.includes(san)||k.includes(san))});
 if(!x)return null;c[p.id]={v:x.id.videoId,t:Date.now()};try{localStorage.setItem(ONBELLEK,JSON.stringify(c))}catch{}return x.id.videoId},
 async olustur(ad,t){const v=await iste(YT+"/playlists?part=snippet,status",t,{snippet:{title:ad,description:"SONİVA ile oluşturuldu"},status:{privacyStatus:"private"}});return{id:v.id,url:"https://music.youtube.com/playlist?list="+encodeURIComponent(v.id)}},
 parti:1,ekle:(id,u,t)=>iste(YT+"/playlistItems?part=snippet",t,{snippet:{playlistId:id,resourceId:{kind:"youtube#video",videoId:u[0]}}})}};

// ---- ilerleme paneli ve aktarım ----
function panel(k,l,ytm){k.querySelector(".aktar")?.remove();const kutu=el("div","",{className:"aktar"}),yazi=el("p","",{role:"status"}),cubuk=el("progress","",{hidden:true}),ek=el("div");cubuk.style.width="100%";kutu.append(yazi,cubuk,ek);
// kullanıcı listesinde olmayanlar için yedek yol; resmi aktarım tamamlanınca kaldırılır
if(l?.length)kutu.append(dg("Listeyi kopyalayıp TuneMyMusic ile aktar",()=>elle(k,l,ytm),{className:"yedek"}));
k.append(kutu);kutu.scrollIntoView({block:"nearest"});
return{kutu,ek,yaz:m=>{yazi.textContent=m},ilerle:(i,n)=>{cubuk.hidden=false;cubuk.max=n;cubuk.value=i},bitti:()=>{cubuk.hidden=true}}}
let calisiyor=false;
// is_ yarıda kalırsa saklanır: tekrar denemede aynı playlist kullanılır, eklenen şarkı yeniden eklenmez
const isler=new Map();
async function aktarimYap(h,ad,sarkilar,belirtec,p){if(calisiyor)return;calisiyor=true;
const P=platform[h],liste=tekil(sarkilar),anahtar=h+"|"+ad+"|"+liste.map(x=>x.id).join();
const j=isler.get(anahtar)||{bulunan:new Map(),eklenen:new Set(),liste:null};isler.set(anahtar,j);
const eksik=[];let sorun=null;p.ek.replaceChildren();
try{
 for(let i=0;i<liste.length;i++){const s=liste[i];p.yaz("Şarkılar aranıyor: "+(i+1)+"/"+liste.length);p.ilerle(i,liste.length);
  if(j.bulunan.has(s.id))continue;
  try{const u=await P.bul(s,belirtec);if(u)j.bulunan.set(s.id,u);else eksik.push(s)}catch(e){if(e.tur!="kota"||!j.bulunan.size)throw e;sorun=e;break}}
 const uri=[...new Set(liste.map(s=>j.bulunan.get(s.id)).filter(Boolean))];
 if(!uri.length){p.bitti();p.yaz("Hiçbir şarkı bulunamadı; playlist oluşturulmadı.")}
 else{if(!j.liste){p.yaz("Playlist oluşturuluyor…");j.liste=await P.olustur(ad.slice(0,100).replace(/[<>]/g,"")||"SONİVA",belirtec)}
  const kalan=uri.filter(u=>!j.eklenen.has(u));
  for(let i=0;i<kalan.length;i+=P.parti){const g=kalan.slice(i,i+P.parti);p.yaz("Şarkılar ekleniyor: "+j.eklenen.size+"/"+uri.length);p.ilerle(j.eklenen.size,uri.length);await P.ekle(j.liste.id,g,belirtec);g.forEach(u=>j.eklenen.add(u))}
  p.bitti();if(sorun){p.yaz(sorun.message)}else{p.yaz("Playlist hazır!");p.kutu.querySelector(".yedek")?.remove();isler.delete(anahtar)}
  sonuc_(p,j,liste.length)}
}catch(e){p.bitti();p.yaz(e instanceof Hata?e.message:"Aktarım tamamlanamadı.");if(j.liste)sonuc_(p,j,liste.length);sorun=e}
if(sorun&&sorun.tur!="oturum")p.ek.append(dg("Tekrar dene",()=>aktarimYap(h,ad,sarkilar,belirtec,p)));
if(eksik.length){const u=el("ul","",{translate:false});u.append(...eksik.map(s=>el("li",s.artist.name+" - "+s.title)));p.ek.append(el("p","Bulunamayan şarkılar:"),u)}
calisiyor=false}
function sonuc_(p,j,toplam){p.ek.append(el("p",j.eklenen.size+"/"+toplam+" şarkı eklendi."),el("a","Playlist'i aç",{className:"l",target:"_blank",rel:"noopener",href:j.liste.url}))}

// ---- Spotify: Authorization Code + PKCE (client secret gerekmez) ----
const BEKLEYEN="aktarim_bekleyen";
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const rastgele=n=>b64(crypto.getRandomValues(new Uint8Array(n)));
const donus=()=>location.origin+location.pathname.replace(/index\.html$/,"");
async function spotifyBaglan(ad,l,p){p.yaz("Spotify hesabına yönlendiriliyorsun…");const dogrulayici=rastgele(64),durum_=rastgele(16);
const ozet=b64(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(dogrulayici)));
try{localStorage.setItem(BEKLEYEN,JSON.stringify({ad,l:l.map(sade),dogrulayici,durum:durum_,t:Date.now()}))}catch{p.yaz("Aktarım tamamlanamadı.");return}
location.assign("https://accounts.spotify.com/authorize?"+new URLSearchParams({client_id:kimlik("spotify"),response_type:"code",redirect_uri:donus(),scope:"playlist-modify-private",code_challenge_method:"S256",code_challenge:ozet,state:durum_}))}
async function spotifyDonus(){const q=new URLSearchParams(location.search);if(!q.has("state")||!(q.has("code")||q.has("error")))return;
history.replaceState(null,"",location.pathname+location.hash);
let b=null;try{b=JSON.parse(localStorage.getItem(BEKLEYEN));localStorage.removeItem(BEKLEYEN)}catch{}
$("tanitim")?.close();sekmeSec("pl");
const gecerli=b&&b.durum===q.get("state")&&Date.now()-b.t<6e5&&Array.isArray(b.l);
if(gecerli)plGoster(b.ad,b.l);else temizle();
const p=panel($("izgara").querySelector(".aktarsatir")||$("izgara"),gecerli?b.l:null,false);
if(!gecerli){p.yaz("Oturum doğrulanamadı. Aktarma düğmesine tekrar bas.");return}
if(q.has("error")){p.yaz("Bağlantı izni verilmedi.");return}
try{const r=await fetch("https://accounts.spotify.com/api/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({grant_type:"authorization_code",code:q.get("code"),redirect_uri:donus(),client_id:kimlik("spotify"),code_verifier:b.dogrulayici})});
const v=await r.json();if(!r.ok||!v.access_token)throw 0;await aktarimYap("spotify",b.ad,b.l,v.access_token,p)}catch{p.yaz("Oturum doğrulanamadı. Aktarma düğmesine tekrar bas.")}}

// ---- YouTube: Google Identity Services belirteç akışı ----
let gisSoz=null;
function gis(){if(window.google?.accounts?.oauth2)return Promise.resolve();return gisSoz||=new Promise((ok,no)=>document.head.append(el("script","",{src:"https://accounts.google.com/gsi/client",onload:ok,onerror:()=>{gisSoz=null;no()}})))}
async function youtubePanel(ad,l,p){p.yaz("Google bağlantısı hazırlanıyor…");try{await gis()}catch{p.yaz("İnternet bağlantısı kurulamadı.");return}
p.yaz("YouTube'un günlük kotası sınırlıdır; büyük listelerde bazı şarkılar ertesi güne kalabilir.");
const baglan=()=>{google.accounts.oauth2.initTokenClient({client_id:kimlik("youtube"),scope:"https://www.googleapis.com/auth/youtube",
callback:v=>{if(!v.access_token){p.yaz("Bağlantı izni verilmedi.");return}aktarimYap("youtube",ad,l,v.access_token,p)},
error_callback:()=>p.yaz("Giriş penceresi açılamadı veya kapatıldı.")}).requestAccessToken()};
const d=dg("Google hesabına bağlan ve aktar",baglan,{className:"ana"});p.ek.replaceChildren(d);
// betik hazırsa giriş penceresi ilk dokunuşta açılır; tarayıcı engellerse düğme panelde durur
baglan()}

const elle=aktar;aktar=(k,l,ytm)=>{const h=ytm?"youtube":"spotify";if(!kimlik(h))return elle(k,l,ytm);if(calisiyor)return;
const p=panel(k,l,ytm),ad=k.dataset.ad||"SONİVA";if(!l.length){p.yaz("Aktarılacak şarkı yok.");return}
if(ytm)youtubePanel(ad,l,p);else spotifyBaglan(ad,l,p)};
yenile();spotifyDonus();
})();
