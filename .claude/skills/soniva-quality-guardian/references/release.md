# Yayınlama
GitHub Pages `main` / root: push = canlı. Önce `run_all.py` geçmeli, `git diff origin/main --stat` gözden geçirilmeli.
Push sonrası: `git ls-remote origin refs/heads/main` yerel HEAD ile aynı mı; birkaç dakika sonra canlı siteyi aç.

# Geri alma
- Son commit hatalı: `git revert HEAD && git push` (geçmişi silmez; force push kullanma).
- Birkaç commit: `git revert --no-commit <iyi>..HEAD && git commit`.
- Belirli dosya: `git checkout <iyi> -- index.html`, sonra commit.
Kullanıcı verisi tarayıcıda durduğu için kod geri almak veriyi silmez; yine de `localStorage` biçimini değiştiren sürümü geri alırken eski kodun yeni veriyi okuyabildiğini kontrol et.
