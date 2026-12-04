---
name: soniva-pwa-specialist
description: "SONİVA'da mobil görünüm, ana ekrana ekleme, manifest, ikonlar, service worker, çevrimdışı davranış, iPhone Safari veya Android sorunları üzerinde çalışırken kullan."
---

# soniva-pwa-specialist

## Denetim
`python3 -B "${CLAUDE_SKILL_DIR}/scripts/check_pwa.py"` ve `soniva-quality-guardian` içindeki `smoke.py` (360 px ve 1280 px taşma kontrolü).
Elle kontrol listesi ve bilinen sınırlar: [references/pwa.md](references/pwa.md).

## Kurallar
- `sw.js` ses dosyası veya Deezer yanıtı önbelleğe almaz.
- Önbellek stratejisi değişirse sürüm adını artır ve eski önbellekleri sil.
