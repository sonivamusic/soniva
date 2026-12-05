// Playlist ekleri: açıklama, sürükleyerek sıralama, dosyaya aktarma, liste analizi.
(()=>{
cevirEkle(`Açıklama|Description|Beschreibung|Description|Descripción|الوصف
Liste açıklaması|Playlist description|Playlist-Beschreibung|Description de la playlist|Descripción de la lista|وصف القائمة
⬇ CSV indir|⬇ Download CSV|⬇ CSV laden|⬇ Télécharger CSV|⬇ Descargar CSV|⬇ تنزيل CSV
⬇ Metin indir|⬇ Download text|⬇ Text laden|⬇ Télécharger texte|⬇ Descargar texto|⬇ تنزيل نص
Sürükleyerek sırala|Drag to reorder|Zum Sortieren ziehen|Glisser pour trier|Arrastra para ordenar|اسحب لإعادة الترتيب
📊 Listeyi analiz et|📊 Analyse playlist|📊 Playlist analysieren|📊 Analyser la playlist|📊 Analizar lista|📊 حلّل القائمة
Analiz edilecek şarkı yok.|Nothing to analyse.|Nichts zu analysieren.|Rien à analyser.|Nada que analizar.|لا شيء للتحليل.
Şarkılar analiz edilemedi.|Songs couldn't be analysed.|Analyse nicht möglich.|Analyse impossible.|No se pudo analizar.|تعذر التحليل.
Türler:|Genres:|Genres:|Genres :|Géneros:|الأنواع:`,[
[/^Analiz ediliyor: (\d+)\/(\d+)$/,["Analysing: $1/$2","Analyse: $1/$2","Analyse : $1/$2","Analizando: $1/$2","جارٍ التحليل: $1/$2"]],
[/^Ortalama tempo: (\d+) BPM \((\d+)–(\d+)\)$/,["Average tempo: $1 BPM ($2–$3)","Ø Tempo: $1 BPM ($2–$3)","Tempo moyen : $1 BPM ($2–$3)","Tempo medio: $1 BPM ($2–$3)","متوسط الإيقاع: $1 BPM ($2–$3)"]],
[/^Ortalama ses düzeyi: (-?\d+) dB$/,["Average loudness: $1 dB","Ø Lautstärke: $1 dB","Volume moyen : $1 dB","Volumen medio: $1 dB","متوسط مستوى الصوت: $1 dB"]],
[/^(\d+) şarkının 30 saniyelik önizlemesinden ölçüldü\.$/,["Measured from the 30 s previews of $1 songs.","Aus 30-s-Vorschauen von $1 Songs.","Mesuré sur les extraits de $1 titres.","Medido en las muestras de $1 canciones.","قيس من مقاطع $1 أغنية."]]]);
function indir(ad,tur,metin){const a=el("a","",{href:URL.createObjectURL(new Blob([metin],{type:tur})),download:ad});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
// formül olarak yorumlanabilecek hücreler etkisizleştirilir
const hucre=v=>{v=String(v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'};
const dosyaAdi=a=>(a.replace(/[^\p{L}\p{N} _-]/gu,"").trim()||"soniva-liste").slice(0,40);
async function analizEt(x,kutu_){const l=x.l.slice(0,30),bu=is,sonuclar=[],turSay=new Map();if(!l.length){kutu_.replaceChildren(el("p","Analiz edilecek şarkı yok."));return}ctx.resume();
 const d=el("p","");kutu_.replaceChildren(d);let i=0;for(const p of l){if(bu!=is||!kutu_.isConnected)return;d.textContent="Analiz ediliyor: "+(++i)+"/"+l.length;
  try{const t=await api("track/"+p.id);sonuclar.push(await ozellik({...p,preview:t.preview}));const g=(await api("album/"+p.album.id)).genres?.data?.[0]?.name;if(g)turSay.set(g,(turSay.get(g)||0)+1)}catch{}}
 if(bu!=is||!kutu_.isConnected)return;if(!sonuclar.length){d.textContent="Şarkılar analiz edilemedi.";return}
 const b=sonuclar.map(a=>a.bpm),ort=v=>Math.round(v.reduce((a,c)=>a+c,0)/v.length),ic=[el("b","Ortalama tempo: "+ort(b)+" BPM ("+Math.min(...b)+"–"+Math.max(...b)+")"),el("p","Ortalama ses düzeyi: "+ort(sonuclar.map(a=>a.db))+" dB")];
 if(turSay.size){const s=el("div","",{className:"neden"});s.append(el("span","Türler:"),...[...turSay].sort((a,c)=>c[1]-a[1]).slice(0,5).map(([g,n])=>el("span",g+" · "+n,{translate:false})));ic.push(s)}
 ic.push(el("small",sonuclar.length+" şarkının 30 saniyelik önizlemesinden ölçüldü."));kutu_.replaceChildren(...ic)}
function surukle(k,x){const tut=dg("☰",null,{className:"tut",title:"Sürükleyerek sırala",ariaLabel:"Sürükleyerek sırala"});
 tut.onpointerdown=e=>{if(k.parentNode.querySelector(".satirsarki[style*='none']"))return;e.preventDefault();k.classList.add("tasiniyor");
  const kartlar=()=>[...$("izgara").querySelectorAll(":scope>.satirsarki")],bas=kartlar().indexOf(k);
  const tasi=m=>{const h=kartlar().find(o=>{if(o===k)return false;const r=o.getBoundingClientRect();return m.clientY>r.top&&m.clientY<r.bottom});
   if(h){const r=h.getBoundingClientRect();m.clientY<r.top+r.height/2?h.before(k):h.after(k)}if(m.clientY<80)scrollBy(0,-12);else if(m.clientY>innerHeight-200)scrollBy(0,12)};
  const birak=()=>{removeEventListener("pointermove",tasi);removeEventListener("pointerup",birak);removeEventListener("pointercancel",birak);k.classList.remove("tasiniyor");const son=kartlar().indexOf(k);
   if(son!=bas){const l=x.l.slice(),[p]=l.splice(bas,1);l.splice(son,0,p);x.l=l;listeYaz();listeAc(x)}};
  addEventListener("pointermove",tasi);addEventListener("pointerup",birak);addEventListener("pointercancel",birak)};
 k.append(tut)}
const ac=listeAc;listeAc=x=>{ac(x);const bas=$("izgara").querySelector(".listebas"),menu=$("izgara").querySelector(".listearac .secenek .plust"),panel=$("izgara").querySelector(".listearac");
 if(x.aciklama)bas.lastElementChild.append(el("p",x.aciklama,{className:"aciklama",translate:false}));
 menu.prepend(dg("Açıklama",()=>{const a=prompt(cevir("Liste açıklaması"),x.aciklama||"");if(a!==null){x.aciklama=a.trim().slice(0,300);listeYaz();listeAc(x)}}));
 const sonuc_=el("div","",{className:"listeanaliz"});
 const sil=menu.querySelector(".tehlike");
 for(const b of[dg("📊 Listeyi analiz et",()=>analizEt(x,sonuc_)),
  dg("⬇ CSV indir",()=>indir(dosyaAdi(x.ad)+".csv","text/csv","﻿"+["Title,Artist,Deezer",...x.l.map(p=>[p.title,p.artist.name,"https://www.deezer.com/track/"+p.id].map(hucre).join(","))].join("\r\n"))),
  dg("⬇ Metin indir",()=>indir(dosyaAdi(x.ad)+".txt","text/plain",x.l.map(p=>p.artist.name+" - "+p.title).join("\n")))])sil.before(b);
 panel.append(sonuc_);
 if(x.l.length>1)[...$("izgara").querySelectorAll(":scope>.satirsarki")].forEach(k=>surukle(k,x))};
})();
