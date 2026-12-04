---
name: soniva-quality-guardian
description: "SONİVA'da her kod değişikliğinden sonra ve yayınlamadan (main dalına push) önce kullan: tüm testler, regresyon, mobil ve masaüstü görünüm, çeviri denetimi, yedek ve geri alma."
---

# soniva-quality-guardian

## Akış
1. Başlamadan: `git status` temiz mi; `git tag -f son-calisan` ile noktayı işaretle.
2. Küçük değişiklik, her mantıklı adım ayrı commit.
3. `python3 -B "${CLAUDE_SKILL_DIR}/scripts/run_all.py"` — çıkış kodu 0 olmalı.
4. Görünüm: `python3 -B "${CLAUDE_SKILL_DIR}/scripts/smoke.py" <klasör>` ekran görüntüsü kaydeder; görüntüleri aç ve bak.
5. Kalan test varsa yayınlama; "başarılı" deme.
6. Yayın ve geri alma: [references/release.md](references/release.md).

## Sınır
Testlerde Deezer ve sesler taklittir (`scripts/harness.py`, ağ kapalı). Gerçek API, gerçek telefon ve gerçek Firebase ayrıca denenmeli. Yeni özellik eklediğinde `smoke.py`'ye testini ekle.
Gereken: Python Playwright + Chromium, node. Yerel sunucu gerekmez; serbest gezinme testi için `webapp-testing` becerisine bak.
