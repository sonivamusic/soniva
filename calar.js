// Gelişmiş çalar: mini kapak, tam ekran, kuyruk, ilerleme çubuğu, ses düzeyi, klavye kısayolları.
(()=>{
cevirEkle(`Tam ekran oynatıcı|Full-screen player|Vollbild-Player|Lecteur plein écran|Reproductor a pantalla completa|المشغل بملء الشاشة
☰ Sıra|☰ Queue|☰ Warteschlange|☰ File d'attente|☰ Cola|☰ قائمة الانتظار
Çalma sırası|Play queue|Warteschlange|File d'attente|Cola de reproducción|قائمة التشغيل
Sırada başka şarkı yok.|Nothing else queued.|Nichts weiter in der Warteschlange.|Rien d'autre en attente.|No hay más en la cola.|لا شيء آخر في القائمة.
Sıradan çıkar|Remove from queue|Aus Warteschlange entfernen|Retirer de la file|Quitar de la cola|إزالة من القائمة
Çal / duraklat|Play / pause|Abspielen / Pause|Lecture / pause|Reproducir / pausa|تشغيل / إيقاف
Önceki|Previous|Zurück|Précédent|Anterior|السابق
Sonraki|Next|Weiter|Suivant|Siguiente|التالي
Karıştır|Shuffle|Zufall|Aléatoire|Aleatorio|عشوائي
Tekrarla|Repeat|Wiederholen|Répéter|Repetir|تكرار
İlerleme|Progress|Fortschritt|Progression|Progreso|التقدم
Ses|Volume|Lautstärke|Volume|Volumen|الصوت
Deezer 30 saniyelik önizleme|Deezer 30-second preview|30-Sekunden-Vorschau von Deezer|Extrait Deezer de 30 secondes|Muestra de 30 s de Deezer|معاينة Deezer لمدة 30 ثانية
Kısayollar: boşluk çal/duraklat, ← → 5 sn, N sonraki, P önceki, M sessiz|Keys: space play/pause, ← → 5 s, N next, P previous, M mute|Tasten: Leertaste Play/Pause, ← → 5 s, N weiter, P zurück, M stumm|Touches : espace lecture, ← → 5 s, N suivant, P précédent, M muet|Teclas: espacio play/pausa, ← → 5 s, N siguiente, P anterior, M silencio|الاختصارات: المسافة تشغيل، ← → 5 ث، N التالي، P السابق، M كتم`);
const ses=$("ses");
// bazı cihazlar (iPhone) ses düzeyini sayfadan değiştirmeye izin vermez; o zaman çubuk gösterilmez
const sesDestegi=(()=>{const a=new Audio();a.volume=.5;return a.volume===.5&&!/iPad|iPhone|iPod/.test(navigator.userAgent)})();
const kapak=el("img","",{id:"minikapak",alt:"",title:"Tam ekran oynatıcı",hidden:true}),ac=dg("⤢",()=>tam(),{id:"tamac",title:"Tam ekran oynatıcı",ariaLabel:"Tam ekran oynatıcı"});
const ust=el("div","",{id:"calarust"});$("calan").before(ust);ust.append(kapak,$("calan"),ac);kapak.onclick=()=>tam();$("calan").onclick=()=>tam();
const sira=()=>kuyruk.length?kuyruk:window.calanSarki?[window.calanSarki]:[];
function kuyrukCiz(kutu_){const l=kuyruk;kutu_.replaceChildren(...(l.length>1?l.map((p,i)=>{const r=el("div","",{className:"onerisatir"+(i==sirada?" caliyor":"")}),y=el("span","",{translate:false});y.append(el("b",p.title),el("small",p.artist.name));
 r.append(dg("▶",()=>{sirada=i;cal(kuyruk[i])},{title:"Dinle"}),y);if(i!=sirada)r.append(dg("✕",()=>{kuyruk=kuyruk.filter((_,j)=>j!=i);if(i<sirada)sirada--;kuyrukCiz(kutu_)},{title:"Sıradan çıkar"}));return r}):[el("p","Sırada başka şarkı yok.")]))}
const SVG={kar:"M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5",tek:"M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3",onceki:"M19 20 9 12l10-8zM5 19V5",sonraki:"M5 4l10 8-10 8zM19 5v14",cal:"M7 4l13 8-13 8z",dur:"M8 5v14M16 5v14"};
const simge_=(b,ad)=>{if(b.dataset.s===ad)return b;b.dataset.s=ad;const NS="http://www.w3.org/2000/svg",s=document.createElementNS(NS,"svg"),y=document.createElementNS(NS,"path");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("aria-hidden","true");y.setAttribute("d",SVG[ad]);s.append(y);if(ad=="cal"||ad=="onceki"||ad=="sonraki")s.classList.add("dolu");b.replaceChildren(s);return b};
const sure=s=>Number.isFinite(s)?Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0"):"0:00";
let acik=null;
function tam(){if(acik||!window.calanSarki)return;const d=el("dialog","",{id:"tamcalar"}),resim=el("img","",{alt:""}),ad=el("h2","",{translate:false}),sn=el("p","",{translate:false});
 const cubuk=el("input","",{type:"range",min:0,max:1000,value:0,ariaLabel:"İlerleme"}),zaman=el("small","",{dir:"ltr",translate:false});
 cubuk.oninput=()=>{if(ses.duration)ses.currentTime=cubuk.value/1000*ses.duration};
 const kontrol=$("kontrol").querySelectorAll("button"),kar=simge_(dg("",()=>{kontrol[0].click();guncelle()},{title:"Karıştır",ariaLabel:"Karıştır"}),"kar"),tek=simge_(dg("",()=>{kontrol[3].click();guncelle()},{title:"Tekrarla",ariaLabel:"Tekrarla"}),"tek"),oyna_=simge_(dg("",()=>ses.paused?ses.play().catch(()=>{}):ses.pause(),{title:"Çal / duraklat",ariaLabel:"Çal / duraklat",className:"buyukdugme"}),"cal");
 const dugmeler=el("div","",{className:"tamkontrol",dir:"ltr"});dugmeler.append(kar,simge_(dg("",()=>git(-1),{title:"Önceki",ariaLabel:"Önceki"}),"onceki"),oyna_,simge_(dg("",()=>git(1),{title:"Sonraki",ariaLabel:"Sonraki"}),"sonraki"),tek);
 const liste_=el("div","",{className:"onerilist",hidden:true}),siraDugme=dg("☰ Sıra",()=>{liste_.hidden=!liste_.hidden;kuyrukCiz(liste_)});
 d.append(dg("Kapat",()=>d.close(),{className:"kapat"}),resim,ad,sn,cubuk,zaman,dugmeler);
 if(sesDestegi){const s=el("input","",{type:"range",min:0,max:100,value:Math.round(ses.volume*100),ariaLabel:"Ses",className:"sescubugu"});s.oninput=()=>{ses.volume=s.value/100;ses.muted=false};const k=el("label","",{className:"sessatir"});k.append(el("span","Ses"),s);d.append(k)}
 const ikili=el("div","",{className:"ikili"});ikili.append(siraDugme);d.append(ikili,liste_,el("small","Deezer 30 saniyelik önizleme"));if(matchMedia("(pointer:fine)").matches)d.append(el("small","Kısayollar: boşluk çal/duraklat, ← → 5 sn, N sonraki, P önceki, M sessiz"));
 function guncelle(){const p=window.calanSarki,src=p.album.cover_medium||p.album.cover_small||"";if(resim.getAttribute("src")!==src)resim.src=src;ad.textContent=p.title;sn.textContent=p.artist.name;resim.classList.toggle("doner",!ses.paused);
  simge_(oyna_,ses.paused?"cal":"dur");d.classList.toggle("duruyor",ses.paused);
  kar.setAttribute("aria-pressed",kontrol[0].getAttribute("aria-pressed")||"false");tek.setAttribute("aria-pressed",kontrol[3].getAttribute("aria-pressed")||"false");
  cubuk.value=ses.duration?ses.currentTime/ses.duration*1000:0;zaman.textContent=sure(ses.currentTime)+" / "+sure(ses.duration)}
 const olaylar=["timeupdate","play","pause","loadedmetadata"],sarki=()=>{guncelle();if(!liste_.hidden)kuyrukCiz(liste_)};
 olaylar.forEach(o=>ses.addEventListener(o,guncelle));document.addEventListener("sarki",sarki);
 d.onclose=()=>{olaylar.forEach(o=>ses.removeEventListener(o,guncelle));document.removeEventListener("sarki",sarki);d.remove();acik=null};
 document.body.append(d);acik=d;guncelle();yenile();d.showModal()}
document.addEventListener("sarki",()=>{const p=window.calanSarki,src=p.album.cover_small||p.album.cover_medium||"";kapak.hidden=!src;if(src)kapak.src=src;
 if("mediaSession"in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:p.title,artist:p.artist.name,artwork:p.album.cover_medium?[{src:p.album.cover_medium,sizes:"250x250"}]:[]});
  navigator.mediaSession.setActionHandler("previoustrack",()=>git(-1));navigator.mediaSession.setActionHandler("nexttrack",()=>git(1))}});
ses.addEventListener("play",()=>kapak.classList.add("doner"));ses.addEventListener("pause",()=>kapak.classList.remove("doner"));
addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey||$("calar").hidden||!window.calanSarki)return;const h=e.target;
 if(h.closest?.("input,textarea,select,[contenteditable]")||(e.code=="Space"&&h.closest?.("button,a,summary,audio")))return;if(document.querySelector("dialog[open]:not(#tamcalar)"))return;
 if(e.code=="Space")ses.paused?ses.play().catch(()=>{}):ses.pause();else if(e.key=="ArrowRight")ses.currentTime+=5;else if(e.key=="ArrowLeft")ses.currentTime-=5;
 else if(e.key=="n"||e.key=="N")git(1);else if(e.key=="p"||e.key=="P")git(-1);else if(e.key=="m"||e.key=="M")ses.muted=!ses.muted;else return;e.preventDefault()});
yenile();
})();
