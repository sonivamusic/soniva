---
name: soniva-recommendation-engine
description: "SONİVA'da kullanıcı tercihine göre öneri (👍/👎, favoriler, 'Sana özel', son dinlenenler, kişiselleştirme, ruh hali, sıralama kalitesi) üzerinde çalışırken kullan."
---

# soniva-recommendation-engine

## Mevcut davranış
- Veriler yalnız tarayıcıda: `fav`, `sevdi` [{id,a}], `sevmedi` [id], `son`, `gec`.
- Sıralama: seçili ölçüt + beğenilen sanatçıya 0.05; `sevmedi` gizlenir.
- "Sana özel": `ozel_` fonksiyonu favorilerden üretir. Ruh hali düğmeleri Deezer playlist aramasıdır.
- Ortak (collaborative) filtreleme yok: sunucu ve kullanıcılar arası veri yok.

## Adımlar
1. `python3 -B "${CLAUDE_SKILL_DIR}/scripts/eval_ranking.py"`
2. Kalite karşılaştırması: `python3 -B "${CLAUDE_SKILL_DIR}/scripts/metrics.py" etiket.json 10`
3. Tüm testler.

## Kurallar
- Yeni kişisel veri toplamak veya buluta göndermek için önce kullanıcı onayı; `gizlilik.html` güncellenir.
- Yeni `localStorage` anahtarı eklenirse yedekle/yükle ve `hesap.js` etkisini değerlendir.
