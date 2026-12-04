---
name: soniva-security-guardian
description: "SONİVA'da güvenlik ve gizlilik: XSS, gizli anahtar taraması, Firebase/Firestore kuralları, hesap verisi, paylaşım linki, yedek içe aktarma, dış script eklerken ve yayınlamadan önce kullan."
---

# soniva-security-guardian

## Denetim
- `python3 -B "${CLAUDE_SKILL_DIR}/scripts/scan_secrets.py" --history`
- `python3 -B "${CLAUDE_SKILL_DIR}/scripts/check_security.py"`
- Kural değişikliğinde `firebase-security-rules-auditor` becerisiyle elle denetim yap ve [references/threats.md](references/threats.md) listesini güncelle.

## Kurallar
- Depo herkese açık: parola, gizli anahtar, service account yok. Firebase web ayarı (apiKey) herkese açık tanımlayıcıdır; güvenliği kurallar ve yetkili alan adları sağlar.
- Dış veri `innerHTML` ile basılmaz. Paylaşım ve profil varsayılan gizli.
- Metin tabanlı testler kuralların davranışını kanıtlamaz; emülatör testi yapılmadan "kurallar doğrulandı" deme.
