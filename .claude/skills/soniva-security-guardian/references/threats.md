# Firestore kuralları: elle denetim (4 Aralık 2026, firebase-security-rules-auditor listesiyle)
Puan: 4/5 (küçük sorunlar). Emülatörde denenmedi. Hesap özelliği kapalı olduğu için henüz etkisi yok; açmadan önce ele al.

1. `users` ve `profiles` içinde tür ve boyut sınırı yok: giriş yapan biri kendi belgesini büyük/bozuk veriyle doldurabilir. Arayüz başkasının profilini süzerek okuyor (`hesap.js` `sarkilar`).
2. `users` belgesinde alan listesi (`hasOnly`) yok.
3. Kullanıcı adı biriktirme: kişi `users` belgesini silip yeni adla yeniden oluşturursa eski `usernames` kaydı kalabilir; böylece birden çok ad tutulabilir.

# Diğer notlar
- Paylaşım linki en çok 50 sayısal kimlik kabul eder; liste adı metin olarak basılır.
- Yedek içe aktarma güvenilmeyen dosyadır; alan türleri denetlenmeli, değişiklikte test ekle.
- Deezer JSONP, Deezer'dan gelen scripti çalıştırmaya güvenmek demektir (API'nin CORS'suz kullanım yolu).
- CSP yok; satır içi script yapısı nedeniyle eklemek yeniden düzenleme ister.
- Firebase SDK gstatic'ten sürüm sabit yüklenir, bütünlük (SRI) özeti yok.
