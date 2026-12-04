// Telefon, tablet ve bilgisayar görünümü: yan menü (geniş ekran), profil düğmesi, dalga.
(()=>{
`Ana Sayfa|Home|Startseite|Accueil|Inicio|الرئيسية
Keşfet|Discover|Entdecken|Découvrir|Descubrir|استكشف
Kitaplığım|My library|Meine Bibliothek|Ma bibliothèque|Mi biblioteca|مكتبتي
Ayarlar|Settings|Einstellungen|Réglages|Ajustes|الإعدادات
Açık / koyu tema|Light / dark theme|Helles / dunkles Design|Thème clair / sombre|Tema claro / oscuro|سمة فاتحة / داكنة
Profil|Profile|Profil|Profil|Perfil|الملف الشخصي`.split("\n").forEach(x=>{const p=x.split("|");DILLER.forEach((l,i)=>SOZ[l][p[0]]=p[i+1])});
const NS="http://www.w3.org/2000/svg";
const ikon=d=>{const s=document.createElementNS(NS,"svg"),y=document.createElementNS(NS,"path");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("aria-hidden","true");y.setAttribute("d",d);s.append(y);return s};
const I={ev:"M3 11.5 12 4l9 7.5M6 10v10h4v-6h4v6h4V10",pusula:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm3.5 5.5-2 5-5 2 2-5z",kulaklik:"M4 15v-3a8 8 0 0 1 16 0v3M4 14h3v6H5a1 1 0 0 1-1-1zm16 0h-3v6h2a1 1 0 0 0 1-1z",kitap:"M5 4v16M10 4v16M14 5l5 15",cark:"M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",kisi:"M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0"};
const git_=y=>{sekmeSec(y);scrollTo({top:0})};
const ogeler=[["Ana Sayfa",I.ev,"ara",()=>git_("ara")],["Keşfet",I.pusula,"kesfet",()=>git_("kesfet")],["Playlist",I.kulaklik,"pl",()=>git_("pl")],
["Kitaplığım",I.kitap,"kitap",()=>{git_("pl");listelerim()}],["Ayarlar",I.cark,"ayar",()=>{git_("ara");$("ayar").hidden=false;$("ayar").scrollIntoView({block:"center"})}]];
const yan=el("aside","",{id:"yan"}),marka=el("div","",{className:"marka",translate:false});marka.append(el("span","♫"),el("b","SONİVA"));
const menu=el("nav");const dugmeler=ogeler.map(([ad,d,anahtar,f])=>{const b=dg("",()=>{f();isaretle(anahtar)});b.dataset.y=anahtar;b.append(ikon(d),el("span",ad));return b});menu.append(...dugmeler);
const isaretle=a=>dugmeler.forEach(b=>b.setAttribute("aria-current",b.dataset.y==a?"page":"false"));
const secim=sekmeSec;sekmeSec=y=>{secim(y);isaretle(y)};
for(const[i,v]of[["s-ara","ara"],["s-kesfet","kesfet"],["s-pl","pl"]])$(i).addEventListener("click",()=>isaretle(v));
// açık / koyu: önceki renk teması hatırlanır
let koyu=tema.value=="acik"?"mor":tema.value;
const anahtar=dg("☀️ / 🌙",()=>{if(tema.value=="acik")tema.value=koyu;else{koyu=tema.value;tema.value="acik"}temaKur()},{id:"acikkoyu",title:"Açık / koyu tema",ariaLabel:"Açık / koyu tema"});
yan.append(marka,menu,anahtar);document.body.append(yan);isaretle("ara");
// profil: hesap açıksa hesap penceresi, değilse Keşfet'teki kişisel bölüm
const profil=dg("",()=>{const h=$("hesapbtn");if(h)return h.click();git_("kesfet");[...document.querySelectorAll(".bolumkutu")].pop()?.scrollIntoView({block:"center"})},{id:"profil",title:"Profil",ariaLabel:"Profil"});
profil.append(ikon(I.kisi));$("dilkutu").querySelector("#dil").after(profil);
// ortası yüksek ses dalgası
$("dalga").replaceChildren(...Array.from({length:39},(_,i)=>{const u=Math.abs(i-19)/19,y=Math.round(6+70*Math.pow(1-u,1.6)*(i%2?.7:1)),c=el("i");c.style.height=y+"px";c.style.animationDelay=-(i*.11).toFixed(2)+"s";return c}));
yenile();
})();
