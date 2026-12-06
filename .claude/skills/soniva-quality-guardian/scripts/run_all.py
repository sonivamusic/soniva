#!/usr/bin/env python3
"""Tüm SONİVA denetimlerini çalıştırır. Herhangi biri kalırsa çıkış kodu 1."""
import subprocess, sys
from pathlib import Path
S = Path(__file__).resolve().parents[2]
JOBS = ["quality-guardian/scripts/check_syntax.py", "security-guardian/scripts/scan_secrets.py --history",
        "security-guardian/scripts/check_security.py", "quality-guardian/scripts/smoke.py",
        "music-analysis/scripts/eval_analysis.py", "similarity-engine/scripts/eval_similarity.py",
        "recommendation-engine/scripts/eval_ranking.py", "recommendation-engine/scripts/metrics.py --selftest",
        "playlist-intelligence/scripts/eval_playlist.py", "playlist-intelligence/scripts/eval_export.py", "quality-guardian/scripts/eval_games.py", "quality-guardian/scripts/eval_lists.py", "quality-guardian/scripts/eval_profile.py", "quality-guardian/scripts/eval_platform.py", "quality-guardian/scripts/eval_lyrics.py", "quality-guardian/scripts/eval_fun.py", "quality-guardian/scripts/eval_gate.py", "quality-guardian/scripts/eval_full.py", "quality-guardian/scripts/eval_yeni.py", "quality-guardian/scripts/eval_yeni_hesap.py", "quality-guardian/scripts/eval_yeni_benzer.py", "quality-guardian/scripts/eval_yeni_oyun.py", "quality-guardian/scripts/eval_yeni_ek.py", "quality-guardian/scripts/eval_yeni_liste.py", "quality-guardian/scripts/eval_yeni_kisisel.py", "quality-guardian/scripts/eval_yeni_kesif.py", "quality-guardian/scripts/eval_yeni_dil.py", "quality-guardian/scripts/eval_yeni_son.py", "quality-guardian/scripts/eval_yeni_oneri.py", "quality-guardian/scripts/eval_yeni_arkadas.py", "quality-guardian/scripts/eval_yeni_adsec.py", "quality-guardian/scripts/eval_yeni_spotify.py",
        "playlist-intelligence/scripts/order.py --selftest",
        "api-integrator/scripts/check_api.py", "pwa-specialist/scripts/check_pwa.py"]
bad = []
for j in JOBS:
    path, *args = j.split()
    print(f"\n### {j}", flush=True)
    try: ok = subprocess.run([sys.executable, "-B", str(S / ("soniva-" + path)), *args], timeout=300).returncode == 0
    except subprocess.TimeoutExpired: ok = False; print("KALDI zaman aşımı")
    if not ok: bad.append(j)
print(f"\n=== SONUÇ: {len(JOBS)-len(bad)}/{len(JOBS)} denetim geçti" + (f" | KALAN: {bad}" if bad else ""))
sys.exit(1 if bad else 0)
