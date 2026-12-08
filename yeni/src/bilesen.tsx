// Ortak parçalar: kartlar, şarkı satırı, pencereler, yükleme/boş/hata durumları.
import { ortakSarkiEkle, useOrtakListe } from "./ortakveri";
import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Album, Liste, Sanatci, Sarki, bildir, degistir, favDegistir, gonderAc, resimUygun, sade, useDurum } from "./veri";
import { cal, simdiki, sirayaEkle, useCalar, ses } from "./calar";
import { Ikon, Logo } from "./ikon";
export const git = (yol: string) => { location.hash = yol; };
export const sure = (s: number) => (Number.isFinite(s) ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : "0:00");

export function useVeri<T>(f: () => Promise<T>, anahtar: string, canli = false) {
  const [v, setV] = useState<{ k: string; veri?: T; hata?: boolean }>({ k: anahtar }); const [n, setN] = useState(0);
  useEffect(() => { let iptal = false; setV({ k: anahtar }); f().then(veri => !iptal && setV({ k: anahtar, veri }), () => !iptal && setV({ k: anahtar, hata: true })); return () => { iptal = true; }; }, [anahtar, n]);
  // güncel listeler: eski içerik ekranda kalır, yenisi gelince değişir; hata olursa eskisi korunur
  useEffect(() => { if (!canli) return; let iptal = false; const yenile = () => { f().then(veri => !iptal && setV({ k: anahtar, veri }), () => {}); }; addEventListener("soniva-tazele", yenile); return () => { iptal = true; removeEventListener("soniva-tazele", yenile); }; }, [anahtar]);
  return { veri: v.k === anahtar ? v.veri : undefined, hata: v.k === anahtar && v.hata, tekrar: useCallback(() => setN(x => x + 1), []) };
}
export function Yukle<T>({ s, bos, children, iskelet = 6 }: { s: ReturnType<typeof useVeri<T>>; bos?: (v: T) => boolean; children: (v: T) => ReactNode; iskelet?: number }) {
  if (s.hata) return <Bos baslik="İçerik yüklenemedi" metin="İnternet bağlantını kontrol et."><button className="dugme" onClick={s.tekrar}>Tekrar dene</button></Bos>;
  if (s.veri === undefined) return <div className="serit" aria-busy="true">{Array.from({ length: iskelet }, (_, i) => <div key={i} className="iskelet" />)}</div>;
  if (bos?.(s.veri)) return <Bos baslik="Burada henüz bir şey yok" />;
  return <>{children(s.veri)}</>;
}
export function Bos({ baslik, metin, children }: { baslik: string; metin?: string; children?: ReactNode }) { return <div className="bos"><Logo boy={44} /><b>{baslik}</b>{metin && <p>{metin}</p>}{children}</div>; }
export function Bolum({ baslik, hepsi, children }: { baslik: string; hepsi?: string; children: ReactNode }) { return <section className="bolum"><header><h2>{baslik}</h2>{hepsi && <a href={hepsi}>Tümünü gör ›</a>}</header>{children}</section>; }
export function Resim({ src, ad }: { src?: string; ad: string }) { const u = resimUygun(src); return u ? <img src={u} alt="" loading="lazy" /> : <span className="resimyok" translate="no">{(ad || "♪").slice(0, 1)}</span>; }
export function Kart({ baslik, alt, src, yol, yuvarlak, oynatF, gorsel }: { gorsel?: ReactNode; baslik: string; alt?: string; src?: string; yol: string; yuvarlak?: boolean; oynatF?: () => void }) {
  return <div className={"kart" + (yuvarlak ? " yuvarlak" : "")}><a href={yol}><span className="gorsel">{gorsel || <Resim src={src} ad={baslik} />}</span><b translate="no">{baslik}</b>{alt && <small translate="no">{alt}</small>}</a>{oynatF && <button className="kartcal" aria-label={baslik + " çal"} onClick={oynatF}><Ikon a="cal" dolu /></button>}</div>;
}
export const AlbumKart = ({ a }: { a: Album }) => <Kart baslik={a.title || ""} alt={a.artist?.name || a.release_date?.slice(0, 4)} src={a.cover_medium} yol={"#/album/" + a.id} />;
export const SanatciKart = ({ s }: { s: Sanatci }) => <Kart yuvarlak baslik={s.name} src={s.picture_medium} yol={"#/sanatci/" + s.id} />;
export const ListeKart = ({ l }: { l: Liste }) => <Kart baslik={l.title} alt={l.nb_tracks ? l.nb_tracks + " şarkı" : undefined} src={l.picture_medium} yol={"#/liste/" + l.id} />;

export function Pencere({ baslik, kapat, children }: { baslik: string; kapat: () => void; children: ReactNode }) {
  const r = useRef<HTMLDialogElement>(null);
  useEffect(() => { r.current?.showModal(); }, []);
  return <dialog ref={r} className="pencere" onClose={kapat} onClick={e => e.target === r.current && kapat()}><div><header><h3>{baslik}</h3><button className="yuvar" aria-label="Kapat" onClick={kapat}><Ikon a="kapat" /></button></header>{children}</div></dialog>;
}
export function Sor({ baslik, evet, tamam, kapat }: { baslik: string; evet: string; tamam: () => void; kapat: () => void }) {
  return <Pencere baslik={baslik} kapat={kapat}><div className="dugmeler"><button className="dugme tehlike" onClick={() => { tamam(); kapat(); }}>{evet}</button><button className="dugme ikincil" onClick={kapat}>Vazgeç</button></div></Pencere>;
}
export function YeniListe({ kapat, ekle }: { kapat: () => void; ekle?: Sarki[] }) {
  const [ad, setAd] = useState("");
  return <Pencere baslik="Yeni playlist" kapat={kapat}><form onSubmit={e => { e.preventDefault(); if (!ad.trim()) return; degistir(d => ({ listeler: [{ id: Date.now(), ad: ad.trim().slice(0, 60), l: (ekle || []).map(sade) }, ...d.listeler] })); bildir("Playlist oluşturuldu"); kapat(); }}><input autoFocus value={ad} onChange={e => setAd(e.target.value)} placeholder="Playlist adı" aria-label="Playlist adı" maxLength={60} /><button className="dugme" disabled={!ad.trim()}>Oluştur</button></form></Pencere>;
}
// Şarkıyı dış uygulamada açma: sanatçı ve şarkı adıyla arama sayfasına gider.
export function DisaridaAc({ p, sinif }: { p: Sarki; sinif?: string }) {
  const q = encodeURIComponent(p.artist.name + " " + p.title);
  return <>{[["Spotify'da aç", "https://open.spotify.com/search/" + q], ["YouTube'da aç", "https://www.youtube.com/results?search_query=" + q]].map(x => <a key={x[0]} className={sinif} href={x[1]} target="_blank" rel="noopener noreferrer" onClick={() => ses.pause()}>{x[0]}</a>)}</>;
}
function SarkiMenu({ p, kapat, ek }: { p: Sarki; kapat: () => void; ek?: ReactNode }) {
  const d = useDurum(), ortaklar = useOrtakListe(); const [yeni, setYeni] = useState(false);
  if (yeni) return <YeniListe ekle={[p]} kapat={kapat} />;
  return <Pencere baslik={p.title} kapat={kapat}><div className="menu">
    <a href={"#/benzer/" + p.id} onClick={kapat}>Benzer şarkıları bul</a>
    <a href={"#/sarki/" + p.id} onClick={kapat}>Şarkı bilgisi</a>
    <DisaridaAc p={p} />
    <button onClick={() => { sirayaEkle(p); kapat(); }}>Sıraya ekle</button>
    <button onClick={() => { kapat(); gonderAc.f("sarki", p.title, [p]); }}>Arkadaşa gönder</button>
    <a href={"#/sanatci/" + p.artist.id} onClick={kapat}>Sanatçıya git</a>
    {!!p.album?.id && <a href={"#/album/" + p.album.id} onClick={kapat}>Albüme git</a>}
    {ek && <div onClick={kapat}>{ek}</div>}
    {!!ortaklar.length && <><small>Ortak playlist'e ekle</small>{ortaklar.map(o => <button key={o.id} translate="no" onClick={() => { ortakSarkiEkle(o, p); kapat(); }}>{o.ad}</button>)}</>}
    <small>Playlist'e ekle</small>
    {d.listeler.map(l => <button key={l.id} translate="no" onClick={() => { if (l.l.some(x => x.id === p.id)) bildir("Zaten listede"); else { degistir(s => ({ listeler: s.listeler.map(x => (x.id === l.id ? { ...x, l: [...x.l, sade(p)] } : x)) })); bildir("Listeye eklendi"); } kapat(); }}>{l.ad}</button>)}
    <button onClick={() => setYeni(true)}>＋ Yeni playlist</button>
  </div></Pencere>;
}
export function Satirlar({ l, numara, ek, alt, etiket }: { l: Sarki[]; numara?: boolean; ek?: (p: Sarki, i: number) => ReactNode; alt?: (p: Sarki, i: number) => string; etiket?: (p: Sarki, i: number) => string[] }) {
  const d = useDurum(), c = useCalar(); const [menu, setMenu] = useState<number | null>(null); const su = c.kuyruk[c.i]?.id;
  return <ol className="satirlar">{l.map((p, i) => { const fav = d.fav.sarki.some(x => x.id === p.id); const et = etiket?.(p, i) || []; return <li key={p.id + "-" + i} className={(su === p.id ? "etkin" : "") + (et.length ? " etiketli" : "")}>
    <button className="satiric" onClick={() => cal(l, i)} aria-label={p.title + " çal"}>{numara ? <span className="sirano">{i + 1}</span> : <span className="kucuk"><Resim src={p.album?.cover_small || p.album?.cover_medium} ad={p.title} /></span>}<span className="metin" translate="no"><b>{p.title}</b><small>{p.artist.name}{alt ? " · " + alt(p, i) : ""}</small></span>{su === p.id && c.caliyor && <Dalga />}</button>
    <button className={"yuvar" + (fav ? " secili" : "")} aria-label="Favori" aria-pressed={fav} onClick={() => favDegistir("sarki", sade(p))}><Ikon a="kalp" dolu={fav} /></button>
    <a className="benzerd" href={"#/benzer/" + p.id}>Benzer</a>
    <button className="yuvar" aria-label="Diğer" onClick={() => setMenu(i)}><Ikon a="nokta" /></button>
    {menu === i && <SarkiMenu p={p} kapat={() => setMenu(null)} ek={ek?.(p, i)} />}
    {!!et.length && <div className="etiketler">{et.map(x => <span key={x}>{x}</span>)}</div>}
  </li>; })}</ol>;
}
export const Dalga = () => <span className="dalga" aria-hidden="true"><i /><i /><i /><i /></span>;
