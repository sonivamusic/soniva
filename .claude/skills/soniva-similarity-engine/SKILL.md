---
name: soniva-similarity-engine
description: "SONİVA'da benzer şarkı puanlaması ve aday toplama (puan, kos, sec, ağırlıklar, yalnızca aynı tür, 'benzemeyen şarkılar çıkıyor') üzerinde çalışırken kullan."
---

# soniva-similarity-engine

## Harita
- Aday toplama: `sec()` — sanatçı radyosu + sanatçı ve en çok 15 benzer sanatçının popülerleri; 4 paralel analiz.
- Puan: ilk `puan` (beat, melodi) ve sonra onu saran `puan` (enerji, tını; `.3 .3 .2 .2`). İkisini birlikte değiştir.
- `sec` sonradan sarılıyor (durdurma, kalan süre). Tüm atamaları ara: `grep -n "sec=\|puan=" index.html`.

## Adımlar
1. `python3 -B "${CLAUDE_SKILL_DIR}/scripts/eval_similarity.py"`
2. Değişikliği yap, aynı testi ve tüm testleri çalıştır.
3. İsabet iddiası için gerçek şarkılarla insan etiketi gerekir: [references/evaluation.md](references/evaluation.md).
