import { useEffect, useState, useSyncExternalStore } from "react";
import { ios, kurAbone, kurHazir, kurIste, kurulu } from "./kur";
import { Album, Liste, Sanatci, Sarki, al, api, bildir, degistir, favDegistir, useDurum } from "./veri";
import { cal, karisikCal, sesAyar } from "./calar";
import { AlbumKart, Bolum, Bos, Kart, ListeKart, Resim, SanatciKart, Satirlar, Sor, Yukle, git, useVeri } from "./bilesen";
import { Ikon, Logo } from "./ikon";
import { SeninIcinOneri } from "./kisisel";
import { TakipListeleri, useHesap } from "./hesap";
import { OrtakBolum } from "./ortak";
import { IceAktar } from "./ice";
import { DilSec, sesDili } from "./dil";
import { BenzerlikAyari } from "./benzer";
import { aktarAc } from "./aktarim";
import { TarzSanatcilari, YeniPlaylist } from "./kesif";
import { KaydetListe, Kapak, ListeIcerik, surukle } from "./liste";
import { GununSarkisi, ListeEk, Yedek, listeEkle } from "./ek";
const veri = <T,>(yol: string) => api<{ data: T[] }>(yol).then(r => r.data || []);
export const KARISIMLAR = [["Günün Mix'i", "top hits", "k1"], ["Rahatlatan", "chill relax", "k2"], ["Enerji Yükle", "workout energy", "k3"], ["Odaklanma", "focus", "k4"]];
// hazır ruh hali listeleri: Deezer aramasından gelir, "Playlist olarak kaydet" ile kendi listene eklenir
export const RUHLAR = [["Uyku", "sleep", "k1", "😴"], ["Çalışma", "study", "k2", "📚"], ["Spor", "workout", "k3", "💪"], ["Yolculuk", "road trip", "k4", "🚗"], ["Sakin", "calm", "k1", "🌿"], ["Parti", "party hits", "k2", "🎉"], ["Romantik", "love songs", "k3", "💕"], ["Hüzünlü", "sad songs", "k4", "🌧️"], ["Sabah", "morning", "k1", "☀️"], ["Odaklanma", "focus", "k2", "🎯"]];
export const TURLER = [["Trend", "trending", "k1"], ["Pop", "pop", "k2"], ["Rock", "rock", "k3"], ["Hip-Hop", "hip hop", "k4"], ["Elektronik", "electronic", "k1"], ["Caz", "jazz", "k2"], ["Klasik", "classical", "k3"], ["Ambient", "ambient", "k4"], ["Odak", "focus", "k1"], ["Spor", "workout", "k2"], ["Rahatlama", "relax", "k3"], ["Akustik", "acoustic", "k4"]];
const TurKart = ({ t }: { t: string[] }) => <a className={"turkart " + t[2]} href={"#/tur/" + encodeURIComponent(t[1])}><b>{t[3] ? t[3] + " " : ""}{t[0]}</b><span className="kartcal"><Ikon a="cal" dolu /></span></a>;

export function Ara_Kutusu({ ilk = "", yaz }: { ilk?: string; yaz?: (v: string) => void }) {
  const [q, setQ] = useState(ilk); const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  useEffect(() => setQ(ilk), [ilk]);
  return <form className="arakutu" onSubmit={e => { e.preventDefault(); const v = q.trim(); if (v) git("#/ara/" + encodeURIComponent(v)); }}><Ikon a="ara" /><input value={q} onChange={e => { setQ(e.target.value); yaz?.(e.target.value); }} placeholder="Şarkı, sanatçı, albüm ara…" aria-label="Ara" enterKeyHint="search" />
    {SR && <button type="button" aria-label="Sesli arama" onClick={() => { try { const r = new SR(); r.lang = sesDili(); r.onresult = (e: any) => git("#/ara/" + encodeURIComponent(e.results[0][0].transcript)); r.onerror = () => bildir("Ses alınamadı"); r.start(); bildir("Dinliyorum…"); } catch { bildir("Sesli arama başlatılamadı"); } }}><Ikon a="mik" /></button>}</form>;
}
export function Ana() {
  const d = useDurum();
  const sarki = useVeri(() => veri<Sarki>("chart/0/tracks?limit=8"), "a-s", true), listeler = useVeri(() => veri<Liste>("chart/0/playlists?limit=12"), "a-l", true), sanatci = useVeri(() => veri<Sanatci>("chart/0/artists?limit=12"), "a-a", true), album = useVeri(() => veri<Album>("chart/0/albums?limit=12"), "a-al", true), yeni = useVeri(() => veri<Album>("editorial/0/selection"), "a-y", true);
  const saat = new Date().getHours(), selam = saat < 6 ? "İyi geceler" : saat < 12 ? "Günaydın" : saat < 18 ? "İyi günler" : "İyi akşamlar";
  return <>
    <div className="vitrin"><div className="aurora" aria-hidden="true" /><div className="buyuks"><Logo boy={128} /></div><small>{selam}</small><h1>Müziğin Yeni Hâli</h1><p>Aradığın şarkı, sanatçı ve playlist'leri keşfet.</p><Ara_Kutusu /></div>
    <Bolum baslik="Senin İçin" hepsi="#/ozel"><SeninIcinOneri /></Bolum>
    <Bolum baslik="Ruh haline göre" hepsi="#/ruh"><div className="serit genis">{RUHLAR.map(t => <TurKart key={t[0]} t={t} />)}</div></Bolum>
    {!!d.gecmis.length && <Bolum baslik="Son dinlediklerin" hepsi="#/gecmis"><div className="serit">{d.gecmis.slice(0, 10).map((p, i) => <Kart key={p.id} baslik={p.title} alt={p.artist.name} src={p.album.cover_medium} yol={"#/album/" + p.album.id} oynatF={() => cal(d.gecmis, i)} />)}</div></Bolum>}
    <Bolum baslik="Şu an popüler"><Yukle s={sarki}>{l => <Satirlar l={l} />}</Yukle></Bolum>
    <Bolum baslik="Trend playlist'ler"><Yukle s={listeler}>{l => <div className="serit">{l.map(x => <ListeKart key={x.id} l={x} />)}</div>}</Yukle></Bolum>
    <Bolum baslik="Popüler sanatçılar"><Yukle s={sanatci}>{l => <div className="serit">{l.map(x => <SanatciKart key={x.id} s={x} />)}</div>}</Yukle></Bolum>
    <Bolum baslik="Önerilen albümler"><Yukle s={album}>{l => <div className="serit">{l.map(x => <AlbumKart key={x.id} a={x} />)}</div>}</Yukle></Bolum>
    <Bolum baslik="Editörün seçtikleri"><Yukle s={yeni} bos={l => !l.length}>{l => <div className="serit">{l.map(x => <AlbumKart key={x.id} a={x} />)}</div>}</Yukle></Bolum>
  </>;
}
const FILTRE = [["hepsi", "Tümü"], ["sarki", "Şarkılar"], ["sanatci", "Sanatçılar"], ["album", "Albümler"], ["liste", "Playlist'ler"]];
function Sonuclar({ q, f }: { q: string; f: string }) {
  const goster = (t: string) => f === "hepsi" || f === t; const n = f === "hepsi" ? 8 : 30, e = encodeURIComponent(q);
  const s = useVeri(async () => { const [sarki, sanatci, album, liste] = await Promise.all([veri<Sarki>(`search?q=${e}&limit=${n}`), veri<Sanatci>(`search/artist?q=${e}&limit=${n}`), veri<Album>(`search/album?q=${e}&limit=${n}`), veri<Liste>(`search/playlist?q=${e}&limit=${n}`)]); return { sarki, sanatci, album, liste }; }, "ara" + q + f);
  return <Yukle s={s}>{v => { const bos = !([["sarki", v.sarki], ["sanatci", v.sanatci], ["album", v.album], ["liste", v.liste]] as const).some(x => goster(x[0]) && x[1].length); if (bos) return <Bos baslik="Sonuç bulunamadı" metin="Başka bir kelime dene." />; return <>
    {goster("sarki") && !!v.sarki.length && <Bolum baslik="Şarkılar"><Satirlar l={v.sarki} /></Bolum>}
    {goster("sanatci") && !!v.sanatci.length && <Bolum baslik="Sanatçılar"><div className="izgara">{v.sanatci.map(x => <SanatciKart key={x.id} s={x} />)}</div></Bolum>}
    {goster("album") && !!v.album.length && <Bolum baslik="Albümler"><div className="izgara">{v.album.map(x => <AlbumKart key={x.id} a={x} />)}</div></Bolum>}
    {goster("liste") && !!v.liste.length && <Bolum baslik="Playlist'ler"><div className="izgara">{v.liste.map(x => <ListeKart key={x.id} l={x} />)}</div></Bolum>}</>; }}</Yukle>;
}
export function AraSayfa({ q }: { q: string }) {
  const d = useDurum(); const [canli, setCanli] = useState(q); const [f, setF] = useState("hepsi");
  useEffect(() => setCanli(q), [q]);
  const [gec, setGec] = useState(q); useEffect(() => { const t = setTimeout(() => setGec(canli.trim()), 400); return () => clearTimeout(t); }, [canli]);
  useEffect(() => { if (q && al().gecmisAcik) degistir(x => ({ aramalar: [q, ...x.aramalar.filter(a => a !== q)].slice(0, 12) })); }, [q]);
  const pop = useVeri(() => veri<Sanatci>("chart/0/artists?limit=8"), "pop", true);
  return <><h1>Ara ve keşfet</h1><Ara_Kutusu ilk={q} yaz={setCanli} />
    {gec.length >= 2 ? <><div className="cipler">{FILTRE.map(x => <button key={x[0]} aria-pressed={f === x[0]} onClick={() => setF(x[0])}>{x[1]}</button>)}</div><Sonuclar q={gec} f={f} /></> : <>
      {!!d.aramalar.length && <Bolum baslik="Arama geçmişi"><div className="cipler">{d.aramalar.map(a => <a key={a} translate="no" href={"#/ara/" + encodeURIComponent(a)}>{a}</a>)}<button onClick={() => degistir(() => ({ aramalar: [] }))}>Temizle</button></div></Bolum>}
      <Bolum baslik="Popüler aramalar"><Yukle s={pop} iskelet={3}>{l => <div className="cipler">{l.map(x => <a key={x.id} translate="no" href={"#/ara/" + encodeURIComponent(x.name)}>{x.name}</a>)}</div>}</Yukle></Bolum><KesfetIcerik /></>}
  </>;
}
function KesfetIcerik() {
  const yeni = useVeri(() => veri<Album>("editorial/0/selection"), "a-y", true), pop = useVeri(() => veri<Sarki>("chart/0/tracks?limit=15"), "k-p", true);
  return <><div className="dugmeler"><a className="dugme" href="#/kaydir">Kaydırarak keşfet</a><a className="dugme ikincil" href="#/orta">İki şarkının ortası</a></div><GununSarkisi /><Bolum baslik="Türler"><div className="izgara turler">{TURLER.map(t => <TurKart key={t[0]} t={t} />)}</div></Bolum>
    <Bolum baslik="Editörün seçtikleri"><Yukle s={yeni} bos={l => !l.length}>{l => <div className="serit">{l.map(x => <AlbumKart key={x.id} a={x} />)}</div>}</Yukle></Bolum>
    <Bolum baslik="Popüler"><Yukle s={pop}>{l => <Satirlar l={l} numara />}</Yukle></Bolum></>;
}
export const Kesfet = () => <AraSayfa q="" />;
export function Ruh() { return <><h1>Ruh haline göre</h1><p className="soluk">Bir ruh hali seç, şarkıları dinle ya da tek dokunuşla kendi playlist'ine ekle.</p><div className="izgara turler">{RUHLAR.map(t => <TurKart key={t[0]} t={t} />)}</div></>; }
export function Tur({ q }: { q: string }) {
  const ad = [...TURLER, ...KARISIMLAR, ...RUHLAR].find(t => t[1] === q)?.[0] || q, e = encodeURIComponent(q);
  const s = useVeri(async () => ({ sarki: await veri<Sarki>(`search?q=${e}&limit=25`), liste: await veri<Liste>(`search/playlist?q=${e}&limit=12`) }), "tur" + q, true);
  return <><h1>{ad}</h1><Yukle s={s}>{v => <><Dugmeler l={v.sarki}>{RUHLAR.some(t => t[1] === q) && <button className="dugme ikincil" disabled={!v.sarki.length} onClick={() => listeEkle(ad, v.sarki)}>Playlist olarak kaydet</button>}</Dugmeler><Bolum baslik="Playlist'ler"><div className="serit">{v.liste.map(x => <ListeKart key={x.id} l={x} />)}</div></Bolum><Bolum baslik="Şarkılar"><Satirlar l={v.sarki} /></Bolum></>}</Yukle><TarzSanatcilari q={q} /></>;
}
const Dugmeler = ({ l, children, ad }: { l: Sarki[]; children?: React.ReactNode; ad?: string }) => <div className="dugmeler">{ad && !!l.length && <button className="dugme ikincil" onClick={() => aktarAc(ad, l)}>Spotify / YouTube'a aktar</button>}<button className="dugme" disabled={!l.length} onClick={() => cal(l)}><Ikon a="cal" dolu /> Çal</button><button className="dugme ikincil" disabled={!l.length} onClick={() => karisikCal(l)}><Ikon a="kar" /> Karışık</button>{children}</div>;
function Favla({ tur, o, ad = ["Kaydet", "Kaydedildi"] }: { tur: "sanatci" | "album" | "liste"; o: any; ad?: string[] }) { const v = useDurum().fav[tur].some((x: any) => x.id === o.id); return <button className="dugme ikincil" aria-pressed={v} onClick={() => favDegistir(tur, o)}><Ikon a="kalp" dolu={v} /> {ad[v ? 1 : 0]}</button>; }
function Basi({ src, ust, ad, alt, yuvarlak }: { src?: string; ust: string; ad: string; alt?: React.ReactNode; yuvarlak?: boolean }) { return <div className="basi"><div className="aurora" aria-hidden="true" /><span className={"buyukgorsel" + (yuvarlak ? " yuvarlak" : "")}><Resim src={src} ad={ad} /></span><div><small>{ust}</small><h1 translate="no">{ad}</h1>{alt && <p>{alt}</p>}</div></div>; }
export function SarkiBilgi({ id }: { id: string }) {
  const s = useVeri(async () => { const t = await api<any>("track/" + id); const aid = t.artist?.id; const [ust, ben] = aid ? await Promise.all([veri<Sarki>(`artist/${aid}/top?limit=6`), veri<Sanatci>(`artist/${aid}/related?limit=10`)]) : [[], []]; return { t, ust, ben }; }, "sb" + id);
  return <Yukle s={s}>{({ t, ust, ben }) => { const p: Sarki = { id: t.id, title: t.title, preview: t.preview, duration: t.duration, artist: t.artist, album: t.album || { id: 0 } }, dk = Math.floor((t.duration || 0) / 60), sn = String((t.duration || 0) % 60).padStart(2, "0"); return <>
    <Basi src={t.album?.cover_xl || t.album?.cover_medium} ust="Şarkı" ad={t.title} alt={<><a href={"#/sanatci/" + t.artist?.id} translate="no">{t.artist?.name}</a>{t.album?.title && <> · <a href={"#/album/" + t.album.id} translate="no">{t.album.title}</a></>}</>} />
    <Dugmeler l={[p]} />
    <div className="panel sbilgi"><p><small>Çıkış tarihi</small><b>{t.release_date ? new Date(t.release_date).toLocaleDateString(document.documentElement.lang || "tr", { year: "numeric", month: "long", day: "numeric" }) : "–"}</b></p><p><small>Süre</small><b>{dk + ":" + sn}</b></p>{!!t.bpm && <p><small>Tempo (BPM)</small><b>{Math.round(t.bpm)}</b></p>}{!!t.explicit_lyrics && <p><small>Sözler</small><b>Açık sözlü</b></p>}</div>
    <div className="dugmeler"><a className="dugme ikincil" href={"#/benzer/" + t.id}>Benzer şarkıları bul</a></div>
    {!!ust.length && <Bolum baslik="Sanatçının diğer hitleri"><Satirlar l={ust.filter(x => x.id !== t.id)} numara /></Bolum>}
    {!!ben.length && <Bolum baslik="Benzer sanatçılar"><div className="serit">{ben.map(x => <SanatciKart key={x.id} s={x} />)}</div></Bolum>}</>; }}</Yukle>;
}
export function SanatciSayfa({ id }: { id: string }) {
  const s = useVeri(async () => { const [a, ust, alb, ben] = await Promise.all([api<Sanatci>("artist/" + id), veri<Sarki>(`artist/${id}/top?limit=10`), veri<Album>(`artist/${id}/albums?limit=50`), veri<Sanatci>(`artist/${id}/related?limit=12`)]); return { a, ust, alb, ben }; }, "san" + id);
  return <Yukle s={s}>{({ a, ust, alb, ben }) => { const albumler = alb.filter(x => x.record_type !== "single"), tekli = alb.filter(x => x.record_type === "single"); return <>
    <Basi yuvarlak src={a.picture_xl || a.picture_medium} ust="Sanatçı" ad={a.name} alt={a.nb_fan ? a.nb_fan.toLocaleString("tr-TR") + " Deezer takipçisi" : undefined} />
    <Dugmeler l={ust}><Favla tur="sanatci" o={{ id: a.id, name: a.name, picture_medium: a.picture_medium }} ad={["Takip et", "Takip ediliyor"]} /></Dugmeler>
    <Bolum baslik="Popüler şarkılar"><Satirlar l={ust} numara /></Bolum>
    {!!albumler.length && <Bolum baslik="Albümler"><div className="serit">{albumler.map(x => <AlbumKart key={x.id} a={x} />)}</div></Bolum>}
    {!!tekli.length && <Bolum baslik="Tekliler"><div className="serit">{tekli.map(x => <AlbumKart key={x.id} a={x} />)}</div></Bolum>}
    {!!ben.length && <Bolum baslik="Benzer sanatçılar"><div className="serit">{ben.map(x => <SanatciKart key={x.id} s={x} />)}</div></Bolum>}</>; }}</Yukle>;
}
const toplam = (l: Sarki[], s?: number) => Math.round((s || l.reduce((a, p) => a + (p.duration || 0), 0)) / 60) + " dk";
export function AlbumSayfa({ id }: { id: string }) {
  const s = useVeri(() => api<Album>("album/" + id), "alb" + id);
  return <Yukle s={s}>{a => { const l = (a.tracks?.data || []).map(p => ({ ...p, album: { id: a.id, title: a.title, cover_small: a.cover_small, cover_medium: a.cover_medium, cover_xl: a.cover_xl } })); return <>
    <Basi src={a.cover_xl || a.cover_medium} ust="Albüm" ad={a.title || ""} alt={<><a href={"#/sanatci/" + a.artist?.id} translate="no">{a.artist?.name}</a> · {a.release_date?.slice(0, 4)} · {l.length} şarkı · {toplam(l, a.duration)}</>} />
    <Dugmeler l={l}><Favla tur="album" o={{ id: a.id, title: a.title, cover_medium: a.cover_medium, artist: a.artist && { id: a.artist.id, name: a.artist.name } }} /></Dugmeler><Satirlar l={l} numara /></>; }}</Yukle>;
}
export function ListeSayfa({ id }: { id: string }) {
  const s = useVeri(() => api<Liste>("playlist/" + id), "pl" + id);
  return <Yukle s={s}>{a => { const l = a.tracks?.data || []; return <><Basi src={a.picture_xl || a.picture_medium} ust="Playlist" ad={a.title} alt={l.length + " şarkı · " + toplam(l)} /><Dugmeler l={l} ad={a.title}><Favla tur="liste" o={{ id: a.id, title: a.title, picture_medium: a.picture_medium }} /></Dugmeler>{l.length ? <Satirlar l={l} numara /> : <Bos baslik="Bu playlist boş" />}</>; }}</Yukle>;
}
export function Listelerim() {
  const d = useDurum(); const [yeni, setYeni] = useState(false), [ice, setIce] = useState(false);
  return <><h1>Playlist'lerim</h1><div className="dugmeler"><button className="dugme" onClick={() => setYeni(true)}><Ikon a="arti" /> Yeni playlist</button><button className="dugme ikincil" onClick={() => setIce(true)}>Listeyi içe aktar</button></div>
    {d.listeler.length ? <div className="izgara">{d.listeler.map(x => <Kart key={x.id} baslik={x.ad} alt={x.l.length + " şarkı"} src={x.simge || x.foto ? undefined : x.l[0]?.album.cover_medium} gorsel={x.simge || x.foto ? <Kapak x={x} /> : undefined} yol={"#/benim-liste/" + x.id} oynatF={x.l.length ? () => cal(x.l) : undefined} />)}</div> : <Bos baslik="Henüz playlist'in yok" metin="“Yeni playlist”e dokun; türünü seç, listen hazırlansın." />}
    <OrtakBolum />
    <TakipListeleri />
    {!!d.fav.liste.length && <Bolum baslik="Kaydettiğin playlist'ler"><div className="izgara">{d.fav.liste.map(x => <ListeKart key={x.id} l={x} />)}</div></Bolum>}
    {yeni && <YeniPlaylist kapat={() => setYeni(false)} />}{ice && <IceAktar kapat={() => setIce(false)} />}</>;
}
export function BenimListe({ id }: { id: string }) {
  const d = useDurum(), x = d.listeler.find(l => String(l.id) === id); const [sil, setSil] = useState(false); const [duzen, setDuzen] = useState(false);
  if (!x) return <Bos baslik="Playlist bulunamadı"><a className="dugme" href="#/listelerim">Playlist'lerim</a></Bos>;
  const guncelle = (f: (l: Sarki[]) => Sarki[]) => degistir(s => ({ listeler: s.listeler.map(y => (y.id === x.id ? { ...y, l: f(y.l) } : y)) }));
  const tasi = (i: number, n: number) => guncelle(l => { const y = l.slice(), j = i + n; if (j < 0 || j >= y.length) return l; [y[i], y[j]] = [y[j], y[i]]; return y; });
  return <><Basi src={x.l[0]?.album.cover_medium} ust="Playlist'in" ad={x.ad} alt={x.l.length + " şarkı"} />
    <Dugmeler l={x.l} ad={x.ad}><button className="dugme ikincil" aria-pressed={duzen} onClick={() => setDuzen(!duzen)}>{duzen ? "Bitti" : "Düzenle"}</button></Dugmeler>
    <ListeEk key={x.id} x={x} />
    {duzen && <div className="duzen"><input defaultValue={x.ad} aria-label="Playlist adı" maxLength={60} translate="no" onChange={e => { const v = e.target.value.trim(); if (v) degistir(s => ({ listeler: s.listeler.map(y => (y.id === x.id ? { ...y, ad: v } : y)) })); }} /><button className="dugme tehlike" onClick={() => setSil(true)}>Playlist'i sil</button>
      <ol className="satirlar">{x.l.map((p, i) => <li key={p.id}><button className="yuvar tut" aria-label="Sürükleyerek sırala" onPointerDown={e => surukle(e, x, i)}>☰</button><span className="satiric"><span className="metin" translate="no"><b>{p.title}</b><small>{p.artist.name}</small></span></span><button className="yuvar" aria-label="Yukarı taşı" disabled={!i} onClick={() => tasi(i, -1)}><Ikon a="yukari" /></button><button className="yuvar" aria-label="Aşağı taşı" disabled={i === x.l.length - 1} onClick={() => tasi(i, 1)}><Ikon a="asagi" /></button><button className="yuvar" aria-label="Listeden çıkar" onClick={() => guncelle(l => l.filter(q => q.id !== p.id))}><Ikon a="kapat" /></button></li>)}</ol></div>}
    {!duzen && <ListeIcerik key={"i" + x.id} x={x} />}
    {sil && <Sor baslik={"“" + x.ad + "” silinsin mi?"} evet="Sil" kapat={() => setSil(false)} tamam={() => { degistir(s => ({ listeler: s.listeler.filter(y => y.id !== x.id) })); git("#/listelerim"); }} />}</>;
}
export function Favoriler({ t = "sarki" }: { t?: string }) {
  const f = useDurum().fav; const sek = [["sarki", "Şarkılar"], ["sanatci", "Sanatçılar"], ["album", "Albümler"], ["liste", "Playlist'ler"]];
  return <><h1>Favoriler</h1><div className="cipler">{sek.map(x => <a key={x[0]} aria-current={t === x[0] ? "page" : undefined} href={"#/favoriler/" + x[0]}>{x[1]}</a>)}</div>
    {!(f as any)[t]?.length ? <Bos baslik="Henüz favorin yok" metin="Kalp düğmesine dokunduklarını burada bulursun." /> : t === "sarki" ? <><Dugmeler l={f.sarki} ad="SONİVA Favorilerim"><KaydetListe ad="Favoriler" l={f.sarki} /></Dugmeler><Satirlar l={f.sarki} /></> : <div className="izgara">{t === "sanatci" ? f.sanatci.map(x => <SanatciKart key={x.id} s={x} />) : t === "album" ? f.album.map(x => <AlbumKart key={x.id} a={x} />) : f.liste.map(x => <ListeKart key={x.id} l={x} />)}</div>}</>;
}
export function Gecmis() {
  const d = useDurum(); const [sil, setSil] = useState(false); const tekil = <T extends { id: number }>(l: T[]) => [...new Map(l.map(x => [x.id, x])).values()].slice(0, 12);
  if (!d.gecmis.length) return <><h1>Geçmiş</h1><Bos baslik="Henüz bir şey dinlemedin" /></>;
  return <><h1>Geçmiş</h1><Bolum baslik="Son dinlenen albümler"><div className="serit">{tekil(d.gecmis.map(p => ({ ...p.album, artist: p.artist })).filter(a => a.id)).map(a => <Kart key={a.id} baslik={a.title || a.artist!.name} alt={a.artist!.name} src={a.cover_medium} yol={"#/album/" + a.id} />)}</div></Bolum>
    <Bolum baslik="Son dinlenen sanatçılar"><div className="cipler">{tekil(d.gecmis.map(p => p.artist)).map(s => <a key={s.id} translate="no" href={"#/sanatci/" + s.id}>{s.name}</a>)}</div></Bolum>
    <Bolum baslik="Dinleme geçmişi"><div className="dugmeler"><button className="dugme ikincil" onClick={() => setSil(true)}>Geçmişi temizle</button><KaydetListe ad="Son dinlenenler" l={d.gecmis} /></div><Satirlar l={d.gecmis} /></Bolum>
    {sil && <Sor baslik="Dinleme geçmişi silinsin mi?" evet="Sil" kapat={() => setSil(false)} tamam={() => degistir(() => ({ gecmis: [] }))} />}</>;
}
export const TEMALAR = [["aurora", "Aurora Purple", "Modern, enerjik ve premium."], ["gece", "Midnight Blue", "Şık, sade ve odaklı."], ["altin", "Sunset Gold", "Zarif, sıcak ve premium."], ["acik", "Açık", "Aydınlık ve ferah."]];
function KurPanel() {
  const hazir = useSyncExternalStore(kurAbone, kurHazir); const [not, setNot] = useState("");
  if (kurulu()) return <div className="panel"><p>✓ Uygulama bu cihaza yüklü.</p></div>;
  const bas = async () => { if (hazir) { const r = await kurIste(); setNot(r === "kuruldu" ? "Yükleniyor… Ana ekranına eklenecek." : ""); } else setNot(ios() ? "iPhone'da: Safari'de alttaki Paylaş düğmesine dokun, sonra “Ana Ekrana Ekle”yi seç." : "Tarayıcı menüsünü (⋮) aç ve “Uygulamayı yükle” ya da “Ana ekrana ekle”yi seç."); };
  return <div className="panel"><p>SONİVA'yı telefonuna uygulama gibi yükle: ana ekranda simgesi olur, tam ekran açılır.</p><button className="dugme" onClick={bas}>Uygulamayı indir / yükle</button>{!!not && <p className="soluk" role="status">{not}</p>}</div>;
}
export function Ayarlar() {
  const d = useDurum();
  const Anahtar = ({ ad, v, k }: { ad: string; v: boolean; k: "otoSonraki" | "gecmisAcik" }) => <label className="ayar"><span>{ad}</span><input type="checkbox" role="switch" checked={v} onChange={e => degistir(() => ({ [k]: e.target.checked }))} /></label>;
  return <><h1>Ayarlar</h1>
    <Bolum baslik="Görünüm"><div className="temalar">{TEMALAR.map(t => <button key={t[0]} data-tema={t[0]} aria-pressed={d.tema === t[0]} onClick={() => degistir(() => ({ tema: t[0] }))}><Logo boy={56} /><b>{t[1]}</b><small>{t[2]}</small></button>)}</div><div className="panel"><label className="ayar"><span>Telefonun açık/koyu ayarına uy</span><input type="checkbox" role="switch" checked={!!d.oto} onChange={e => degistir(() => ({ oto: e.target.checked }))} /></label><label className="ayar"><span>Çalan şarkının kapağından renk al</span><input type="checkbox" role="switch" checked={!!d.renkli} onChange={e => degistir(() => ({ renkli: e.target.checked }))} /></label><label className="ayar"><span>Dil</span><DilSec /></label></div></Bolum>
    <Bolum baslik="Çalma tercihleri"><div className="panel"><Anahtar ad="Bitince sıradaki şarkıya geç" v={d.otoSonraki} k="otoSonraki" /><label className="ayar"><span>Ses düzeyi</span><input type="range" min={0} max={100} value={Math.round(d.ses * 100)} onChange={e => sesAyar(+e.target.value / 100)} /></label></div></Bolum>
    <Bolum baslik="Uygulamayı indir"><KurPanel /></Bolum>
    <Bolum baslik="Gizlilik"><div className="panel"><Anahtar ad="Dinleme ve arama geçmişini kaydet" v={d.gecmisAcik} k="gecmisAcik" /><button className="dugme ikincil" onClick={() => { degistir(() => ({ gecmis: [], aramalar: [] })); bildir("Geçmiş silindi"); }}>Geçmişi sil</button><a href="../gizlilik.html">Gizlilik bilgisi</a></div></Bolum>
    <Bolum baslik="Benzerlik ayarı"><BenzerlikAyari /></Bolum>
    <Yedek />
    <Bolum baslik="Yardım"><div className="panel"><p>Şarkının yanındaki “Benzer” ile benzerlerini bul, ⋯ menüsünden listene ekle veya Spotify / YouTube'da aç. Playlist sayfasından listeni dışa aktarabilirsin. Önizlemeler 30 saniyedir; “Tam şarkı” YouTube üzerinden çalar.</p><button className="dugme ikincil" onClick={() => dispatchEvent(new Event("soniva-tanit"))}>Tanıtımı göster</button></div></Bolum>
    <Bolum baslik="Hesap ve profil"><div className="panel"><a className="dugme" href="#/profil">Profilim</a><a className="dugme ikincil" href="#/basarilar">Başarılar</a><a className="dugme ikincil" href="../">Klasik sürümü aç</a></div></Bolum></>;
}
export function Premium() {
  const ozellik = [["Premium görsel temalar", "Özel renk ve arka plan setleri"], ["Gelişmiş kişiselleştirme", "Ana ekranı kendine göre diz"], ["Yüksek kaliteli ses seçenekleri", "Lisanslı bir müzik sağlayıcı gerektirir"], ["Gelişmiş dinleme kontrolleri", "Daha ayrıntılı sıra ve geçiş ayarları"], ["Özel arayüz düzenleri", "Yalnızca üyelere görünümler"]];
  return <div className="premium"><div className="aurora" aria-hidden="true" /><span className="tac"><Ikon a="tac" /></span><h1>SONİVA Premium</h1><p>Müzik sesten fazlasıdır. Bir deneyimdir.</p><span className="rozet">Henüz satışta değil</span>
    <ul>{ozellik.map(o => <li key={o[0]}><b>{o[0]}</b><small>{o[1]}</small></li>)}</ul><p className="soluk">Bunlar planlanan özelliklerdir. Şu anda ödeme alınmaz, kart bilgisi istenmez ve abonelik oluşturulmaz.</p><a className="dugme altin" href="#/">Ana sayfaya dön</a></div>;
}
