#!/usr/bin/env python3
"""İnsan etiketli öneri listelerinde precision@k ve nDCG@k.
Girdi JSON: [{"query":"...","relevance":[2,0,1,...]}]  (uygulamanın sırasıyla; 0 alakasız, 1 benzer, 2 çok benzer)"""
import json, math, sys
def dcg(r): return sum((2**x - 1) / math.log2(i + 2) for i, x in enumerate(r))
def score(rel, k):
    top = rel[:k]; ideal = dcg(sorted(rel, reverse=True)[:k])
    return sum(x > 0 for x in top) / max(len(top), 1), (dcg(top) / ideal if ideal else 0.0)
if __name__ == "__main__":
    if sys.argv[1:] == ["--selftest"]:
        assert score([2, 1, 0], 3)[1] == 1.0 and score([0, 0], 2) == (0.0, 0.0) and score([0, 2], 2)[1] < 1
        print("GEÇTİ metrics selftest"); sys.exit(0)
    if not sys.argv[1:]: sys.exit(__doc__)
    data = json.load(open(sys.argv[1], encoding="utf-8")); k = int(sys.argv[2]) if len(sys.argv) > 2 else 10
    res = [score(q["relevance"], k) for q in data]
    if not res: sys.exit("Etiketli sorgu yok.")
    for q, (pr, nd) in zip(data, res): print(f'{q["query"]}: P@{k}={pr:.2f} nDCG@{k}={nd:.2f}')
    print(f"ORTALAMA ({len(res)} sorgu): P@{k}={sum(x for x,_ in res)/len(res):.2f} nDCG@{k}={sum(y for _,y in res)/len(res):.2f}")
