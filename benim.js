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

// ad ve simge yalnızca bu cihazda tutulur
const SIMGELER=["🎧","🎤","🎸","🎹","🥁","🌙","🔥","💜"];
const ben=()=>{const v=oku("ben")||{};return{ad:typeof v.ad=="string"?v.ad.slice(0,30):"",simge:SIMGELER.includes(v.simge)?v.simge:SIMGELER[0]}};
const simge=dg(ben().simge,()=>{const v=ben();v.simge=SIMGELER[(SIMGELER.indexOf(v.simge)+1)%SIMGELER.length];yaz("ben",v);simge.textContent=v.simge},{id:"bensimge",title:"Simgeni değiştir",ariaLabel:"Simgeni değiştir",translate:false});
const adk=el("input","",{id:"benad",maxLength:30,value:ben().ad,placeholder:"Adını yaz",ariaLabel:"Adını yaz",translate:false,autocomplete:"off"});adk.oninput=()=>yaz("ben",{...ben(),ad:adk.value.trim()});
const kimlik_=el("div","",{id:"benkimlik"});kimlik_.append(simge,adk);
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
ciz_();yenile();
})();
