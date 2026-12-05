// Ayarlar sayfası: görünüm, dil, benzerlik, gizlilik, veriler, yedek ve yardım tek yerde.
(()=>{
cevirEkle(`⚙️ Ayarlar|⚙️ Settings|⚙️ Einstellungen|⚙️ Réglages|⚙️ Ajustes|⚙️ الإعدادات
🎚 Benzerlik ayarı|🎚 Similarity|🎚 Ähnlichkeit|🎚 Similarité|🎚 Similitud|🎚 التشابه
🎨 Görünüm ve dil|🎨 Look and language|🎨 Aussehen und Sprache|🎨 Apparence et langue|🎨 Apariencia e idioma|🎨 المظهر واللغة
Tema|Theme|Design|Thème|Tema|السمة
Dil|Language|Sprache|Langue|Idioma|اللغة
Benzerlik ölçütü|Similarity measure|Ähnlichkeitsmaß|Critère de similarité|Criterio de similitud|معيار التشابه
Özel ayarın kaydırıcıları Ara sayfasında.|Custom sliders are on the Search page.|Die Regler sind auf der Suchseite.|Les curseurs sont sur la page Recherche.|Los controles están en la página Buscar.|أشرطة الضبط في صفحة البحث.
🔒 Gizlilik ve veriler|🔒 Privacy and data|🔒 Datenschutz und Daten|🔒 Confidentialité et données|🔒 Privacidad y datos|🔒 الخصوصية والبيانات
Arama geçmişini sil|Delete search history|Suchverlauf löschen|Effacer les recherches|Borrar búsquedas|احذف سجل البحث
Arama geçmişi silindi.|Search history deleted.|Suchverlauf gelöscht.|Recherches effacées.|Búsquedas borradas.|تم حذف سجل البحث.
Analiz önbelleğini temizle|Clear analysis cache|Analyse-Cache leeren|Vider le cache d'analyse|Vaciar caché de análisis|امسح ذاكرة التحليل
Favorilerin ve listelerin silinmez.|Your favourites and playlists are kept.|Favoriten und Playlists bleiben.|Favoris et playlists conservés.|Se conservan favoritos y listas.|لن تُحذف المفضلة والقوائم.
💾 Yedek|💾 Backup|💾 Sicherung|💾 Sauvegarde|💾 Copia|💾 نسخة احتياطية
❓ Yardım|❓ Help|❓ Hilfe|❓ Aide|❓ Ayuda|❓ المساعدة
Gizlilik bilgisi|Privacy information|Datenschutzhinweise|Informations de confidentialité|Información de privacidad|معلومات الخصوصية`);
const sayfa=el("section","",{id:"ayarsayfa",hidden:true});$("arasayfa").before(sayfa);saklanan.ayar={n:[],d:[],m:""};
const kutu=(ad,...c)=>{const d=el("div","",{className:"bolumkutu"});d.append(el("h3",ad),...c);return d};
const satir_=(...c)=>{const d=el("div","",{className:"satir"});d.append(...c);return d};
const alan=(ad,c)=>{const e=el("label","",{className:"ayarsatir"});e.append(el("span",ad),c);return e};
const secim=(secenekler,deger,degisti,ek={})=>{const s=el("select","",ek);s.append(...secenekler.map(([v,a])=>el("option",a,{value:v})));s.value=deger;s.onchange=()=>degisti(s.value);return s};
const isaret=(ad,acik,degisti,id)=>{const e=el("label","",{className:"ayarsatir"}),i=el("input","",{type:"checkbox",checked:acik,id});i.onchange=()=>degisti(i.checked);e.append(el("span",ad),i);return e};
function ciz_(){
 if(kilit&&!acik){sayfa.replaceChildren(kilit);return}
 const ton_=el("input","",{type:"range",min:-180,max:180,value:ton.value,ariaLabel:"Kendi rengim",hidden:tema.value!="ozel"});ton_.oninput=()=>{ton.value=ton_.value;temaKur()};
 const temaS=secim(TEMALAR.map(t=>[t[0],t[1]]),tema.value,v=>{tema.value=v;temaKur();ton_.hidden=v!="ozel"},{id:"ayartema"});
 const dilS=secim([...$("dil").options].map(o=>[o.value,o.textContent]),$("dil").value,v=>{$("dil").value=v;$("dil").dispatchEvent(new Event("change"))},{id:"ayardil",translate:false});
 const modS=secim([["ikisi","Genel benzerlik"],["beat","Beat"],["melodi","Melodi"],["enerji","Enerji"],["tini","Tını"],["ozel","Özel ayar"]],$("mod").value,v=>{$("mod").value=v;$("mod").dispatchEvent(new Event("change"));not_.hidden=v!="ozel"},{id:"ayarmod"});
 const not_=el("small","Özel ayarın kaydırıcıları Ara sayfasında.",{hidden:$("mod").value!="ozel"});
 sayfa.replaceChildren(
  kutu("🎨 Görünüm ve dil",alan("Tema",temaS),ton_,alan("Dil",dilS)),
  kutu("🎚 Benzerlik ayarı",alan("Benzerlik ölçütü",modS),not_,isaret("Yalnızca aynı tür",$("tur").checked,v=>{$("tur").checked=v;$("tur").dispatchEvent(new Event("change"))},"ayartur")),
  kutu("🔒 Gizlilik ve veriler",isaret("Dinleme geçmişimi kaydet",!gecmisKapali(),v=>{try{v?localStorage.removeItem("gecmis_kapali"):localStorage.setItem("gecmis_kapali","1")}catch{}},"ayargecmis"),
   satir_(dg("Arama geçmişini sil",()=>{if(!confirm(cevir("Arama geçmişini sil")+"?"))return;yaz("gec",[]);gecmisCiz();durum("Arama geçmişi silindi.")}),
    dg("Dinleme verilerimi sil",()=>{if(!confirm(cevir("Dinleme verilerimi sil")+"?"))return;yaz("istatistik",{s:{},a:{},t:{}});yaz("son",[]);durum("Dinleme verileri silindi.")}),
    dg("Gizlenen şarkıları geri getir",()=>{sevmedi=[];yaz("sevmedi",sevmedi);if(secili)ciz();durum("Gizlenen şarkılar geri geldi.")}),
    dg("Analiz önbelleğini temizle",()=>{if(!confirm(cevir("Analiz önbelleğini temizle")+"?"))return;try{localStorage.removeItem("analiz2")}catch{}location.reload()})),
   el("small","Favorilerin ve listelerin silinmez.")),
  kutu("💾 Yedek",satir_(dg("💾 Yedekle",yedekle),dg("📂 Yedeği yükle",()=>dosya.click()))),
  kutu("❓ Yardım",satir_(dg("Nasıl kullanılır?",()=>tanit()),el("a","Gizlilik bilgisi",{className:"l",href:"gizlilik.html",target:"_blank",rel:"noopener"}))));
 yenile()}
let acik=false,kilit=null;
kilit=window.girisKilidi("Ayarları görmek için giriş yap.",(a,k)=>{kilit=k;acik=a;if(!sayfa.hidden)ciz_()});
const s0=sekmeSec;sekmeSec=y=>{s0(y);sayfa.hidden=y!="ayar";if(y=="ayar")ciz_()};
// üstteki tema/dil ya da alttaki ölçüt değişirse açık sayfa güncel kalsın
for(const[kaynak,hedef]of[["tema","ayartema"],["dil","ayardil"],["mod","ayarmod"]])$(kaynak).addEventListener("change",()=>{const h=$(hedef);if(h)h.value=$(kaynak).value});
$("ayarbtn").textContent="🎚 Benzerlik ayarı";
$("benozet").closest(".bolumkutu").append(dg("⚙️ Ayarlar",()=>{sekmeSec("ayar");scrollTo({top:0})},{id:"ayarac"}));
yenile();
})();
