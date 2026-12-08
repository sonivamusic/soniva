# SONİVA

Seçilen şarkıya beat, melodi, enerji ve tını bakımından benzeyen şarkıları bulan Türkçe müzik web uygulaması.

- Canlı site: https://sonivamusic.github.io/soniva/
- Depo: `sonivamusic/soniva` (herkese açık, GitHub Pages `main` / root)
- Proje sahibiyle Türkçe, sade bir dille ve adım adım konuş.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `index.html` | Uygulamanın tamamı (CSS + birbiri üstüne eklenen birkaç `<script>` bloğu) |
| `hesap.js` | İsteğe bağlı hesap: Google girişi, kullanıcı adı, eşitleme, profil |
| `aktarim.js`, `aktarim-config.js` | Playlist'i resmi API ile Spotify / YouTube'a aktarma; sanatçıya göre playlist. Client ID boşsa veya resmi aktarım tamamlanmazsa TuneMyMusic yedeği (kullanıcı listesinde olmayanlar için). Kurulum: `AKTARIM-KURULUM.md` |
| `arayuz.js`, `arayuz.css` | Cihaza uyumlu görünüm: bilgisayarda sol menü (≥1000px), tablet ölçüleri, profil düğmesi, ses dalgası |
| `oyun.js` | Oyunlar: tür seçimi, tahmin modları, puan/seri, sonuç ekranı |
| `liste.js` | Playlist ekranı: şarkı ekleme, listede arama, sıralama, karışık çalma, geri alma, öneri, kopyalama |
| `benim.js` | Profil düğmesiyle açılan ayrı "Benim" sayfası (sayfa `sade.js` içinde kurulur): özet, favoriler/son dinlenenler ekranları, rekorlar |
| `kesif.js` | Analiz ve API önbelleği, dinleme istatistiği, öneri nedenleri, hata/yükleme ekranları |
| `tarif.js` | Yazılı tariften anahtar kelimeyle playlist (yapay zekâ servisi yok) |
| `liste-ek.js` | Liste açıklaması, sürükle-bırak, CSV/metin indirme, liste analizi |
| `calar.js` | Tam ekran oynatıcı, kuyruk, ses, klavye kısayolları |
| `profil.js` | Müzik profili, gizlilik ayarı, günlük meydan okuma |
| `sozler.js` | Şarkı sözleri penceresi (kaynak LRCLIB; kalıcı saklanmaz) |
| `eglence.js` | İki şarkının ortası, benzerlik ayarı, paylaşım kartı, linkle arkadaş yarışı |
| `sade.js` | ⋯ şarkı menüsü (alttan pencere), "Diğer" grupları, iki sütunlu oyun menüsü |
| `ayarlar.js` | Ayarlar sayfası: tema, dil, benzerlik, gizlilik ve veriler, yedek, yardım |
| `tamsarki.js`, `youtube-config.js` | Tam ekran oynatıcıda "Tam şarkı": YouTube araması + resmi gömülü oynatıcı. Anahtar siteye ve YouTube Data API v3'e kısıtlı (kullanıcı onayıyla kodda); arama kotası günde yaklaşık 100 |
| `yeni/` | React + TypeScript ile baştan yazılan **deneme sürümü** (`…/soniva/yeni/`). Kaynak `yeni/src`, derleme `sh yeni/derle.sh` (çıktı `app.js` depoya eklenir). Favori şarkılar, listeler, son dinlenenler, profil ve hesap klasik sürümle ortaktır (`fav`, `listeler`, `son`, `ben`, `sahip`, `kirli`; `yeni/src/hesap.tsx`); yalnız yeni sürüme özel ayarlar `y_veri`, sanatçı/albüm/liste favorileri `tercih.yeni`. Klasik dosyalar yeni sürüm işi için değiştirilmez. Benzer şarkı (`benzer.tsx`), tam şarkı (`tamsarki.tsx`), aktarım (`aktarim.tsx`; Spotify dönüş adresi `…/soniva/yeni/` Spotify panelinde ayrıca tanımlı olmalı) oyunlar (`oyun.tsx`), liste ekleri/günün şarkısı/yedek (`ek.tsx`), playlist ekranı (`liste.tsx`), istatistik/Sana özel/paylaşım kartı (`kisisel.tsx`), kaydırarak keşfet/otomatik liste/tanıtım (`kesif.tsx`) taşındı. Şarkıda "Spotify'da aç / YouTube'da aç" (arama sayfasına gider). Analiz önbelleği `analiz2` klasik sürümle ortak. Popüler/trend listeler açıkken 10 dakikada bir ve geri dönünce yenilenir (`tazele`, `useVeri(…, true)`). 6 dil (`dil.tsx` DOM çevirisi, `sozluk.ts`; ortak `dil`, `dil_secildi`); yeni sürümde her yeni arayüz metni `sozluk.ts`'e eklenir. "Senin İçin" yalnızca favori/👍 beğenilerine göre (son dinlenenler kullanılmaz). Arkadaşlar Spotify mantığında (takip et, arkadaş etkinliği `#/arkadaslar`, arkadaş bul `#/arkadas-ara`; takipçiler `#/takipciler`, `takipciler/{ad}/kisiler`, liste varsayılan yalnızca sahibine açık; `hesap.tsx`): arama eklemez, ekleme profil sayfasından; profil/liste `useCanli` (onSnapshot) ile canlı; tek yönlü, liste özel `tercih.arkadaslar`; profil kartı (ad/hakkında/fotoğraf) varsayılan kapalı, ayrı `kartlar/{ad}` belgesi (`firestore.rules` konsola yeniden yapıştırılmalı). Oyunlarda zorluk (kolay 0,5× / orta 1× / zor 2× puan; her seviyede 4 seçenek), "Sözden tahmin" (LRCLIB), haftalık genel sıralama (uygulamayı kullanan herkes, en çok 20 kişi, canlı: `sira/{hafta}/kisiler/{ad}` = uid, p, d; puan her zaman, dinleme yalnız "Son dinlediklerim herkese açık" açıksa; "Herkes / Arkadaşlarım" süzgeci; `firestore.rules` konsola yeniden yapıştırılmalı). Oyun havuzu: türün playlist araması başlığı türle eşleşen listelerle sınırlanır (`turSarkilar`); arkadaşlarda ortak zevk %, "Şu an dinliyor"; karşılıklı takipleşenlere şarkı/playlist gönderme (oyun sonucundan "Arkadaşa meydan oku": tip liste + `skor`; gelen kutusunda "Yarışa başla" → `#yaris=`, sonra rövanş; `gelenGecerli` `skor` kabul eder, `firestore.rules` konsola yeniden yapıştırılmalı) ve Gelen kutusu (`gelen/{ad}/ogeler`, `#/gelen`; gönderen "Gönderdiklerim" sekmesinde kendi kaydını (`gonderilen/{ad}/ogeler`) ve alıcının kutusundaki belgenin canlı durumunu görür: ✓ gönderildi / ✓✓ okundu (`okundu` alanını yalnızca alıcı ekler, kutu açılınca); gönderim her zaman geri alınabilir: okunmamışsa "İptal et", okunmuşsa "Herkesten sil" (alıcı belgesi + kayıt silinir), "Listemden kaldır" yalnız kendi kaydını siler; rozet yalnız okunmamışları sayar; `firestore.rules` konsola yapıştırıldı); ruh hali listeleri (`#/ruh`). Hesap servisi açıkken giriş yapılmadan uygulama açılmaz (`main.tsx` `girisli`, tam sayfa `HesapPenceresi kapi`); "Arkadaş bul" sayfasında SONİVA kullanıcıları listesi + Yenile (`usernames` list kuralı). Arkadaş etkinliği: filtreler (Hepsi/Akış/Şu an dinleyenler/Ortak zevk), şu an dinleyenler üstte, son 5 şarkı + tepki (👍🔥😍🎉 → karşı tarafın gelen kutusu), akış (`profiles.olaylar`: playlist açma, oyun puanı; `olayEkle`), takip bildirimi (`gelen/{ad}/ogeler/{kimden}_takip`) ve gelen kutusu rozeti. Oyunlarda jokerler (yalnız tek oyunculu klasik oyunlar; günde 3 hak, hesaba bağlı: `users.tercih.joker` ile `y_joker`, aynı günde büyük olan geçerli; oyunda en çok 1): 50:50, İpucu, Pas, 2× puan, +15 sn (süreli modda). Arkadaşlar sayfası: sekmeler ve filtreler tek satır kaydırmalı (`.cipler.sekme`), satırda "Ortak zevk" yalnız %0'dan büyükse görünür, başlık "Arkadaşlar". Oyunlar ekranı satır listesi (Dinleyerek oyna / Görerek ve okuyarak / Arkadaşlarla; üstte Günlük meydan okuma); türler gruplu (`TUR_GRUP`, 46 tür (12 Türkçe/nostalji türü: Türkçe rock, Türk sanat müziği, Fantezi, Halay, Düğün, Türkçe akustik/R&B/remix/90'lar/2000'ler, Nostalji, Dizi müzikleri; ayrıca: Türkçe slow, Türkü, Anadolu rock, Punk, Country, Blues, Reggae, Reggaeton, Soul, Lo-fi, Klasik, Akustik, Film müziği, Spor, 70'ler eklendi). Oyunlarda birden çok tür seçilebilir (en çok 5; `tur` virgüllü, `y_turler`; her türden 2 liste karıştırılır). Oyunlar sayfasında tür, zorluk ve süreli ayarları tek "Tür seç" düğmesinin açtığı "Oyun ayarları" penceresindedir (`.oyunayar`). Yeni oyun modları: "Eksik harfler" (sesli harfleri silinmiş şarkı adı), "Albümünü bil" (şıklar albüm adı), "En uzun şarkı" (dört şarkıdan süresi en uzun; cevaptan sonra süreler görünür), "Sanatçının şarkısı" (sanatçı adı verilir, dört farklı sanatçının şarkısından doğrusu seçilir) — hepsi aynı çerçevede, jokerler çalışır. Oyunlarda süreli mod için süre seçimi (30 sn–3 dk, `y_sure`; rekorlar süreye göre ayrı). Kullanıcı adı haftada bir değiştirilebilir (Profil → Hesap ve paylaşım ayarları → Profili düzenle; `adDegistir`: yeni ad kaydı, eski ad `usernames/{eski}.yeni` yönlendirmesi (`sb` zamanıyla; 1 ay yalnızca eski sahibi geri alabilir, sonra herkes alabilir), profil/kart/takip kayıtları taşınır; sunucu saatiyle `users.adT`, kurallarda 7 gün sınırı; takip edenler listelerini 12 saatte bir kendileri düzeltir, `adlariDuzelt`; eski adın gelen kutusu da okunur; `firestore.rules` konsola yeniden yapıştırılmalı). Ayarlar → "Uygulamayı indir" (`kur.ts`: Android `beforeinstallprompt` ile yükleme penceresi; iPhone/diğerlerinde yönerge; yüklüyse "yüklü" yazar). Temalar: Aurora Purple, Midnight Blue, Sunset Gold, Açık (Kendi rengim yeni sürümde kaldırıldı; eski `ozel` seçimi Aurora'ya döner). Profil 2.0 (`profil2.tsx`, `#/profil`): kapak fotoğrafı (`ben.kapak`, 640×240 JPEG), sevilen türler (`ben.turler`, en çok 3), 3 istatistik kartı (Şarkı, Sanatçı, Takipçi), Müzik Dünyam, Playlistlerim; sade yerleşim, arkadaş profili (`Baskasi`) aynı kart düzeniyle; kendi "Profilim nasıl görünüyor" sayfası Profil ekranının aynısı; kart belgesine `kapak`, `turler`, `tur`, `uye` eklendi (`firestore.rules` yayınlandı); dinleme süresi yaklaşık (çalma × 30 sn). Ayarlar → Görünüm: "Telefonun açık/koyu ayarına uy" (`d.oto`, `gorunum.ts`) ve "Çalan şarkının kapağından renk al" (`d.renkli`, kapak CORS izin vermezse sessizce kapanır). Şarkı bilgi sayfası `#/sarki/{id}` (⋯ menüsü → "Şarkı bilgisi"); haftalık sıralamada "En çok dinleyen" sekmesi (`y_hafta.d`, `profiles.hafta.d`, yalnız "Son dinlediklerim herkese açık" açıksa buluta gider; `firestore.rules` yayınlandı). Ortak playlist (`ortakveri.ts`, `ortak.tsx`, Firestore `ortak/{id}`: ad, sahip, uid, uyeler, uyeUid, sarkilar, t; üye şarkı ekler/çıkarır, kendi ayrılır; sahip üye ekler ve siler; Playlist'lerim → "Ortak playlist'ler", `#/ortak/{id}`, şarkı ⋯ menüsünde "Ortak playlist'e ekle"; `firestore.rules` yayınlandı). Playlist'lerim → "Listeyi içe aktar" (`ice.tsx`: yapıştırılan satırlar ya da CSV (Exportify) Deezer'da eşleştirilir; Spotify/YouTube hesabına bağlanmaz). Playlist kapağına fotoğraf (`Benim.foto`, 160×160 JPEG, `liste.tsx` `listeFotoUygun`; simge/renk yerine geçer, kaldırılınca eskiye döner; `firestore.rules` değişmedi). Başarılar (`basarilar.tsx`, `rozet.ts`, `#/basarilar`; Ayarlar ve profilden): 15 rozet gerçek kullanıma göre (sanatçı/favori/playlist/dinleme sayısı, erken üye, günlük meydan okuma serisi), her biri bir avatar çerçevesi açar (`ben.cerceve`, CSS `.cb-*`, `Yuz`; `kartlar.cerceve` ile arkadaşlar görür; `firestore.rules` konsola yeniden yapıştırılmalı). Uygulama içi bildirimler (telefon bildirimi değil): ortak playlist'te başkası şarkı eklediğinde / seni listeye eklediğinde Gelen kutusu → "Etkinlik" sekmesi + rozet; cihazdaki son görülen hâlle karşılaştırılır (`ortakveri.ts` `degisiklikBak`, `y_ortak_gorulen_{uid}`, `y_bildirim_{uid}`), arkadaştan şarkı/playlist zaten Gelenler'de. Premium sayfası "henüz satışta değil"; ödeme yok |
| `firebase-config.js` | `window.SONIVA_FIREBASE` (proje soniva-a34a4); `null` iken hesap düğmesi gizli |
| `firestore.rules` | Firebase konsoluna elle yapıştırılan güvenlik kuralları |
| `gizlilik.html` | Gizlilik bilgisi |
| `manifest.json`, `sw.js`, `icon-*.png`, `logo.png` | Ana ekrana ekleme ve görseller |

Derleme adımı ve paket bağımlılığı yok.

## Mimari

- Müzik verisi Deezer API'den JSONP ile gelir (`api()`). İstek sınırı: 5 saniyede en fazla 45.
- Benzerlik 30 saniyelik önizlemeden tarayıcıda hesaplanır: `analiz()` ve `puan()`.
- Veriler `localStorage`'da: `fav`, `listeler`, `son`, `gec`, `sevdi`, `sevmedi`, `dil`, `tema`, `ton`, `gunun`, `rekor_*`, `tanitildi`, `istatistik`, `gecmis_kapali`, `analiz2`, `gunluk`, `agirlik`, `ben` (profil: ad, simge, foto, hakkında, renk; hesap açıkken `users/{uid}.tercih.ben` içinde eşitlenir, çıkışta cihazdan silinir). Hesapla ilgili: `sahip`, `kirli`.
- Sonraki script blokları `kart`, `cal`, `sec`, `ciz`, `sekmeSec` gibi fonksiyonları yeniden atayarak genişletir. Bir fonksiyonu değiştirmeden önce tüm yeniden atamalarını ara. Sıra önemlidir.
- `hesap.js`, `yaz()` fonksiyonunu sararak değişiklikleri buluta gönderir.

## Kurallar

- Arayüz metinleri Türkçe yazılır; yeni her metnin `en, de, fr, es, ar` çevirisi `SOZ`'a (değişkenli metinler `KALIP`'a) eklenir.
- Şarkı, sanatçı, liste ve kullanıcı adları `translate:false` ile işaretlenir.
- Dışarıdan gelen metin `textContent` / `el()` ile basılır, `innerHTML` ile basılmaz.
- Şarkı kartında yalnızca ▶, ♡, Benzer, ⋯ görünür; yeni düğmeler ⋯ altına girer.
- Sade tut: 6 hazır tema (klasik); yeni sürümde 4 tema, tek "Oyunlar" menüsü, Keşfet'te tek tür bölümü.
- Paylaşım ve profil verileri varsayılan olarak gizlidir.
- Depo herkese açık: şifre, gizli anahtar veya service account dosyası ekleme.

## Özellikler

- **Ara (yeni sürümde Keşfet ile tek sayfa: "Ara ve keşfet", `#/ara`; `#/kesfet` aynı sayfayı açar, menüde Keşfet yok):** şarkı/sanatçı arama, otomatik öneri, sesli arama, sanatçı sayfası, tarza göre sanatçılar, benzer şarkı analizi (durdurma, kalan süre, 👍/👎).
- **Keşfet:** günün şarkısı, popüler, yeni çıkanlar, kaydırarak keşfet, ruh hali ve tarz seçimi, oyunlar.
- **Benim (profil düğmesi; hesap açıkken yalnızca giriş yapınca):** sana özel, favoriler, son dinlenenler, müzik profili, yedekle/yükle.
- **Tam ekran oynatıcı:** akan sözler (`sozler.js`, LRCLIB zamanlı satırlar; önizlemenin şarkıdaki yeri bilinmediği için 30 sn tahmin, satıra dokununca eşlenir; ölçülen tempoda nabız).
- İlk açılışta dil sorulur (`dilSor`, anahtar `dil_secildi`).
- Tema ve dil seçimi yalnızca Ayarlar'da; üstteki seçiciler DOM'da gizli.
- **Ayarlar:** hesap açıkken yalnızca giriş yapınca (kilit: `window.girisKilidi`, `sade.js`).
- **Playlist:** otomatik liste oluşturma, birden fazla liste, sıralama, kapak, paylaşım linki (`#liste=`), Spotify ve YouTube Music aktarımı (resmi API; YouTube Client ID girildi (Google Cloud projesi soniva-516807, test modu), Spotify Client ID girildi (geliştirme modu); Spotify gerçek aktarımı denendi ve çalıştı, YouTube henüz denenmedi).
- Alt oynatıcı (karıştır, tekrar, uyku zamanlayıcısı), 6 dil, temalar, tanıtım ekranı (yeni sürümde 7 adım: Geri, Atla, noktalar, ok tuşları).

## Çalıştırma ve test

- Yerelde: `python3 -m http.server` ile aç.
- Testlerde Playwright ile Deezer ve Firebase yanıtları taklit edildi; güncel testler `.claude/skills/` altında.
- Her değişiklikten sonra ve yayından önce: `python3 -B .claude/skills/soniva-quality-guardian/scripts/run_all.py` (kalan test varsa yayınlama).
- Beceri dökümü: `SONIVA_SKILLS_REPORT.md`.
- Yayınlama: `main` dalına gönderim siteyi günceller.

## Durum (5 Aralık 2026)

- Kapsamlı geliştirme turu yapıldı; eksik: gerçek yapay zekâ için güvenli arka uç.

- Özellikler yalnızca sahte verilerle denendi. Gerçek Deezer yanıtları, önizleme indirme (CORS), gerçek telefon ve öneri isabeti geliştirme sırasında doğrulanmadı.
- Hesap açık: Firebase (soniva-a34a4, ücretsiz Spark), Google girişi etkin, Firestore eur3, `firestore.rules` yayınlandı (emülatörde denenmedi). Gerçek giriş ve eşitleme henüz denenmedi.
- Fikir: `index.html` içindeki üst üste eklenen blokları modüllere ayırıp sadeleştirmek.
