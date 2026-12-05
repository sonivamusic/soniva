// Tam şarkı: YouTube'un resmi gömülü oynatıcısı. Arama kotası sınırlı olduğu için yalnızca düğmeye basınca aranır.
(()=>{
const anahtar=window.SONIVA_YT?.apiKey;if(!anahtar)return;
cevirEkle(`▶ Tam şarkıyı dinle|▶ Play full song|▶ Ganzen Song spielen|▶ Écouter en entier|▶ Escuchar completa|▶ شغّل الأغنية كاملة
↩ 30 saniyelik önizlemeye dön|↩ Back to the 30-second preview|↩ Zurück zur Vorschau|↩ Retour à l'extrait|↩ Volver a la muestra|↩ العودة إلى المعاينة
YouTube'da aranıyor…|Searching YouTube…|Suche auf YouTube…|Recherche sur YouTube…|Buscando en YouTube…|جارٍ البحث في YouTube…
Eşleşen video bulunamadı.|No matching video found.|Kein passendes Video gefunden.|Aucune vidéo correspondante.|No se encontró un vídeo.|لم يتم العثور على فيديو مطابق.
YouTube araması şu an kullanılamıyor (günlük sınır dolmuş olabilir).|YouTube search is unavailable (the daily limit may be reached).|YouTube-Suche nicht verfügbar (Tageslimit erreicht?).|Recherche YouTube indisponible (limite quotidienne ?).|Búsqueda no disponible (¿límite diario?).|البحث غير متاح (ربما انتهى الحد اليومي).
Bu video burada oynatılamıyor.|This video can't be played here.|Video hier nicht abspielbar.|Vidéo non lisible ici.|Este vídeo no se puede reproducir aquí.|لا يمكن تشغيل الفيديو هنا.
Video, bu pencere açıkken çalar.|The video plays while this window is open.|Das Video läuft, solange das Fenster offen ist.|La vidéo joue tant que la fenêtre est ouverte.|El vídeo suena mientras la ventana esté abierta.|يعمل الفيديو ما دامت النافذة مفتوحة.`);
const AD="yt_video",GUN30=30*864e5;
const kayitli=()=>{const v=oku(AD);return v&&typeof v=="object"&&!Array.isArray(v)?v:{}};
const sade=t=>duz(String(t).replace(/\s*[([][^)\]]*[)\]]/g,"").replace(/\s+(feat\.?|ft\.)\s.*$/i,""))||duz(String(t));
// yanlış şarkı çalmasın: başlık şarkı adını, başlık ya da kanal sanatçıyı içermeli
function sec_(l,p){const ad=sade(p.title),san=duz(p.artist.name),asil=duz(p.title);
 return l.map(x=>{const b=duz(String(x.snippet?.title||"").replace(/&#39;/g,"'").replace(/&amp;/g,"&")),k=duz(String(x.snippet?.channelTitle||"")),v=x.id?.videoId;
  if(!/^[\w-]{11}$/.test(v||"")||!b.includes(ad)||!(b.includes(san)||k.includes(san)))return null;
  let n=k.includes(san)?2:0;if(/topic|official|vevo/.test(k+" "+b))n++;for(const s of["karaoke","cover","live","remix","slowed","sped","instrumental","reaction"])if(b.includes(s)&&!asil.includes(s))n-=5;return{v,n}})
  .filter(x=>x&&x.n>-3).sort((a,b)=>b.n-a.n)[0]?.v||null}
async function bul(p){const k=kayitli(),e=k[p.id];if(e&&Date.now()-e.z<GUN30&&/^[\w-]{11}$/.test(e.v))return e.v;
 const u=new URL("https://www.googleapis.com/youtube/v3/search");u.search=new URLSearchParams({part:"snippet",type:"video",videoEmbeddable:"true",maxResults:"8",q:p.artist.name+" "+p.title,key:anahtar});
 const r=await fetch(u,{signal:AbortSignal.timeout?.(15000)});if(!r.ok)throw Error(r.status);
 const v=sec_((await r.json()).items||[],p);if(v){const y=Object.entries({...kayitli(),[p.id]:{v,z:Date.now()}}).filter(x=>Date.now()-x[1].z<GUN30).sort((a,b)=>b[1].z-a[1].z).slice(0,200);yaz(AD,Object.fromEntries(y))}return v}
let apiSoz;const ytApi=()=>apiSoz||=new Promise((ok,no)=>{if(window.YT?.Player)return ok();const once=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{once?.();ok()};
 const s=el("script","",{src:"https://www.youtube.com/iframe_api",onerror:()=>{apiSoz=null;s.remove();no(Error("api"))}});document.head.append(s)});
function kur(d){const ses=$("ses"),dugme=dg("▶ Tam şarkıyı dinle",()=>oynayan?kapat_():baslat(),{className:"tamdugme"}),durum_=el("div","",{className:"ytdurum"});
 const alan_=el("div","",{className:"ytalan",hidden:true});d.querySelector(".ikili").before(dugme,durum_);d.querySelector(":scope>img").before(alan_);
 let oynayan=null,oyuncu=null,hazir=false,no=0,surdur=false;
 window.tamKonum=()=>oynayan&&hazir?oyuncu.getCurrentTime():null;
 function kapat_(){no++;try{oyuncu?.destroy()}catch{}oyuncu=null;oynayan=null;hazir=false;alan_.replaceChildren();alan_.hidden=true;d.classList.remove("tamsarkida");durum_.replaceChildren();dugme.disabled=false;dugme.textContent="▶ Tam şarkıyı dinle";yenile()}
 const hata=(metin,p)=>{kapat_();durum_.replaceChildren(el("small",metin),el("a","YouTube'da aç",{className:"l",href:"https://www.youtube.com/results?search_query="+encodeURIComponent(p.artist.name+" "+p.title),target:"_blank",rel:"noopener"}));yenile()};
 async function baslat(){const p=window.calanSarki;if(!p)return;kapat_();const bu=++no;ses.pause();dugme.disabled=true;durum_.replaceChildren(el("small","YouTube'da aranıyor…"));yenile();
  let v;try{v=await bul(p);if(bu!==no)return;if(!v)return hata("Eşleşen video bulunamadı.",p);await ytApi()}catch{if(bu===no)hata("YouTube araması şu an kullanılamıyor (günlük sınır dolmuş olabilir).",p);return}
  if(bu!==no||!d.isConnected)return;const yer=el("div");alan_.replaceChildren(yer);alan_.hidden=false;d.classList.add("tamsarkida");ses.pause();oynayan=p.id;dugme.disabled=false;dugme.textContent="↩ 30 saniyelik önizlemeye dön";durum_.replaceChildren(el("small","Video, bu pencere açıkken çalar."));d.scrollTop=0;yenile();
  oyuncu=new YT.Player(yer,{host:"https://www.youtube-nocookie.com",videoId:v,width:"100%",height:"100%",playerVars:{autoplay:1,playsinline:1,rel:0},events:{
   onReady:()=>{if(bu===no)hazir=true},
   onError:()=>{if(bu!==no)return;const k=kayitli();delete k[p.id];yaz(AD,k);hata("Bu video burada oynatılamıyor.",p)},
   onStateChange:e=>{if(bu===no&&e.data===0&&kuyruk.length>1){surdur=true;git(1)}}}})}
 const sarki=()=>{if(surdur){surdur=false;baslat()}else if(oynayan&&window.calanSarki?.id!==oynayan)kapat_()},onizleme=()=>{if(oynayan&&!surdur&&window.calanSarki?.id===oynayan)kapat_()};
 document.addEventListener("sarki",sarki);ses.addEventListener("play",onizleme);
 d.addEventListener("close",()=>{document.removeEventListener("sarki",sarki);ses.removeEventListener("play",onizleme);kapat_();delete window.tamKonum})}
new MutationObserver(()=>{const d=$("tamcalar");if(d&&d.querySelector(".ikili")&&!d.querySelector(".tamdugme")){kur(d);yenile()}}).observe(document.body,{childList:true});
})();
