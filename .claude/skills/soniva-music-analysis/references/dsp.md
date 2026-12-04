# Mevcut analiz (index.html `analiz`)
- Kare 4096, adım 1024, Hann penceresi, kendi FFT'si; ilk kanal.
- Vuruş: log genlik artışı (spectral flux) → otokorelasyon, 70–180 BPM, 1'lik adım.
- `ritim`: vuruşun 1/8 katlarında 32 gecikme (ortalaması çıkarılmış).
- `kroma`: 80–2000 Hz, 12 sınıf (0=Do, 9=La), ortalaması çıkarılmış.
- `db` (RMS), `parlak` (spektral ağırlık merkezi, Hz), `bas` (<250 Hz oranı).

# Bilinen sınırlar (4 Aralık 2026 ölçümü, sentetik)
- 75–128 ve 170 BPM ±2 içinde; 140 BPM yarısı (70) olarak bulundu. `puan` yarım/çift tempoyu eş saydığı için eşleştirme bundan az etkilenir, ekranda gösterilen BPM ise yanlış olur.
- Ton (majör/minör) ve ton aktarımı tespiti yok; farklı tondaki benzer melodi düşük puan alır.
- Akustik parmak izi, vokal ayrımı, bölüm analizi yok.

# Olası iyileştirmeler (henüz yapılmadı)
Tempo için algısal ağırlık (≈120 BPM'e yakın öncelik); kroma için 12 kaydırmanın en iyisi; analizi Web Worker'a taşıma.
