# İsabet ölçümü
Otomatik testler yalnız matematiksel tutarlılığı doğrular. Gerçek isabet için:
1. Canlı sitede 10–20 farklı tarzda şarkı seç, "Benzer"e bas.
2. İlk 10 sonucu 0 (alakasız) / 1 (benzer) / 2 (çok benzer) olarak etiketle.
3. `[{"query":"...","relevance":[2,0,1]}]` biçiminde kaydet.
4. `python3 -B .claude/skills/soniva-recommendation-engine/scripts/metrics.py etiket.json 10`
Ağırlık değişikliğini ancak aynı etiketli kümede nDCG artıyorsa kabul et. 4 Aralık 2026 itibarıyla etiketli veri yok.
