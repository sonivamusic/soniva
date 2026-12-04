# SONİVA Skills raporu (4 Aralık 2026)

Uygulama dosyalarında (index.html, hesap.js, sw.js, manifest.json, firestore.rules) değişiklik yapılmadı; yeni özellik eklenmedi.

## 1. İncelenen mevcut beceriler
- Bu bulut çalışma ortamında ada göre tekilleştirilmiş 45 hazır beceri klasörü (genel, örnek, hesap ve kullanıcı konumları). Çoğu belge, ofis ve günlük iş becerisi.
- claude.ai hesabında etkin eklenti yok, bağlayıcı (MCP connector) yok. Claude Code'da yalnız 3 yerleşik eklenti var. Projede `.claude/skills` yoktu.
- Kullanıcının kendi bilgisayarındaki kurulumlar incelenemedi (bağlı değil).

## 2. SONİVA için kullanılabilir bulunan mevcutlar (tekrar kurulmadı)
| Beceri | Kullanım |
|---|---|
| frontend-design | Arayüz tasarım rehberi |
| skill-creator | Beceri yazma ve geliştirme |
| dataviz | İleride istatistik grafikleri |

Müzik/ses analizi, güvenlik ve PWA için hazır beceri bu ortamda yoktu.

## 3. Kurulanlar (proje düzeyi, `.claude/skills/`)
| | webapp-testing | firebase-security-rules-auditor |
|---|---|---|
| Kaynak | github.com/anthropics/skills @ c82f95b | github.com/firebase/agent-skills @ 2651897 |
| İşlev | Playwright ile web uygulaması testi | Firestore kurallarını kontrol listesiyle denetleme |
| Katkı | Serbest tarayıcı testi | Hesap özelliği açılmadan kural denetimi |
| Ücret | Ücretsiz, Apache 2.0 | Ücretsiz, Apache 2.0 |
| Bağımlılık | Python Playwright | Yok |
| Güvenilirlik | Anthropic'in resmi deposu | Google'ın Firebase deposu |
| İnceleme | SKILL.md ve with_server.py okundu; verilen komutu kabukta çalıştırır | Yalnız metin |
| Yöntem | Klasör kopyası + LICENSE + SOURCE.md | Aynı |

## 4. Oluşturulan özel beceriler
| Beceri | Çalışan araç |
|---|---|
| soniva-music-analysis | eval_analysis.py (bilinen sentetik seslerle ölçüm, taban çizgisi) |
| soniva-similarity-engine | eval_similarity.py |
| soniva-recommendation-engine | eval_ranking.py, metrics.py (precision@k, nDCG) |
| soniva-playlist-intelligence | eval_playlist.py, order.py (geçiş sırası deneyi; uygulamaya bağlı değil) |
| soniva-api-integrator | check_api.py |
| soniva-pwa-specialist | check_pwa.py |
| soniva-quality-guardian | run_all.py, smoke.py, check_syntax.py, harness.py |
| soniva-security-guardian | scan_secrets.py, check_security.py |

Hepsi ücretsiz; bağımlılık: Python 3, Playwright + Chromium, node, git. Uygulamaya paket eklenmedi. Güvenilirlik: bu oturumda yazıldı, bağımsız biri incelemedi.

## 5. Atlananlar ve nedenleri
| Aday | Neden |
|---|---|
| security-guidance eklentisi (Anthropic) | Her düzenleme/commit'te çalışan kancalar ve ek model çağrıları (kullanım maliyeti), başlangıçta paket kurma adımı |
| Claude Security eklentisi | Geniş yetkili çok ajanlı tarama; bu boyuttaki proje için pahalı. İstenirse ayrıca değerlendirilebilir |
| bbeierle12/Skill-MCP-Claude audio-analysis | Tone.js bağımlılığı, görselleştirme odaklı; SONİVA'nın analizine uymuyor |
| firestore-rules-creation, firebase-firestore, firebase-auth-basics | Kurallar zaten yazılı; Firebase CLI (npx) akışları, proje henüz kurulmadı |
| frontend-design eklentisi | Aynısı zaten var |
| AudioPod, Kobiton, 42Crunch | Uzak/üçüncü taraf hizmete bağlı |
| Diğer topluluk güvenlik eklentileri | Kaynakları incelenmedi; ihtiyaç kendi denetimlerimizle karşılandı |

Claude Code eklentisi veya MCP sunucusu kurulmadı.

## 6. Kurulum doğrulaması
- 10 becerinin SKILL.md başlığı YAML olarak ayrıştırıldı, ad = klasör adı, başvuru dosyaları mevcut.
- Claude Code 2.1.337, boş bir HOME ve sahte API adresiyle proje klasöründe başlatıldı; açılış listesinde 10 becerinin tamamı göründü. Model çağrısı yapılmadı; becerilerin bir istekte kendiliğinden seçilmesi denenmedi.
- İlk denemede bazı açıklamalar geçersiz YAML idi; tırnaklanıp yeniden doğrulandı.

## 7. Test sonuçları
`run_all.py`: 12/12 denetim geçti (sözdizimi 11, güvenlik 12, regresyon 29, müzik analizi 7, benzerlik 6, öneri 7, playlist 5, API 5, PWA 5; ayrıca gizli bilgi taraması ve 2 öz-sınama).
İlk koşuda öneri testi test hatasından kaldı (gizli düğmeye tıklıyordu); test düzeltildi.
Kasıtlı bozulan geçici kopyada güvenlik, gizli bilgi, API sınırı ve ağırlık denetimleri beklendiği gibi KALDI.
360 px ve 1280 px'te yatay taşma ve sayfa hatası yok.

## 8. Bulgular (düzeltilmedi, bu aşama yalnız altyapı)
1. Sentetik 140 BPM, 70 olarak ölçülüyor. Taban çizgisi bu davranışı da kayıtlı tutar; "doğru" demek değildir.
2. Firestore kuralları 4/5: boyut/tür sınırı yok, kullanıcı adı biriktirme mümkün görünüyor (references/threats.md). Emülatörde denenmedi.

## 9. Doğrulanmayanlar / eksikler
- Gerçek Deezer API ve önizleme CORS davranışı (ortam izin vermiyor, testler taklit).
- Gerçek telefon, iPhone Safari, çevrimdışı açılış, sesli arama.
- Gerçek Firebase, Google girişi, kural emülatörü; hesap eşitlemesi bu test paketinde yok.
- Gerçek müzikte öneri isabeti (etiketli veri yok).
- Ton tespiti, parmak izi, ortak filtreleme, push bildirimi uygulamada yok.
- Erişilebilirlik ve performans için otomatik denetim yok.

## 10. Kullanım, yedek, geri alma
- Tüm testler: `python3 -B .claude/skills/soniva-quality-guardian/scripts/run_all.py`
- Bu çalışmadan önceki sürüm: commit `bff09f8`.
- Becerileri geri almak: bu çalışmanın commit'lerini `git revert` ile geri al. Uygulama dosyaları değişmediği için canlı site etkilenmez.
