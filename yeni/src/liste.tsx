// Playlist ekranı: şarkı ekleme, listede arama, sıralama, öneri, geri alma, kopyalama, kapak, sürükleyerek sıralama.
import { useEffect, useRef, useState } from "react";
import { Benim, Sarki, al, api, bildir, degistir, gonderAc, sade } from "./veri";
import { Pencere, Satirlar } from "./bilesen";
import { cal } from "./calar";
import { karistir } from "./benzer";
import { listeEkle } from "./ek";
import { KartDugmesi } from "./kisisel";
export const SIMGE = ["🎵", "🔥", "💜", "🌙", "☀️", "🚗", "💪", "🎉", "🌧️", "🎧"], RENK = ["#6a35ff", "#d6336c", "#e8590c", "#2b8a3e", "#1971c2", "#495057"];
export const Kapak = ({ x }: { x: Benim }) => <span className="listekapak" translate="no" style={{ background: RENK.includes(x.renk!) ? x.renk : RENK[0] }}>{SIMGE.includes(x.simge!) ? x.simge : SIMGE[0]}</span>;
const kucuk = (s: string) => s.toLocaleLowerCase("tr");
const geriAl = new Map<number, Sarki[]>();
function degis(x: Benim, y: Partial<Benim>, yedekle = false) { if (yedekle) geriAl.set(x.id, x.l); degistir(s => ({ listeler: s.listeler.map(z => (z.id === x.id ? { ...z, ...y } : z)) })); }
export function ListeIcerik({ x }: { x: Benim }) {
  const [ara, setAra] = useState(""); const [q, setQ] = useState(""); const [son, setSon] = useState<Sarki[]>([]); const [hal, setHal] = useState(""); const [kapak, setKapak] = useState(false); const no = useRef(0);
  useEffect(() => () => { no.current++; }, []);
  const getir = async (f: () => Promise<Sarki[]>) => { const n = ++no.current; setHal("Aranıyor…"); setSon([]); try { const l = await f(); if (n !== no.current) return; setSon(l); setHal(l.length ? "" : "Sonuç bulunamadı."); } catch { if (n === no.current) setHal("Bağlantı sorunu oluştu. Tekrar dene."); } };
  const oneri = () => getir(async () => { const ids = karistir([...new Set(x.l.map(p => p.artist.id))]).slice(0, 3); const r = await Promise.allSettled(ids.map(i => api("artist/" + i + "/related?limit=4"))); const as = karistir(r.flatMap(s => (s.status === "fulfilled" ? s.value.data : [])) as any[]).slice(0, 6); const t = await Promise.allSettled([...as.map(a => a.id), ...ids].map(i => api("artist/" + i + "/top?limit=5"))); if (t.every(s => s.status === "rejected")) throw Error(); const l = t.flatMap(s => (s.status === "fulfilled" ? s.value.data : [])) as Sarki[]; return karistir([...new Map(l.filter(p => p.preview && !x.l.some(z => z.id === p.id)).map(p => [p.id, p])).values()]).slice(0, 10); });
  const ekle = (p: Sarki) => { if (x.l.some(z => z.id === p.id)) return; degis(x, { l: [...x.l, sade(p)] }, true); };
  const sirala = (v: string) => { if (!v) return; const ad = (p: Sarki) => (v === "title" ? p.title : p.artist.name); degis(x, { l: v === "ters" ? x.l.slice().reverse() : x.l.slice().sort((a, b) => ad(a).localeCompare(ad(b), "tr")) }, true); };
  const gorunen = ara.trim() ? x.l.filter(p => kucuk(p.title + " " + p.artist.name).includes(kucuk(ara.trim()))) : x.l;
  return <>
    <div className="dugmeler"><Kapak x={x} /><button className="dugme ikincil" onClick={() => setKapak(true)}>Kapak</button><button className="dugme ikincil" onClick={() => listeEkle(x.ad + " (2)", x.l)}>Kopyasını oluştur</button><button className="dugme ikincil" disabled={!x.l.length} onClick={() => gonderAc.f("liste", x.ad, x.l)}>Arkadaşa gönder</button>
      {!!x.l.length && <button className="dugme ikincil" onClick={oneri}>Bu listeye öneriler</button>}{!!x.l.length && <KartDugmesi x={x} />}{geriAl.has(x.id) && <button className="dugme ikincil" onClick={() => { const l = geriAl.get(x.id)!; geriAl.delete(x.id); degis(x, { l }); bildir("Geri alındı"); }}>Geri al</button>}</div>
    <small>{x.l.length} şarkı · {new Set(x.l.map(p => p.artist.name)).size} sanatçı</small>
    <form className="dugmeler" onSubmit={e => { e.preventDefault(); const t = q.trim(); if (t) getir(async () => (await api("search?limit=10&q=" + encodeURIComponent(t))).data.filter((p: Sarki) => p.preview)); }}><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Eklenecek şarkı veya sanatçı" aria-label="Eklenecek şarkı veya sanatçı" /><button className="dugme">Ara ve ekle</button></form>
    <p role="status">{hal}</p>
    {!!son.length && <ul className="onerilist">{son.map(p => { const v = x.l.some(z => z.id === p.id); return <li key={p.id}><button className="yuvar" aria-label={p.title + " dinle"} onClick={() => cal([p])}>▶</button><span translate="no"><b>{p.title}</b><small>{p.artist.name}</small></span><button className="dugme ikincil" disabled={v} onClick={() => ekle(p)}>{v ? "Listede" : "Ekle"}</button></li>; })}<li><button className="dugme ikincil" onClick={() => { setSon([]); }}>Sonuçları kapat</button></li></ul>}
    {x.l.length > 1 && <div className="dugmeler"><input type="search" value={ara} onChange={e => setAra(e.target.value)} placeholder="Listede ara" aria-label="Listede ara" /><select aria-label="Sırala" value="" onChange={e => sirala(e.target.value)}><option value="">Sırala</option><option value="title">Şarkı adına göre</option><option value="artist">Sanatçıya göre</option><option value="ters">Ters çevir</option></select></div>}
    {x.l.length ? <Satirlar l={gorunen} ek={p => <button onClick={() => degis(x, { l: x.l.filter(z => z.id !== p.id) }, true)}>Bu listeden çıkar</button>} /> : <p className="soluk">Liste boş. Yukarıdan arayarak şarkı ekle.</p>}
    {kapak && <Pencere baslik="Kapak seç" kapat={() => setKapak(false)}><div className="hesapic"><Kapak x={x} /><div className="dugmeler" translate="no">{SIMGE.map(s => <button key={s} className="yuvar" aria-label={"Simge " + s} aria-pressed={x.simge === s} onClick={() => degis(x, { simge: s })}>{s}</button>)}</div><div className="dugmeler">{RENK.map(r => <button key={r} className="renk" style={{ background: r }} aria-label={"Renk " + r} aria-pressed={x.renk === r} onClick={() => degis(x, { renk: r })} />)}</div></div></Pencere>}
  </>;
}
// Düzenleme modunda ☰ tutamağıyla sürükleyerek sıralama
export function surukle(e: React.PointerEvent, x: Benim, bas: number) {
  e.preventDefault(); const li = (e.target as HTMLElement).closest("li")!, ol = li.parentElement!; let son = bas; li.classList.add("tasiniyor");
  const tasi = (m: PointerEvent) => { const k = [...ol.children] as HTMLElement[]; const i = k.findIndex(o => { const r = o.getBoundingClientRect(); return m.clientY >= r.top && m.clientY <= r.bottom; }); if (i >= 0) { k[son]?.classList.remove("hedef"); son = i; k[son].classList.add("hedef"); } if (m.clientY < 80) scrollBy(0, -12); else if (m.clientY > innerHeight - 200) scrollBy(0, 12); };
  const birak = () => { removeEventListener("pointermove", tasi); removeEventListener("pointerup", birak); removeEventListener("pointercancel", birak); li.classList.remove("tasiniyor"); [...ol.children].forEach(o => o.classList.remove("hedef")); const g = al().listeler.find(z => z.id === x.id); if (g && son !== bas) { const l = g.l.slice(), [p] = l.splice(bas, 1); l.splice(son, 0, p); degis(g, { l }, true); } };
  addEventListener("pointermove", tasi); addEventListener("pointerup", birak); addEventListener("pointercancel", birak);
}
export const KaydetListe = ({ ad, l }: { ad: string; l: Sarki[] }) => <button className="dugme ikincil" onClick={() => listeEkle(ad + " " + new Date().toLocaleDateString("tr-TR"), l)}>Liste olarak kaydet</button>;
