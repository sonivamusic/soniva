// Dinleme istatistiği (klasik sürümle ortak "istatistik"), müzik profili, Sana özel, öneri nedenleri, paylaşım kartı.
import { useState } from "react";
import { cevir } from "./dil";
import { Benim, Sarki, al, api, bildir, dizi, haftaAdi, oku, sade, useDurum, yerelDegisti } from "./veri";
import { Bolum, Bos, Kart, Pencere, Satirlar, Sor, Yukle, useVeri } from "./bilesen";
import { cal, ses } from "./calar";
import { karistir, P } from "./benzer";
const yazK = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const istatistik = (): { s: Record<string, { p: Sarki; n: number; z: number }>; a: Record<string, Record<string, number>>; t: Record<string, number> } => { const v = oku("istatistik"); return v && v.s ? { s: v.s, a: v.a || {}, t: v.t || {} } : { s: {}, a: {}, t: {} }; };
export const gecmisKapali = () => { try { return localStorage.getItem("gecmis_kapali") === "1"; } catch { return false; } };
// bir şarkı en az 10 saniye çalınırsa sayılır; yalnızca bu cihazda tutulur
let sayilan = "";
ses.addEventListener("loadstart", () => { sayilan = ""; });
export function say(p: Sarki | undefined) {
  if (!p || ses.currentTime < 10 || sayilan === ses.src || !al().gecmisAcik || gecmisKapali()) return; sayilan = ses.src;
  const v = istatistik(), ay = new Date().toISOString().slice(0, 7), s = v.s[p.id] || (v.s[p.id] = { p: sade(p), n: 0, z: 0 }); s.n++; s.z = Date.now(); (v.a[ay] || (v.a[ay] = {}))[p.artist.name] = (v.a[ay][p.artist.name] || 0) + 1;
  Object.entries(v.s).sort((a, b) => b[1].n - a[1].n || b[1].z - a[1].z).slice(300).forEach(([id]) => delete v.s[id]); Object.keys(v.a).sort().slice(0, -12).forEach(a => delete v.a[a]); yazK("istatistik", v);
  try { const w = haftaAdi(), e = oku("y_hafta"), bu = e?.w === w; localStorage.setItem("y_hafta", JSON.stringify({ w, p: bu ? Number(e.p) || 0 : 0, d: (bu ? Number(e.d) || 0 : 0) + 1 })); yerelDegisti.f(); } catch {}
  if (p.album?.id) api("album/" + p.album.id).then(r => { const g = r.genres?.data?.[0]?.name; if (g && !gecmisKapali() && al().gecmisAcik) { const w = istatistik(); w.t[g] = (w.t[g] || 0) + 1; yazK("istatistik", w); } }).catch(() => {});
}
const sanatciSayisi = (id: number) => Object.values(istatistik().s).reduce((t, x) => t + (x.p.artist.id === id ? x.n : 0), 0);
export function nedenler(p: Sarki & { s: P; bpm: number; tur: number }, k: { bpm?: number; tur?: number }, sevdi: any[]) {
  const l: string[] = [], y = (v: number) => Math.round(v * 100);
  if (k.bpm && [0.5, 1, 2].some(c => Math.abs(k.bpm! - p.bpm * c) <= 6)) l.push("Benzer tempo");
  if (p.s.beat >= 0.75) l.push(`%${y(p.s.beat)} ritim`); if (p.s.melodi >= 0.75) l.push(`%${y(p.s.melodi)} melodi`); if (p.s.enerji >= 0.8 && p.s.tini >= 0.75) l.push("Benzer enerji ve tını"); if (k.tur && p.tur === k.tur) l.push("Aynı tür");
  if (al().fav.sarki.some(x => x.artist.id === p.artist.id) || sevdi.some(x => x.a === p.artist.id)) l.push("Beğendiğin sanatçı"); else if (sanatciSayisi(p.artist.id) >= 3) l.push("Sık dinlediğin sanatçı");
  return l.slice(0, 3);
}
function Cubuklar({ l, ozel }: { l: [string, number, (() => void)?][]; ozel?: boolean }) { const en = Math.max(...l.map(x => x[1]), 1); return <div className="cubuklar">{l.map(([ad, n, f]) => <div key={ad} className="cubuk">{f ? <button onClick={f} translate="no">{ad}</button> : <span translate={ozel ? "no" : undefined}>{ad}</span>}<i><b style={{ width: (n / en) * 100 + "%" }} /></i><small>{n}</small></div>)}</div>; }
const PROFIL = "Müzik profilim";
export function MuzikProfili() {
  useDurum(); const [, yenile] = useState(0); const [sil, setSil] = useState(false); const v = istatistik(), s = Object.values(v.s);
  const toplam = Object.values(v.a).reduce((t, m) => t + Object.values(m).reduce((a, b) => a + b, 0), 0), sn = new Map<string, number>(); Object.values(v.a).forEach(m => Object.entries(m).forEach(([a, n]) => sn.set(a, (sn.get(a) || 0) + n)));
  const tur = Object.entries(v.t).sort((a, b) => b[1] - a[1]).slice(0, 6), hafta = s.filter(x => Date.now() - x.z < 7 * 864e5).length;
  const rek = (a: string) => Number(oku("rekor_" + a)) || 0;
  return <><h1>Müzik profilim</h1>
    {!s.length ? <Bos baslik="Henüz yeterli dinleme yok" metin="Bir şarkıyı en az 10 saniye dinleyince burada görünür." /> : <><p>{toplam} dinleme · {s.length} farklı şarkı · son 7 günde {hafta}</p>
      <div className="dugmeler"><KartDugmesi alt="En çok dinlediklerim" x={{ ad: PROFIL, l: s.slice().sort((a, b) => b.n - a.n).slice(0, 8).map(x => x.p) }} /></div>
      <Bolum baslik="En çok dinlediğin sanatçılar"><Cubuklar ozel l={[...sn].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([a, n]) => [a, n, () => { location.hash = "#/ara/" + encodeURIComponent(a); }])} /></Bolum>
      <Bolum baslik="En çok dinlediğin şarkılar"><Cubuklar l={s.slice().sort((a, b) => b.n - a.n).slice(0, 8).map(x => [x.p.title + " · " + x.p.artist.name, x.n, () => cal([x.p])])} /></Bolum>
      {!!tur.length && <Bolum baslik="Müzik türlerin"><Cubuklar l={tur} /></Bolum>}
      <Bolum baslik="Aylara göre"><Cubuklar l={Object.keys(v.a).sort().slice(-6).map(a => [a, Object.values(v.a[a]).reduce((x, y) => x + y, 0)])} /></Bolum></>}
    <SevilenSanatcilar />
    <p className="soluk">En yüksek oyun skoru: {Math.max(...["klasik", "sanatci", "kisa", "kapak", "can", "sureli"].map(rek))} · En yüksek puan: {rek("puan")}</p>
    <p className="soluk">Bu istatistikler yalnızca bu cihazda tutulur.</p>
    <label className="ayar"><span>Dinleme istatistiğimi kaydet</span><input type="checkbox" defaultChecked={!gecmisKapali()} onChange={e => { try { e.target.checked ? localStorage.removeItem("gecmis_kapali") : localStorage.setItem("gecmis_kapali", "1"); } catch {} }} /></label>
    <div className="dugmeler"><button className="dugme tehlike" onClick={() => setSil(true)}>Dinleme istatistiğini sil</button></div>
    {sil && <Sor baslik="Dinleme istatistiği silinsin mi?" evet="Sil" kapat={() => setSil(false)} tamam={() => { yazK("istatistik", { s: {}, a: {}, t: {} }); yenile(x => x + 1); bildir("Dinleme verileri silindi."); }} />}</>;
}
// Beğenilere göre öneri: yalnızca favoriler ve 👍 verilenler kullanılır; son dinlenenler kullanılmaz.
// O sanatçıların başka şarkıları ve benzer sanatçıların popülerleri toplanır. Beğenilen ve 👎 verilen şarkılar çıkmaz.
function kaynak() {
  const say = new Map<number, number>(), ekle = (id: number) => say.set(id, (say.get(id) || 0) + 2);
  al().fav.sarki.forEach(p => ekle(p.artist.id)); dizi(oku("sevdi")).filter(x => x && x.a).forEach(x => ekle(x.a));
  return { say, anahtar: [...say.keys()].sort().join() };
}
const hazir = new Map<string, Promise<Sarki[]>>(); addEventListener("soniva-tazele", () => hazir.clear());
async function topla(say: Map<number, number>) {
  // çok beğenilen sanatçıların seçilme şansı daha yüksek
  const tohum = [...say].map(([id, n]) => [id, Math.random() ** (1 / n)]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]); if (!tohum.length) return [] as Sarki[];
  const r = await Promise.allSettled(tohum.map(i => api("artist/" + i + "/related?limit=6"))); const benzer = karistir(r.flatMap(x => (x.status === "fulfilled" ? x.value.data : [])) as any[]).slice(0, 8);
  const t = await Promise.allSettled([...benzer.map(a => a.id), ...tohum].map(i => api("artist/" + i + "/top?limit=6"))); if (t.every(x => x.status === "rejected")) throw Error();
  const disi = new Set<number>([...dizi(oku("sevmedi")), ...al().fav.sarki.map(p => p.id)]), adet = new Map<number, number>();
  const l = karistir([...new Map((t.flatMap(x => (x.status === "fulfilled" ? x.value.data : [])) as Sarki[]).filter(p => p.preview && !disi.has(p.id)).map(p => [p.id, p])).values()]);
  return l.filter(p => { adet.set(p.artist.id, (adet.get(p.artist.id) || 0) + 1); return adet.get(p.artist.id)! <= 2; }).slice(0, 20);
}
function useListe(anahtar: string, f: () => Promise<Sarki[]>) {
  return useVeri(() => { let p = hazir.get(anahtar); if (!p) { p = f(); hazir.set(anahtar, p); p.catch(() => hazir.delete(anahtar)); } return p; }, "oneri" + anahtar, true);
}
const Serit = ({ l }: { l: Sarki[] }) => <div className="serit">{l.map((p, i) => <Kart key={p.id} baslik={p.title} alt={p.artist.name} src={p.album.cover_medium} yol={"#/album/" + p.album.id} oynatF={() => cal(l, i)} />)}</div>;
const BOS = "Beğendiğin şarkılarda ♡ düğmesine dokun; benzer şarkılar burada görünsün.";
// seçilen tek bir beğeniye benzeyenler: sanatçının benzer sanatçıları ve kendi diğer şarkıları
function SarkiyaBenzer({ x }: { x: Sarki }) {
  const s = useListe("sarki" + x.id, async () => {
    const r = await api("artist/" + x.artist.id + "/related?limit=8").catch(() => ({ data: [] }));
    const t = await Promise.allSettled([...(r.data as any[]).slice(0, 6).map(a => api("artist/" + a.id + "/top?limit=4")), api("artist/" + x.artist.id + "/top?limit=5")]); if (t.every(y => y.status === "rejected")) throw Error();
    const disi = new Set<number>([...dizi(oku("sevmedi")), ...al().fav.sarki.map(p => p.id), x.id]);
    return karistir([...new Map((t.flatMap(y => (y.status === "fulfilled" ? y.value.data : [])) as Sarki[]).filter(p => p.preview && !disi.has(p.id)).map(p => [p.id, p])).values()]).slice(0, 20);
  });
  return <><p className="soluk">{`Beğendiğin «${x.title}» şarkısına benzer`}</p><Yukle s={s} bos={(l: Sarki[]) => !l.length}>{(l: Sarki[]) => <Serit l={l} />}</Yukle><div className="dugmeler"><a className="dugme ikincil" href={"#/benzer/" + x.id}>Sesine göre benzerlerini bul</a></div></>;
}
function useKarisik(no = 0) {
  useDurum(); const k = kaynak(); const s = useListe(k.anahtar + "#" + no, () => topla(k.say)); return { s, var_: k.say.size > 0 };
}
function SadeceBegeni() { const o = useKarisik(); return <><p className="soluk">Beğendiğin şarkılara göre seçildi.</p><Yukle s={o.s} bos={(l: Sarki[]) => !l.length}>{(l: Sarki[]) => <Serit l={l} />}</Yukle></>; }
export function SeninIcinOneri() {
  const d = useDurum(), fav = d.fav.sarki; const [secili, setSecili] = useState(0);
  if (!fav.length) return kaynak().say.size ? <SadeceBegeni /> : <p className="soluk">{BOS}</p>;
  const x = fav.find(p => p.id === secili) || fav[0];
  return <>{fav.length > 1 && <div className="cipler begeniler" role="group" aria-label="Beğendiğin bir şarkıyı seç">{fav.slice(0, 10).map(p => <button key={p.id} translate="no" aria-pressed={p.id === x.id} onClick={() => setSecili(p.id)}>{p.title}</button>)}</div>}<SarkiyaBenzer key={x.id} x={x} /></>;
}
export function SanaOzel() {
  const [no, setNo] = useState(0); const o = useKarisik(no);
  return <><h1>Sana özel</h1>{!o.var_ ? <Bos baslik="Henüz öneri yok" metin={BOS} /> : <><p className="soluk">Beğendiğin şarkılara göre seçildi.</p><div className="dugmeler"><button className="dugme ikincil" onClick={() => setNo(no + 1)}>Yenile</button></div><Yukle s={o.s} bos={(l: Sarki[]) => !l.length}>{(l: Sarki[]) => <Satirlar l={l} />}</Yukle></>}</>;
}
// paylaşım kartı yalnızca istenince üretilir; albüm görseli kullanılmaz
function ciz(baslik: string, alt: string, l: Sarki[]) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const g = c.getContext("2d")!, z = g.createLinearGradient(0, 0, 1080, 1350); z.addColorStop(0, "#35108a"); z.addColorStop(0.55, "#12062e"); z.addColorStop(1, "#050209"); g.fillStyle = z; g.fillRect(0, 0, 1080, 1350);
  const yazi = (t: string, y: number, f: string, r: string) => { g.font = f; g.fillStyle = r; if (g.measureText(t).width > 900) { while (t.length > 1 && g.measureText(t + "…").width > 900) t = t.slice(0, -1); t += "…"; } g.fillText(t, 90, y); };
  yazi("♫ SONİVA", 130, "800 54px system-ui", "#fff"); yazi(baslik, 260, "800 68px system-ui", "#fff"); yazi(alt, 325, "400 36px system-ui", "#cbb6ff"); l.slice(0, 8).forEach((p, i) => { yazi(i + 1 + ".  " + p.title, 440 + i * 100, "700 40px system-ui", "#fff"); yazi(p.artist.name, 478 + i * 100, "400 28px system-ui", "#b7a6e0"); }); yazi("sonivamusic.github.io/soniva/yeni", 1305, "400 30px system-ui", "#cbb6ff"); return c;
}
export function SevilenSanatcilar({ son }: { son?: boolean }) {
  const d = useDurum(), say = new Map<string, [number, number]>(); const ekle = (l: Sarki[], a: number) => l.forEach(p => { const v = say.get(p.artist.name) || [0, p.artist.id]; v[0] += a; say.set(p.artist.name, v); });
  if (son) d.gecmis.forEach((p, i) => { if (!say.has(p.artist.name)) say.set(p.artist.name, [100 - i, p.artist.id]); });
  else { ekle(d.fav.sarki, 2); ekle(d.gecmis, 1); d.listeler.forEach(x => ekle(x.l, 1)); }
  const l = [...say].sort((a, b) => b[1][0] - a[1][0]).slice(0, son ? 10 : 5);
  return <Bolum baslik={son ? "Son dinlenen sanatçılar" : "Sevdiğin sanatçılar"}>{l.length ? <div className="cipler">{l.map(([ad, v]) => <a key={ad} translate="no" href={"#/sanatci/" + v[1]}>{ad}</a>)}</div> : <p className="soluk">{son ? "Şarkı dinledikçe burası dolacak." : "Favorilere şarkı ekledikçe burası dolacak."}</p>}</Bolum>;
}
export function KartDugmesi({ x, alt }: { x: Pick<Benim, "ad" | "l">; alt?: string }) {
  const [c, setC] = useState<HTMLCanvasElement | null>(null);
  const paylas = () => c!.toBlob(async b => { const f = new File([b!], "soniva-kart.png", { type: "image/png" }); if (navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f] }); return; } catch (e: any) { if (e.name === "AbortError") return; } const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(f), download: f.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
  return <><button className="dugme ikincil" onClick={() => setC(ciz(cevir(x.ad === PROFIL ? PROFIL : "") || x.ad, cevir(alt || x.l.length + " şarkı"), x.l))}>Paylaşım kartı</button>{c && <Pencere baslik="Paylaşım kartı" kapat={() => setC(null)}><div className="hesapic"><img className="kartresim" src={c.toDataURL()} alt="Paylaşım kartı" /><button className="dugme" onClick={paylas}>Paylaş veya indir</button></div></Pencere>}</>;
}
