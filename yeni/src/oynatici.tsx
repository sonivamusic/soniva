// Alt çalar, tam ekran oynatıcı, sıra ve sözler.
import { useEffect, useRef, useState } from "react";
import { Sarki, favDegistir, sade, useDurum } from "./veri";
import { atla, geri, ileri, koy, oynat, ses, sesAyar, siradanCikar, useCalar } from "./calar";
import { Dalga, Resim, sure, DisaridaAc } from "./bilesen";
import { Ikon } from "./ikon";
import { TamSarki, tamKonum } from "./tamsarki";
import { uykuKur } from "./calar";
function Dugmeler({ tam }: { tam?: boolean }) {
  const c = useCalar();
  return <div className="kumanda">
    <button className={"yuvar yanal" + (c.karisik ? " secili" : "")} aria-label="Karıştır" aria-pressed={c.karisik} onClick={() => koy({ karisik: !c.karisik })}><Ikon a="kar" /></button>
    <button className="yuvar" aria-label="Önceki" onClick={geri}><Ikon a="geri" dolu /></button>
    <button className={"anacal" + (tam ? " buyuk" : "")} aria-label={c.caliyor ? "Duraklat" : "Oynat"} onClick={oynat}><Ikon a={c.caliyor ? "dur" : "cal"} dolu={!c.caliyor} /></button>
    <button className="yuvar" aria-label="Sonraki" onClick={() => ileri()}><Ikon a="ileri" dolu /></button>
    <button className={"yuvar yanal" + (c.tekrar !== "yok" ? " secili" : "")} aria-label={"Tekrar: " + c.tekrar} onClick={() => koy({ tekrar: c.tekrar === "yok" ? "hepsi" : c.tekrar === "hepsi" ? "bir" : "yok" })}><Ikon a="tekrar" />{c.tekrar === "bir" && <em>1</em>}</button>
  </div>;
}
function Ilerleme() { const c = useCalar(); return <div className="ilerleme"><small>{sure(c.t)}</small><input type="range" min={0} max={1000} aria-label="İlerleme" value={c.sure ? Math.round((c.t / c.sure) * 1000) : 0} onChange={e => { if (ses.duration) ses.currentTime = (+e.target.value / 1000) * ses.duration; }} style={{ ["--dolu" as any]: (c.sure ? (c.t / c.sure) * 100 : 0) + "%" }} /><small>{sure(c.sure)}</small></div>; }
export function Ses() { const d = useDurum(); return <label className="sesayar"><Ikon a="ses" /><input type="range" min={0} max={100} aria-label="Ses düzeyi" value={Math.round(d.ses * 100)} onChange={e => sesAyar(+e.target.value / 100)} style={{ ["--dolu" as any]: d.ses * 100 + "%" }} /></label>; }
function Kalp({ p }: { p: Sarki }) { const d = useDurum(), v = d.fav.sarki.some(x => x.id === p.id); return <button className={"yuvar" + (v ? " secili" : "")} aria-label="Favori" aria-pressed={v} onClick={() => favDegistir("sarki", sade(p))}><Ikon a="kalp" dolu={v} /></button>; }
export function AltCalar() {
  const c = useCalar(), p = c.kuyruk[c.i]; if (!p) return null;
  return <div className="altcalar">
    <button className="simdi" onClick={() => koy({ tam: true })} aria-label="Tam ekran oynatıcı"><span className="kucuk"><Resim src={p.album.cover_small || p.album.cover_medium} ad={p.title} /></span><span className="metin" translate="no"><b>{p.title}</b><small>{p.artist.name}</small></span></button>
    <Kalp p={p} /><div className="orta"><Dugmeler /><Ilerleme /></div>
    <div className="sag"><Ses /><button className={"yuvar" + (c.sirada ? " secili" : "")} aria-label="Çalma sırası" onClick={() => koy({ sirada: !c.sirada })}><Ikon a="sira" /></button><button className="yuvar" aria-label="Büyüt" onClick={() => koy({ tam: true })}><Ikon a="buyut" /></button></div>
    <span className="cizgi" style={{ width: (c.sure ? (c.t / c.sure) * 100 : 0) + "%" }} />
  </div>;
}
export function SiraListesi() {
  const c = useCalar();
  return <ol className="satirlar">{c.kuyruk.map((p, i) => <li key={i} className={i === c.i ? "etkin" : ""}><button className="satiric" onClick={() => atla(i)}><span className="kucuk"><Resim src={p.album.cover_small} ad={p.title} /></span><span className="metin" translate="no"><b>{p.title}</b><small>{p.artist.name}</small></span>{i === c.i && c.caliyor && <Dalga />}</button>{i !== c.i && <button className="yuvar" aria-label="Sıradan çıkar" onClick={() => siradanCikar(i)}><Ikon a="kapat" /></button>}</li>)}</ol>;
}
type Soz = { metin: string; zaman: { t: number; s: string }[] } | null;
const kucuk = (s: string) => s.toLocaleLowerCase("tr").replace(/\s*[([].*?[)\]]/g, "").trim();
export async function sozGetir(p: Sarki): Promise<Soz> {
  const r = await fetch("https://lrclib.net/api/search?track_name=" + encodeURIComponent(kucuk(p.title)) + "&artist_name=" + encodeURIComponent(p.artist.name), { referrerPolicy: "no-referrer" }); if (!r.ok) throw Error();
  const x = (await r.json()).find((x: any) => x.plainLyrics && kucuk(String(x.trackName)) === kucuk(p.title) && kucuk(String(x.artistName)).includes(kucuk(p.artist.name)));
  return x ? { metin: String(x.plainLyrics), zaman: String(x.syncedLyrics || "").split("\n").map(s => s.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.+)$/)).filter(Boolean).map(m => ({ t: +m![1] * 60 + +m![2], s: m![3] })) } : null;
}
function Sozler({ p }: { p: Sarki }) {
  const c = useCalar(); const [s, setS] = useState<Soz | "bekle" | "hata">("bekle"); const [kayma, setKayma] = useState<number | null>(null); const kutu = useRef<HTMLDivElement>(null);
  useEffect(() => { let iptal = false; setS("bekle"); setKayma(null); sozGetir(p).then(v => !iptal && setS(v), () => !iptal && setS("hata")); return () => { iptal = true; }; }, [p.id]);
  const z = s && typeof s === "object" ? s.zaman : []; const [, tik] = useState(0); useEffect(() => { const i = setInterval(() => tamKonum.f && tik(x => x + 1), 400); return () => clearInterval(i); }, []); const t = tamKonum.f ? tamKonum.f() : c.t + (kayma ?? 30); let su = -1; while (su + 1 < z.length && z[su + 1].t <= t + 0.2) su++;
  useEffect(() => { const k = kutu.current, e = k?.children[Math.max(su, 0)] as HTMLElement | undefined; if (k && e) k.scrollTo({ top: e.offsetTop - k.clientHeight / 2 + e.offsetHeight / 2, behavior: "smooth" }); }, [su]);
  if (s === "bekle") return <p className="soluk">Sözler yükleniyor…</p>; if (s === "hata") return <p className="soluk">Sözler alınamadı.</p>; if (!s) return <p className="soluk">Bu şarkının sözleri bulunamadı.</p>;
  if (!z.length) return <pre className="sozduz" translate="no">{s.metin}</pre>;
  return <><div className="sozakis" ref={kutu}>{z.map((x, i) => <button key={i} translate="no" className={i === su ? "aktif" : ""} onClick={() => setKayma(x.t - ses.currentTime)}>{x.s}</button>)}</div><small className="soluk">{kayma === null ? "Önizlemenin yeri tahmini. Kayıyorsa duyduğun satıra dokun." : "Eşlendi."} Kaynak: LRCLIB</small></>;
}
export function TamEkran() {
  const c = useCalar(), p = c.kuyruk[c.i]; const r = useRef<HTMLDialogElement>(null); const [sekme, setSekme] = useState<"soz" | "sira">("soz");
  useEffect(() => { r.current?.showModal(); }, []);
  if (!p) return null; const kapat = () => koy({ tam: false });
  return <dialog ref={r} className="tam" onClose={kapat}><div className="aurora" aria-hidden="true" />
    <header><button className="yuvar" aria-label="Kapat" onClick={kapat}><Ikon a="asagi" /></button><small>30 saniyelik önizleme</small><span /></header>
    <div className="tamgovde"><div className="tamsol"><div className={"kapak" + (c.caliyor ? " canli" : "")}><Resim src={p.album.cover_xl || p.album.cover_medium} ad={p.title} /></div>
      <div className="tambas"><div translate="no"><h2>{p.title}</h2><a href={"#/sanatci/" + p.artist.id} onClick={kapat}>{p.artist.name}</a></div><Kalp p={p} /></div><Ilerleme /><Dugmeler tam /><Ses /><TamSarki p={p} /><div className="dugmeler"><DisaridaAc p={p} sinif="dugme ikincil" /><a className="dugme ikincil" href={"#/benzer/" + p.id}>Benzer şarkılar</a><select aria-label="Uyku zamanlayıcısı" value={c.uyku} onChange={e => uykuKur(+e.target.value)}><option value={0}>Uyku: kapalı</option>{[15, 30, 45, 60].map(n => <option key={n} value={n}>Uyku: {n} dk</option>)}</select></div></div>
      <div className="tamsag"><div className="cipler"><button aria-pressed={sekme === "soz"} onClick={() => setSekme("soz")}>Sözler</button><button aria-pressed={sekme === "sira"} onClick={() => setSekme("sira")}>Sıra</button></div>{sekme === "soz" ? <Sozler p={p} /> : <SiraListesi />}</div></div>
  </dialog>;
}
