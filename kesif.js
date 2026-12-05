// Keşif motoru ekleri: analiz önbelleği, API önbelleği, dinleme istatistiği, öneri nedenleri, hata ve yükleme ekranları.
window.cevirEkle=(satirlar,kalip=[])=>{satirlar.split("\n").forEach(x=>{const p=x.split("|");DILLER.forEach((l,i)=>SOZ[l][p[0]]=p[i+1])});KALIP.push(...kalip)};
(()=>{
cevirEkle(`Beğendiğin sanatçı|An artist you like|Künstler, den du magst|Un artiste que tu aimes|Un artista que te gusta|فنان يعجبك
Sık dinlediğin sanatçı|You listen to them often|Hörst du oft|Tu l'écoutes souvent|Lo escuchas a menudo|تستمع إليه كثيرًا
Aynı tür|Same genre|Gleiches Genre|Même genre|Mismo género|نفس النوع
Benzer enerji ve tını|Similar energy and tone|Ähnliche Energie und Klang|Énergie et timbre proches|Energía y timbre similares|طاقة ونبرة متشابهة
Neden önerildi?|Why this one?|Warum dieser?|Pourquoi celui-ci ?|¿Por qué esta?|لماذا هذه؟
Bağlantı sorunu oluştu.|Connection problem.|Verbindungsproblem.|Problème de connexion.|Problema de conexión.|مشكلة في الاتصال.
↻ Tekrar dene|↻ Try again|↻ Erneut versuchen|↻ Réessayer|↻ Reintentar|↻ أعد المحاولة
İnternet bağlantın yok.|You are offline.|Du bist offline.|Tu es hors ligne.|Estás sin conexión.|أنت غير متصل.`,[
[/^Benzer tempo \((\d+) \/ (\d+) BPM\)$/,["Similar tempo ($1 / $2 BPM)","Ähnliches Tempo ($1 / $2 BPM)","Tempo proche ($1 / $2 BPM)","Tempo similar ($1 / $2 BPM)","إيقاع متقارب ($1 / $2 BPM)"]],
[/^%(\d+) ritim benzerliği$/,["$1% rhythm match","$1% Rhythmus-Ähnlichkeit","$1% de rythme","$1% de ritmo","تشابه الإيقاع $1%"]],
[/^%(\d+) melodik benzerlik$/,["$1% melody match","$1% Melodie-Ähnlichkeit","$1% de mélodie","$1% de melodía","تشابه اللحن $1%"]]]);

// --- ses analizi önbelleği: yalnızca çıkarılan sayılar saklanır, ses saklanmaz ---
const AD="analiz2",kayit=(()=>{try{return new Map(JSON.parse(localStorage.getItem(AD))||[])}catch{return new Map()}})();let yazBekle;
const yuvarla=v=>Math.round(v*1e4)/1e4;
const ozellik0=ozellik;ozellik=async t=>{if(!bellek.has(t.id)&&kayit.has(t.id))bellek.set(t.id,kayit.get(t.id));
 const a=await ozellik0(t);if(!kayit.has(t.id)){kayit.set(t.id,{db:yuvarla(a.db),parlak:Math.round(a.parlak),bas:yuvarla(a.bas),bpm:a.bpm,kroma:a.kroma.map(yuvarla),ritim:a.ritim.map(yuvarla)});
 while(kayit.size>300)kayit.delete(kayit.keys().next().value);clearTimeout(yazBekle);yazBekle=setTimeout(()=>{try{localStorage.setItem(AD,JSON.stringify([...kayit]))}catch{kayit.clear()}},800)}return a};

// --- API önbelleği (5 dk) ve aynı anda gelen aynı istekler ---
const onbellek=new Map();let hataZamani=0,bekleyenIstek=0;
const iskelet=el("div","",{id:"iskelet",hidden:true,ariaHidden:"true"});iskelet.append(...Array.from({length:4},()=>el("i")));$("izgara").before(iskelet);let iskeletSaat;
const api0=api;api=yol=>{const saklanmaz=/^track\//.test(yol),e=onbellek.get(yol);if(!saklanmaz&&e&&Date.now()-e.z<3e5)return e.p.then(v=>structuredClone(v));
 const gorunur=!/^search\?limit=5&/.test(yol);if(gorunur&&!bekleyenIstek++)iskeletSaat=setTimeout(()=>iskelet.hidden=!!$("izgara").childElementCount,250);
 const p=api0(yol).catch(h=>{onbellek.delete(yol);hataZamani=Date.now();throw h}).finally(()=>{if(gorunur&&!--bekleyenIstek){clearTimeout(iskeletSaat);iskelet.hidden=true}});
 if(saklanmaz)return p;onbellek.set(yol,{z:Date.now(),p});if(onbellek.size>200)onbellek.delete(onbellek.keys().next().value);return p.then(v=>structuredClone(v))};
new MutationObserver(()=>{if($("izgara").childElementCount)iskelet.hidden=true}).observe($("izgara"),{childList:true});

// --- hata ekranı ve tekrar dene ---
const hataKutu=(tekrarla)=>{const k=el("div","",{className:"k hatakutu"});k.append(el("b","Bağlantı sorunu oluştu."),dg("↻ Tekrar dene",tekrarla));return k};
const sarmala=f=>async function(...a){const bas=Date.now();const r=await f(...a);if(hataZamani>=bas&&$("durum").textContent.match(/^(Hata|Error|Fehler|Erreur|خطأ)/)&&!$("izgara").querySelector(".hatakutu"))$("izgara").prepend(hataKutu(()=>{$("izgara").querySelector(".hatakutu")?.remove();return sarmala(f)(...a)}));return r};
ara=sarmala(ara);yukle=sarmala(yukle);tarzAra=sarmala(tarzAra);
const cevrimdisi=el("div","İnternet bağlantın yok.",{id:"cevrimdisi",hidden:navigator.onLine,role:"status"});document.body.prepend(cevrimdisi);
addEventListener("online",()=>cevrimdisi.hidden=true);addEventListener("offline",()=>cevrimdisi.hidden=false);

// --- dinleme istatistiği: bir şarkı en az 10 saniye çalınırsa sayılır; yalnızca bu cihazda ---
window.istatistik=()=>{const v=oku("istatistik");return v&&v.s?v:{s:{},a:{},t:{}}};
window.gecmisKapali=()=>{try{return localStorage.getItem("gecmis_kapali")==="1"}catch{return false}};
const yaz0=yaz;yaz=(k,v)=>{if(k=="son"&&gecmisKapali()&&v.length)return;yaz0(k,v)};
let calanParca=null,sayildi=true;
const cal0=cal;cal=p=>{calanParca=p;sayildi=false;window.calanSarki=p;document.dispatchEvent(new CustomEvent("sarki"));return cal0(p)};
$("ses").addEventListener("timeupdate",async()=>{if(sayildi||!calanParca||$("ses").currentTime<10)return;sayildi=true;if(gecmisKapali())return;const p=calanParca,v=istatistik(),ay=new Date().toISOString().slice(0,7);
 const s=v.s[p.id]||(v.s[p.id]={p:sade(p),n:0});s.n++;s.z=Date.now();(v.a[ay]||(v.a[ay]={}))[p.artist.name]=(v.a[ay][p.artist.name]||0)+1;
 const fazla=Object.entries(v.s).sort((a,b)=>b[1].n-a[1].n||b[1].z-a[1].z).slice(300);fazla.forEach(([id])=>delete v.s[id]);Object.keys(v.a).sort().slice(0,-12).forEach(a=>delete v.a[a]);yaz("istatistik",v);
 try{const g=(await api("album/"+p.album.id)).genres?.data?.[0]?.name;if(g&&!gecmisKapali()){const w=istatistik();w.t[g]=(w.t[g]||0)+1;yaz("istatistik",w)}}catch{}});

// --- öneri sıralaması ve nedenleri (yalnızca ölçülen değerlerden) ---
const sanatciSayisi=id=>Object.values(istatistik().s).reduce((t,x)=>t+(x.p.artist.id==id?x.n:0),0);
window.aliskanlik=p=>Math.min(.04,sanatciSayisi(p.artist.id)*.008);
window.nedenler=(p,kaynak)=>{const l=[],a=kaynak.a,b=p.a;
 if([.5,1,2].some(k=>Math.abs(a.bpm-b.bpm*k)<=6))l.push("Benzer tempo ("+a.bpm+" / "+b.bpm+" BPM)");
 if(p.s.beat>=.75)l.push("%"+yuzde(p.s.beat)+" ritim benzerliği");if(p.s.melodi>=.75)l.push("%"+yuzde(p.s.melodi)+" melodik benzerlik");
 if(p.s.enerji>=.8&&p.s.tini>=.75)l.push("Benzer enerji ve tını");if(kaynak.tur&&p.tur===kaynak.tur)l.push("Aynı tür");
 if(fav.some(x=>x.artist.id==p.artist.id)||sevdi.some(x=>x.a==p.artist.id))l.push("Beğendiğin sanatçı");else if(sanatciSayisi(p.artist.id)>=3)l.push("Sık dinlediğin sanatçı");return l};
const kart0=kart;kart=(p,ek)=>{const k=kart0(p,ek);if(p.s&&secili?.a){const l=nedenler(p,secili);if(l.length){const d=el("div","",{className:"neden",title:"Neden önerildi?"});d.append(...l.slice(0,5).map(x=>el("span",x)));k.querySelector(".d").before(d)}}return k};
})();
