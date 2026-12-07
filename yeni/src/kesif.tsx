// Kaydırarak keşfet, tarza göre sanatçılar, tür/sanatçıya göre otomatik playlist, tanıtım.
import { useEffect, useRef, useState } from "react";
import { Sanatci, Sarki, al, api, favDegistir, sade } from "./veri";
import { Bolum, Bos, Pencere, Resim, SanatciKart, DisaridaAc, YeniListe, Yukle, useVeri } from "./bilesen";
import { cal, ses } from "./calar";
import { karistir } from "./benzer";
import { listeEkle, tarifCozumle } from "./ek";
const duz = (t: string) => t.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[^\p{L}\p{N}]/gu, "");
export function Kaydir() {
  const s = useVeri(async () => karistir<Sarki>((await api("chart/0/tracks?limit=50")).data.filter((t: Sarki) => t.preview)), "kaydir");
  return <><h1>Kaydırarak keşfet</h1><Yukle s={s} bos={(l: Sarki[]) => !l.length}>{(l: Sarki[]) => <Deste l={l} />}</Yukle></>;
}
function Deste({ l }: { l: Sarki[] }) {
  const [i, setI] = useState(0); const x0 = useRef<number | null>(null); const p = l[i];
  useEffect(() => { if (p) cal([p]); else ses.pause(); }, [i]);
  if (!p) return <Bos baslik="Liste bitti." />;
  const gec = () => setI(i + 1), begen = () => { if (!al().fav.sarki.some(x => x.id === p.id)) favDegistir("sarki", sade(p)); gec(); };
  return <div className="oyun"><div className="desteresim" onPointerDown={e => { x0.current = e.clientX; }} onPointerUp={e => { if (x0.current === null) return; const f = e.clientX - x0.current; x0.current = null; if (f > 60) begen(); else if (f < -60) gec(); }}><Resim src={p.album.cover_xl || p.album.cover_medium} ad={p.title} /></div>
    <h2 translate="no">{p.title}</h2><p translate="no">{p.artist.name}</p><div className="dugmeler"><button className="dugme ikincil" onClick={gec}>Geç</button><button className="dugme" onClick={begen}>♥ Beğen</button></div><div className="dugmeler"><a className="dugme ikincil" href={"#/benzer/" + p.id}>Benzer</a><DisaridaAc p={p} sinif="dugme ikincil" /></div><small>Resmi sağa kaydır: beğen · sola kaydır: geç</small></div>;
}
export function TarzSanatcilari({ q }: { q: string }) {
  const s = useVeri(async () => { const pl = (await api("search/playlist?limit=3&q=" + encodeURIComponent(q))).data; if (!pl.length) return [] as Sanatci[]; const t = ((await api("playlist/" + pl[0].id + "/tracks?limit=50")).data || []).filter((p: any) => p?.artist) as Sarki[]; const say = new Map<number, number>(); t.forEach(p => say.set(p.artist.id, (say.get(p.artist.id) || 0) + 1)); return [...new Map(t.map(p => [p.artist.id, p.artist])).values()].sort((a, b) => say.get(b.id)! - say.get(a.id)!).slice(0, 12); }, "ts" + q);
  return <Bolum baslik="Bu tarzdaki sanatçılar"><Yukle s={s} bos={(l: Sanatci[]) => !l.length}>{(l: Sanatci[]) => <div className="serit">{l.map(x => <SanatciKart key={x.id} s={x} />)}</div>}</Yukle></Bolum>;
}
// "Yeni playlist": önce ne tür liste istendiğini sorar, sonra listeyi kendisi hazırlar
const TURSEC = [["Pop", "pop hits"], ["Türkçe Pop", "türkçe pop"], ["Rock", "rock"], ["Türkçe Rap", "türkçe rap"], ["Sakin", "chill"], ["Spor", "workout"], ["Arabesk", "arabesk"], ["Jazz", "jazz"], ["Hip-Hop", "hip hop"], ["R&B", "r&b"], ["Elektronik", "electronic"], ["Dans", "dance"], ["Metal", "metal"], ["Indie", "indie"], ["Akustik", "acoustic"], ["Blues", "blues"], ["Soul", "soul"], ["Funk", "funk"], ["Reggae", "reggae"], ["Latin", "latin"], ["K-Pop", "k-pop"], ["Country", "country"], ["Klasik", "classical"], ["Lo-fi", "lofi"], ["Türkçe Rock", "türkçe rock"], ["Türk Halk Müziği", "türk halk müziği"], ["Türk Sanat Müziği", "türk sanat müziği"], ["Fantezi", "türkçe fantezi"], ["Türkçe Slow", "türkçe slow"], ["Romantik", "romantic"], ["Odaklanma", "focus"], ["Uyku", "sleep"], ["Parti", "party"], ["Yolculuk", "road trip"], ["Nostalji", "nostalji 90lar"], ["80'ler", "80s hits"], ["90'lar", "90s hits"], ["2000'ler", "2000s hits"]];
export function YeniPlaylist({ kapat }: { kapat: () => void }) {
  const [q, setQ] = useState(""); const [n, setN] = useState(20); const [hal, setHal] = useState(""); const [mesgul, setM] = useState(false); const [bos, setBos] = useState(false); const iptal = useRef(false);
  useEffect(() => { iptal.current = false; return () => { iptal.current = true; }; }, []);
  const yap = async (ara: string, ad = ara) => { const t = ara.trim(); if (!t || mesgul) return; setM(true); setHal("Playlist hazırlanıyor…");
    try { let l: Sarki[] = []; const a = (await api("search/artist?limit=5&q=" + encodeURIComponent(t))).data.find((x: Sanatci) => duz(x.name || "") === duz(t) && !(x.nb_fan! < 1000)); const sanatci = !!a;
      if (a) l = (await api("artist/" + a.id + "/top?limit=50")).data;
      else for (const s of tarifCozumle(t).sorgu) { const pl = (await api("search/playlist?limit=4&q=" + encodeURIComponent(s))).data; const g = await Promise.allSettled(pl.map((x: any) => api("playlist/" + x.id + "/tracks?limit=50"))); l.push(...karistir<Sarki>(g.flatMap((x: any) => (x.status === "fulfilled" ? x.value.data || [] : [])))); if (l.length >= n * 2) break; }
      const say = new Map<number, number>(), gor = new Set<string>(), sec = l.filter(p => { if (!p?.preview || !p.artist) return false; const k = duz(p.artist.name) + "|" + duz(p.title); if (gor.has(k) || (!sanatci && (say.get(p.artist.id) || 0) >= 2)) return false; gor.add(k); say.set(p.artist.id, (say.get(p.artist.id) || 0) + 1); return true; }).slice(0, n);
      if (iptal.current) return; if (sec.length) { kapat(); listeEkle(ad.trim(), sec); return; } setHal("Playlist için şarkı bulunamadı. Başka bir şey dene."); } catch { setHal("Playlist hazırlanamadı. Tekrar dene."); } setM(false); };
  if (bos) return <YeniListe kapat={kapat} />;
  return <Pencere baslik="Ne tür bir playlist olsun?" kapat={kapat}><form className="listeek" onSubmit={e => { e.preventDefault(); yap(q); }}>
    <div className="cipler">{TURSEC.map(x => <button type="button" key={x[0]} disabled={mesgul} onClick={() => yap(x[1], x[0])}>{x[0]}</button>)}</div>
    <input type="search" value={q} maxLength={200} onChange={e => setQ(e.target.value)} placeholder="Ya da yaz: yağmurlu hava, Tarkan…" aria-label="Playlist türü veya tarifi" />
    <label>Şarkı sayısı <select value={n} onChange={e => setN(+e.target.value)}>{[10, 20, 30].map(x => <option key={x}>{x}</option>)}</select></label>
    <button className="dugme" disabled={mesgul || !q.trim()}>Otomatik oluştur</button><p role="status">{hal}</p>
    <button type="button" className="dugme ikincil" disabled={mesgul} onClick={() => setBos(true)}>Boş playlist oluştur</button>
    <small>Yazdığın tür, ruh hali veya sanatçıya göre arama yapılır; yapay zekâ servisi kullanılmaz.</small></form></Pencere>;
}
const ADIM = [
  ["🎵", "SONİVA'ya hoş geldin", "Sevdiğin şarkıya beat, melodi ve tını bakımından benzeyen şarkıları bulur. Kısa bir tur atalım."],
  ["🔍", "Ara ve “Benzer” ile bul", "Bir şarkı veya sanatçı arat. Şarkının yanındaki “Benzer” düğmesi, ona en çok benzeyenleri tempo ve benzerlik yüzdesiyle sıralar."],
  ["🧭", "Keşfet", "Günün şarkısı, türler, “Kaydırarak keşfet” ve “İki şarkının ortası” seni yeni müziklerle buluşturur. Ruh haline göre listeler Ana Sayfa'da."],
  ["🎧", "Playlist oluştur", "Elle ekle, tür veya ruh hali yazarak otomatik oluştur. Listeni paylaş, Spotify veya YouTube Music'e aktar."],
  ["👥", "Arkadaşlarınla paylaş", "Arkadaşını takip et, ne dinlediğini gör. Karşılıklı takipleştiğin arkadaşına şarkı gönder; okuyunca “okundu” görürsün, istersen geri alırsın."],
  ["🎮", "Oyunlar ve jokerler", "Şarkıyı tahmin et, zorluğa göre puan kazan. Günde 3 joker hakkın var; her oyunda bir tanesini kullanabilirsin."],
  ["📱", "Telefonuna yükle", "Ayarlar'daki “Uygulamayı indir / yükle” ile SONİVA'yı ana ekranına ekle. Temayı da oradan değiştirebilirsin."],
];
export function Tanitim({ kapat }: { kapat: () => void }) {
  const [i, setI] = useState(0), n = ADIM.length, son = i === n - 1;
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === "ArrowRight") setI(x => Math.min(x + 1, n - 1)); else if (e.key === "ArrowLeft") setI(x => Math.max(x - 1, 0)); }; addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, [n]);
  return <Pencere baslik="Hoş geldin!" kapat={kapat}><div className="hesapic tanitim"><span className="buyukikon" aria-hidden="true">{ADIM[i][0]}</span><h3>{ADIM[i][1]}</h3><p>{ADIM[i][2]}</p>
    <div className="noktalar" role="group" aria-label="Adımlar">{ADIM.map((_, k) => <button key={k} aria-label={"Adım " + (k + 1)} aria-current={k === i ? "step" : undefined} onClick={() => setI(k)} />)}</div>
    <div className="dugmeler">{i > 0 && <button className="dugme ikincil" onClick={() => setI(i - 1)}>Geri</button>}<button className="dugme" onClick={() => (son ? kapat() : setI(i + 1))}>{son ? "Başla" : "İleri"}</button></div>
    {!son && <button className="atla" onClick={kapat}>Atla</button>}</div></Pencere>;
}
