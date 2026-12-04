---
name: soniva-music-analysis
description: "SONİVA'nın 30 saniyelik önizlemeden tempo, ritim, nota dağılımı, ses düzeyi, parlaklık ve bas çıkaran analiz() ve fft() kodu üzerinde çalışırken kullan (BPM yanlış, ton/nota, tını, ses özelliği ekleme, Web Audio)."
---

# soniva-music-analysis

## Adımlar
1. `index.html` içinde `fft`, `analiz`, `ozellik` fonksiyonlarını oku; [references/dsp.md](references/dsp.md) mevcut yöntemi ve sınırlarını anlatır.
2. Değiştirmeden önce ölç: `python3 -B "${CLAUDE_SKILL_DIR}/scripts/eval_analysis.py"`
3. Küçük değişiklik yap, yeniden ölç. Sonuç bilerek iyileştiyse `--update` ile `scripts/baseline.json` yenile ve farkı commit mesajına yaz.
4. `soniva-similarity-engine` denetimini ve `soniva-quality-guardian` tüm testlerini çalıştır.

## Kurallar
- Ses yalnızca bellekte işlenir; önizleme dosyası kaydedilmez veya önbelleğe alınmaz (Deezer koşulu).
- Yeni kütüphane eklemeden önce kullanıcıya sor. Essentia.js AGPL lisanslıdır.
- Sentetik testler gerçek müzikte isabet kanıtı değildir; öyle raporlama.
