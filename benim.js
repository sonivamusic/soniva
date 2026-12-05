// "Benim" sayfası: özet, favoriler ve son dinlenenler ekranları, sevilen sanatçılar, oyun rekorları.
(()=>{
`❤️ Favoriler|❤️ Favourites|❤️ Favoriten|❤️ Favoris|❤️ Favoritos|❤️ المفضلة
🎧 Listelerim|🎧 My lists|🎧 Meine Listen|🎧 Mes listes|🎧 Mis listas|🎧 قوائمي
🕘 Son dinlenenler|🕘 Recently played|🕘 Zuletzt gehört|🕘 Écoutés récemment|🕘 Escuchado hace poco|🕘 استمعت مؤخرًا
Sevdiğin sanatçılar|Your artists|Deine Künstler|Tes artistes|Tus artistas|فنانوك
Favorilere şarkı ekledikçe burası dolacak.|This fills up as you add favourites.|Füllt sich, wenn du Favoriten hinzufügst.|Cela se remplira avec tes favoris.|Se llenará cuando añadas favoritos.|سيمتلئ هذا عند إضافة مفضلات.
💾 Liste olarak kaydet|💾 Save as list|💾 Als Liste speichern|💾 Enregistrer en liste|💾 Guardar como lista|💾 احفظ كقائمة
Geçmişi temizle|Clear history|Verlauf löschen|Effacer l'historique|Borrar historial|مسح السجل
Henüz favorin yok.|No favourites yet.|Noch keine Favoriten.|Pas encore de favoris.|Aún no hay favoritos.|لا مفضلات بعد.
📷 Fotoğraf seç|📷 Choose photo|📷 Foto wählen|📷 Choisir une photo|📷 Elegir foto|📷 اختر صورة
Fotoğrafı kaldır|Remove photo|Foto entfernen|Retirer la photo|Quitar foto|إزالة الصورة
Hakkında bir şeyler yaz|Write something about you|Schreib etwas über dich|Écris quelques mots|Escribe algo sobre ti|اكتب شيئًا عنك
Profil rengi|Profile colour|Profilfarbe|Couleur du profil|Color del perfil|لون الملف
Hakkında|About|Über mich|À propos|Acerca de|نبذة
Bu fotoğraf açılamadı.|Couldn't open that photo.|Foto konnte nicht geöffnet werden.|Photo illisible.|No se pudo abrir la foto.|تعذر فتح الصورة.
Adını yaz|Your name|Dein Name|Ton nom|Tu nombre|اكتب اسمك
Simgeni değiştir|Change your icon|Symbol ändern|Changer d'icône|Cambiar icono|غيّر رمزك
En çok dinlediklerin|Your most played|Meistgehört|Tes plus écoutés|Lo más escuchado|الأكثر استماعًا
Gizlenen şarkıları geri getir|Restore hidden songs|Ausgeblendete Songs zurückholen|Restaurer les titres masqués|Recuperar canciones ocultas|استعادة الأغاني المخفية`.split("\n").forEach(x=>{const p=x.split("|");DILLER.forEach((l,i)=>SOZ[l][p[0]]=p[i+1])});
KALIP.push([/^Son 7 günde (\d+) farklı şarkı dinledin\.$/,["$1 different songs in the last 7 days.","$1 verschiedene Songs in 7 Tagen.","$1 titres différents ces 7 jours.","$1 canciones distintas en 7 días.","$1 أغنية مختلفة خلال 7 أيام."]]);

const dizi=a=>{const v=oku(a);return Array.isArray(v)?v:[]};
const bugun=()=>new Date().toLocaleDateString("tr-TR");
function ekran(tur){const l=tur=="fav"?fav.slice():dizi("son"),baslik=tur=="fav"?"❤️ Favoriler":"🕘 Son dinlenenler";temizle();
 durum(l.length?baslik:tur=="fav"?"Henüz favorin yok.":"Henüz dinleme yok.");if(!l.length){$("izgara").replaceChildren();sonucaGit();return}
 const ust=el("div","",{className:"plust"});
 ust.append(dg("▶ Tümünü çal",()=>{kuyruk=l;sirada=0;cal(l[0])}),dg("🔀 Karışık çal",()=>{kuyruk=karistir(l);sirada=0;cal(kuyruk[0])}),
 dg("💾 Liste olarak kaydet",e=>{yeniListe(cevir(baslik)+" "+bugun(),l);e.target.disabled=true;e.target.textContent="Kaydedildi"}));
 if(tur=="son")ust.append(dg("Geçmişi temizle",()=>{if(confirm(cevir("Geçmişi temizle")+"?")){yaz("son",[]);ekran("son")}}));
 const ara_=el("input","",{type:"search",placeholder:"Listede ara",ariaLabel:"Listede ara"}),bar=el("div","",{className:"ekleform listearac"});bar.append(ara_);
 const kartlar=l.map(p=>{const k=kart(p,"");k.classList.add("satirsarki");const bas=()=>k.querySelector('[title="Dinle"]').click();k.querySelector("img").onclick=bas;k.querySelector(":scope>b").onclick=bas;return k});
 const kucuk=s=>s.toLocaleLowerCase("tr");ara_.oninput=()=>{const q=kucuk(ara_.value.trim());kartlar.forEach((k,i)=>k.style.display=!q||kucuk(l[i].title+" "+l[i].artist.name).includes(q)?"":"none")};
 $("izgara").replaceChildren(ust,bar,...kartlar);sonucaGit()}

// profil: ad, fotoğraf, hakkında ve renk. Hesap açıkken hesaba kaydedilir (hesap.js), yalnızca sahibi görür.
const SIMGELER=["🎧","🎤","🎸","🎹","🥁","🌙","🔥","💜"],RENKLER=["#6b34ff","#e0367a","#1d9bf0","#12a36d","#f08a1d","#d93a3a"];
const fotoUygun=f=>typeof f=="string"&&f.length<60000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f);
const ben=()=>{const v=oku("ben")||{};return{ad:typeof v.ad=="string"?v.ad.slice(0,30):"",simge:SIMGELER.includes(v.simge)?v.simge:SIMGELER[0],foto:fotoUygun(v.foto)?v.foto:"",hakkinda:typeof v.hakkinda=="string"?v.hakkinda.slice(0,120):"",renk:RENKLER.includes(v.renk)?v.renk:RENKLER[0]}};
const degistir=d=>{yaz("ben",{...ben(),...d});profilCiz()};
const avatar=el("div","",{id:"benavatar",translate:false});
const simge=dg("",()=>degistir({simge:SIMGELER[(SIMGELER.indexOf(ben().simge)+1)%SIMGELER.length]}),{id:"bensimge",title:"Simgeni değiştir",ariaLabel:"Simgeni değiştir",translate:false});
const adk=el("input","",{id:"benad",maxLength:30,placeholder:"Adını yaz",ariaLabel:"Adını yaz",translate:false,autocomplete:"off"});adk.oninput=()=>yaz("ben",{...ben(),ad:adk.value.trim()});
const hak=el("textarea","",{id:"benhakkinda",maxLength:120,rows:2,placeholder:"Hakkında bir şeyler yaz",ariaLabel:"Hakkında",translate:false});hak.oninput=()=>yaz("ben",{...ben(),hakkinda:hak.value});
// fotoğraf cihazda kare kesilip küçültülür; özgün dosya hiçbir yere gönderilmez
const dosya_=el("input","",{type:"file",accept:"image/*",id:"bendosya",hidden:true}),uyari=el("small","",{id:"benuyari"});
dosya_.onchange=async()=>{const f=dosya_.files[0];dosya_.value="";if(!f)return;uyari.textContent="";const u=URL.createObjectURL(f);
 try{const r=new Image();r.src=u;await r.decode();const k=Math.min(r.naturalWidth,r.naturalHeight),c=el("canvas","",{width:192,height:192});c.getContext("2d").drawImage(r,(r.naturalWidth-k)/2,(r.naturalHeight-k)/2,k,k,0,0,192,192);
  const v=c.toDataURL("image/jpeg",.8);if(!fotoUygun(v))throw Error("foto");degistir({foto:v})}catch{uyari.textContent="Bu fotoğraf açılamadı.";yenile()}finally{URL.revokeObjectURL(u)}};
const sec_=dg("📷 Fotoğraf seç",()=>dosya_.click()),kaldir=dg("Fotoğrafı kaldır",()=>degistir({foto:""}),{id:"benfotosil"});
const renkler=el("div","",{id:"benrenkler",role:"group",ariaLabel:"Profil rengi"});renkler.append(...RENKLER.map((r,i)=>{const b=dg("",()=>degistir({renk:r}),{title:"Profil rengi",ariaLabel:"Profil rengi",translate:false});b.dataset.r=r;b.style.setProperty("background",r,"important");return b}));
const resim_=f=>el("img","",{src:f,alt:""});
function profilCiz(){const v=ben();avatar.replaceChildren(v.foto?resim_(v.foto):el("span",v.simge));simge.textContent=v.simge;simge.hidden=!!v.foto;kaldir.hidden=!v.foto;
 if(document.activeElement!==adk)adk.value=v.ad;if(document.activeElement!==hak)hak.value=v.hakkinda;
 kimlik_.style.setProperty("--prenk",v.renk);[...renkler.children].forEach(b=>b.setAttribute("aria-pressed",b.dataset.r==v.renk));
 const p=$("profil");if(p){let r=p.querySelector("img");if(v.foto){if(!r){r=resim_(v.foto);p.append(r)}else r.src=v.foto}else r?.remove();p.classList.toggle("fotolu",!!v.foto)}}
const satir2=el("div","",{className:"benduzen"});satir2.append(sec_,simge,kaldir,dosya_);
const kimlik_=el("div","",{id:"benkimlik"});kimlik_.append(avatar,adk,hak,satir2,renkler,uyari);
addEventListener("sonivaben",()=>{adk.blur();hak.blur();profilCiz()});
// profil düğmesi arayuz.js içinde bu dosyadan önce kurulur
// yalnızca gerçekten sayılan dinlemeler (en az 10 saniye)
function dinlenen(){const v=window.istatistik?istatistik():null;if(!v)return[];const l=Object.values(v.s).filter(x=>x&&x.p&&x.p.artist);if(!l.length)return[];
 const hafta=l.filter(x=>Date.now()-x.z<7*864e5).length,k=el("div","",{className:"encok"});
 k.append(...l.sort((a,b)=>b.n-a.n||b.z-a.z).slice(0,3).map(x=>{const b=dg("",()=>{kuyruk=[];cal(x.p)});b.append(el("span","▶ "+x.p.title+" · "+x.p.artist.name,{translate:false}),el("small","×"+x.n,{translate:false}));return b}));
 return[el("h4","En çok dinlediklerin"),k,el("small","Son 7 günde "+hafta+" farklı şarkı dinledin.")]}
const ozet=el("div","",{id:"benozet"});
function ciz_(){const son=dizi("son");
 const kutucuk=(ad,n,f)=>{const b=dg("",f,{className:"sayikutu"});b.append(el("b",String(n),{translate:false}),el("span",ad));return b};
 const sayilar=el("div","",{className:"sayilar"});
 sayilar.append(kutucuk("❤️ Favoriler",fav.length,()=>ekran("fav")),kutucuk("🎧 Listelerim",listeler.length,()=>{sekmeSec("pl");listelerim();scrollTo({top:0})}),kutucuk("🕘 Son dinlenenler",son.length,()=>ekran("son")));
 const say=new Map(),ekle_=(l,a)=>l.forEach(p=>{const n=p&&p.artist&&p.artist.name;if(n)say.set(n,(say.get(n)||0)+a)});ekle_(fav,2);ekle_(son,1);listeler.forEach(x=>ekle_(x.l,1));
 const sanatcilar=[...say].sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0]);
 const cip=el("div","",{className:"satir"});cip.append(...sanatcilar.map(n=>dg(n,()=>{sekmeSec("ara");$("q").value=n;ara(n);scrollTo({top:0})},{translate:false})));
 const rek=a=>Number(oku("rekor_"+a))||0,modlar=["klasik","sanatci","kisa","kapak","can"],skor=Math.max(...modlar.map(rek),rek("sureli"),...modlar.map(m=>rek(m+"_sureli"))),puan=rek("puan");
 const ic=[sayilar,...dinlenen(),el("h4","Sevdiğin sanatçılar"),sanatcilar.length?cip:el("small","Favorilere şarkı ekledikçe burası dolacak.")];
 if(skor||puan){const r=el("div","",{className:"rekorlar"});r.append(el("span","🏆"),el("small","En yüksek skor: "+skor),el("small","En yüksek puan: "+puan));ic.push(r)}
 if(sevmedi.length)ic.push(dg("Gizlenen şarkıları geri getir",()=>{sevmedi=[];yaz("sevmedi",sevmedi);if(secili)ciz();durum("Gizlenen şarkılar geri geldi.")}));
 ozet.replaceChildren(...ic)}
let bekliyor=false;const tazele=()=>{if(bekliyor)return;bekliyor=true;queueMicrotask(()=>{bekliyor=false;ciz_()})};
const yaz0=yaz;yaz=(a,v)=>{yaz0(a,v);if(/^(fav|listeler|son|sevmedi|istatistik|rekor_)/.test(a))tazele()};
const sk=sekmeSec;sekmeSec=y=>{sk(y);if(y=="benim")ciz_()};
sonDugme.remove();bOzel.closest(".bolumkutu").querySelector("h3").after(kimlik_,ozet);
ciz_();profilCiz();yenile();
})();
