---
name: soniva-api-integrator
description: "SONİVA'da Deezer API çağrısı ekleme veya değiştirme, JSONP, istek sınırı, önizleme çalmama, hata yönetimi, önbellek ya da yeni müzik veri kaynağı değerlendirirken kullan."
---

# soniva-api-integrator

## Kurallar
- Her çağrı `api(yol)` üzerinden (sınır: 5 sn'de 45). `apiHam` doğrudan çağrılmaz.
- Önizleme adresleri süreli olabilir: çalma/analiz öncesi `track/{id}` ile tazele.
- Dış metin `el()`/`textContent` ile basılır. Anahtar gerektiren kaynak istemci koduna yazılamaz; depo herkese açık.
- Yeni kaynak eklemeden önce kullanım koşulunu, ücretini ve anahtar gereksinimini kontrol edip kullanıcıya sor.

## Denetim
`python3 -B "${CLAUDE_SKILL_DIR}/scripts/check_api.py"` (taklit). Ağ izni olan ortamda `--live` ekle.
Uç noktalar ve koşullar: [references/deezer.md](references/deezer.md).
