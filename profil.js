// Müzik profili (yalnızca bu cihazdaki gerçek dinlemelerden), gizlilik ayarları ve günlük meydan okuma.
(()=>{
cevirEkle(`📊 Müzik profilim|📊 My music profile|📊 Mein Musikprofil|📊 Mon profil musical|📊 Mi perfil musical|📊 ملفي الموسيقي
En çok dinlediğin sanatçılar|Your top artists|Deine Top-Künstler|Tes artistes favoris|Tus artistas top|أكثر الفنانين استماعًا
En çok dinlediğin şarkılar|Your top songs|Deine Top-Songs|Tes titres favoris|Tus canciones top|أكثر الأغاني استماعًا
Müzik türlerin|Your genres|Deine Genres|Tes genres|Tus géneros|أنواعك الموسيقية
Aylara göre|By month|Nach Monat|Par mois|Por mes|حسب الشهر
Henüz yeterli dinleme yok. Bir şarkıyı en az 10 saniye dinleyince burada görünür.|Not enough listening yet. Songs appear after 10 seconds of play.|Noch zu wenig gehört. Songs zählen ab 10 Sekunden.|Pas assez d'écoutes. Comptées après 10 secondes.|Aún no hay datos. Cuenta tras 10 segundos.|لا بيانات كافية. تُحتسب بعد 10 ثوانٍ.
Gizlilik|Privacy|Datenschutz|Confidentialité|Privacidad|الخصوصية
Dinleme geçmişimi kaydet|Save my listening history|Hörverlauf speichern|Enregistrer mon historique|Guardar mi historial|احفظ سجل استماعي
Dinleme verilerimi sil|Delete my listening data|Hördaten löschen|Supprimer mes écoutes|Borrar mis datos de escucha|احذف بيانات استماعي
Dinleme verileri silindi.|Listening data deleted.|Hördaten gelöscht.|Écoutes supprimées.|Datos borrados.|تم حذف البيانات.
Bu istatistikler yalnızca bu cihazda tutulur.|These stats are stored only on this device.|Diese Statistik bleibt nur auf diesem Gerät.|Ces statistiques restent sur cet appareil.|Estas estadísticas se guardan solo aquí.|تُحفظ هذه الإحصاءات على هذا الجهاز فقط.
Favoriler ve listeler|Favourites and playlists|Favoriten und Playlists|Favoris et playlists|Favoritos y listas|المفضلة والقوائم
📅 Günlük meydan okuma|📅 Daily challenge|📅 Tages-Challenge|📅 Défi du jour|📅 Reto diario|📅 تحدي اليوم
Bugünkü hakkını kullandın. Yarın tekrar gel.|You've played today. Come back tomorrow.|Heute schon gespielt. Komm morgen wieder.|Déjà joué aujourd'hui. Reviens demain.|Ya jugaste hoy. Vuelve mañana.|لعبت اليوم. عد غدًا.`,[
[/^(\d+) dinleme · (\d+) farklı şarkı$/,["$1 plays · $2 different songs","$1 Wiedergaben · $2 Songs","$1 écoutes · $2 titres","$1 escuchas · $2 canciones","$1 استماع · $2 أغنية"]],
[/^Bugünkü sonuç: (\d+)\/5$/,["Today's result: $1/5","Heutiges Ergebnis: $1/5","Résultat du jour : $1/5","Resultado de hoy: $1/5","نتيجة اليوم: $1/5"]],
[/^Günlük seri: (\d+)$/,["Daily streak: $1","Tagesserie: $1","Série quotidienne : $1","Racha diaria: $1","السلسلة اليومية: $1"]]]);
const cubuklar=(l,ceviri)=>{const en=Math.max(...l.map(x=>x[1]),1),k=el("div","",{className:"cubuklar"});k.append(...l.map(([ad,n,f])=>{const r=el("div","",{className:"cubuk"}),a=f?dg(ad,f,{translate:false}):el("span",ad,{translate:!!ceviri}),i=el("i");i.style.width=Math.round(n/en*100)+"%";const y=el("div");y.append(i);r.append(a,y,el("small",String(n),{translate:false}));return r}));return k};
function profilAc(){temizle();durum("📊 Müzik profilim");const v=istatistik(),s=Object.values(v.s),k=el("div","",{className:"profil"});
 const toplam=Object.values(v.a).reduce((t,m)=>t+Object.values(m).reduce((a,b)=>a+b,0),0);
 const bolum=(ad,...c)=>{const d=el("section","",{className:"bolumkutu"});d.append(el("h3",ad),...c);return d};
 if(!s.length)k.append(el("p","Henüz yeterli dinleme yok. Bir şarkıyı en az 10 saniye dinleyince burada görünür."));
 else{k.append(el("b",toplam+" dinleme · "+s.length+" farklı şarkı"));const sn=new Map();Object.values(v.a).forEach(m=>Object.entries(m).forEach(([a,n])=>sn.set(a,(sn.get(a)||0)+n)));
  k.append(bolum("En çok dinlediğin sanatçılar",cubuklar([...sn].sort((a,b)=>b[1]-a[1]).slice(0,6).map(([a,n])=>[a,n,()=>{sekmeSec("ara");$("q").value=a;ara(a);scrollTo({top:0})}]))),
   bolum("En çok dinlediğin şarkılar",cubuklar(s.slice().sort((a,b)=>b.n-a.n).slice(0,8).map(x=>[x.p.title+" · "+x.p.artist.name,x.n,()=>{kuyruk=[];cal(x.p)}]))));
  const t=Object.entries(v.t).sort((a,b)=>b[1]-a[1]).slice(0,6);if(t.length)k.append(bolum("Müzik türlerin",cubuklar(t)));
  k.append(bolum("Aylara göre",cubuklar(Object.keys(v.a).sort().slice(-6).map(a=>[a,Object.values(v.a[a]).reduce((x,y)=>x+y,0)]))))}
 const kaydet=el("input","",{type:"checkbox",id:"gecmisac",checked:!gecmisKapali()}),et=el("label");kaydet.onchange=()=>{try{kaydet.checked?localStorage.removeItem("gecmis_kapali"):localStorage.setItem("gecmis_kapali","1")}catch{}};et.append(kaydet,el("span"," Dinleme geçmişimi kaydet"));
 k.append(bolum("Favoriler ve listeler",el("p",fav.length+" ♥ · "+listeler.length+" ♫",{translate:false}),dg("🎧 Listelerim",()=>{sekmeSec("pl");listelerim();scrollTo({top:0})})),
  bolum("Gizlilik",el("small","Bu istatistikler yalnızca bu cihazda tutulur."),et,dg("Dinleme verilerimi sil",()=>{if(!confirm(cevir("Dinleme verilerimi sil")+"?"))return;yaz("istatistik",{s:{},a:{},t:{}});yaz("son",[]);profilAc();durum("Dinleme verileri silindi.")})));
 $("izgara").replaceChildren(k);yenile();sonucaGit()}
const ozet=$("benozet");ozet.after(dg("📊 Müzik profilim",profilAc,{id:"profilac"}));

// günlük meydan okuma: tarih tohumuyla seçilen 5 soru, günde bir hak
const gunAdi=(d=new Date())=>d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();
const karma=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const gunlukOku=()=>{const v=oku("gunluk");return v&&v.gun?v:{}};
async function gunluk(){const bu=temizle(),gun=gunAdi();$("ses").pause();const eski=gunlukOku();
 if(eski.gun==gun){durum("Bugünkü hakkını kullandın. Yarın tekrar gel.");const k=el("div","",{className:"k oyun"});k.append(el("h2","Bugünkü sonuç: "+eski.skor+"/5"),el("small","Günlük seri: "+eski.seri),dg("Oyun menüsü",oyunMenu));$("izgara").replaceChildren(k);return}
 durum("Yükleniyor…");let l;try{l=(await api("chart/0/tracks?limit=50")).data.filter(t=>t.preview)}catch(h){if(bu==is)durum("Hata: "+h.message);return}if(bu!=is)return;
 l=[...new Map(l.map(t=>[t.title+"|"+t.artist.name,t])).values()].sort((a,b)=>karma(gun+a.id)-karma(gun+b.id));if(l.length<5){durum("Sonuç bulunamadı.");return}
 let n=0,skor=0;const dun=new Date();dun.setDate(dun.getDate()-1);const seri=eski.gun==gunAdi(dun)?eski.seri+1:1;
 const kaydet=()=>yaz("gunluk",{gun,skor,seri});
 const soru=()=>{if(bu!=is)return;oyunSes.pause();if(n==5){gunluk();return}const d=l[n],s=[d,...l.filter(t=>t!==d).sort((a,b)=>karma(gun+n+a.id)-karma(gun+n+b.id)).slice(0,3)].sort((a,b)=>karma("s"+gun+a.id)-karma("s"+gun+b.id));
  oyunSes=new Audio(d.preview);durum("Hangi şarkı?");const k=el("div","",{className:"k oyun"}),ileri=dg("Sonraki soru",soru,{className:"ana",hidden:true});
  const b=s.map(t=>dg(t.title+" · "+t.artist.name,()=>{if(bu!=is)return;oyunSes.pause();n++;if(t===d)skor++;kaydet();durum(t===d?"Doğru!":"Yanlış.");b.forEach((x,i)=>{x.disabled=true;if(s[i]===d)x.classList.add("dogru");else if(s[i]===t)x.classList.add("yanlis")});if(n==5)ileri.textContent="Sonucu gör";ileri.hidden=false},{translate:false,className:"sik"}));
  k.append(el("h3","Soru "+(n+1)+"/5"),dg("▶ Dinle",()=>{oyunSes.currentTime=0;oyunSes.play().catch(()=>{})}),...b,ileri);$("izgara").replaceChildren(k);oyunSes.play().catch(()=>{})};
 soru()}
const menu=oyunMenu;oyunMenu=()=>{menu();const k=$("izgara").querySelector(".oyun");k.prepend(dg("📅 Günlük meydan okuma",gunluk,{className:"ana"}))};
yenile();
})();
