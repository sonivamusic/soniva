// Playlist ekranı: listeye şarkı ekleme, listede arama, sıralama, karışık çalma, geri alma, öneri, kopyalama.
(()=>{
`🔀 Karışık çal|🔀 Shuffle|🔀 Zufällig|🔀 Aléatoire|🔀 Aleatorio|🔀 تشغيل عشوائي
＋ Şarkı ekle|＋ Add songs|＋ Songs hinzufügen|＋ Ajouter des titres|＋ Añadir canciones|＋ إضافة أغانٍ
✨ Bu listeye öneriler|✨ Suggestions for this list|✨ Vorschläge für diese Liste|✨ Suggestions pour cette liste|✨ Sugerencias para esta lista|✨ اقتراحات لهذه القائمة
Şarkı veya sanatçı ara|Search song or artist|Song oder Künstler suchen|Chercher un titre ou artiste|Buscar canción o artista|ابحث عن أغنية أو فنان
Ara ve ekle|Search and add|Suchen und hinzufügen|Chercher et ajouter|Buscar y añadir|ابحث وأضف
Listede ara|Search in list|In Liste suchen|Chercher dans la liste|Buscar en la lista|ابحث في القائمة
Sırala|Sort|Sortieren|Trier|Ordenar|ترتيب
Şarkı adına göre|By title|Nach Titel|Par titre|Por título|حسب العنوان
Sanatçıya göre|By artist|Nach Künstler|Par artiste|Por artista|حسب الفنان
Ters çevir|Reverse|Umkehren|Inverser|Invertir|عكس الترتيب
↩ Geri al|↩ Undo|↩ Rückgängig|↩ Annuler|↩ Deshacer|↩ تراجع
Ekle|Add|Hinzufügen|Ajouter|Añadir|أضف
✓ Listede|✓ In list|✓ In der Liste|✓ Dans la liste|✓ En la lista|✓ في القائمة
Dinle|Play|Anhören|Écouter|Escuchar|استمع
Aranıyor…|Searching…|Suche…|Recherche…|Buscando…|جارٍ البحث…
Öneri için önce listeye şarkı ekle.|Add songs first to get suggestions.|Füge zuerst Songs hinzu.|Ajoute d'abord des titres.|Primero añade canciones.|أضف أغاني أولًا.
Kopyasını oluştur|Duplicate|Duplizieren|Dupliquer|Duplicar|إنشاء نسخة`.split("\n").forEach(x=>{const p=x.split("|");DILLER.forEach((l,i)=>SOZ[l][p[0]]=p[i+1])});
KALIP.push([/^(\d+) şarkı · (\d+) sanatçı$/,["$1 songs · $2 artists","$1 Songs · $2 Künstler","$1 titres · $2 artistes","$1 canciones · $2 artistas","$1 أغنية · $2 فنان"]]);

let geri=null;
const yedek=x=>geri={id:x.id,l:x.l.slice()};
const ac0=listeAc;
listeAc=x=>{if(geri&&geri.id!==x.id)geri=null;ac0(x);
 const ust=$("izgara").querySelector(".plust"),kartlar=[...$("izgara").querySelectorAll(".k")];
 kartlar.forEach(k=>[...k.querySelectorAll("button")].filter(b=>b.textContent=="Listeden çıkar").forEach(b=>b.addEventListener("click",()=>yedek(x),true)));
 if(x.l.length>1)ust.append(dg("🔀 Karışık çal",()=>{kuyruk=karistir(x.l);sirada=0;cal(kuyruk[0])}));
 const panel=el("div","",{className:"listearac"}),sonuclar=el("div","",{className:"onerilist"});let istek=0;
 const bu=is,gecerliMi=n=>n==istek&&panel.isConnected&&bu==is;
 // listeye eklenince ekran yeniden çizilmez; sonuçlar açık kalır
 const satirYap=p=>{const r=el("div","",{className:"onerisatir"}),y=el("span","",{translate:false});y.append(el("b",p.title),el("small",p.artist.name));
  const varMi=x.l.some(s=>s.id==p.id),e=dg(varMi?"✓ Listede":"Ekle",()=>{if(!x.l.some(s=>s.id==p.id)){yedek(x);x.l.push(sade(p));listeYaz()}e.textContent="✓ Listede";e.disabled=true;yenileDugme.hidden=false},{disabled:varMi});
  r.append(dg("▶",()=>{kuyruk=[];cal(p)},{title:"Dinle"}),y,e);return r};
 const yenileDugme=dg("Listeyi güncelle",()=>listeAc(x),{className:"ana",hidden:true});
 const goster=async getir=>{const n=++istek;sonuclar.replaceChildren(el("p","Aranıyor…"));
  try{const l=await getir();if(!gecerliMi(n))return;sonuclar.replaceChildren(...(l.length?l.map(satirYap):[el("p","Sonuç bulunamadı.")]),yenileDugme)}catch(h){if(gecerliMi(n))sonuclar.replaceChildren(el("p","Hata: "+h.message))}};
 const giris=el("input","",{type:"search",placeholder:"Şarkı veya sanatçı ara",ariaLabel:"Şarkı veya sanatçı ara",enterKeyHint:"search"}),form=el("form","",{className:"ekleform",hidden:x.l.length>0});
 form.append(giris,el("button","Ara ve ekle",{type:"submit"}));
 form.onsubmit=e=>{e.preventDefault();const q=giris.value.trim();if(q)goster(async()=>(await api("search?limit=10&q="+encodeURIComponent(q))).data.filter(t=>t.preview))};
 const oneri=()=>goster(async()=>{const ids=karistir([...new Set(x.l.map(p=>p.artist.id).filter(Boolean))]).slice(0,3);
  const r=await Promise.allSettled(ids.map(i=>api("artist/"+i+"/related?limit=4"))),as=karistir(r.flatMap(s=>s.status=="fulfilled"?s.value.data:[])).slice(0,6);
  const t=await Promise.allSettled([...as.map(a=>a.id),...ids].map(i=>api("artist/"+i+"/top?limit=5")));
  const l=t.flatMap(s=>s.status=="fulfilled"?s.value.data:[]).filter(p=>p.preview&&!x.l.some(s=>s.id==p.id));
  if(!l.length&&t.length&&t.every(s=>s.status=="rejected"))throw t[0].reason;
  return karistir([...new Map(l.map(p=>[p.id,p])).values()]).slice(0,10)});
 const dugmeler=el("div","",{className:"plust"});
 dugmeler.append(dg("＋ Şarkı ekle",()=>{form.hidden=!form.hidden;if(!form.hidden)giris.focus()}),dg("✨ Bu listeye öneriler",()=>{if(!x.l.length){sonuclar.replaceChildren(el("p","Öneri için önce listeye şarkı ekle."));return}oneri()}));
 if(geri&&geri.id===x.id)dugmeler.append(dg("↩ Geri al",()=>{x.l=geri.l;geri=null;listeYaz();listeAc(x)}));
 panel.append(el("small",x.l.length+" şarkı · "+new Set(x.l.map(p=>p.artist.name)).size+" sanatçı"),dugmeler,form,sonuclar);
 if(x.l.length>1){const bar=el("div","",{className:"ekleform"}),ara=el("input","",{type:"search",placeholder:"Listede ara",ariaLabel:"Listede ara"}),sir=el("select","",{ariaLabel:"Sırala"});
  sir.append(...[["","Sırala"],["title","Şarkı adına göre"],["artist","Sanatçıya göre"],["ters","Ters çevir"]].map(([v,a])=>el("option",a,{value:v})));
  sir.onchange=()=>{const v=sir.value;if(!v)return;yedek(x);const ad=p=>v=="title"?p.title:p.artist.name;x.l=v=="ters"?x.l.slice().reverse():x.l.slice().sort((a,b)=>ad(a).localeCompare(ad(b),"tr"));listeYaz();listeAc(x)};
  const kucuk=s=>s.toLocaleLowerCase("tr");
  ara.oninput=()=>{const q=kucuk(ara.value.trim());kartlar.forEach((k,i)=>{const p=x.l[i];k.style.display=!q||kucuk(p.title+" "+p.artist.name).includes(q)?"":"none"})};
  bar.append(ara,sir);panel.append(bar)}
 ust.after(panel)};

const lm=listelerim;listelerim=()=>{geri=null;lm();[...$("izgara").querySelectorAll(".satirk")].forEach((k,i)=>{const x=listeler[i];k.append(dg("Kopyasını oluştur",()=>{const y=yeniListe(x.ad+" (2)",x.l);y.simge=x.simge;y.renk=x.renk;listeYaz();listelerim()}))})};
`Listeyi güncelle|Refresh list|Liste aktualisieren|Actualiser la liste|Actualizar lista|تحديث القائمة`.split("\n").forEach(x=>{const p=x.split("|");DILLER.forEach((l,i)=>SOZ[l][p[0]]=p[i+1])});
yenile();
})();
// Kullanım kolaylığı: küçük şarkı satırları, liste başlığı, tek yerde seçenekler, çalan şarkı işareti.
(()=>{
`← Listelerim|← My lists|← Meine Listen|← Mes listes|← Mis listas|← قوائمي
⚙ Liste seçenekleri|⚙ List options|⚙ Listenoptionen|⚙ Options de la liste|⚙ Opciones de la lista|⚙ خيارات القائمة
Listeyi sil|Delete list|Liste löschen|Supprimer la liste|Eliminar lista|حذف القائمة
Seçenekler|Options|Optionen|Options|Opciones|خيارات
▶ Çal|▶ Play|▶ Abspielen|▶ Lire|▶ Reproducir|▶ تشغيل`.split("\n").forEach(x=>{const p=x.split("|");DILLER.forEach((l,i)=>SOZ[l][p[0]]=p[i+1])});

let calanId=null;
const isaretle=()=>document.querySelectorAll(".satirsarki").forEach(k=>k.classList.toggle("caliyor",veri.get(k)?.id===calanId));
const cal0=cal;cal=p=>{calanId=p.id;isaretle();return cal0(p)};
const satirlar=()=>{[...$("izgara").querySelectorAll(":scope>.k")].forEach(k=>{k.classList.add("satirsarki");const bas=()=>k.querySelector('[title="Dinle"]').click();for(const e of[k.querySelector("img"),k.querySelector(":scope>b")])if(e)e.onclick=bas});isaretle()};
const acilir=(ad,...c)=>{const d=el("details","",{className:"secenek"}),i=el("div","",{className:"plust"});i.append(...c);d.append(el("summary",ad),i);return d};
const kapakOlustur=x=>{const o=el("div",x.simge||"🎵",{className:"kapak",translate:false});o.style.background=x.renk||"#6a35ff";return o};

const ac=listeAc;listeAc=x=>{ac(x);
 const ust=$("izgara").querySelector(".plust:not(.aktarsatir)"),panel=$("izgara").querySelector(".listearac"),dugme=a=>[...ust.children].find(b=>b.textContent==a);
 const geriDon=dugme("Listelerim");geriDon.textContent="← Listelerim";geriDon.className="geridon";
 const bas=el("div","",{className:"listebas"}),yazi=el("div");yazi.append(el("h2",x.ad,{translate:false}),panel.querySelector(":scope>small"));bas.append(kapakOlustur(x),yazi);
 const secenekler=acilir("⚙ Liste seçenekleri",
  dg("Adını değiştir",()=>{const ad=prompt(cevir("Liste adı"),x.ad);if(ad&&ad.trim()){x.ad=ad.trim();listeYaz();listeAc(x)}}),
  dg("Kapak",()=>{kapakSec(x);const d=[...document.querySelectorAll("dialog")].pop();d.onclose=()=>{d.remove();listeAc(x)}}),
  dg("Kopyasını oluştur",()=>{const y=yeniListe(x.ad+" (2)",x.l);y.simge=x.simge;y.renk=x.renk;listeYaz();listeAc(y)}),
  ...[dugme("Paylaş"),dugme("🔗 Link paylaş")].filter(Boolean),
  dg("Listeyi sil",()=>{if(confirm(cevir("Sil")+": "+x.ad+"?")){listeler=listeler.filter(y=>y!=x);listeYaz();listelerim()}},{className:"tehlike"}));
 ust.before(geriDon,bas);panel.append(secenekler);
 // ekleme ve arama araçları şarkıların hemen üstünde kalır
 satirlar()};
const pg=plGoster;plGoster=(ad,l)=>{pg(ad,l);satirlar()};

const lm=listelerim;listelerim=()=>{lm();[...$("izgara").querySelectorAll(".satirk")].forEach((k,i)=>{const x=listeler[i],b=[...k.querySelectorAll(":scope>button")],ac_=b.find(e=>e.textContent=="Aç"),diger=b.filter(e=>e!==ac_);
 const cal_=dg("▶ Çal",()=>{if(x.l.length){kuyruk=x.l;sirada=0;cal(x.l[0])}},{disabled:!x.l.length}),s=el("div","",{className:"satirdugme"});s.append(ac_,cal_);
 for(const e of[k.querySelector(".kapak"),k.querySelector(":scope>b")]){e.onclick=()=>listeAc(x);e.style.cursor="pointer"}
 k.append(s,acilir("Seçenekler",...diger))})};
yenile();
})();
