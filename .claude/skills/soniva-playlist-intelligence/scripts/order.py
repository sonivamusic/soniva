#!/usr/bin/env python3
"""Playlist geçiş sırası önerisi (çevrimdışı deney aracı; uygulamayı değiştirmez).
Girdi JSON: [{"id":1,"bpm":120,"db":-14,"kroma":[12 sayı]}]  Çıktı: önerilen sıra ve geçiş maliyetleri."""
import json, math, sys
def cos(a, b):
    n = math.sqrt(sum(x*x for x in a) * sum(y*y for y in b))
    return sum(x*y for x, y in zip(a, b)) / n if n else 0.0
def cost(a, b):
    bpm = min(abs(a["bpm"] - b["bpm"]*k) for k in (0.5, 1, 2))
    return 0.5*min(bpm/30, 1) + 0.3*min(abs(a["db"] - b["db"])/12, 1) + 0.2*(1 - cos(a["kroma"], b["kroma"]))/2
def total(l): return sum(cost(a, b) for a, b in zip(l, l[1:]))
def order(tracks):
    if len(tracks) < 3: return list(tracks)
    best = None
    for start in range(len(tracks)):
        rest = list(tracks); path = [rest.pop(start)]
        while rest:
            j = min(range(len(rest)), key=lambda i: cost(path[-1], rest[i])); path.append(rest.pop(j))
        if best is None or total(path) < total(best): best = path
    return best
if __name__ == "__main__":
    if sys.argv[1:] == ["--selftest"]:
        t = [{"id": i, "bpm": b, "db": -14, "kroma": [1]+[0]*11} for i, b in enumerate([90, 150, 95, 145, 100])]
        o = order(t); assert sorted(x["id"] for x in o) == list(range(5)) and total(o) < total(t)
        print(f"GEÇTİ order selftest (maliyet {total(t):.2f} -> {total(o):.2f})"); sys.exit(0)
    if not sys.argv[1:]: sys.exit(__doc__)
    t = json.load(open(sys.argv[1], encoding="utf-8")); o = order(t)
    print(json.dumps({"sira": [x["id"] for x in o], "onceki_maliyet": round(total(t), 3), "yeni_maliyet": round(total(o), 3)}, ensure_ascii=False))
