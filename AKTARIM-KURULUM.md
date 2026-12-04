# Spotify ve YouTube Music aktarımını açma

Bir kez yapılır. Sadece **Client ID** gerekir. **Client secret** hiçbir yere yazılmaz ve paylaşılmaz.

## Spotify
Sınırlar: uygulama sahibinde Spotify Premium gerekir; en fazla 5 kullanıcı kullanabilir.
1. https://developer.spotify.com/dashboard adresine Spotify hesabınla gir.
2. **Create app**. Ad: SONIVA.
3. **Redirect URI**: `https://sonivamusic.github.io/soniva/` (sondaki / dahil, birebir).
4. API olarak **Web API** seç, kaydet.
5. **Settings** içindeki **Client ID**'yi kopyala.
6. **User Management** bölümüne kullanacak kişilerin adını ve Spotify e-postasını ekle.

## YouTube Music
Sınırlar: günlük ücretsiz kota tüm kullanıcılar için ortaktır: 100 arama ve 10.000 birim (playlist açma 50, her şarkı ekleme 50 birim). Günde yaklaşık 100 şarkı aranabilir. Google doğrulaması yapılmadan yalnızca eklediğin test kullanıcıları kullanır.
1. https://console.cloud.google.com adresinde yeni proje aç.
2. **APIs & Services → Library** içinde **YouTube Data API v3**'ü etkinleştir.
3. **Google Auth Platform** (OAuth izin ekranı): uygulama adı SONIVA, kitle **External**. **Audience → Test users** bölümüne e-postaları ekle.
4. **Clients → Create client → Web application**. **Authorized JavaScript origins**: `https://sonivamusic.github.io`
5. **Client ID**'yi kopyala (`....apps.googleusercontent.com`).
6. YouTube hesabında bir kanal olduğundan emin ol.

## Siteye ekleme
`aktarim-config.js` içinde tırnakların arasına yapıştır (ya da Client ID'leri Claude'a gönder):

    window.SONIVA_AKTARIM = { spotifyClientId: "BURAYA", youtubeClientId: "BURAYA" };

Bir platformun alanı boşsa o düğme eski yöntemle (listeyi kopyalayıp TuneMyMusic) çalışır.
