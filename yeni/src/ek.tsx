// Playlist ekleri (açıklama, paylaşım linki, CSV/metin, analiz, tarifle oluşturma), günün şarkısı, yedek, çevrimdışı uyarısı.
import { useEffect, useState } from "react";
import { Benim, Sarki, al, api, bildir, degistir, dizi, oku, sade, sarkilar, useDurum } from "./veri";
import { Bolum, Bos, Satirlar, Yukle, git, useVeri } from "./bilesen";
import { cal } from "./calar";
import { karistir, ozellik } from "./benzer";
import { paylas } from "./oyun";
const yazK = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const duz = (t: string) => t.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/\p{M}/gu, "");
export function listeEkle(ad: string, l: Sarki[]) { if (al().listeler.length >= 200) { bildir("En fazla 200 playlist olabilir."); return; } const id = Date.now(); degistir(d => ({ listeler: [{ id, ad: ad.slice(0, 60) || "SONİVA", l: l.map(sade) }, ...d.listeler] })); git("#/benim-liste/" + id); }
// paylaşım linki: klasik sürümle aynı biçim
const kodla = (v: unknown) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(v)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const coz = (k: string) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(k.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0))));
export function PaylasilanListe({ kod }: { kod: string }) {
  const s = useVeri(async () => { const v = coz(kod); const ids = dizi(v.t).filter(x => Number.isSafeInteger(x) && x > 0).slice(0, 50) as number[]; if (!ids.length) throw Error("boş"); const l = (await Promise.all(ids.map(i => api<Sarki>("track/" + i).catch(() => null)))).filter(Boolean) as Sarki[]; return { ad: String(v.a || "Paylaşılan liste").slice(0, 60), l }; }, "p" + kod);
  return <><h1>Paylaşılan playlist</h1><Yukle s={s}>{x => <><h2 translate="no">{x.ad}</h2><div className="dugmeler"><button className="dugme" onClick={() => cal(x.l)}>Çal</button><button className="dugme ikincil" onClick={() => listeEkle(x.ad, x.l)}>Listelerime kaydet</button></div><Satirlar l={x.l} /></>}</Yukle></>;
}
const dosyaAdi = (a: string) => (a.replace(/[^\p{L}\p{N} _-]/gu, "").trim() || "soniva-liste").slice(0, 40);
function indir(ad: string, tur: string, metin: string) { const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([metin], { type: tur })), download: ad }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
const hucre = (v: unknown) => { let s = String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
export function ListeEk({ x }: { x: Benim & { aciklama?: string } }) {
  const [an, setAn] = useState<{ n: string; bpm?: string; db?: number } | null>(null);
  const analiz = async () => { const l = x.l.slice(0, 30), r: any[] = []; for (let i = 0; i < l.length; i++) { setAn({ n: `Analiz ediliyor: ${i + 1}/${l.length}` }); try { r.push(await ozellik(l[i])); } catch {} } if (!r.length) return setAn({ n: "Şarkılar analiz edilemedi." }); const b = r.map(a => a.bpm), ort = (v: number[]) => Math.round(v.reduce((a, c) => a + c, 0) / v.length); setAn({ n: `${r.length} şarkının 30 saniyelik önizlemesinden ölçüldü.`, bpm: `${ort(b)} BPM (${Math.min(...b)}–${Math.max(...b)})`, db: ort(r.map(a => a.db)) }); };
  return <div className="listeek">
    <textarea aria-label="Liste açıklaması" placeholder="Açıklama ekle" maxLength={300} rows={2} translate="no" defaultValue={x.aciklama || ""} onBlur={e => { const v = e.target.value.trim(); if (v !== (x.aciklama || "")) degistir(d => ({ listeler: d.listeler.map(y => (y.id === x.id ? { ...y, aciklama: v } : y)) })); }} />
    {!!x.l.length && <div className="dugmeler"><button className="dugme ikincil" onClick={() => paylas(x.ad, location.origin + location.pathname + "#liste=" + kodla({ a: x.ad.slice(0, 60), t: x.l.slice(0, 50).map(p => p.id) }))}>Link paylaş</button><button className="dugme ikincil" onClick={analiz}>Listeyi analiz et</button>
      <button className="dugme ikincil" onClick={() => indir(dosyaAdi(x.ad) + ".csv", "text/csv", "﻿" + ["Title,Artist,Deezer", ...x.l.map(p => [p.title, p.artist.name, "https://www.deezer.com/track/" + p.id].map(hucre).join(","))].join("\r\n"))}>CSV indir</button>
      <button className="dugme ikincil" onClick={() => indir(dosyaAdi(x.ad) + ".txt", "text/plain", x.l.map(p => p.artist.name + " - " + p.title).join("\n"))}>Metin indir</button></div>}
    {an && <div role="status">{an.bpm && <><b>Ortalama tempo: {an.bpm}</b><p>Ortalama ses düzeyi: {an.db} dB</p></>}<small>{an.n}</small></div>}</div>;
}
// Tarifle playlist: anahtar kelimeyle arama; yapay zekâ servisi yok
const K: [RegExp, string, string, string][] = [[/huzun|uzgun|efkar|sad|melankoli/, "Hüzünlü", "hüzünlü", "ruh"], [/enerjik|hareketli|coskulu|energetic/, "Enerjik", "hareketli", "ruh"], [/sakin|huzur|dingin|calm|chill|yavas/, "Sakin", "sakin", "ruh"], [/mutlu|neseli|happy/, "Mutlu", "neşeli", "ruh"], [/romantik|ask |sevgili|love/, "Romantik", "aşk", "ruh"], [/araba|surus|yolculuk|yolda|drive/, "Gece sürüşü", "yol şarkıları", "is"], [/spor|antrenman|kosu|gym|workout/, "Spor", "spor", "is"], [/yagmur|rain/, "Yağmurlu hava", "yağmur", "is"], [/ders|calis|odak|study/, "Ders çalışma", "ders çalışma", "is"], [/parti|dans|party/, "Parti", "parti", "is"], [/uyku|uyurken|sleep/, "Uyku", "uyku", "is"], [/alternatif/, "Alternatif rock", "alternatif rock", "tur"], [/rock/, "Rock", "rock", "tur"], [/\bpop/, "Pop", "pop", "tur"], [/\brap\b|hip ?hop/, "Rap", "rap", "tur"], [/arabesk/, "Arabesk", "arabesk", "tur"], [/turku/, "Türkü", "türkü", "tur"], [/elektronik|techno|house/, "Elektronik", "elektronik", "tur"], [/\bjazz|\bcaz\b/, "Jazz", "jazz", "tur"], [/klasik/, "Klasik", "klasik", "tur"], [/akustik/, "Akustik", "akustik", "tur"]];
export function tarifCozumle(metin: string) {
  const t = duz(metin) + " ", b = K.filter(k => k[0].test(t)); if (b.some(k => k[1] === "Alternatif rock")) { const i = b.findIndex(k => k[1] === "Rock"); if (i >= 0) b.splice(i, 1); }
  const y = t.match(/\b(19[6-9]0|20[0-2]0|[6-9]0)\s*['’]?\s*l[ae]r/), yil = y ? (y[1].length === 2 ? "19" + y[1] : y[1]) : "";
  const tr = /turkce/.test(t) || b.some(k => ["Arabesk", "Türkü"].includes(k[1])), d = tr ? "türkçe" : "", n = yil ? yil + (tr ? "'ler" : "s") : "";
  const g = (x: string) => b.find(k => k[3] === x)?.[2] || "", birles = (...a: string[]) => [...new Set(a.filter(Boolean))].join(" ");
  const q = b.length || yil || tr ? [birles(d, n, g("ruh"), g("tur"), g("is")), birles(d, n, g("tur") || g("is") || g("ruh") || "pop")] : [metin];
  return { etiket: [tr ? "Türkçe" : "", yil ? yil + "'lar" : "", ...b.map(k => k[1])].filter(Boolean), sorgu: [...new Set(q.filter(Boolean))] };
}
export function TarifleOlustur() {
  const [m, setM] = useState(""); const [n, setN] = useState(20); const [hal, setHal] = useState(""); const [mesgul, setMesgul] = useState(false);
  const yap = async (e: React.FormEvent) => { e.preventDefault(); const t = m.trim(); if (!t || mesgul) return; setMesgul(true); const c = tarifCozumle(t); setHal(c.etiket.length ? "Anladığım: " + c.etiket.join(", ") : "Anahtar kelime tanıyamadım; cümlenle doğrudan arıyorum.");
    try { const havuz: Sarki[] = []; for (const q of c.sorgu) { const pl = (await api("search/playlist?limit=3&q=" + encodeURIComponent(q))).data; for (const x of pl.slice(0, 2)) try { havuz.push(...(await api("playlist/" + x.id + "/tracks?limit=50")).data.filter((s: Sarki) => s.preview)); } catch {} if (havuz.length >= n * 2) break; }
      const say = new Map<number, number>(), g = new Set<string>(), sec: Sarki[] = []; for (const p of karistir(havuz)) { const a = duz(p.artist.name + "|" + p.title); if (g.has(a) || (say.get(p.artist.id) || 0) >= 2) continue; g.add(a); say.set(p.artist.id, (say.get(p.artist.id) || 0) + 1); sec.push(p); if (sec.length === n) break; }
      if (sec.length) listeEkle(t, sec); else setHal("Playlist için şarkı bulunamadı."); } catch { setHal("Playlist hazırlanamadı. Tekrar dene."); } setMesgul(false); };
  return <details className="panel"><summary>Tarif ederek playlist oluştur</summary><form onSubmit={yap} className="listeek"><textarea rows={2} maxLength={200} value={m} onChange={e => setM(e.target.value)} placeholder="Örn. yağmurlu havaya uygun sakin şarkılar" aria-label="Playlist tarifi" /><div className="dugmeler"><label>Şarkı sayısı <select value={n} onChange={e => setN(+e.target.value)}>{[10, 20, 30].map(x => <option key={x}>{x}</option>)}</select></label><button className="dugme" disabled={mesgul}>Playlist oluştur</button></div><p role="status">{hal}</p><small>Cümlendeki anahtar kelimelere göre arama yapar; yapay zekâ servisi kullanmaz.</small></form></details>;
}
export function GununSarkisi() {
  const s = useVeri(async () => { const d = new Date(), gun = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); let k = oku("gunun"); if (k?.gun !== gun || !k.p) { const l = (await api("chart/0/tracks?limit=50")).data.filter((t: Sarki) => t.preview); if (!l.length) return []; k = { gun, p: sade(l[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % l.length]) }; yazK("gunun", k); } return sarkilar([k.p]); }, "gunun");
  return <Bolum baslik="Günün şarkısı"><Yukle s={s} bos={(l: Sarki[]) => !l.length}>{(l: Sarki[]) => <Satirlar l={l} />}</Yukle></Bolum>;
}
export function Yedek() {
  const d = useDurum();
  const al_ = () => indir("soniva-yedek.json", "application/json", JSON.stringify({ soniva: 1, fav: d.fav.sarki, listeler: d.listeler, sevdi: oku("sevdi") || [], sevmedi: oku("sevmedi") || [] }));
  const yukle = async (f?: File) => { if (!f) return; try { if (f.size > 3e6) throw 0; const v = JSON.parse(await f.text()); if (v.soniva !== 1) throw 0; const birles = (a: any[], b: any[], n: number) => [...a, ...b.filter(x => !a.some(z => z.id === x.id))].slice(0, n);
    degistir(s => ({ fav: { ...s.fav, sarki: birles(s.fav.sarki, sarkilar(v.fav).map(sade), 500) }, listeler: birles(s.listeler, dizi(v.listeler).filter(x => x && typeof x.ad === "string" && Number.isFinite(x.id)).map(x => ({ id: x.id, ad: x.ad.slice(0, 60), aciklama: String(x.aciklama || "").slice(0, 300), l: sarkilar(x.l).map(sade) })), 200) }));
    for (const k of ["sevdi", "sevmedi"]) if (Array.isArray(v[k])) yazK(k, [...new Map([...(oku(k) || []), ...v[k]].map(x => [JSON.stringify(x), x])).values()].slice(-500)); bildir("Yedek yüklendi"); } catch { bildir("Bu dosya geçerli bir SONİVA yedeği değil."); } };
  return <Bolum baslik="Yedek"><div className="panel"><button className="dugme ikincil" onClick={al_}>Yedek indir</button><label className="ayar"><span>Yedekten yükle (mevcutlar silinmez)</span><input type="file" accept=".json,application/json" onChange={e => { yukle(e.target.files?.[0]); e.target.value = ""; }} /></label></div></Bolum>;
}
export function Cevrimdisi() {
  const [var_, set] = useState(navigator.onLine);
  useEffect(() => { const f = () => set(navigator.onLine); addEventListener("online", f); addEventListener("offline", f); return () => { removeEventListener("online", f); removeEventListener("offline", f); }; }, []);
  return var_ ? null : <div className="cevrimdisi" role="alert">İnternet bağlantısı yok.</div>;
}
