---
name: soniva-playlist-intelligence
description: "SONİVA'da otomatik playlist oluşturma, sıralama, akıcı geçiş, çeşitlilik, liste paylaşımı veya Spotify'a aktarım üzerinde çalışırken kullan."
---

# soniva-playlist-intelligence

## Harita
- Otomatik liste: `plYap(sorgu, adet)` — playlist araması, karıştırma, sanatçı başına en çok 2.
- Çoklu listeler: `listeler`, `listeAc`, `listelerim` (sonradan birkaç kez sarılıyor; `grep -n "listeAc=\|plGoster=" index.html`).
- Paylaşım: `#liste=` (`kodla`/`coz`, en çok 50). Spotify: `aktar` (TuneMyMusic, hesap bağlantısı yok).

## Araçlar
- `python3 -B "${CLAUDE_SKILL_DIR}/scripts/eval_playlist.py"` — kural testleri.
- `python3 -B "${CLAUDE_SKILL_DIR}/scripts/order.py" parcalar.json` — tempo/enerji/nota yakınlığına göre sıra önerir. Deney aracıdır, uygulamada henüz yok.

## Kurallar
Kullanıcının mevcut listelerini otomatik yeniden sıralama; öneriyi isteğe bağlı sun.
