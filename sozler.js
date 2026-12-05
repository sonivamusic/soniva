// Şarkı sözleri uygulama içinde açılır. Kaynak: LRCLIB (topluluk veritabanı). Sözler cihazda kalıcı saklanmaz.
(()=>{
cevirEkle(`Sözler yükleniyor…|Loading lyrics…|Songtext lädt…|Chargement des paroles…|Cargando letra…|جارٍ تحميل الكلمات…
Bu şarkının sözleri bulunamadı.|No lyrics found for this song.|Kein Songtext gefunden.|Paroles introuvables.|No se encontró la letra.|لم يتم العثور على الكلمات.
Bu şarkı enstrümantal, sözü yok.|This track is instrumental.|Instrumental, kein Text.|Morceau instrumental.|Es instrumental.|مقطوعة موسيقية بلا كلمات.
Sözler alınamadı.|Couldn't load the lyrics.|Songtext konnte nicht geladen werden.|Impossible de charger les paroles.|No se pudo cargar la letra.|تعذر تحميل الكلمات.
Kaynak: LRCLIB (topluluk veritabanı). Sözlerin hakları sahiplerine aittir; hata içerebilir.|Source: LRCLIB (community database). Lyrics belong to their owners and may contain errors.|Quelle: LRCLIB (Community). Rechte bei den Inhabern; Fehler möglich.|Source : LRCLIB (communauté). Droits aux ayants droit ; erreurs possibles.|Fuente: LRCLIB (comunidad). Derechos de sus autores; puede haber errores.|المصدر: LRCLIB (قاعدة مجتمعية). الحقوق لأصحابها وقد تحتوي أخطاء.
A− / A+|A− / A+|A− / A+|A− / A+|A− / A+|A− / A+
Yazıyı küçült|Smaller text|Kleinere Schrift|Texte plus petit|Texto más pequeño|تصغير الخط
Yazıyı büyüt|Larger text|Größere Schrift|Texte plus grand|Texto más grande|تكبير الخط`);
const bellek_=new Map();
// "(Remastered)", "[Remix]", "feat. X" gibi ekler aramayı bozmasın
const sade_=t=>t.replace(/\s*[([][^)\]]*[)\]]/g,"").replace(/\s+(feat\.?|ft\.)\s.*$/i,"").replace(/\s+-\s+.*(remaster|version|edit|mix).*$/i,"").trim()||t;
async function getir(p){if(bellek_.has(p.id))return bellek_.get(p.id);const ad=sade_(p.title);
 const r=await fetch("https://lrclib.net/api/search?track_name="+encodeURIComponent(ad)+"&artist_name="+encodeURIComponent(p.artist.name),{signal:AbortSignal.timeout?.(15000),referrerPolicy:"no-referrer"});if(!r.ok)throw Error(r.status);
 const l=await r.json(),t=duz(ad),a=duz(p.artist.name);
 // yanlış şarkının sözünü göstermemek için şarkı adı ve sanatçı eşleşmeli
 const uyan=(Array.isArray(l)?l:[]).filter(x=>{const s=duz(String(x.artistName||""));return duz(sade_(String(x.trackName||"")))==t&&s&&(s.includes(a)||a.includes(s))});
 const x=uyan.find(x=>x.plainLyrics)||uyan.find(x=>x.instrumental),s=x?{metin:String(x.plainLyrics||""),enstrumantal:!x.plainLyrics}:null;bellek_.set(p.id,s);if(bellek_.size>30)bellek_.delete(bellek_.keys().next().value);return s}
let boy=17;
window.sozAc=p=>{const d=el("dialog","",{id:"sozpencere"}),govde=el("div","",{className:"sozgovde"}),ust=el("div","",{className:"sozust"}),yazi=el("div");
 yazi.append(el("h2",p.title,{translate:false}),el("small",p.artist.name,{translate:false}));ust.append(yazi,dg("Kapat",()=>d.close()));
 const olcu=n=>{boy=Math.max(13,Math.min(28,boy+n));govde.style.fontSize=boy+"px"};olcu(0);
 const alt_=el("div","",{className:"sozalt"});alt_.append(dg("▶ Dinle",()=>{kuyruk=[];cal(p)}),dg("A−",()=>olcu(-2),{title:"Yazıyı küçült",translate:false}),dg("A+",()=>olcu(2),{title:"Yazıyı büyüt",translate:false}));
 d.append(ust,alt_,govde,el("small","Kaynak: LRCLIB (topluluk veritabanı). Sözlerin hakları sahiplerine aittir; hata içerebilir."));
 d.onclose=()=>d.remove();document.body.append(d);d.showModal();
 const yukle_=async()=>{govde.replaceChildren(el("p","Sözler yükleniyor…"));try{const s=await getir(p);if(!d.isConnected)return;
   govde.replaceChildren(!s?el("p","Bu şarkının sözleri bulunamadı."):s.enstrumantal?el("p","Bu şarkı enstrümantal, sözü yok."):el("pre",s.metin,{translate:false,dir:"auto"}))}
  catch{if(d.isConnected)govde.replaceChildren(el("p","Sözler alınamadı."),dg("↻ Tekrar dene",yukle_))}yenile()};
 yenile();yukle_()};
// tam ekran oynatıcıya da Sözler düğmesi
new MutationObserver(()=>{const d=$("tamcalar");if(d&&!d.querySelector(".sozdugme")){const b=dg("Sözler",()=>{const p=window.calanSarki;d.close();sozAc(p)},{className:"sozdugme"});d.querySelector(".tamkontrol").after(b);yenile()}}).observe(document.body,{childList:true});
})();
