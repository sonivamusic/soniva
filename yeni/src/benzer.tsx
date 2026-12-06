// Benzer şarkı: 30 saniyelik önizlemeden tempo, ritim, nota dağılımı, ses düzeyi, parlaklık ve bas ölçülür (klasik sürümdeki yöntem).
import { nedenler } from "./kisisel";
import { useEffect, useRef, useState } from "react";
import { Sarki, api, bildir, dizi, oku } from "./veri";
import { Bos, Satirlar, Sor } from "./bilesen";
import { ses } from "./calar";
type A = { db: number; parlak: number; bas: number; bpm: number; kroma: number[]; ritim: number[] };
export type P = { beat: number; melodi: number; enerji: number; tini: number; ikisi: number };
function fft(re: Float32Array, im: Float32Array) {
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j |= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let l = 2; l <= n; l *= 2) { const a = (-2 * Math.PI) / l; for (let i = 0; i < n; i += l) for (let k = 0; k < l / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), u = i + k, v = u + l / 2, x = re[v] * c - im[v] * s, y = re[v] * s + im[v] * c; re[v] = re[u] - x; im[v] = im[u] - y; re[u] += x; im[u] += y; } }
}
let ctx: AudioContext;
async function analiz(url: string): Promise<A> {
  const r = await fetch(url); if (!r.ok) throw Error("önizleme yok"); ctx ||= new (window.AudioContext || (window as any).webkitAudioContext)(); const buf = await ctx.decodeAudioData(await r.arrayBuffer());
  const x = buf.getChannelData(0), sr = buf.sampleRate, N = 4096, H = 1024, kroma = Array(12).fill(0), akis: number[] = []; let tg = 0, tm = 0, tb = 0, kare = 0; for (let i = 0; i < x.length; i++) kare += x[i] * x[i]; const once = new Float32Array(N / 2);
  for (let p = 0, c = 0; p + N < x.length; p += H, c++) { const re = new Float32Array(N), im = new Float32Array(N); for (let i = 0; i < N; i++) re[i] = x[p + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)); fft(re, im); let f = 0;
    for (let k = 1; k < N / 2; k++) { const g = Math.hypot(re[k], im[k]), hz = (k * sr) / N; f += Math.max(0, Math.log1p(g) - once[k]); once[k] = Math.log1p(g); tg += g; tm += g * hz; if (hz < 250) tb += g; if (hz > 80 && hz < 2000) kroma[(((Math.round(12 * Math.log2(hz / 440)) + 69) % 12) + 12) % 12] += g; }
    akis.push(f); if (c % 100 == 0) await new Promise(z => setTimeout(z)); }
  const ort = akis.reduce((a, b) => a + b, 0) / akis.length, o = akis.map(v => v - ort), fps = sr / H;
  const ac = (g: number) => { const a = Math.floor(g), w = g - a; let s = 0; for (let i = a + 1; i < o.length; i++) s += o[i] * (o[i - a] * (1 - w) + o[i - a - 1] * w); return s / (o.length - a); };
  let bpm = 0, en = -Infinity; for (let t = 70; t <= 180; t++) { const s = ac((fps * 60) / t); if (s > en) { en = s; bpm = t; } }
  if (bpm < 90) { let cift = 0, g2 = -Infinity; for (let t = bpm * 2 - 4; t <= Math.min(180, bpm * 2 + 4); t++) { const s = ac((fps * 60) / t); if (s > g2) { g2 = s; cift = t; } } if (g2 > 0.55 * en) bpm = cift; }
  const sifir = o.reduce((t, v) => t + v * v, 0) / o.length || 1, vurus = (fps * 60) / bpm; const ritim = Array.from({ length: 32 }, (_, i) => ac((vurus * (i + 1)) / 8) / sifir), ro = ritim.reduce((a, b) => a + b, 0) / 32;
  const m = kroma.reduce((a, b) => a + b, 0) / 12; return { db: 10 * Math.log10(kare / x.length + 1e-10), parlak: tm / (tg || 1), bas: tb / (tg || 1), bpm, kroma: kroma.map(v => v - m), ritim: ritim.map(v => v - ro) };
}
function kos(x: number[], y: number[]) { let u = 0, v = 0, w = 0; x.forEach((n, i) => { u += n * y[i]; v += n * n; w += y[i] ** 2; }); return (u / Math.sqrt(v * w || 1) + 1) / 2; }
const sinir = (v: number) => Math.max(0, Math.min(1, v));
export function puan(a: A, b: A): P {
  // tempo farkı: aynı tempo en iyi; yarı/çift tempo (64 ↔ 128) yalnızca 8 BPM ceza ile kabul edilir
  const f = Math.min(Math.abs(a.bpm - b.bpm), Math.min(Math.abs(a.bpm - b.bpm * 2), Math.abs(a.bpm - b.bpm / 2)) + 8), tempo = sinir(1 - f / 24);
  const beat = (Math.max(0, 1 - f / 30) + kos(a.ritim, b.ritim)) / 2, melodi = kos(a.kroma, b.kroma), enerji = sinir(1 - Math.abs(a.db - b.db) / 12);
  const tini = (sinir(1 - Math.abs(Math.log2((a.parlak || 1) / (b.parlak || 1))) / 1.5) + sinir(1 - Math.abs(a.bas - b.bas) / 0.4)) / 2;
  // genel puan: tempo uzaksa belirgin şekilde düşer (yakın BPM'li şarkılar üstte çıkar)
  return { beat, melodi, enerji, tini, ikisi: (0.3 * beat + 0.3 * melodi + 0.2 * enerji + 0.2 * tini) * (0.55 + 0.45 * tempo) };
}
// analiz sonuçları klasik sürümle ortak "analiz2" anahtarında saklanır: yalnızca çıkarılan sayılar, ses saklanmaz
const sayiMi = (a: any) => a && [a.db, a.parlak, a.bas, a.bpm].every(Number.isFinite) && Array.isArray(a.kroma) && Array.isArray(a.ritim);
const kayit = new Map<number, A>((() => { try { return dizi(oku("analiz2")).filter(x => Array.isArray(x) && sayiMi(x[1])); } catch { return []; } })() as [number, A][]);
const bellek = new Map<number, A>(), turler = new Map<number, number>(); let yazBekle: any;
const yuvarla = (v: number) => Math.round(v * 1e4) / 1e4;
function sakla(id: number, a: A) { kayit.set(id, { db: yuvarla(a.db), parlak: Math.round(a.parlak), bas: yuvarla(a.bas), bpm: a.bpm, kroma: a.kroma.map(yuvarla), ritim: a.ritim.map(yuvarla) }); while (kayit.size > 300) kayit.delete(kayit.keys().next().value!); clearTimeout(yazBekle); yazBekle = setTimeout(() => { try { localStorage.setItem("analiz2", JSON.stringify([...kayit])); } catch { kayit.clear(); } }, 800); }
export function onbellekSil() { clearTimeout(yazBekle); kayit.clear(); bellek.clear(); try { localStorage.removeItem("analiz2"); } catch {} }
export async function ozellik(t: Sarki) { if (!bellek.has(t.id)) { let a = kayit.get(t.id); if (!a) { const taze = await api<Sarki>("track/" + t.id, true); a = await analiz(taze.preview!); sakla(t.id, a); } bellek.set(t.id, a); } return bellek.get(t.id)!; }
async function turBul(t: Sarki) { const id = t.album.id; if (!id) return 0; if (!turler.has(id)) { try { const g = (await api("album/" + id)).genre_id; turler.set(id, g > 0 ? g : 0); } catch { return 0; } } return turler.get(id)!; }
export const MODLAR: [string, string][] = [["ikisi", "Genel"], ["beat", "Ritim"], ["melodi", "Melodi"], ["enerji", "Enerji"], ["tini", "Tını"], ["ozel", "Özel ayar"]];
const AGIRLIK = ["beat", "melodi", "enerji", "tini"] as const;
const yazK = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export function useAyar() {
  const [mod, setM] = useState<string>(() => (MODLAR.some(m => m[0] === oku("y_mod")) ? oku("y_mod") : "ikisi"));
  const setMod = (v: string) => { setM(v); yazK("y_mod", v); };
  const [agirlik, setA] = useState<Record<string, number>>(() => ({ beat: 50, melodi: 50, enerji: 50, tini: 50, ...oku("agirlik") }));
  const deger = (s: P) => { if (mod !== "ozel") return (s as any)[mod] as number; const t = AGIRLIK.reduce((a, k) => a + agirlik[k], 0); return t ? AGIRLIK.reduce((a, k) => a + agirlik[k] * s[k], 0) / t : s.ikisi; };
  const ui = <><div className="cipler">{MODLAR.map(m => <button key={m[0]} aria-pressed={mod === m[0]} onClick={() => setMod(m[0])}>{m[1]}</button>)}</div>
    {mod === "ozel" && <div className="panel agirlik">{AGIRLIK.map(k => <label className="ayar" key={k}><span>{MODLAR.find(m => m[0] === k)![1]}</span><input type="range" min={0} max={100} step={5} value={agirlik[k]} aria-label={k} onChange={e => { const y = { ...agirlik, [k]: +e.target.value }; setA(y); yazK("agirlik", y); }} /></label>)}</div>}</>;
  return { mod, deger, ui };
}
export const karistir = <T,>(l: T[]) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
type S = Sarki & { s: P; bpm: number; tur: number };
async function adaylar(p: Sarki) {
  const r = await api("artist/" + p.artist.id + "/related?limit=15");
  const yollar = ["artist/" + p.artist.id + "/radio?limit=25", ...[p.artist, ...r.data].map((s: any) => "artist/" + s.id + "/top?limit=5")];
  const g = await Promise.allSettled(yollar.map(y => api(y)));
  return [...new Map<number, Sarki>(g.flatMap(x => (x.status == "fulfilled" ? (x.value as any).data : [])).filter((t: Sarki) => t.id != p.id && t.preview).map((t: Sarki) => [t.id, t])).values()];
}
export function BenzerSayfa({ id }: { id: string }) {
  const ayar = useAyar(); const [ana, setAna] = useState<(Sarki & { bpm?: number; tur?: number }) | null>(null); const [l, setL] = useState<S[]>([]); const [d, setD] = useState({ biten: 0, toplam: 0, hal: "analiz", kalan: 0 });
  const [ayniTur, setA] = useState(() => oku("y_aynitur") !== false); const setAyni = (v: boolean) => { setA(v); yazK("y_aynitur", v); }; const [sevdi, setSevdi] = useState<any[]>(() => dizi(oku("sevdi"))); const [sevmedi, setSevmedi] = useState<number[]>(() => dizi(oku("sevmedi"))); const no = useRef(0); const [bastan, setBastan] = useState(0);
  useEffect(() => { const bu = ++no.current, iptal = () => bu !== no.current; setL([]); setAna(null); setD({ biten: 0, toplam: 0, hal: "analiz", kalan: 0 });
    (async () => { const p = await api<Sarki>("track/" + id, true); if (iptal()) return; setAna(p); const [a, tur] = await Promise.all([ozellik(p), turBul(p)]); if (iptal()) return; setAna({ ...p, bpm: a.bpm, tur });
      const c = await adaylar(p); if (iptal()) return; let sira = 0, biten = 0; const sonuc: S[] = [], t0 = Date.now(); setD({ biten: 0, toplam: c.length, hal: "karsi", kalan: 0 });
      await Promise.all([0, 1, 2, 3].map(async () => { while (sira < c.length && !iptal()) { const t = c[sira++]; try { const [b, tr] = await Promise.all([ozellik(t), turBul(t)]); sonuc.push({ ...t, bpm: b.bpm, tur: tr, s: puan(a, b) }); } catch {} if (iptal()) return; biten++; setD({ biten, toplam: c.length, hal: "karsi", kalan: biten > 2 ? Math.ceil(((Date.now() - t0) / biten) * (c.length - biten) / 1000) : 0 }); if (biten % 4 == 0 || biten == c.length) setL(sonuc.slice()); } }));
      if (!iptal()) { setL(sonuc.slice()); setD(x => ({ ...x, hal: "bitti" })); } })().catch(() => !iptal() && setD(x => ({ ...x, hal: "hata" })));
    return () => { no.current++; }; }, [id, bastan]);
  const sirala = (p: S) => ayar.deger(p.s) + (sevdi.some(x => x.a === p.artist.id) ? 0.05 : 0);
  const g = l.filter(p => (!ayniTur || !ana?.tur || !p.tur || p.tur === ana.tur) && !sevmedi.includes(p.id)).sort((a, b) => sirala(b) - sirala(a));
  const sev = (p: Sarki) => { const y = sevdi.some(x => x.id === p.id) ? sevdi.filter(x => x.id !== p.id) : [...sevdi, { id: p.id, a: p.artist.id }]; setSevdi(y); yazK("sevdi", y); };
  const gizle = (p: Sarki) => { const y = [...new Set([...sevmedi, p.id])]; setSevmedi(y); yazK("sevmedi", y); const z = sevdi.filter(x => x.id !== p.id); setSevdi(z); yazK("sevdi", z); bildir("Bu şarkı artık önerilmeyecek."); };
  return <><h1>Benzer şarkılar</h1>{ana && <><Satirlar l={[ana]} />{ana.bpm && <small>Yaklaşık {ana.bpm} BPM</small>}</>}
    {ayar.ui}<label className="ayar tekayar"><span>Yalnızca aynı tür</span><input type="checkbox" checked={ayniTur} onChange={e => setAyni(e.target.checked)} /></label>
    {(d.hal === "analiz" || d.hal === "karsi") && <div className="ilerlemekutu" role="status"><progress value={d.toplam ? d.biten : undefined} max={d.toplam || 1} /><small>{d.hal === "analiz" ? "Şarkı analiz ediliyor…" : `Karşılaştırılıyor: ${d.biten}/${d.toplam}` + (d.kalan ? ` · yaklaşık ${d.kalan} sn kaldı` : "")}</small><button className="dugme ikincil" onClick={() => { no.current++; setD(x => ({ ...x, hal: "durdu" })); }}>Durdur</button></div>}
    {d.hal === "hata" && <Bos baslik="Analiz yapılamadı" metin="İnternet bağlantını kontrol et."><button className="dugme" onClick={() => setBastan(x => x + 1)}>Tekrar dene</button></Bos>}
    {d.hal === "durdu" && <div className="dugmeler"><button className="dugme ikincil" onClick={() => setBastan(x => x + 1)}>Yeniden analiz et</button></div>}
    {d.hal === "bitti" && !g.length && <Bos baslik="Karşılaştırılacak şarkı bulunamadı." />}
    <Satirlar l={g} etiket={p => { const s = p as S; return [`~${s.bpm} BPM`, `%${Math.round(ayar.deger(s.s) * 100)} benzerlik`, ...(ana ? nedenler(s, ana, sevdi) : [])]; }} ek={p => <><button onClick={() => sev(p)}>👍 {sevdi.some(x => x.id === p.id) ? "Beğeniyi geri al" : "Beğendim"}</button><button onClick={() => gizle(p)}>👎 Bir daha önerme</button></>} />
    {!!sevmedi.length && <div className="dugmeler"><button className="dugme ikincil" onClick={() => { setSevmedi([]); yazK("sevmedi", []); }}>Gizlenenleri geri getir</button></div>}</>;
}
export function Orta() {
  const ayar = useAyar(); const [sec, setSec] = useState<(Sarki | null)[]>([null, null]); const [q, setQ] = useState(["", ""]); const [oneri, setO] = useState<Sarki[][]>([[], []]); const [hal, setHal] = useState(""); const [l, setL] = useState<{ t: Sarki; p: P; q: P }[]>([]); const no = useRef(0); useEffect(() => () => { no.current++; }, []);
  const ara = async (i: number) => { try { const r = (await api("search?limit=5&q=" + encodeURIComponent(q[i]))).data.filter((t: Sarki) => t.preview); setO(o => o.map((x, k) => (k === i ? r : x))); if (!r.length) bildir("Sonuç bulunamadı."); } catch { bildir("Arama yapılamadı"); } };
  const bul = async () => { const [x, y] = sec; if (!x || !y) { setHal("Önce iki şarkıyı da seç."); return; } const bu = ++no.current; setL([]); setHal("Şarkılar analiz ediliyor…"); ses.pause();
    try { const a = await ozellik(x), b = await ozellik(y); const c = karistir([...new Map((await Promise.all([adaylar(x), adaylar(y)])).flat().filter(t => t.id !== x.id && t.id !== y.id).map(t => [t.id, t])).values()]).slice(0, 40); const s: any[] = []; let sira = 0;
      await Promise.all([0, 1, 2, 3].map(async () => { while (sira < c.length && bu === no.current) { const t = c[sira++]; try { const o = await ozellik(t); s.push({ t, p: puan(a, o), q: puan(b, o) }); } catch {} if (bu === no.current) setHal(`Karşılaştırılıyor: ${s.length}/${c.length}`); } }));
      if (bu === no.current) { setL(s); setHal(s.length ? "İki şarkıya da uyanlar" : "Karşılaştırılacak şarkı bulunamadı."); } } catch { if (bu === no.current) setHal("Analiz yapılamadı."); } };
  const skor = (r: { p: P; q: P }) => { const a = ayar.deger(r.p), b = ayar.deger(r.q); return Math.min(a, b) * 0.7 + (a + b) * 0.15; };
  const s = l.slice().sort((a, b) => skor(b) - skor(a)).slice(0, 12);
  return <><h1>İki şarkının ortası</h1>{[0, 1].map(i => <div key={i} className="ortaalan"><form className="yanyana dugmeler" onSubmit={e => { e.preventDefault(); if (q[i].trim()) ara(i); }}><input type="text" value={q[i]} onChange={e => setQ(q.map((x, k) => (k === i ? e.target.value : x)))} placeholder={i + 1 + ". şarkı"} aria-label={i + 1 + ". şarkı"} /><button className="dugme ikincil">Bul</button></form>
    <div className="cipler">{(sec[i] ? [sec[i]!] : oneri[i]).map(t => <button key={t.id} translate="no" aria-pressed={sec[i]?.id === t.id} onClick={() => setSec(sec.map((x, k) => (k === i ? (x?.id === t.id ? null : t) : x)))}>{t.title} · {t.artist.name}</button>)}</div></div>)}
    {ayar.ui}<div className="dugmeler"><button className="dugme" onClick={bul}>Ortasını bul</button></div><p role="status">{hal}</p><Satirlar l={s.map(r => r.t)} alt={(_, i) => `İkisine uyum %${Math.round(skor(s[i]) * 100)}`} /></>;
}
export function BenzerlikAyari() {
  const a = useAyar(); const [tur, set] = useState(() => oku("y_aynitur") !== false); const [sil, setSil] = useState(false);
  return <div className="panel">{a.ui}<label className="ayar"><span>Yalnızca aynı tür</span><input type="checkbox" checked={tur} onChange={e => { set(e.target.checked); yazK("y_aynitur", e.target.checked); }} /></label><button className="dugme ikincil" onClick={() => setSil(true)}>Analiz önbelleğini temizle</button>
    {sil && <Sor baslik="Analiz önbelleği silinsin mi?" evet="Sil" kapat={() => setSil(false)} tamam={() => { onbellekSil(); bildir("Analiz önbelleği temizlendi"); }} />}</div>;
}
