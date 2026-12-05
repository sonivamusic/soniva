#!/usr/bin/env python3
"""Depodaki izlenen ve yeni dosyalarda gizli bilgi taraması. --history ile tüm git geçmişi."""
import re, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[4]
PAT = {"özel anahtar": r"-----BEGIN [A-Z ]*PRIVATE KEY-----", "service account": r'"type"\s*:\s*"service_account"',
       "GitHub belirteci": r"\b(ghp|gho|ghs|github_pat)_[A-Za-z0-9_]{30,}", "AWS anahtarı": r"\bAKIA[0-9A-Z]{16}\b",
       "Anthropic/OpenAI anahtarı": r"\bsk-(ant-)?[A-Za-z0-9_-]{32,}", "Google API anahtarı": r"\bAIza[0-9A-Za-z_-]{35}",
       "istemci sırrı": r"client_secret[\"']?\s*[:=]\s*[\"'][^\"']{8,}"}
# tarayıcıda zorunlu olarak görünen anahtarlar: Firebase web kimliği ve siteye + YouTube Data API'ye kısıtlı arama anahtarı
ACIK = ("firebase-config.js", "youtube-config.js")
def git(*a): return subprocess.run(["git", "-C", str(ROOT), *a], capture_output=True, text=True, errors="ignore").stdout
def scan(name, text):
    out = []
    for label, rx in PAT.items():
        # Firebase web apiKey herkese açık bir tanımlayıcıdır; yalnız firebase-config.js içinde kabul edilir.
        if label == "Google API anahtarı" and name in ACIK: continue
        if re.search(rx, text): out.append(f"{name}: {label}")
    return out
found = []
for f in git("ls-files", "-co", "--exclude-standard").splitlines():
    p = ROOT / f
    if p.is_file(): found += scan(f, p.read_text(errors="ignore"))
    if re.search(r"(^|/)(\.env|.*serviceaccount.*\.json|.*\.pem)$", f, re.I): found.append(f"{f}: hassas dosya adı")
if "--history" in sys.argv:
    # aynı kural geçmişte de dosyaya göre uygulanır: istisna yalnız firebase-config.js için
    found += scan("git geçmişi", git("log", "-p", "--all", "--", ".", *[f":(exclude){f}" for f in ACIK]))
    eski = [x for f in ACIK for x in scan(f, git("log", "-p", "--all", "--", f))]
    found += ["git geçmişi / " + x for x in eski]
for x in found: print("KALDI", x)
print("== gizli bilgi taraması:", "TEMİZ" if not found else f"{len(found)} bulgu"); sys.exit(1 if found else 0)
