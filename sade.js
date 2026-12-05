// Sade ekranlar: ⋯ menüsü alttan açılan pencere, az kullanılan düğmeler "Diğer" altında.
(()=>{
cevirEkle(`＋ Listeye ekle|＋ Add to list|＋ Zur Liste|＋ Ajouter à une liste|＋ Añadir a lista|＋ أضف إلى قائمة
↗ Paylaş|↗ Share|↗ Teilen|↗ Partager|↗ Compartir|↗ مشاركة
↑ Yukarı taşı|↑ Move up|↑ Nach oben|↑ Monter|↑ Subir|↑ نقل لأعلى
↓ Aşağı taşı|↓ Move down|↓ Nach unten|↓ Descendre|↓ Bajar|↓ نقل لأسفل
👍 Beğendim|👍 I like it|👍 Gefällt mir|👍 J'aime|👍 Me gusta|👍 أعجبني
👎 Bunu önerme|👎 Don't suggest this|👎 Nicht vorschlagen|👎 Ne plus proposer|👎 No sugerir|👎 لا تقترح هذه
Spotify'da aç|Open in Spotify|In Spotify öffnen|Ouvrir dans Spotify|Abrir en Spotify|افتح في Spotify
YouTube'da aç|Open on YouTube|Auf YouTube öffnen|Ouvrir sur YouTube|Abrir en YouTube|افتح في YouTube
⋯ Diğer|⋯ More|⋯ Mehr|⋯ Plus|⋯ Más|⋯ المزيد`);
const ADLAR={"＋":"＋ Listeye ekle","↗":"↗ Paylaş","↑":"↑ Yukarı taşı","↓":"↓ Aşağı taşı","👍":"👍 Beğendim","👎":"👎 Bunu önerme",Spotify:"Spotify'da aç",YouTube:"YouTube'da aç"};
function menuAc(k,d){const s=el("dialog","",{id:"sarkimenu"}),bas=el("div","",{translate:false});bas.append(el("b",k.querySelector(":scope>b").textContent),el("small",k.querySelector(":scope>small").textContent));
 const ayrinti=k.querySelector(".ayrinti");
 const l=[...d.children].filter(e=>!e.classList.contains("temel")).map(asil=>{const ham=asil.textContent.trim(),ad=ADLAR[ham]||ham;
  if(asil.tagName=="A")return el("a",ad,{className:"l",href:asil.href,target:"_blank",rel:"noopener",onclick:()=>s.close()});
  const b=dg(ad,()=>{s.close();asil.click()},{disabled:asil.disabled});if(asil.getAttribute("aria-pressed")=="true")b.setAttribute("aria-pressed","true");return b});
 s.append(bas,...(ayrinti?[el("small",ayrinti.textContent,{className:"menuayrinti"})]:[]),...l,dg("Kapat",()=>s.close(),{className:"kapat"}));
 s.onclick=e=>{if(e.target===s)s.close()};s.onclose=()=>s.remove();document.body.append(s);yenile();s.showModal()}
const kartS=kart;kart=(p,ek)=>{const k=kartS(p,ek),d=k.querySelector(".d"),m=d.querySelector(".daha");
 if(m){m.removeAttribute("aria-expanded");m.setAttribute("aria-haspopup","dialog");m.onclick=()=>menuAc(k,d)}return k};
const diger=(...c)=>{const d=el("details","",{className:"secenek"}),i=el("div","",{className:"plust"});i.append(...c);d.append(el("summary","⋯ Diğer"),i);return d};
// hazır playlist: yalnızca "Tümünü çal" ve "Kaydet" açıkta
const pg=plGoster;plGoster=(ad,l)=>{pg(ad,l);const u=$("izgara").querySelector(".plust:not(.aktarsatir)");if(u)u.append(diger(...[...u.querySelectorAll(":scope>button")].slice(2)))};
// Benim kutusu
const kutu_=$("benozet").closest(".bolumkutu"),az=[...kutu_.querySelectorAll("button")].filter(b=>/^(💾 Yedekle|📂 Yedeği yükle|Nasıl kullanılır\?)$/.test(b.textContent));
if(az.length)kutu_.append(diger(...az));
// Benim ayrı bir sayfa: Keşfet'ten çıkarılır, profil düğmesiyle açılır
const benimSayfa=el("section","",{id:"benimsayfa",hidden:true});benimSayfa.append(kutu_);$("arasayfa").before(benimSayfa);
saklanan.benim={n:[],d:[],m:""};
const sb=sekmeSec;sekmeSec=y=>{sb(y);benimSayfa.hidden=y!="benim";$("profil")?.setAttribute("aria-current",y=="benim"?"page":"false")};
// hesap özelliği açıksa Benim ve Ayarlar yalnızca giriş yapınca görünür
window.girisKilidi=(metin,uygulandi)=>{const h=window.sonivaHesap;if(!h)return null;
 const yazi=el("p"),giris=dg("Google ile giriş yap",()=>h.ac(),{className:"kilitgiris"}),kilit=el("div","",{className:"bolumkutu girkilit"});
 kilit.append(el("h3","👤 Hesap"),yazi,giris,el("a","Gizlilik",{className:"l",href:"gizlilik.html",target:"_blank",rel:"noopener"}));
 const uygula=()=>{const acik=h.durum=="acik";giris.hidden=h.durum!="kapali";
  yazi.textContent=h.durum=="bekliyor"?"Yükleniyor…":h.durum=="hata"?"Hesap servisine ulaşılamadı. İnternetini kontrol et.":metin;uygulandi(acik,kilit);yenile()};
 addEventListener("sonivahesap",uygula);uygula();return kilit};
let benAcik;
girisKilidi("Benim sayfasını görmek için giriş yap.",(acik,kilit)=>{if(!kilit.parentNode)benimSayfa.append(kilit);kutu_.hidden=!acik;kilit.hidden=acik;
 if(benAcik&&!acik&&!benimSayfa.hidden){temizle();durum("")}benAcik=acik});
// oyun menüsü iki sütun
const om=oyunMenu;oyunMenu=()=>{om();$("izgara").querySelector(".oyun")?.classList.add("oyunmenu")};
yenile();
})();
