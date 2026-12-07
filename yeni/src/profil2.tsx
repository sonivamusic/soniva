// Profil 2.0: kapak, istatistik kartları, "Müzik Dünyam", playlistler, son sanatçılar, rozetler, etkinlik. Yalnızca gerçek veri; veri yoksa boş durum.
import { ReactNode, useState } from "react";
import { Ikon } from "./ikon";
import { istatistik } from "./kisisel";
import { cal } from "./calar";
import { api, Durum, Sanatci } from "./veri";
import { Bolum, Pencere, useVeri } from "./bilesen";

export type P2 = { d: Durum; ad: string | null; kapak?: string; turler: string[]; renk: string; avatar: (boy: number) => ReactNode; takipci: number | string; takipEdilen: number; kayit?: number; sonAcik: boolean; zil: ReactNode; duzenle: () => void; paylas: () => void };
const sure = (sn: number) => { const dk = Math.round(sn / 60); return dk < 60 ? dk + " dk" : Math.floor(dk / 60) + " sa " + (dk % 60) + " dk"; };
const enCok = (o: Record<string, number> | undefined) => Object.entries(o || {}).sort((a, b) => b[1] - a[1])[0];
function SonSanatcilar({ d }: { d: Durum }) {
  const l: Sanatci[] = []; for (const p of d.gecmis) if (!l.some(x => x.id === p.artist.id)) l.push(p.artist); const k = l.slice(0, 10);
  const s = useVeri(() => Promise.all(k.map(a => api<Sanatci>("artist/" + a.id).then(x => ({ ...a, picture_medium: x.picture_medium }), () => a))), "p2s:" + k.map(a => a.id).join());
  if (!k.length) return <div className="p2bos"><Ikon a="kisi" /><b>Henüz sanatçı dinlemedin</b><a className="dugme" href="#/ara">Keşfetmeye başla</a></div>;
  return <div className="serit p2san">{(s.veri || k).map(a => <a key={a.id} href={"#/sanatci/" + a.id}>{a.picture_medium ? <img src={a.picture_medium} alt="" loading="lazy" /> : <span className="p2yer"><Ikon a="kisi" /></span>}<small translate="no">{a.name}</small></a>)}</div>;
}
export function ProfilGorunum(p: P2) {
  const { d } = p, [buyuk, setBuyuk] = useState(false), st = istatistik();
  const calma = Object.values(st.s).reduce((t, x) => t + x.n, 0), tur = enCok(st.t), san = enCok(Object.fromEntries(Object.entries(st.a).map(([k, v]) => [k, Object.values(v).reduce((t, n) => t + n, 0)])));
  const sev = Object.values(st.s).sort((a, b) => b.n - a.n)[0]?.p || d.fav.sarki[0];
  const kartlar: [string, string, string | number][] = [["#/muzik", "Dinlenen şarkı", calma], ["#/favoriler/sanatci", "Favori sanatçı", d.fav.sanatci.length], ["#/takipciler", "Takipçi", p.takipci], ["#/arkadaslar", "Takip edilen", p.takipEdilen], ["#/listelerim", "Playlist", d.listeler.length], ["#/muzik", "Dinleme süresi (yaklaşık)", calma ? sure(calma * 30) : "0 dk"]];
  const rozetler: [string, string, boolean][] = [["Müzik Kâşifi", "5 farklı sanatçı dinle", new Set(d.gecmis.map(x => x.artist.id)).size >= 5], ["Müzik Aşığı", "10 şarkıyı favorile", d.fav.sarki.length >= 10], ["Playlist Ustası", "Bir playlist oluştur", d.listeler.length > 0], ["Erken Üye", "2026 sonundan önce katıl", !!p.kayit && p.kayit < Date.UTC(2027, 0, 1)], ["Ateşli Dinleyici", "50 şarkı dinle", calma >= 50]];
  const simdi = d.gecmis[0];
  return <div className="profil2" style={{ "--pr": p.renk } as React.CSSProperties}>
    <header className="p2kapak" style={p.kapak ? { backgroundImage: `url(${p.kapak})` } : undefined}><div className="p2ust"><span /><span className="p2sag">{p.zil}<a className="p2ik" href="#/ayarlar" aria-label="Ayarlar"><Ikon a="ayar" /></a></span></div></header>
    <section className="p2kim"><button className="p2av" aria-label="Fotoğrafı büyüt" onClick={() => setBuyuk(true)}>{p.avatar(104)}</button>
      <h1 translate="no">{p.ad ? "@" + p.ad : "SONİVA"}</h1>
      {d.ben.ad && <b className="p2ad" translate="no">{d.ben.ad}</b>}
      {d.ben.hakkinda ? <p translate="no">{d.ben.hakkinda}</p> : <p className="p2soluk">Henüz kendinden bahsetmedin.</p>}
      {!!p.turler.length && <div className="p2tur">{p.turler.map(t => <span key={t} translate="no">{t}</span>)}</div>}
      <div className="dugmeler"><button className="dugme" onClick={p.duzenle}>Profili düzenle</button><button className="dugme ikincil" onClick={p.paylas}>Profili paylaş</button></div></section>
    <div className="p2sayi">{kartlar.map(k => <a key={k[1]} className="panel" href={k[0]}><b>{k[2]}</b><small>{k[1]}</small></a>)}</div>
    <Bolum baslik="Müzik Dünyam"><div className="panel p2dunya">{calma || d.fav.sarki.length ? <>
      {tur && <p><small>En çok dinlenen tür</small><b translate="no">{tur[0]}</b></p>}
      {san && <p><small>En çok dinlenen sanatçı</small><b translate="no">{san[0]}</b></p>}
      {sev && <p><small>Favori şarkı</small><b translate="no">{sev.title} · {sev.artist.name}</b></p>}
      <p><small>Dinleme alışkanlığı</small><b>{calma >= 50 ? "Çok dinleyen biri" : calma >= 10 ? "Düzenli dinleyici" : "Yeni başlıyorsun"}</b></p></> : <div className="p2bos"><Ikon a="kulak" /><b>Müzik zevkin burada görünecek</b><a className="dugme" href="#/ara">Keşfetmeye başla</a></div>}</div></Bolum>
    <Bolum baslik="Playlistlerim" hepsi={d.listeler.length ? "#/listelerim" : undefined}>{d.listeler.length ? <div className="serit p2pl">{d.listeler.slice(0, 8).map(l => <div key={l.id} className="panel"><a href={"#/benim-liste/" + l.id}><span className="p2kap">{l.l[0]?.album.cover_medium ? <img src={l.l[0].album.cover_medium} alt="" loading="lazy" /> : <Ikon a="liste" />}</span><b translate="no">{l.ad}</b></a><small>{l.l.length + " şarkı"}</small><button className="p2cal" aria-label="Çal" disabled={!l.l.length} onClick={() => cal(l.l, 0)}><Ikon a="oyun" /></button></div>)}</div> : <div className="p2bos"><Ikon a="liste" /><b>Henüz playlistin yok</b><a className="dugme" href="#/listelerim">Playlist oluştur</a></div>}</Bolum>
    <Bolum baslik="Son dinlenen sanatçılar"><SonSanatcilar d={d} /></Bolum>
    <Bolum baslik="Rozetler"><div className="p2roz">{rozetler.map(r => <div key={r[0]} className={"panel" + (r[2] ? "" : " kilitli")}><Ikon a={r[2] ? "kupa" : "kilit"} /><b>{r[0]}</b><small>{r[1]}</small></div>)}</div></Bolum>
    <Bolum baslik="Dinleme etkinliği"><div className="panel p2etk"><p><small>Son dinlenen</small><b translate="no">{simdi ? simdi.title + " · " + simdi.artist.name : "Henüz bir şey dinlemedin"}</b></p>
      <span className="p2gizli"><Ikon a={p.sonAcik ? "kulak" : "kilit"} />{p.sonAcik ? "Arkadaşların görebilir" : "Yalnızca sen görürsün"}</span><a href="#/gecmis">Geçmişi gör ›</a><a href="#/ayarlar">Gizlilik ayarları ›</a></div></Bolum>
    {buyuk && <Pencere baslik="Profil fotoğrafı" kapat={() => setBuyuk(false)}><div className="p2buyuk">{p.avatar(240)}</div></Pencere>}
  </div>;
}
