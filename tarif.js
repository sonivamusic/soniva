// Tarifle playlist: yazılan cümledeki anahtar kelimelerden Deezer aramaları üretir. Yapay zekâ servisi kullanmaz.
(()=>{
cevirEkle(`✍️ Tarif ederek oluştur|✍️ Create from a description|✍️ Per Beschreibung erstellen|✍️ Créer à partir d'une description|✍️ Crear con una descripción|✍️ أنشئ من وصف
Örn. yağmurlu havaya uygun sakin şarkılar|e.g. calm songs for a rainy day|z. B. ruhige Songs für Regentage|ex. chansons calmes pour la pluie|p. ej. canciones tranquilas para la lluvia|مثال: أغانٍ هادئة ليوم ماطر
Playlist oluştur|Create playlist|Playlist erstellen|Créer la playlist|Crear playlist|أنشئ قائمة
Bu özellik cümlendeki anahtar kelimelere göre arama yapar; yapay zekâ servisi kullanmaz.|This searches by keywords in your sentence; no AI service is used.|Sucht nach Schlüsselwörtern; kein KI-Dienst.|Recherche par mots-clés ; aucun service d'IA.|Busca por palabras clave; sin servicio de IA.|يبحث بالكلمات المفتاحية دون خدمة ذكاء اصطناعي.
Anladığım:|Understood:|Verstanden:|Compris :|Entendido:|ما فهمته:
Anahtar kelime tanıyamadım; cümlenle doğrudan arıyorum.|No keywords recognised; searching your text directly.|Keine Schlüsselwörter erkannt; direkte Suche.|Aucun mot-clé reconnu ; recherche directe.|Sin palabras clave; busco tu texto.|لم أتعرف على كلمات؛ أبحث بنصك مباشرة.
Hüzünlü|Sad|Traurig|Triste|Triste|حزين
Enerjik|Energetic|Energiegeladen|Énergique|Enérgico|حماسي
Sakin|Calm|Ruhig|Calme|Tranquilo|هادئ
Mutlu|Happy|Fröhlich|Joyeux|Alegre|سعيد
Romantik|Romantic|Romantisch|Romantique|Romántico|رومانسي
Gece sürüşü|Night drive|Nachtfahrt|Route de nuit|Viaje nocturno|قيادة ليلية
Spor|Workout|Sport|Sport|Deporte|رياضة
Yağmurlu hava|Rainy day|Regentag|Jour de pluie|Día lluvioso|يوم ماطر
Ders çalışma|Study|Lernen|Révisions|Estudio|دراسة
Parti|Party|Party|Fête|Fiesta|حفلة
Uyku|Sleep|Schlaf|Sommeil|Dormir|نوم
Türkçe|Turkish|Türkisch|Turc|Turco|تركي
Yabancı|International|International|International|Internacional|أجنبي
Alternatif rock|Alternative rock|Alternative Rock|Rock alternatif|Rock alternativo|روك بديل
Rock|Rock|Rock|Rock|Rock|روك
Pop|Pop|Pop|Pop|Pop|بوب
Rap|Rap|Rap|Rap|Rap|راب
Arabesk|Arabesque|Arabesk|Arabesque|Arabesque|أرابيسك
Türkü|Turkish folk|Türkische Volksmusik|Folk turc|Folk turco|أغانٍ شعبية تركية
Elektronik|Electronic|Elektronisch|Électro|Electrónica|إلكترونية
Jazz|Jazz|Jazz|Jazz|Jazz|جاز
Klasik|Classical|Klassik|Classique|Clásica|كلاسيكية
Akustik|Acoustic|Akustisch|Acoustique|Acústico|أكوستيك`,[[/^(\d{4})'lar$/,["$1s","$1er","Années $1","Años $1","$1"]]]);
// [desen, etiket, arama sözü, grup]
const K=[[/huzun|uzgun|efkar|sad|melankoli/,"Hüzünlü","sad","ruh"],[/enerjik|hareketli|coskulu|energetic/,"Enerjik","energy","ruh"],[/sakin|huzur|dingin|calm|chill|yavas/,"Sakin","chill","ruh"],[/mutlu|neseli|happy/,"Mutlu","happy","ruh"],[/romantik|ask |sevgili|love/,"Romantik","love","ruh"],
[/araba|surus|yolculuk|yolda|drive/,"Gece sürüşü","night drive","is"],[/spor|antrenman|kosu|gym|workout/,"Spor","workout","is"],[/yagmur|rain/,"Yağmurlu hava","rainy day","is"],[/ders|calis|odak|study/,"Ders çalışma","study focus","is"],[/parti|dans|party/,"Parti","party","is"],[/uyku|uyurken|sleep/,"Uyku","sleep","is"],
[/alternatif|alternative/,"Alternatif rock","alternative rock","tur"],[/rock/,"Rock","rock","tur"],[/\bpop/,"Pop","pop","tur"],[/\brap\b|hip ?hop/,"Rap","rap","tur"],[/arabesk/,"Arabesk","arabesk","tur"],[/turku/,"Türkü","türkü","tur"],[/elektronik|electronic|techno|house/,"Elektronik","electronic","tur"],[/\bjazz|\bcaz\b/,"Jazz","jazz","tur"],[/klasik|classical/,"Klasik","classical","tur"],[/akustik|acoustic/,"Akustik","acoustic","tur"]];
const TR={sad:"hüzünlü",energy:"hareketli",chill:"sakin",happy:"neşeli",love:"aşk","night drive":"yol şarkıları",workout:"spor","rainy day":"yağmur","study focus":"ders çalışma",party:"parti",sleep:"uyku","alternative rock":"alternatif rock",electronic:"elektronik",classical:"klasik",acoustic:"akustik"};
const sadelestir=t=>t.toLocaleLowerCase("tr").replace(/ı/g,"i").normalize("NFD").replace(/\p{M}/gu,"")+" ";
window.tarifCozumle=metin=>{const t=sadelestir(metin),bulunan=K.filter(k=>k[0].test(t));
 if(bulunan.some(k=>k[1]=="Alternatif rock"))bulunan.splice(bulunan.findIndex(k=>k[1]=="Rock"),bulunan.some(k=>k[1]=="Rock")?1:0);
 const y=t.match(/\b(19[6-9]0|20[0-2]0|[6-9]0)\s*['’]?\s*(l[ae]r|s\b)/),yil=y?(y[1].length==2?"19"+y[1]:y[1]):null;
 const dil=/turkce|turkish/.test(t)||bulunan.some(k=>["Arabesk","Türkü"].includes(k[1]))?"Türkçe":/yabanci|ingilizce|english/.test(t)?"Yabancı":null;
 const turkce=dil=="Türkçe",al=g=>bulunan.filter(k=>k[3]==g).map(k=>turkce?TR[k[2]]||k[2]:k[2]),tur=al("tur")[0],ruh=al("ruh")[0],is_=al("is")[0],d=turkce?"türkçe":"",n=yil?(turkce?yil+"'ler":yil<"2000"?yil.slice(2)+"s":yil+"s"):"";
 const birles=(...a)=>[...new Set(a.filter(Boolean))].join(" ");let q=[];
 if(bulunan.length||yil||dil){const ana=tur||is_||ruh;
  q=[birles(d,n,ruh,tur,is_),birles(d,n,ana||(turkce?"pop":"hits")),is_&&!tur&&bulunan.some(k=>["Sakin","Yağmurlu hava","Uyku"].includes(k[1]))?birles(d,n,is_,turkce?TR.acoustic:"acoustic"):birles(d,n,tur||ruh||is_||"pop")];
  if(dil=="Yabancı")q=q.map(x=>x||"international hits")}
 return{etiketler:[dil,yil&&yil+"'lar",...bulunan.map(k=>k[1])].filter(Boolean),sorgular:[...new Set(q.filter(Boolean))],turkce:turkce}};
async function olustur(metin,n){const c=tarifCozumle(metin),bu=temizle();durum("Playlist hazırlanıyor…");
 try{const sorgular=c.sorgular.length?c.sorgular:[metin];const havuz=[];
  for(const q of sorgular){if(havuz.length>=n*2)break;const pl=(await api("search/playlist?limit=3&q="+encodeURIComponent(q))).data;if(bu!=is)return;
   for(const x of pl.slice(0,2)){try{havuz.push(...(await api("playlist/"+x.id+"/tracks?limit=50")).data.filter(t=>t.preview))}catch{}if(bu!=is)return}}
  const say=new Map(),gorulen=new Set(),secilen=[];for(const t of [...karistir(havuz.slice(0,n*2)),...karistir(havuz.slice(n*2))]){const a=duz(t.artist.name)+"|"+duz(t.title);if(gorulen.has(a)||(say.get(t.artist.id)||0)>=2)continue;gorulen.add(a);say.set(t.artist.id,(say.get(t.artist.id)||0)+1);secilen.push(t);if(secilen.length==n)break}
  if(!secilen.length){durum("Playlist için şarkı bulunamadı.");return}plGoster(metin.slice(0,60),secilen);
  const b=el("div","",{className:"anlasilan"});b.append(...(c.etiketler.length?[el("b","Anladığım:"),...c.etiketler.map(e=>el("span",e))]:[el("small","Anahtar kelime tanıyamadım; cümlenle doğrudan arıyorum.")]));$("izgara").prepend(b)}catch(h){if(bu==is)durum("Hata: "+h.message)}}
const kutu_=el("details","",{id:"tarifkutu"}),form=el("form"),alan=el("textarea","",{rows:2,maxLength:200,placeholder:"Örn. yağmurlu havaya uygun sakin şarkılar",ariaLabel:"Örn. yağmurlu havaya uygun sakin şarkılar"});
form.append(alan,el("button","Playlist oluştur",{type:"submit",className:"ana"}),el("small","Bu özellik cümlendeki anahtar kelimelere göre arama yapar; yapay zekâ servisi kullanmaz."));
form.onsubmit=e=>{e.preventDefault();const t=alan.value.trim();if(t){alan.blur();olustur(t,+$("adet").value||20)}};
kutu_.append(el("summary","✍️ Tarif ederek oluştur"),form);$("plsayfa").append(kutu_);
})();
