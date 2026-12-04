# Uygulamanın kullandığı uçlar
`search`, `search/artist`, `search/playlist`, `track/{id}`, `album/{id}`, `artist/{id}/...` (top, related, radio, albums), `playlist/{id}/tracks`, `chart/0/tracks` ve `chart/0/artists`, `editorial/...` (yeni çıkanlar). Güncel liste: `grep -o 'api("[^"]*' index.html`.

# Koşullar (https://developers.deezer.com/guidelines, 4 Aralık 2026'da okundu)
- Giriş yapmamış kullanım 30 saniyelik parça verir.
- Ses verisini yerelde veya çevrimdışı saklamak yasaktır.
- Sayfada istek sınırı ayrıntısı yoktu; 5 sn/50 sınırı yaygın bildirilen değerdir, uygulama 45 kullanır.
- Logo/görsel kuralları için aynı sayfaya bak. Ticari kullanımdan önce koşulların tamamı okunmalı.

# Doğrulanmayanlar
Gerçek yanıt biçimi ve önizleme sunucusunun CORS davranışı bu geliştirme ortamından denenemedi.
