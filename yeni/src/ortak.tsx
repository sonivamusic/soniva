// Ortak playlist ekranları: liste bölümü (Playlist'lerim içinde) ve ayrı sayfa (#/ortak/{id}).
import { useEffect, useState } from "react";
import { Ikon } from "./ikon";
import { cal } from "./calar";
import { Bolum, Bos, Kart, Pencere, Resim, Sor, git } from "./bilesen";
import { useHesap } from "./hesap";
import { Ortak, benimAdim, ortakAyril, ortakOlustur, ortakSarkiSil, ortakSil, ortakUyeEkle, useOrtakListe } from "./ortakveri";

const AD = /^[a-z0-9_]{3,20}$/;
const takipEdilen = (t: any): string[] => (Array.isArray(t?.arkadaslar) ? t.arkadaslar : []).filter((x: any) => typeof x == "string" && AD.test(x));
function Yeni({ kapat }: { kapat: () => void }) {
  const s = useHesap(), l = takipEdilen(s.tercih); const [ad, setAd] = useState(""), [sec, setSec] = useState<string[]>([]), [mesgul, setMesgul] = useState(false);
  return <Pencere baslik="Yeni ortak playlist" kapat={kapat}><div className="pduzenle">
    <input type="text" value={ad} onChange={e => setAd(e.target.value)} maxLength={60} placeholder="Playlist adı" aria-label="Ortak playlist adı" translate="no" />
    <small>Birlikte düzenleyeceğin arkadaşlarını seç (en çok 9):</small>
    {l.length ? <div className="cipler" role="group" aria-label="Arkadaşlar">{l.map(a => <button key={a} type="button" aria-pressed={sec.includes(a)} translate="no" onClick={() => setSec(sec.includes(a) ? sec.filter(x => x !== a) : sec.length < 9 ? [...sec, a] : sec)}>@{a}</button>)}</div> : <small>Önce birkaç arkadaşı takip etmelisin.</small>}
    <div className="dugmeler"><button className="dugme" disabled={!ad.trim() || mesgul} onClick={async () => { setMesgul(true); const id = await ortakOlustur(ad, sec); setMesgul(false); if (id) { kapat(); git("#/ortak/" + id); } }}>Oluştur</button></div></div></Pencere>;
}
export function OrtakBolum() {
  const s = useHesap(), l = useOrtakListe(); const [yeni, setYeni] = useState(false);
  if (s.durum !== "acik" || !s.ad) return null;
  return <Bolum baslik="Ortak playlist'ler">{l.length ? <div className="izgara">{l.map(x => <Kart key={x.id} baslik={x.ad} alt={`${x.uyeler.length} kişi · ${x.sarkilar.length} şarkı`} src={x.sarkilar[0]?.album.cover_medium} yol={"#/ortak/" + x.id} oynatF={x.sarkilar.length ? () => cal(x.sarkilar, 0) : undefined} />)}</div> : <p className="soluk">Arkadaşlarınla aynı listeye birlikte şarkı ekle.</p>}
    <div className="dugmeler"><button className="dugme ikincil" onClick={() => setYeni(true)}><Ikon a="arti" /> Yeni ortak playlist</button></div>{yeni && <Yeni kapat={() => setYeni(false)} />}</Bolum>;
}
export function OrtakSayfa({ id }: { id: string }) {
  const s = useHesap(), liste = useOrtakListe(), o: Ortak | undefined = liste.find(x => x.id === id); const [ekle, setEkle] = useState(""), [sor, setSor] = useState<"" | "ayril" | "sil">(""), [bekle, setBekle] = useState(true);
  useEffect(() => { const t = setTimeout(() => setBekle(false), 4000); return () => clearTimeout(t); }, []);
  if (s.durum !== "acik") return <Bos baslik="Ortak playlist için giriş yap." />;
  if (!o) return bekle ? <p className="soluk">Yükleniyor…</p> : <Bos baslik="Bu ortak playlist bulunamadı." metin="Silinmiş olabilir ya da üyesi değilsin."><a className="dugme" href="#/listelerim">Playlist'lerim</a></Bos>;
  const sahip = o.sahip === benimAdim(), adaylar = takipEdilen(s.tercih).filter(a => !o.uyeler.includes(a));
  return <><h1 translate="no">{o.ad}</h1><p className="soluk">{`${o.sarkilar.length} şarkı`} · <span translate="no">{o.uyeler.map(a => "@" + a).join(", ")}</span></p>
    <div className="dugmeler"><button className="dugme" disabled={!o.sarkilar.length} onClick={() => cal(o.sarkilar, 0)}>Çal</button>{sahip ? <button className="dugme ikincil" onClick={() => setSor("sil")}>Listeyi sil</button> : <button className="dugme ikincil" onClick={() => setSor("ayril")}>Listeden ayrıl</button>}</div>
    {sahip && o.uyeler.length < 10 && !!adaylar.length && <Bolum baslik="Arkadaş ekle"><div className="cipler">{adaylar.map(a => <button key={a} translate="no" onClick={async () => { setEkle(a); await ortakUyeEkle(o, a); setEkle(""); }} disabled={!!ekle}>＋ @{a}</button>)}</div></Bolum>}
    {o.sarkilar.length ? <ol className="satirlar">{o.sarkilar.map((p, i) => <li key={p.id}><button className="satiric" onClick={() => cal(o.sarkilar, i)}><span className="kucuk"><Resim src={p.album.cover_small} ad={p.title} /></span><span className="metin" translate="no"><b>{p.title}</b><small>{p.artist.name}</small></span></button><button className="yuvar" aria-label={"Listeden kaldır: " + p.title} onClick={() => ortakSarkiSil(o, p)}>✕</button></li>)}</ol> : <Bos baslik="Henüz şarkı yok" metin="Bir şarkının ⋯ menüsünden “Ortak playlist'e ekle” seç." />}
    {sor && <Sor baslik={sor === "sil" ? "Ortak playlist herkes için silinsin mi?" : "Bu ortak playlist'ten ayrılmak istiyor musun?"} evet={sor === "sil" ? "Sil" : "Ayrıl"} kapat={() => setSor("")} tamam={async () => { const ok = sor === "sil" ? await ortakSil(o) : await ortakAyril(o); setSor(""); if (ok) git("#/listelerim"); }} />}</>;
}
