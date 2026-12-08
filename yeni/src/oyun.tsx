// Oyunlar: tür seçimi, modlar, puan ve seri, süreli, günlük meydan okuma, iki kişilik yarış, linkle arkadaş yarışı.
import { useEffect, useRef, useState } from "react";
import { Sarki, al, api, bildir, gonderAc, haftaAdi, oku, olayEkle, useDurum, yerelDegisti } from "./veri";
import { Ses, sozGetir } from "./oynatici";
import { HaftaSiralamasi } from "./hesap";
import { Bos, Pencere, Resim, Satirlar, git } from "./bilesen";
import { ses } from "./calar";
import { karistir } from "./benzer";
const TUR: [string, string, string, string][] = [["pop", "Popüler", "", "🔥"], ["mix", "Tümü karışık", "", "🎲"], ["tpop", "Türkçe pop", "türkçe pop", "🇹🇷"], ["trap", "Türkçe rap", "türkçe rap", "🎤"], ["arabesk", "Arabesk", "arabesk", "🌙"], ["hiphop", "Hip-Hop", "hip hop hits", "🧢"], ["rb", "R&B", "r&b hits", "💜"], ["rock", "Rock", "rock classics", "🎸"], ["metal", "Metal", "metal classics", "🤘"], ["indie", "Indie", "indie hits", "🌿"], ["dans", "Dans", "dance hits", "🪩"], ["elektro", "Elektronik", "electronic", "🎛️"], ["latin", "Latin", "latin hits", "💃"], ["kpop", "K-pop", "k-pop hits", "🌸"], ["caz", "Caz", "jazz classics", "🎷"], ["80", "80'ler", "80s hits", "📼"], ["90", "90'lar", "90s hits", "💿"], ["2000", "2000'ler", "2000s hits", "📀"], ["fav", "Favorilerim", "", "❤️"], ["slow", "Türkçe slow", "türkçe slow", "😢"], ["turku", "Türkü", "türkü", "🪕"], ["anadolu", "Anadolu rock", "anadolu rock", "🎸"], ["punk", "Punk", "punk rock", "🧷"], ["country", "Country", "country hits", "🤠"], ["blues", "Blues", "blues classics", "🎺"], ["reggae", "Reggae", "reggae classics", "🌴"], ["reggaeton", "Reggaeton", "reggaeton hits", "🔥"], ["soul", "Soul ve funk", "soul funk classics", "🕺"], ["lofi", "Lo-fi", "lofi chill", "☕"], ["klasik", "Klasik", "classical music", "🎻"], ["akustik", "Akustik", "acoustic hits", "🌅"], ["film", "Film müziği", "movie soundtrack", "🎬"], ["spor", "Spor", "workout hits", "💪"], ["70", "70'ler", "70s hits", "🕺"], ["trock", "Türkçe rock", "türkçe rock", "🤟"], ["sanat", "Türk sanat müziği", "türk sanat müziği", "🎻"], ["fantezi", "Fantezi", "fantezi müzik", "🌹"], ["halay", "Halay ve oyun havası", "halay oyun havası", "💃"], ["dugun", "Düğün şarkıları", "düğün şarkıları", "💍"], ["takustik", "Türkçe akustik", "türkçe akustik", "🎶"], ["trnb", "Türkçe R&B", "türkçe r&b", "🌃"], ["tremix", "Türkçe remix", "türkçe remix", "🎧"], ["t90", "Türkçe 90'lar", "90lar türkçe pop", "📻"], ["t2000", "Türkçe 2000'ler", "2000ler türkçe pop", "📱"], ["nostalji", "Nostalji", "nostalji türkçe şarkılar", "🕰️"], ["dizi", "Dizi müzikleri", "dizi müzikleri", "📺"]];
const TUR_GRUP: [string, string[]][] = [["Öne çıkanlar", ["pop", "mix", "fav"]], ["Türkçe", ["tpop", "trap", "arabesk", "slow", "turku", "anadolu", "trock", "trnb", "takustik", "tremix"]], ["Türk müziği ve nostalji", ["sanat", "fantezi", "halay", "dugun", "t90", "t2000", "nostalji", "dizi"]], ["Dünya", ["hiphop", "rb", "rock", "metal", "indie", "punk", "country", "blues", "reggae", "reggaeton", "latin", "kpop", "soul"]], ["Dans ve elektronik", ["dans", "elektro", "lofi", "spor"]], ["Sakin ve klasik", ["caz", "klasik", "akustik", "film"]], ["Dönemler", ["70", "80", "90", "2000"]]];
const MOD: [string, string][] = [["klasik", "Şarkıyı tahmin et"], ["sanatci", "Sanatçıyı tahmin et"], ["kisa", "İlk saniyeler"], ["kapak", "Kapaktan tahmin"], ["can", "Üç can"], ["soz", "Sözden tahmin"], ["maske", "Eksik harfler"], ["album", "Albümünü bil"], ["uzun", "En uzun şarkı"], ["sarkisi", "Sanatçının şarkısı"]];
const ZOR: [string, string, string][] = [["kolay", "Kolay", "0,5× puan"], ["orta", "Orta", "1× puan"], ["zor", "Zor", "2× puan"]];
const SIK: Record<string, number> = { kolay: 3, orta: 3, zor: 3 }, CARPAN: Record<string, number> = { kolay: 0.5, orta: 1, zor: 2 };
const ACIKLAMA: Record<string, [string, string]> = { klasik: ["🎵", "Çalan şarkıyı dört seçenekten bul"], sanatci: ["🎤", "Şarkıyı kimin söylediğini bul"], kisa: ["⏱️", "2 saniyeden başla, az dinleyip bil"], kapak: ["🖼️", "Bulanık kapaktan albümü tahmin et"], can: ["❤️", "3 yanlışa kadar hakkın var"], soz: ["📝", "Şarkı sözünden şarkıyı tahmin et"], maske: ["🔤", "Sesli harfleri silinmiş şarkı adını çöz"], album: ["💿", "Şarkının hangi albümde olduğunu bil"], uzun: ["⏳", "Dört şarkıdan süresi en uzun olanı seç"], sarkisi: ["🎙️", "Verilen sanatçının şarkısını bul"] };
const maskele = (t: string) => t.replace(/[aeıioöuüAEIİOÖUÜ]/g, "_");
const rekor = (a: string) => Number(oku("rekor_" + a)) || 0;
const yazK = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const SURELER = [30, 60, 90, 120, 180];
const anahtar = (m: string, s: boolean, z = "orta", sure = 60) => (s ? (m == "klasik" ? "sureli" : m + "_sureli") + (sure != 60 ? "_" + sure : "") : m) + (z == "kolay" || z == "zor" ? "_" + z : "");
// haftalık toplam puan (arkadaş sıralaması için; yalnızca kişi açarsa buluta gider)
function haftaEkle(p: number) { try { const w = haftaAdi(), e = oku("y_hafta"); localStorage.setItem("y_hafta", JSON.stringify({ w, p: (e?.w === w ? Number(e.p) || 0 : 0) + p, d: e?.w === w ? Number(e.d) || 0 : 0 })); yerelDegisti.f(); } catch {} }
// Havuz: türe uyan birkaç farklı playlist'ten rastgele seçilir; her oyunda farklı şarkılar gelsin diye büyük tutulur
// birden çok tür seçilebilir ("pop,rock"): her türden birkaç liste çekilip karıştırılır
async function sarkilar(turler: string): Promise<Sarki[]> {
  const t = turler.split(",").filter(x => TUR.some(y => y[0] === x)).slice(0, 5); if (!t.length) t.push("pop");
  if (t.length === 1) return turSarkilar(t[0], 4);
  const r = await Promise.allSettled(t.map(x => turSarkilar(x, 2)));
  if (r.every(x => x.status == "rejected")) throw Error();
  return [...new Map(r.flatMap(x => (x.status == "fulfilled" ? x.value : [])).map(x => [x.id, x])).values()];
}
async function turSarkilar(tur: string, adet: number): Promise<Sarki[]> {
  if (tur == "mix") { const k = TUR.filter(t => t[2]); tur = k[Math.floor(Math.random() * k.length)][0]; }
  if (tur == "fav") return al().fav.sarki;
  const sorgu = tur == "pop" ? ["pop hits", "top hits", "global hits", "party hits"][Math.floor(Math.random() * 4)] : TUR.find(t => t[0] == tur)![2];
  // Playlist adı türle gerçekten eşleşenler seçilir (başka konulu listeler karışmasın); eşleşen yoksa tüm sonuçlar
  type Pl = { id: number; title?: string; nb_tracks?: number };
  const norm = (x: string) => x.toLocaleLowerCase("tr").replace(/[’']/g, "").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ç/g, "c").replace(/ö/g, "o").replace(/ü/g, "u");
  const kelime = norm(sorgu).split(/\s+/).filter(w => w.length > 1 && !["hits", "classics", "music", "muzigi", "sarkilar", "sarkilari"].includes(w));
  const tum = ((await api("search/playlist?limit=40&q=" + encodeURIComponent(sorgu))).data as Pl[]).filter(x => x && x.id && (x.nb_tracks ?? 30) >= 15);
  const uyan = kelime.length ? tum.filter(x => kelime.every(w => norm(x.title || "").includes(w))) : tum;
  const havuzPl = uyan.length >= 2 ? uyan : tum.filter(x => kelime.some(w => norm(x.title || "").includes(w))).length >= 2 ? tum.filter(x => kelime.some(w => norm(x.title || "").includes(w))) : tum;
  const pl = karistir<Pl>(havuzPl.slice(0, 15)).slice(0, adet);
  const r = await Promise.allSettled([...(tur == "pop" ? [api("chart/0/tracks?limit=100")] : []), ...pl.map(x => api("playlist/" + x.id + "/tracks?limit=100"))]);
  const l = r.flatMap(x => (x.status == "fulfilled" ? (x.value.data as Sarki[]) : []));
  if (!l.length && r.every(x => x.status == "rejected")) throw Error();
  return [...new Map(l.map(t => [t.id, t])).values()];
}
// son oynanan şarkılar hatırlanır; yeni oyunda önce görülmemişler sorulur
const GORULEN = "y_oynanan";
const gorulen = (): number[] => { try { const v = JSON.parse(localStorage.getItem(GORULEN) || "[]"); return Array.isArray(v) ? v.filter(Number.isSafeInteger) : []; } catch { return []; } };
const gorulduYaz = (id: number) => { try { const v = [...gorulen().filter(x => x !== id), id].slice(-600); localStorage.setItem(GORULEN, JSON.stringify(v)); } catch {} };
const karma = (t: string) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const kodla = (v: unknown) => btoa(JSON.stringify(v)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
// Joker: günde 3 hak (cihazda), her oyunda en çok 1 joker
const JOKER_GUNLUK = 3;
const jokerKalan = () => { const e = oku("y_joker"); return Math.max(0, JOKER_GUNLUK - (e && e.g === gunAdi() && Number.isFinite(e.n) ? Number(e.n) : 0)); };
const jokerYaz = () => { const e = oku("y_joker"), g = gunAdi(); yazK("y_joker", { g, n: (e && e.g === g && Number.isFinite(e.n) ? Number(e.n) : 0) + 1 }); yerelDegisti.f(); };
const gunAdi = (d = new Date()) => d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
export async function paylas(metin: string, url?: string) { try { if (navigator.share) await navigator.share({ title: "SONİVA", text: metin, url }); else { await navigator.clipboard.writeText(url || metin); bildir("Kopyalandı"); } } catch (e: any) { if (e?.name !== "AbortError") window.prompt("SONİVA", url || metin); } }
function useSes() {
  const a = useRef<HTMLAudioElement | null>(null), t = useRef<any>(0); const dur = () => { clearTimeout(t.current); a.current?.pause(); };
  // oyun sesi uygulamanın ses düzeyine bağlı (kısınca/açılınca anında uyar); normal bir şarkı çalınca oyun sesi durur
  useEffect(() => { ses.pause(); const uyar = () => { const x = a.current; if (x) { x.volume = ses.volume; x.muted = ses.muted; } }, dur2 = () => dur(); ses.addEventListener("volumechange", uyar); ses.addEventListener("play", dur2); return () => { ses.removeEventListener("volumechange", uyar); ses.removeEventListener("play", dur2); dur(); }; }, []);
  return { dur, async cal(p: Sarki, saniye?: number) { dur(); ses.pause(); const x = (a.current = new Audio()); x.volume = ses.volume; x.muted = ses.muted; try { let u = p.preview; try { u = (await api<Sarki>("track/" + p.id, true)).preview || u; } catch {} if (a.current !== x || !u) return; x.src = u; await x.play(); if (saniye) t.current = setTimeout(() => x.pause(), saniye * 1000); } catch (e: any) { if (e?.name !== "AbortError") bildir("Çalmak için Dinle düğmesine dokun"); } } };
}
type Ayar = { mod: string; sureli: boolean; sure?: number; zor?: string; tur: string; tip: "tek" | "ikili" | "gunluk" | "yaris"; liste?: Sarki[]; rakip?: number | null };
function Oyun({ a, cik, yeniden }: { a: Ayar; cik: () => void; yeniden: () => void }) {
  const o = useSes(); const [havuz, setH] = useState<Sarki[] | null>(null); const [hata, setHata] = useState("");
  const [q, setQ] = useState<{ d: Sarki; s: Sarki[]; soz?: string } | null>(null); const [secilen, setSec] = useState<Sarki | null>(null); const [adim, setAdim] = useState(0);
  const [st, setSt] = useState({ dogru: 0, soru: 0, puan: 0, seri: 0, enSeri: 0, can: 3, p: [0, 0] }); const [bitti, setBitti] = useState(false); const [kalan, setKalan] = useState(a.sure || 60); const [eledi, setEledi] = useState<number[]>([]); const [jk, setJk] = useState(false); const [hak, setHak] = useState(jokerKalan); const [ipucu, setIpucu] = useState(""); const [cift, setCift] = useState(false); const [ek, setEk] = useState(0); const [kazan, setKazan] = useState(0); const dd = useDurum();
  const deste = useRef<Sarki[]>([]), kacan = useRef<Sarki[]>([]), basla = useRef(0), eski = useRef(rekor(anahtar(a.mod, a.sureli, a.zor, a.sure))), zaman = useRef<any>(0);
  const gun = gunAdi(), sabit = a.tip === "gunluk" || a.tip === "yaris";
  const metin = (t: Sarki) => (a.mod === "sanatci" ? t.artist.name : a.mod === "sarkisi" ? t.title + (secilen ? " · " + t.artist.name : "") : a.mod === "album" ? String(t.album.title || "") : a.mod === "uzun" ? t.title + " · " + t.artist.name + (secilen && t.duration ? " (" + Math.floor(t.duration / 60) + ":" + String(t.duration % 60).padStart(2, "0") + ")" : "") : t.title + " · " + t.artist.name);
  useEffect(() => { let iptal = false; (async () => { let l = a.liste || (await sarkilar(a.tur)); if (a.mod === "kapak") l = l.filter(t => t.album.cover_medium || t.album.cover_small); else if (a.mod === "soz" || a.mod === "maske" || a.mod === "sarkisi") l = l.filter(t => t.title && t.artist?.name); else if (a.mod === "album") l = l.filter(t => t.album.title && t.preview); else if (a.mod === "uzun") l = [...new Map(l.filter(t => t.duration && t.duration > 0).map(t => [t.duration, t])).values()]; else l = l.filter(t => t.preview || a.tur.split(",").includes("fav")); if (a.tip !== "yaris") l = [...new Map(l.map(t => [metin(t), t])).values()]; if (a.tip === "gunluk") l = l.sort((x, y) => karma(gun + x.id) - karma(gun + y.id)); if (iptal) return; if (l.length < (a.tip === "gunluk" ? 5 : 4) || (a.mod === "sarkisi" && new Set(l.map(t => t.artist.id)).size < 4)) setHata(a.tur.split(",").includes("fav") ? "Favorilerinde en az 4 farklı şarkı olmalı." : "Sonuç bulunamadı."); else setH(l); })().catch(() => !iptal && setHata("Şarkılar yüklenemedi.")); return () => { iptal = true; clearTimeout(zaman.current); }; }, []);
  const toplam = !havuz ? 0 : a.tip === "gunluk" ? 5 : a.tip === "yaris" ? havuz.length : a.tip === "ikili" ? Math.min(10, havuz.length - (havuz.length % 2)) : a.sureli || a.mod === "can" ? Infinity : Math.min(10, havuz.length);
  // Sözden tahmin: sözü olan bir şarkı bulunana kadar sıradakileri dener
  const sozSor = async (d: Sarki, s: Sarki[], deneme: number) => {
    let soz = "";
    try { const v = await sozGetir(d); const t = (v?.metin || "").split("\n").map(x => x.trim()).filter(x => x.length > 8 && !x.startsWith("[") && !x.toLocaleLowerCase("tr").includes(d.title.toLocaleLowerCase("tr").replace(/\s*[([].*/, ""))); if (t.length >= 4) { const i = Math.floor(Math.random() * (t.length - 1)); soz = t[i] + "\n" + t[i + 1]; } } catch {}
    if (soz) { setQ({ d, s, soz }); basla.current = Date.now(); return; }
    if (deneme >= 8 || !deste.current.length) { setHata("Sözler alınamadı."); return; }
    const n = deste.current.pop()!; gorulduYaz(n.id); sozSor(n, karistir([n, ...karistir(havuz!.filter(t => t !== n)).slice(0, a.tip === "tek" ? SIK[a.zor || "orta"] : 3)]), deneme + 1);
  };
  const sor = (n: number) => {
    if (!havuz) return; let d: Sarki, s: Sarki[]; const tohum = a.tip === "gunluk" ? gun : havuz.map(t => t.id).join(".");
    if (sabit) { d = havuz[n]; s = [d, ...havuz.filter(t => t !== d).sort((x, y) => karma(tohum + n + x.id) - karma(tohum + n + y.id)).slice(0, 3)].sort((x, y) => karma("s" + n + x.id) - karma("s" + n + y.id)); }
    else { if (!deste.current.length) { const g = new Set(gorulen()); deste.current = [...karistir(havuz.filter(t => g.has(t.id))), ...karistir(havuz.filter(t => !g.has(t.id)))]; } d = deste.current.pop()!; gorulduYaz(d.id); s = karistir([d, ...karistir(havuz.filter(t => t !== d)).slice(0, a.tip === "tek" ? SIK[a.zor || "orta"] : 3)]); }
    if (a.mod === "sarkisi" && !sabit) { const gor = new Set([d.artist.id]); const dig = karistir(havuz).filter(t => !gor.has(t.artist.id) && (gor.add(t.artist.id), true)).slice(0, 3); if (dig.length < 3) return sor(n); s = karistir([d, ...dig]); }
    if (a.mod === "uzun" && !sabit) { const dort = karistir(havuz).slice(0, 4); d = dort.reduce((m, t) => ((t.duration || 0) > (m.duration || 0) ? t : m)); setQ({ d, s: dort }); setSec(null); setAdim(0); basla.current = Date.now(); return; }
    if (a.mod === "soz" && !sabit) { setSec(null); setAdim(0); sozSor(d, s, 0); return; }
    setQ({ d, s }); setSec(null); setAdim(0); basla.current = Date.now(); if (["klasik", "sanatci", "kisa", "can", "album"].includes(a.mod)) o.cal(d, a.mod === "kisa" ? 2 : undefined);
  };
  useEffect(() => { if (havuz) sor(0); }, [havuz]);
  useEffect(() => { if (!a.sureli || !havuz || bitti) return; const son = Date.now() + kalan * 1000; const i = setInterval(() => { const s = Math.max(0, Math.ceil((son - Date.now()) / 1000)); setKalan(s); if (!s) { o.dur(); setBitti(true); } }, 250); return () => clearInterval(i); }, [havuz, bitti, ek]);
  const sonraki = (s = st) => { if (s.soru >= toplam || s.can <= 0) { o.dur(); setBitti(true); } else sor(s.soru); };
  const sec = (t: Sarki) => {
    if (secilen || bitti || !q) return; o.dur(); setSec(t); const ok = t === q.d, y = { ...st, soru: st.soru + 1, p: st.p.slice() };
    setKazan(0);
    if (ok) { y.dogru++; y.seri++; y.enSeri = Math.max(y.enSeri, y.seri); const taban = a.mod === "kisa" ? [80, 55, 35][adim] : 50; y.puan += Math.round((taban + Math.max(0, 25 - Math.floor((Date.now() - basla.current) / 400)) + 5 * Math.min(y.seri - 1, 10)) * (a.tip === "tek" ? CARPAN[a.zor || "orta"] : 1)); if (eledi.length) y.puan -= Math.min(20, Math.max(0, y.puan - st.puan - 5)); if (cift) y.puan += y.puan - st.puan; if (a.tip === "ikili") y.p[st.soru % 2]++; setKazan(y.puan - st.puan); }
    else { y.seri = 0; kacan.current.push(q.d); if (a.mod === "can") y.can--; }
    setSt(y); if ((a.tip === "tek" || a.tip === "gunluk") && y.puan > st.puan) haftaEkle(y.puan - st.puan);
    if (a.tip === "tek") { const k = anahtar(a.mod, a.sureli, a.zor, a.sure); if (y.dogru > rekor(k)) yazK("rekor_" + k, y.dogru); if (y.puan > rekor("puan")) yazK("rekor_puan", y.puan); }
    if (a.tip === "gunluk") { const e = oku("gunluk") || {}, dun = new Date(); dun.setDate(dun.getDate() - 1); const seri = e.gun === gun ? e.seri : e.gun === gunAdi(dun) ? e.seri + 1 : 1; yazK("gunluk", { gun, skor: y.dogru, seri }); }
    if (a.sureli && y.can > 0) zaman.current = setTimeout(() => sonraki(y), 700);
  };
  useEffect(() => { if (bitti && a.tip === "tek" && st.puan > 0) olayEkle({ tip: "oyun", ad: String((MOD.find(m => m[0] === a.mod) || [])[1] || ""), p: st.puan }); }, [bitti]);
  useEffect(() => { setEledi([]); setIpucu(""); setCift(false); }, [q]);
  // klavye: 1-4 cevap, Enter/→ sonraki soru
  useEffect(() => {
    const f = (e: KeyboardEvent) => { const t = e.target as HTMLElement; if (/INPUT|TEXTAREA|SELECT/.test(t?.tagName || "") || e.ctrlKey || e.metaKey || e.altKey || bitti || !q) return;
      const n = Number(e.key); if (n >= 1 && n <= q.s.length && !secilen && !eledi.includes(q.s[n - 1].id)) { e.preventDefault(); sec(q.s[n - 1]); }
      else if (secilen && !a.sureli && (e.key === "Enter" || e.key === "ArrowRight") && t?.tagName !== "BUTTON") { e.preventDefault(); sonraki(); } };
    addEventListener("keydown", f); return () => removeEventListener("keydown", f);
  });
  const kullan = (f: () => void) => { if (jk || hak <= 0 || secilen) return; jokerYaz(); setHak(jokerKalan()); setJk(true); f(); };
  const geri = <button className="dugme ikincil" onClick={() => { o.dur(); cik(); }}>Oyun menüsü</button>;
  if (hata) return <Bos baslik={hata}>{geri}</Bos>; if (!havuz || !q) return <p role="status">Yükleniyor…</p>;
  const url = a.tip === "yaris" ? location.origin + location.pathname + "#yaris=" + kodla({ i: havuz.map(t => t.id), s: st.dogru }) : "";
  if (bitti) return <div className="oyun"><h2>{a.sureli && !kalan ? "Süre doldu!" : "Oyun bitti!"}</h2>
    {a.tip === "ikili" ? <><b className="skor">{st.p[0]} – {st.p[1]}</b><p>{st.p[0] === st.p[1] ? "Berabere!" : "Kazanan: " + (st.p[0] > st.p[1] ? 1 : 2) + ". oyuncu"}</p></> : <b className="skor">{st.dogru} / {st.soru}</b>}
    {a.tip === "tek" && <><div className="sonucizgara"><div><b>%{st.soru ? Math.round((st.dogru / st.soru) * 100) : 0}</b><small>Doğruluk</small></div><div><b>{st.puan}</b><small>Puan</small></div><div><b>{st.enSeri}</b><small>En uzun seri</small></div></div><p>Puan: {st.puan} · En uzun seri: {st.enSeri}</p><small>En yüksek skor: {rekor(anahtar(a.mod, a.sureli, a.zor, a.sure))}</small>{st.dogru > eski.current && <b>Yeni rekor!</b>}</>}
    {a.tip === "yaris" && (a.rakip == null ? <p>Şimdi linki arkadaşına gönder; o da aynı soruları çözsün.</p> : <><p>Arkadaşının skoru: {a.rakip}/{havuz.length}</p><b>{st.dogru > a.rakip ? "Sen kazandın!" : st.dogru < a.rakip ? "Arkadaşın kazandı." : "Berabere!"}</b></>)}
    <div className="dugmeler">{a.tip === "yaris" ? <><button className="dugme" onClick={() => gonderAc.f("liste", "Yarış", havuz.slice(0, 8), st.dogru)}>{a.rakip == null ? "Arkadaşa gönder" : "Rövanş gönder"}</button><button className="dugme ikincil" onClick={() => paylas("SONİVA yarışı", url)}>Yarış linkini gönder</button></> : a.tip !== "gunluk" && <button className="dugme" onClick={yeniden}>Tekrar oyna</button>}{a.tip !== "ikili" && <button className="dugme ikincil" onClick={() => paylas(`SONİVA oyun: ${st.dogru}/${st.soru}` + (a.tip === "tek" ? ` · ${st.puan} puan` : "") + " " + location.origin + location.pathname)}>Skoru paylaş</button>}{geri}</div>
    {!!kacan.current.length && a.tip === "tek" && <div className="kacan"><h2>Kaçırdığın şarkılar</h2><Satirlar l={kacan.current.slice(0, 10)} /></div>}</div>;
  const SURE = [2, 5, 10];
  const yuzde = toplam !== Infinity ? Math.round((Math.min(st.soru, toplam) / toplam) * 100) : 0;
  return <div className="oyun oyunyeni">{a.sureli && <><b className="skor">{kalan} sn</b><div className="sure2" aria-hidden="true"><i style={{ width: Math.min(100, (kalan / (a.sure || 60)) * 100) + "%" }} /></div></>}
    <div className="oyunust"><Ses />{dd.ses === 0 && <small className="sesuyari">Ses kapalı — kaydırıcıyı sağa çek.</small>}
      {toplam !== Infinity && <div className="ilerleme2" role="progressbar" aria-valuemin={0} aria-valuemax={toplam} aria-valuenow={Math.min(st.soru, toplam)}><i style={{ width: yuzde + "%" }} /></div>}
    <div className="oyunbilgi">{a.tip === "ikili" ? <><span>1. oyuncu: {st.p[0]}</span><span>2. oyuncu: {st.p[1]}</span></> : <><span>{st.dogru} / {st.soru}</span>{a.tip === "tek" && <><span>Puan: {st.puan}</span><span className={st.seri >= 3 ? "ates" : ""}>Seri: {st.seri}</span></>}</>}{toplam !== Infinity && <span>Soru {Math.min(st.soru + (secilen ? 0 : 1), toplam)}/{toplam}</span>}{a.mod === "can" && <span aria-label={st.can + " can"}>{"❤️".repeat(st.can) + "🖤".repeat(3 - st.can)}</span>}{a.rakip != null && <span>Rakip: {a.rakip}</span>}</div></div>
    <h2>{a.tip === "ikili" ? `Sıra: ${((secilen ? st.soru - 1 : st.soru) % 2) + 1}. oyuncu` : a.mod === "soz" ? "Bu sözler hangi şarkıdan?" : a.mod === "maske" ? "Bu şarkı adı hangisi?" : a.mod === "album" ? "Bu şarkı hangi albümde?" : a.mod === "uzun" ? "Hangi şarkı en uzun?" : a.mod === "sarkisi" ? "Bu sanatçının şarkısı hangisi?" : a.mod === "sanatci" ? "Hangi sanatçı?" : a.mod === "kapak" ? "Bu hangi albüm kapağı?" : "Hangi şarkı?"}</h2>
    {a.mod === "soz" ? <blockquote className="oyunsoz" translate="no">{q.soz}</blockquote> : a.mod === "sarkisi" ? <blockquote className="oyunsoz" translate="no">{q.d.artist.name}</blockquote> : a.mod === "maske" ? <blockquote className="oyunsoz" translate="no">{maskele(q.d.title)}</blockquote> : a.mod === "uzun" ? null : a.mod === "album" ? <><blockquote className="oyunsoz" translate="no">{q.d.title + " · " + q.d.artist.name}</blockquote><div className="dugmeler"><button className="dugme" disabled={!!secilen} onClick={() => o.cal(q.d)}>Dinle</button></div></> : a.mod === "kapak" ? <div className={"oyunkapak" + (secilen ? "" : " bulanik")}><Resim src={q.d.album.cover_medium || q.d.album.cover_small} ad="?" /></div> : <div className="dugmeler"><button className="dugme" disabled={!!secilen} onClick={() => o.cal(q.d, a.mod === "kisa" ? SURE[adim] : undefined)}>{a.mod === "kisa" ? SURE[adim] + " saniye dinle" : "Dinle"}</button>{a.mod === "kisa" && <button className="dugme ikincil" disabled={adim === 2 || !!secilen} onClick={() => { setAdim(adim + 1); o.cal(q.d, SURE[adim + 1]); }}>Biraz daha</button>}</div>}
    {a.tip === "tek" && !secilen && <div className="jokerler" role="group" aria-label="Joker">{!jk && hak > 0 ? <>
      {q.s.length >= 4 && <button className="dugme ikincil joker" title="İki yanlış seçeneği eler (-40 puan)" onClick={() => kullan(() => setEledi(karistir(q.s.filter(t => t !== q.d)).slice(0, Math.floor((q.s.length - 1) / 2)).map(t => t.id)))}>50:50</button>}
      <button className="dugme ikincil joker" title="Baş harf ipucu" onClick={() => kullan(() => setIpucu(a.mod === "album" ? "Albüm " + (String(q.d.album.title || "?").trim()[0] || "?").toLocaleUpperCase("tr") + " ile başlıyor" : a.mod === "sarkisi" ? "Şarkı adı " + (q.d.title.trim()[0] || "?").toLocaleUpperCase("tr") + " ile başlıyor" : a.mod === "sanatci" ? "Sanatçı " + (q.d.artist.name.trim()[0] || "?").toLocaleUpperCase("tr") + " ile başlıyor" : "Şarkı adı " + (q.d.title.trim()[0] || "?").toLocaleUpperCase("tr") + " ile başlıyor"))}>İpucu</button>
      <button className="dugme ikincil joker" title="Soruyu değiştirir, puan kaybetmezsin" onClick={() => kullan(() => { o.dur(); sor(st.soru); })}>Pas</button>
      <button className="dugme ikincil joker" title="Bu soruyu doğru bilirsen puanın iki katı" onClick={() => kullan(() => setCift(true))}>2× puan</button>
      {a.sureli && <button className="dugme ikincil joker" title="Süreye 15 saniye ekler" onClick={() => kullan(() => { setKalan(kalan + 15); setEk(ek + 1); })}>+15 sn</button>}</> : <small>{jk ? "Bu oyunda joker kullandın." : "Bugünkü joker hakların bitti."}</small>}
      <small className="jokerhak">{`Günlük joker hakkı: ${hak}/${JOKER_GUNLUK}`}</small></div>}
    {ipucu && !secilen && <p className="ipucu" role="note">💡 {ipucu}</p>}
    {cift && !secilen && <p className="ipucu" role="note">2× puan aktif</p>}
    <div className="siklar">{q.s.map(t => <button key={t.id} translate="no" disabled={!!secilen || eledi.includes(t.id)} className={secilen ? (t === q.d ? "dogru" : t === secilen ? "yanlis" : "") : eledi.includes(t.id) ? "elendi" : ""} onClick={() => sec(t)}>{metin(t)}</button>)}</div>
    <p role="status" className="geribildirim">{secilen ? (secilen === q.d ? <><span>Doğru!</span>{kazan > 0 && a.tip === "tek" && <b className="kazan">{` +${kazan} puan`}</b>}</> : <><span>Yanlış.</span> <span>Doğru cevap:</span> <b translate="no">{metin(q.d)}</b></>) : ""}</p>
    <small className="kisayol">Kısayol: 1-4 ile cevapla, Enter ile devam et.</small>
    <div className="dugmeler">{secilen && !a.sureli && <button className="dugme" onClick={() => sonraki()}>{st.soru >= toplam || st.can <= 0 ? "Sonucu gör" : "Sonraki soru"}</button>}{geri}</div></div>;
}
export function Oyunlar({ yaris }: { yaris?: string }) {
  const [tur, setT] = useState<string[]>(() => { const v = oku("y_turler"); return Array.isArray(v) && v.length && v.length <= 5 && v.every((x: any) => TUR.some(y => y[0] === x)) ? v : ["pop"]; }); const turDegis = (id: string) => { const a = tur.includes(id); if (a && tur.length === 1) return; if (!a && tur.length >= 5) { bildir("En çok 5 tür seçebilirsin."); return; } const y = a ? tur.filter(x => x !== id) : [...tur, id]; setT(y); try { localStorage.setItem("y_turler", JSON.stringify(y)); } catch {} }; const [sureli, setS] = useState(false); const [sure, setSure] = useState(() => { const v = Number(oku("y_sure")); return SURELER.includes(v) ? v : 60; }); const [zor, setZ] = useState(() => { const v = oku("y_zorluk"); return ZOR.some(z => z[0] === v) ? String(v) : "orta"; }); const [a, setA] = useState<(Ayar & { no: number }) | null>(null); const [davet, setDavet] = useState<{ liste: Sarki[]; rakip: number } | null>(null); const [hata, setHata] = useState(""); const [ayar, setAyar] = useState(false);
  const baslat = (y: Partial<Ayar>) => setA({ mod: "klasik", sureli: false, sure, tur: "pop", tip: "tek", zor, ...y, no: Date.now() });
  useEffect(() => { if (!yaris) return; let iptal = false; setA(null); setDavet(null); setHata(""); (async () => { const v = JSON.parse(atob(yaris.replace(/-/g, "+").replace(/_/g, "/"))); if (!Array.isArray(v.i) || v.i.length < 4 || v.i.length > 8 || !v.i.every((x: any) => Number.isSafeInteger(x) && x > 0) || new Set(v.i).size != v.i.length || !Number.isInteger(v.s) || v.s < 0 || v.s > v.i.length) throw 0; const l = await Promise.all(v.i.map((i: number) => api<Sarki>("track/" + i))); if (l.some(t => !t.preview)) throw 0; if (!iptal) setDavet({ liste: l, rakip: v.s }); })().catch(() => !iptal && setHata("Geçersiz yarış linki.")); return () => { iptal = true; }; }, [yaris]);
  const yeniYaris = async () => { try { const l = [...new Map<string, Sarki>(karistir<Sarki>((await api("chart/0/tracks?limit=50")).data.filter((t: Sarki) => t.preview)).map(t => [t.title + "|" + t.artist.name, t])).values()].slice(0, 8); if (l.length < 4) throw 0; baslat({ tip: "yaris", liste: l, rakip: null }); } catch { bildir("Yarış hazırlanamadı."); } };
  if (a) return <><h1>Oyunlar</h1><Oyun key={a.no} a={a} cik={() => { setA(null); if (yaris) git("#/oyunlar"); }} yeniden={() => setA({ ...a, no: Date.now() })} /></>;
const Satir = (m: string, i: number) => <button key={m} className={"oyunsatir g" + ((i % 5) + 1)} onClick={() => baslat({ mod: m, sureli, sure, tur: tur.join(","), zor })}><span className="oyunsimge2" aria-hidden="true">{ACIKLAMA[m][0]}</span><span className="oyunsatirmetin"><b>{(MOD.find(x => x[0] === m) || [])[1]}</b><small>{ACIKLAMA[m][1]}</small></span><small className="rekoretiket">Rekor: {rekor(anahtar(m, sureli))}</small></button>;
  const g = oku("gunluk"), bugun = g?.gun === gunAdi();
  return <><h1>Oyunlar</h1>{hata && <p role="status">{hata}</p>}
    {davet && <div className="panel oyundavet"><p>Arkadaşının skoru: {davet.rakip}/{davet.liste.length}. Aynı soruları çözeceksin.</p><button className="dugme" onClick={() => baslat({ tip: "yaris", liste: davet.liste, rakip: davet.rakip })}>Yarışa başla</button></div>}
    <p className="soluk">Dinle, tahmin et, rekor kır. Arkadaşınla yarışabilirsin.</p>
    <div className="oyunozet"><span><b>{rekor("puan")}</b><small>En yüksek puan</small></span><span><b>{g?.seri || 0}</b><small>Günlük seri</small></span><span><b>{Math.max(...MOD.map(m => rekor(anahtar(m[0], false))))}</b><small>En iyi skor</small></span></div>
    <button className="panel oyunayar" onClick={() => setAyar(true)} aria-haspopup="dialog"><span className="oyunsimge" aria-hidden="true">{tur.length === 1 ? TUR.find(t => t[0] === tur[0])![3] : "🎶"}</span><span className="oyunayarmetin"><b>Tür seç</b><small><span>{tur.length === 1 ? TUR.find(t => t[0] === tur[0])![1] : `${tur.length} tür seçili`}</span> · <span>{ZOR.find(z => z[0] === zor)![1]}</span> · <span>{sureli ? (sure < 60 ? sure + " sn" : String(sure / 60).replace(".", ",") + " dk") : "Süresiz"}</span></small></span><span aria-hidden="true">›</span></button>
    {ayar && <Pencere baslik="Oyun ayarları" kapat={() => setAyar(false)}><div className="oyunayaric">
    <h3 className="oyunbaslik">Müzik türü</h3><small className="soluk">{tur.length > 1 ? `Sorular seçtiğin ${tur.length} türden gelir (en çok 5).` : tur[0] === "mix" ? "Her soru rastgele bir türden gelir." : tur[0] === "fav" ? "Beğendiğin şarkılardan sorulur." : `Sorular ${TUR.find(t => t[0] === tur[0])![1]} şarkılarından gelir.`}</small>
    <div role="group" aria-label="Müzik türü">{TUR_GRUP.map(([g, ids]) => <div key={g} className="turgrup"><small className="turgrupad">{g}</small><div className="cipler">{ids.map(id => { const t = TUR.find(x => x[0] === id)!; return <button key={t[0]} aria-pressed={tur.includes(t[0])} onClick={() => turDegis(t[0])}><span aria-hidden="true">{t[3]}</span> {t[1]}</button>; })}</div></div>)}</div>
    <h3 className="oyunbaslik">Zorluk</h3>
    <div className="cipler" role="group" aria-label="Zorluk">{ZOR.map(z => <button key={z[0]} aria-pressed={zor === z[0]} onClick={() => { setZ(z[0]); try { localStorage.setItem("y_zorluk", JSON.stringify(z[0])); } catch {} }}>{z[1]}</button>)}</div><small className="soluk">{ZOR.find(z => z[0] === zor)![2]}</small> <small className="soluk">Günlük meydan okuma ve yarışlar herkes için aynıdır.</small>
    <label className="sureli"><span>Süreli: zamana karşı oyna</span><input type="checkbox" checked={sureli} onChange={e => setS(e.target.checked)} /></label>
    {sureli && <><div className="cipler" role="group" aria-label="Süre">{SURELER.map(x => <button key={x} aria-pressed={sure === x} onClick={() => { setSure(x); try { localStorage.setItem("y_sure", String(x)); } catch {} }}>{x < 60 ? x + " sn" : String(x / 60).replace(".", ",") + " dk"}</button>)}</div><small className="soluk">Süre bitene kadar sorular gelir; süreye göre rekorlar ayrı tutulur.</small></>}
    <div className="dugmeler"><button className="dugme" onClick={() => setAyar(false)}>Tamam</button></div></div></Pencere>}
    <button className="oyunsatir gun" onClick={() => (bugun ? bildir("Bugünkü hakkını kullandın. Yarın tekrar gel.") : baslat({ tip: "gunluk" }))}><span className="oyunsimge2" aria-hidden="true">📅</span><span className="oyunsatirmetin"><b>Günlük meydan okuma</b><small>{bugun ? `Bugün ${g.skor}/5 · seri ${g.seri}` : "5 soru, günde bir. Seriyi bozma."}</small></span></button>
    <h2 className="oyunbaslik">Dinleyerek oyna</h2>
    <div className="oyunmenu oyunliste">{["klasik", "sanatci", "kisa", "can"].map((m, i) => Satir(m, i))}</div>
    <h2 className="oyunbaslik">Görerek ve okuyarak</h2>
    <div className="oyunmenu oyunliste">{["kapak", "soz", "maske", "album", "uzun", "sarkisi"].map((m, i) => Satir(m, i + 4))}</div>
    <HaftaSiralamasi puan={Number(oku("y_hafta")?.w === haftaAdi() ? oku("y_hafta").p : 0) || 0} />
    <h2 className="oyunbaslik">Arkadaşlarla</h2>
    <div className="oyunmenu oyunliste"><button className="oyunsatir g3" onClick={() => baslat({ tip: "ikili" })}><span className="oyunsimge2" aria-hidden="true">🎮</span><span className="oyunsatirmetin"><b>İki kişilik yarış</b><small>Aynı cihazda sırayla</small></span></button>
      <button className="oyunsatir g4" onClick={yeniYaris}><span className="oyunsimge2" aria-hidden="true">🏁</span><span className="oyunsatirmetin"><b>Arkadaşınla yarış</b><small>8 soru çöz, linki gönder</small></span></button></div>
</>;
}
