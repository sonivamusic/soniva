// İsteğe bağlı hesap: Google ile giriş, kullanıcı adı, eşitleme ve herkese açık profil
(()=>{
const ayar=window.SONIVA_FIREBASE;if(!ayar)return;
`👤 Hesap|👤 Account|👤 Konto|👤 Compte|👤 Cuenta|👤 الحساب
Google ile giriş yap|Sign in with Google|Mit Google anmelden|Se connecter avec Google|Entrar con Google|الدخول عبر Google
Kullanıcı adı seç|Choose a username|Benutzernamen wählen|Choisis un pseudo|Elige un usuario|اختر اسم مستخدم
3-20 karakter: a-z, 0-9, _|3-20 characters: a-z, 0-9, _|3–20 Zeichen: a-z, 0-9, _|3 à 20 caractères : a-z, 0-9, _|3-20 caracteres: a-z, 0-9, _|3-20 حرفًا: a-z و0-9 و_
Hesabı oluştur|Create account|Konto erstellen|Créer le compte|Crear cuenta|إنشاء الحساب
Bu kullanıcı adı alınmış.|That username is taken.|Name ist vergeben.|Pseudo déjà pris.|Ese usuario ya existe.|الاسم مستخدم.
Favorilerim herkese açık|Public favorites|Favoriten öffentlich|Favoris publics|Favoritos públicos|المفضلة عامة
Son dinlediklerim herkese açık|Public recently played|Zuletzt gehört öffentlich|Écoutes récentes publiques|Recientes públicos|المستمع مؤخرًا عام
Herkese açık listeler|Public playlists|Öffentliche Playlists|Playlists publiques|Listas públicas|قوائم عامة
Kaydet|Save|Speichern|Enregistrer|Guardar|حفظ
Kullanıcı ara|Find user|Nutzer suchen|Chercher un utilisateur|Buscar usuario|ابحث عن مستخدم
Profili gör|View profile|Profil ansehen|Voir le profil|Ver perfil|عرض الملف
Kullanıcı bulunamadı.|User not found.|Nutzer nicht gefunden.|Utilisateur introuvable.|Usuario no encontrado.|المستخدم غير موجود.
Paylaşılan bir şey yok.|Nothing shared.|Nichts geteilt.|Rien de partagé.|Nada compartido.|لا يوجد شيء مشارك.
Çıkış yap|Sign out|Abmelden|Se déconnecter|Cerrar sesión|تسجيل الخروج
Hesabımı sil|Delete my account|Konto löschen|Supprimer mon compte|Eliminar mi cuenta|حذف حسابي
Hesabın ve buluttaki verilerin silinsin mi?|Delete your account and cloud data?|Konto und Cloud-Daten löschen?|Supprimer le compte et les données ?|¿Eliminar cuenta y datos?|حذف الحساب والبيانات؟
Gizlilik|Privacy|Datenschutz|Confidentialité|Privacidad|الخصوصية
Eşitlendi.|Synced.|Synchronisiert.|Synchronisé.|Sincronizado.|تمت المزامنة.
Eşitlenemedi. İnternetini kontrol et.|Sync failed. Check your connection.|Synchronisierung fehlgeschlagen.|Échec de synchronisation.|Error al sincronizar.|فشلت المزامنة.
Benim sayfasını görmek için giriş yap.|Sign in to see your page.|Melde dich an, um deine Seite zu sehen.|Connecte-toi pour voir ta page.|Inicia sesión para ver tu página.|سجّل الدخول لرؤية صفحتك.
Hesap servisine ulaşılamadı. İnternetini kontrol et.|Account service unreachable. Check your connection.|Kontodienst nicht erreichbar. Prüfe deine Verbindung.|Service de compte injoignable. Vérifie ta connexion.|No se pudo acceder al servicio de cuentas. Revisa tu conexión.|تعذر الوصول إلى خدمة الحساب. تحقق من الإنترنت.
Ayarları görmek için giriş yap.|Sign in to see settings.|Melde dich an, um die Einstellungen zu sehen.|Connecte-toi pour voir les réglages.|Inicia sesión para ver los ajustes.|سجّل الدخول لرؤية الإعدادات.
İşlem tamamlanamadı.|Something went wrong.|Vorgang fehlgeschlagen.|Échec de l'opération.|No se pudo completar.|تعذر إكمال العملية.`.split("\n").forEach(x=>{const p=x.split("|");DILLER.forEach((l,i)=>SOZ[l][p[0]]=p[i+1])});

let auth,db,kim=null,veriAdi=null,tercih={favAcik:false,sonAcik:false,acikListeler:[]},bekleyen,uygulaniyor=false;
const bayrak=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}};
const dizi=v=>Array.isArray(v)?v:[];
const birlestir=(a,b)=>[...new Map([...a,...b].map(x=>[x.id,x])).values()];
const yerel=()=>({fav:fav.slice(0,500),listeler,son:dizi(oku("son")).slice(0,30)});
const temiz=v=>JSON.parse(JSON.stringify(v)); // undefined alanlar Firestore'a gitmez
function benKur(b){uygulaniyor=true;yaz("ben",b&&typeof b=="object"?b:{});uygulaniyor=false;dispatchEvent(new Event("sonivaben"))}
function uygulaVeri(v){if(!v.fav&&!v.listeler&&!v.son)benKur(null);uygulaniyor=true;fav=dizi(v.fav);listeler=dizi(v.listeler);yaz("fav",fav);yaz("listeler",listeler);yaz("son",dizi(v.son));uygulaniyor=false}
const profil=v=>temiz({uid:kim.uid,fav:tercih.favAcik?v.fav:[],son:tercih.sonAcik?v.son:[],listeler:v.listeler.filter(x=>tercih.acikListeler.includes(x.id))});
async function gonder(){clearTimeout(bekleyen);if(!kim||!veriAdi)return;const v=yerel(),isaret=bayrak("kirli");const b=db.batch();
tercih={...tercih,ben:oku("ben")||{}};b.set(db.doc("users/"+kim.uid),temiz({kullanici:veriAdi,...v,tercih}));b.set(db.doc("profiles/"+veriAdi),profil(v));await b.commit();if(bayrak("kirli")===isaret)bayrak("kirli",null)}
const asilYaz=yaz;yaz=(k,v)=>{asilYaz(k,v);if(!uygulaniyor&&["fav","listeler","son","ben"].includes(k)){bayrak("kirli",String(Date.now()+Math.random()));clearTimeout(bekleyen);bekleyen=setTimeout(()=>gonder().catch(()=>durum("Eşitlenemedi. İnternetini kontrol et.")),2000)}};

async function yukleHesap(u){kim=u;veriAdi=null;if(!u)return;const d=await db.doc("users/"+u.uid).get();if(!d.exists)return;
const v=d.data();veriAdi=v.kullanici;tercih={favAcik:false,sonAcik:false,acikListeler:[],...v.tercih};
const sahip=bayrak("sahip");
if(sahip===u.uid){if(!bayrak("kirli")){uygulaVeri(v);if(v.tercih?.ben)benKur(v.tercih.ben)}else await gonder()}
else{const y=yerel(),bos=sahip?{fav:[],listeler:[],son:[]}:y;uygulaVeri({fav:birlestir(dizi(v.fav),bos.fav),listeler:birlestir(dizi(v.listeler),bos.listeler),son:birlestir(bos.son,dizi(v.son)).slice(0,30)});if(v.tercih?.ben&&Object.keys(v.tercih.ben).length)benKur(v.tercih.ben);else if(sahip)benKur(null);bayrak("sahip",u.uid);await gonder()}
durum("Eşitlendi.")}

async function hesapAc(ad){const adRef=db.doc("usernames/"+ad);if((await adRef.get()).exists){durum("Bu kullanıcı adı alınmış.");return false}
const sahip=bayrak("sahip");if(sahip&&sahip!==kim.uid)uygulaVeri({});tercih={favAcik:false,sonAcik:false,acikListeler:[]};
tercih.ben=oku("ben")||{};const v=yerel(),b=db.batch();b.set(adRef,{uid:kim.uid});b.set(db.doc("users/"+kim.uid),temiz({kullanici:ad,...v,tercih}));b.set(db.doc("profiles/"+ad),profil(v));await b.commit();veriAdi=ad;bayrak("sahip",kim.uid);bayrak("kirli",null);return true}

// başkasının verisi: yalnızca beklenen alanlar alınır, resimler yalnızca Deezer'dan
const resim=u=>typeof u=="string"&&/^https:\/\/[a-z0-9.-]+\.dzcdn\.net\//.test(u)?u:"";
const sarkilar=l=>dizi(l).filter(p=>p&&Number.isSafeInteger(p.id)&&typeof p.title=="string"&&p.artist&&Number.isSafeInteger(p.artist.id)&&typeof p.artist.name=="string").slice(0,200)
.map(p=>({id:p.id,title:p.title.slice(0,200),preview:"",artist:{id:p.artist.id,name:p.artist.name.slice(0,100)},album:{id:Number(p.album?.id)||0,cover_small:resim(p.album?.cover_small),cover_medium:resim(p.album?.cover_medium)}}));
async function profilGor(ad){sekmeSec("kesfet");const bu=temizle();durum("Yükleniyor…");try{const d=await db.doc("profiles/"+ad).get();if(bu!=is)return;if(!d.exists){durum("Kullanıcı bulunamadı.");return}
const v=d.data(),bolum=[["Favoriler",sarkilar(v.fav)],["🕘 Son dinlenenler",sarkilar(v.son)],...dizi(v.listeler).slice(0,20).map(x=>[String(x?.ad).slice(0,60),sarkilar(x?.l),true])].filter(x=>x[1].length);
durum(bolum.length?"@"+ad:"Paylaşılan bir şey yok.");$("izgara").replaceChildren(...bolum.flatMap(([b,l,ozel])=>[el("h3",b,{className:"bolum",translate:!ozel}),...l.map(p=>kart(p,""))]));sonucaGit()}catch{if(bu==is)durum("İşlem tamamlanamadı.")}}

const hata=()=>durum("İşlem tamamlanamadı.");
function pencere(){$("hesap")?.remove();const d=el("dialog","",{id:"hesap"});d.onclose=()=>d.remove();const ekle_=(...c)=>d.append(...c);
const mesaj=el("p");const dene=f=>async()=>{mesaj.textContent="";try{await f()}catch{mesaj.textContent="İşlem tamamlanamadı."}};
ekle_(el("h3","👤 Hesap"));
if(!kim)ekle_(dg("Google ile giriş yap",dene(async()=>{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());d.close()})));
else if(!veriAdi){const g=el("input","",{placeholder:"Kullanıcı adı seç",maxLength:20,autocapitalize:"none"});ekle_(g,el("small","3-20 karakter: a-z, 0-9, _"),dg("Hesabı oluştur",dene(async()=>{const ad=g.value.trim().toLowerCase();if(!/^[a-z0-9_]{3,20}$/.test(ad)){mesaj.textContent="3-20 karakter: a-z, 0-9, _";return}if(await hesapAc(ad))pencere();else mesaj.textContent="Bu kullanıcı adı alınmış."})),dg("Çıkış yap",dene(async()=>{await auth.signOut();d.close()})))}
else{const kutu_=(metin,secili_,cevirme)=>{const e=el("label"),c=el("input","",{type:"checkbox",checked:secili_});e.append(c,el("span",metin,{translate:!cevirme}));return[e,c]};
const [f,fc]=kutu_("Favorilerim herkese açık",tercih.favAcik),[s,sc]=kutu_("Son dinlediklerim herkese açık",tercih.sonAcik),ls=listeler.map(x=>[x.id,...kutu_(x.ad,tercih.acikListeler.includes(x.id),true)]);
const ara_=el("input","",{placeholder:"Kullanıcı ara",maxLength:20,autocapitalize:"none"});
ekle_(el("b","@"+veriAdi,{translate:false}),f,s,...(ls.length?[el("small","Herkese açık listeler"),...ls.map(x=>x[1])]:[]),dg("Kaydet",dene(async()=>{tercih={favAcik:fc.checked,sonAcik:sc.checked,acikListeler:ls.filter(x=>x[2].checked).map(x=>x[0])};await gonder();mesaj.textContent="Eşitlendi."})),
ara_,dg("Profili gör",()=>{const ad=ara_.value.trim().replace(/^@/,"").toLowerCase();if(/^[a-z0-9_]{3,20}$/.test(ad)){d.close();profilGor(ad)}else mesaj.textContent="Kullanıcı bulunamadı."}),
dg("Çıkış yap",dene(async()=>{await gonder();await auth.signOut();uygulaVeri({});bayrak("sahip",null);d.close();temizle()})),
dg("Hesabımı sil",dene(async()=>{if(!confirm(cevir("Hesabın ve buluttaki verilerin silinsin mi?")))return;await kim.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider());clearTimeout(bekleyen);const b=db.batch();for(const y of["profiles/"+veriAdi,"usernames/"+veriAdi,"users/"+kim.uid])b.delete(db.doc(y));await b.commit();veriAdi=null;bayrak("sahip",null);bayrak("kirli",null);await kim.delete();d.close()})))}
ekle_(mesaj,el("a","Gizlilik",{href:"gizlilik.html",target:"_blank",rel:"noopener"}),dg("Kapat",()=>d.close()));document.body.append(d);yenile();d.showModal()}

// Benim sayfası (sade.js) giriş durumunu buradan okur
const hesapDurumu=window.sonivaHesap={durum:"bekliyor",ac:()=>pencere()};
const bildir=d=>{hesapDurumu.durum=d;dispatchEvent(new Event("sonivahesap"))};
const betik=ad=>new Promise((ok,no)=>document.head.append(el("script","",{src:"https://www.gstatic.com/firebasejs/10.12.2/firebase-"+ad+"-compat.js",onload:ok,onerror:no})));
(async()=>{if(!window.firebase){await betik("app");await Promise.all([betik("auth"),betik("firestore")])}
firebase.initializeApp(ayar);auth=firebase.auth();db=firebase.firestore();
$("dilkutu").append(dg("👤 Hesap",pencere,{id:"hesapbtn"}));yenile();
auth.onAuthStateChanged(u=>(bildir(u?"acik":"kapali"),yukleHesap(u)).then(()=>{if(u&&!veriAdi)pencere()}).catch(()=>durum("Eşitlenemedi. İnternetini kontrol et.")))})().catch(()=>bildir("hata"));
})();
