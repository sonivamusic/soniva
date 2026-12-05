// Oyunlar: müzik türü seçimi, yeni modlar, puan ve seri, sonuç ekranı.
(()=>{
`Müzik türü|Music type|Musikrichtung|Type de musique|Tipo de música|نوع الموسيقى
Popüler|Popular|Beliebt|Populaire|Popular|الأكثر رواجًا
Türkçe pop|Turkish pop|Türkischer Pop|Pop turque|Pop turco|بوب تركي
Türkçe rap|Turkish rap|Türkischer Rap|Rap turc|Rap turco|راب تركي
Rock|Rock|Rock|Rock|Rock|روك
90'lar|90s|90er|Années 90|Años 90|التسعينيات
Favorilerim|My favourites|Meine Favoriten|Mes favoris|Mis favoritos|مفضلاتي
⚡ İlk saniyeler|⚡ First seconds|⚡ Erste Sekunden|⚡ Premières secondes|⚡ Primeros segundos|⚡ الثواني الأولى
🖼 Kapaktan tahmin|🖼 Guess the cover|🖼 Cover raten|🖼 Devine la pochette|🖼 Adivina la portada|🖼 خمّن من الغلاف
❤️ Üç can|❤️ Three lives|❤️ Drei Leben|❤️ Trois vies|❤️ Tres vidas|❤️ ثلاث محاولات
▶ 2 saniye dinle|▶ Play 2 seconds|▶ 2 Sekunden hören|▶ Écouter 2 secondes|▶ Oír 2 segundos|▶ استمع ثانيتين
▶ 5 saniye dinle|▶ Play 5 seconds|▶ 5 Sekunden hören|▶ Écouter 5 secondes|▶ Oír 5 segundos|▶ استمع 5 ثوانٍ
▶ 10 saniye dinle|▶ Play 10 seconds|▶ 10 Sekunden hören|▶ Écouter 10 secondes|▶ Oír 10 segundos|▶ استمع 10 ثوانٍ
➕ Biraz daha|➕ A bit more|➕ Etwas mehr|➕ Un peu plus|➕ Un poco más|➕ المزيد قليلًا
Bu hangi albüm kapağı?|Whose cover is this?|Welches Cover ist das?|C'est quelle pochette ?|¿De qué es esta portada?|غلاف أي أغنية هذا؟
Sonucu gör|See result|Ergebnis ansehen|Voir le résultat|Ver resultado|عرض النتيجة
Oyun bitti!|Game over!|Spiel vorbei!|Partie terminée !|¡Fin del juego!|انتهت اللعبة!
Oyun menüsü|Game menu|Spielmenü|Menu des jeux|Menú de juegos|قائمة الألعاب
📤 Skoru paylaş|📤 Share score|📤 Ergebnis teilen|📤 Partager le score|📤 Compartir puntos|📤 شارك النتيجة
Skor kopyalandı.|Score copied.|Ergebnis kopiert.|Score copié.|Puntuación copiada.|تم نسخ النتيجة.
Kaçırdığın şarkılar|Songs you missed|Verpasste Songs|Titres manqués|Canciones falladas|أغانٍ فاتتك
🎉 Yeni rekor!|🎉 New record!|🎉 Neuer Rekord!|🎉 Nouveau record !|🎉 ¡Nuevo récord!|🎉 رقم قياسي جديد!
Favorilerinde en az 4 farklı şarkı olmalı.|You need at least 4 different favourites.|Du brauchst mindestens 4 verschiedene Favoriten.|Il faut au moins 4 favoris différents.|Necesitas al menos 4 favoritos distintos.|تحتاج 4 مفضلات مختلفة على الأقل.`.split("\n").forEach(x=>{const p=x.split("|");DILLER.forEach((l,i)=>SOZ[l][p[0]]=p[i+1])});
KALIP.push([/^Puan: (\d+)$/,["Points: $1","Punkte: $1","Points : $1","Puntos: $1","النقاط: $1"]],
[/^En yüksek puan: (\d+)$/,["Best points: $1","Beste Punktzahl: $1","Meilleur score : $1","Mejor puntuación: $1","أعلى نقاط: $1"]],
[/^🔥 Seri: (\d+)$/,["🔥 Streak: $1","🔥 Serie: $1","🔥 Série : $1","🔥 Racha: $1","🔥 سلسلة: $1"]],
[/^En uzun seri: (\d+)$/,["Longest streak: $1","Längste Serie: $1","Plus longue série : $1","Mejor racha: $1","أطول سلسلة: $1"]],
[/^Soru (\d+)\/(\d+)$/,["Question $1/$2","Frage $1/$2","Question $1/$2","Pregunta $1/$2","السؤال $1/$2"]]);

const TURLER=[["pop","Popüler",""],["tpop","Türkçe pop","türkçe pop"],["trap","Türkçe rap","türkçe rap"],["rock","Rock","rock classics"],["90","90'lar","90s hits"],["fav","Favorilerim",""]];
let tur="pop",sureli=false;
const goster=()=>$("durum").scrollIntoView({block:"start",behavior:"smooth"});
const rekorOku=a=>Number(oku("rekor_"+a))||0;
const anahtarAdi=(mod,sure)=>sure?(mod=="klasik"?"sureli":mod+"_sureli"):mod;
async function sarkilar(){
 if(tur=="fav")return fav.slice();
 if(tur=="pop")return(await api("chart/0/tracks?limit=100")).data;
 const q=TURLER.find(t=>t[0]==tur)[2],pl=(await api("search/playlist?limit=3&q="+encodeURIComponent(q))).data;
 if(!pl.length)return[];return(await api("playlist/"+pl[0].id+"/tracks?limit=100")).data}

oyunMenu=function(){temizle();$("ses").pause();durum("Oyun modu seç");
const k=el("div","",{className:"k oyun"}),sec_=el("select","",{id:"oyuntur",ariaLabel:"Müzik türü"});
sec_.append(...TURLER.map(([v,a])=>el("option",a,{value:v})));sec_.value=tur;sec_.onchange=()=>tur=sec_.value;
const kutu_=el("input","",{type:"checkbox",id:"sureli",checked:sureli}),et=el("label");kutu_.onchange=()=>sureli=kutu_.checked;et.append(kutu_,el("span"," Süreli (60 sn)"));
const b=(ad,mod)=>dg(ad,()=>oyna(mod,sureli));
k.append(el("small","Müzik türü"),sec_,et,b("Şarkıyı tahmin et","klasik"),b("Sanatçıyı tahmin et","sanatci"),b("⚡ İlk saniyeler","kisa"),b("🖼 Kapaktan tahmin","kapak"),b("❤️ Üç can","can"),dg("👥 İki kişilik yarış",()=>duello()),
el("small","En yüksek skor: "+Math.max(...["klasik","sanatci","kisa","kapak","can"].map(rekorOku))),el("small","Süreli rekor: "+Math.max(...["klasik","sanatci","kisa","kapak","can"].map(m=>rekorOku(anahtarAdi(m,true))))),el("small","En yüksek puan: "+rekorOku("puan")));
$("izgara").replaceChildren(k);goster()};

oyna=async function(mod,sure){const bu=temizle();$("ses").pause();$("calar").hidden=true;durum("Yükleniyor…");
let l;try{l=await sarkilar()}catch(h){if(bu==is)durum("Hata: "+h.message);return}if(bu!=is)return;
l=l.filter(t=>mod=="kapak"?(t.album.cover_medium||t.album.cover_small):(t.preview||tur=="fav"));
const secenek=t=>mod=="sanatci"?t.artist.name:t.title+" · "+t.artist.name;
const havuz=[...new Map(l.map(t=>[secenek(t),t])).values()];
if(havuz.length<4){durum(tur=="fav"?"Favorilerinde en az 4 farklı şarkı olmalı.":"Sonuç bulunamadı.");return}
const toplam=sure||mod=="can"?Infinity:Math.min(10,havuz.length);
let dogru=0,soru=0,puan=0,seri=0,enSeri=0,can=3,bitti=false,saat,kesme,deste=[];const kacan=[];
const anahtar=anahtarAdi(mod,sure),eskiRekor=rekorOku(anahtar);
const kaydet=()=>{if(dogru>rekorOku(anahtar))yaz("rekor_"+anahtar,dogru);if(puan>rekorOku("puan"))yaz("rekor_puan",puan)};
const sayac=el("h3","",{dir:"ltr"});
const sus=()=>{clearTimeout(kesme);oyunSes.pause()};
function bitir(){if(bitti)return;bitti=true;clearInterval(saat);sus();kaydet();durum(sure&&soru<toplam?"Süre doldu!":"Oyun bitti!");
 const k=el("div","",{className:"k oyun sonuc"});k.append(el("h2",dogru+" / "+soru,{dir:"ltr"}),el("b","Puan: "+puan),el("small","En uzun seri: "+enSeri),el("small","En yüksek skor: "+rekorOku(anahtar)));
 if(dogru>eskiRekor)k.append(el("b","🎉 Yeni rekor!"));
 k.append(dg("Tekrar oyna",()=>oyna(mod,sure),{className:"ana"}),dg("📤 Skoru paylaş",async()=>{const m="SONİVA 🎮 "+dogru+"/"+soru+" · "+puan+" ⭐ https://sonivamusic.github.io/soniva/";try{if(navigator.share)await navigator.share({text:m});else{await navigator.clipboard.writeText(m);durum("Skor kopyalandı.")}}catch{}}),dg("Oyun menüsü",oyunMenu));
 goster();$("izgara").replaceChildren(k,...(kacan.length?[el("h3","Kaçırdığın şarkılar",{className:"bolum"}),...kacan.slice(0,10).map(t=>kart(t))]:[]))}
if(sure){const son=Date.now()+60000;sayac.textContent="⏱ 60";saat=setInterval(()=>{if(bu!=is){clearInterval(saat);return}const s=Math.max(0,Math.ceil((son-Date.now())/1000));sayac.textContent="⏱ "+s;if(!s)bitir()},250)}
function sonrakiSoru(){if(bu!=is){oyunMenu();return}if(bitti)return;if(soru>=toplam||can<=0){bitir();return}sus();
 if(!deste.length)deste=karistir(havuz);const d=deste.pop(),s=karistir([d,...karistir(havuz.filter(t=>t!==d)).slice(0,3)]);
 let adim=0;const basla=Date.now(),SURE=[2,5,10];
 oyunSes=new Audio();if(mod!="kapak"&&d.preview)oyunSes.src=d.preview;const ses=oyunSes;
 const cal_=async()=>{clearTimeout(kesme);try{try{if(!ses.src)throw 0;ses.currentTime=0;await ses.play()}catch(e){if(e&&e.name=="NotAllowedError")return;const t=await api("track/"+d.id);if(bu!=is||ses!==oyunSes)return;ses.src=t.preview;await ses.play()}
  if(mod=="kisa")kesme=setTimeout(()=>ses.pause(),SURE[adim]*1000)}catch{}};
 durum(mod=="sanatci"?"Hangi sanatçı?":mod=="kapak"?"Bu hangi albüm kapağı?":"Hangi şarkı?");
 const k=el("div","",{className:"k oyun"}),bilgi=el("div","",{className:"oyunbilgi"}),skor=el("h2",dogru+" / "+soru,{dir:"ltr"}),pu=el("small","Puan: "+puan),se=el("small","🔥 Seri: "+seri);
 bilgi.append(pu,se);if(toplam!=Infinity)bilgi.append(el("small","Soru "+(soru+1)+"/"+toplam));
 const canlar=el("div","❤️".repeat(can)+"🖤".repeat(3-can),{translate:false});
 const sonraki=dg("Sonraki soru",sonrakiSoru,{className:"ana"});sonraki.hidden=true;
 let resim,dinle,daha;
 if(mod=="kapak")resim=el("img","",{src:d.album.cover_medium||d.album.cover_small,alt:"",className:"bulanik"});
 else{dinle=dg(mod=="kisa"?"▶ 2 saniye dinle":"▶ Dinle",cal_);
  if(mod=="kisa")daha=dg("➕ Biraz daha",()=>{if(adim<2)adim++;dinle.textContent="▶ "+SURE[adim]+" saniye dinle";daha.disabled=adim==2;cal_()})}
 const b=s.map(t=>dg(secenek(t),()=>{if(bu!=is){oyunMenu();return}if(bitti)return;sus();soru++;const ok=t===d;
  if(ok){dogru++;seri++;enSeri=Math.max(enSeri,seri);const taban=mod=="kisa"?[150,100,60][adim]:100;puan+=taban+Math.max(0,50-Math.floor((Date.now()-basla)/200))+10*Math.min(seri-1,10)}
  else{seri=0;kacan.push(d);if(mod=="can")can--}
  kaydet();skor.textContent=dogru+" / "+soru;pu.textContent="Puan: "+puan;se.textContent="🔥 Seri: "+seri;canlar.textContent="❤️".repeat(can)+"🖤".repeat(3-can);
  resim?.classList.remove("bulanik");durum(ok?"Doğru!":"Yanlış.");b.forEach((x,i)=>{x.disabled=true;if(s[i]===d)x.classList.add("dogru");else if(s[i]===t)x.classList.add("yanlis")});if(dinle)dinle.disabled=true;if(daha)daha.disabled=true;
  if(sure&&can>0)setTimeout(()=>{if(bu==is&&!bitti)sonrakiSoru()},700);else{sonraki.textContent=soru>=toplam||can<=0?"Sonucu gör":"Sonraki soru";sonraki.hidden=false}},{translate:false,className:"sik"}));
 k.append(...[sure&&sayac,skor,bilgi,mod=="can"&&canlar,resim,dinle,daha,...b,sonraki,dg("Oyun menüsü",()=>{bitti=true;clearInterval(saat);sus();kaydet();oyunMenu()})].filter(Boolean));
 $("izgara").replaceChildren(k);if(!soru)goster();if(mod!="kapak")cal_()}
sonrakiSoru()};
yenile();
})();
