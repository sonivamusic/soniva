// Hesap: Google ile giriş, kullanıcı adı, eşitleme, profil. Klasik sürümle aynı Firebase projesi ve aynı belge biçimi.
import { SevilenSanatcilar } from "./kisisel";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Ben, Sarki, al, bildir, degistir, dizi, oku, resimUygun, sarkilar, useDurum, yerelDegisti } from "./veri";
import { Bolum, Bos, Pencere, Satirlar, Sor, Yukle, git, useVeri } from "./bilesen";

type H = { durum: "yok" | "bekliyor" | "acik" | "kapali" | "hata"; ad: string | null; tercih: any; pencere: boolean; mesaj: string };
const ayar = (window as any).SONIVA_FIREBASE;
let h: H = { durum: ayar ? "bekliyor" : "yok", ad: null, tercih: {}, pencere: false, mesaj: "" };
const dinleyen = new Set<() => void>(); const koy = (y: Partial<H>) => { h = { ...h, ...y }; dinleyen.forEach(f => f()); };
export const useHesap = () => useSyncExternalStore(f => { dinleyen.add(f); return () => { dinleyen.delete(f); }; }, () => h);
export const hesapPenceresi = (pencere = true) => koy({ pencere, mesaj: "" });
const fb = () => (window as any).firebase;
let auth: any, db: any, kim: any = null, bekleyen: any;
const bosTercih = () => ({ favAcik: false, sonAcik: false, acikListeler: [] as any[] });
const bayrak = (k: string, v?: string | null) => { try { if (v === undefined) return localStorage.getItem(k); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} return null; };
const temiz = (v: any) => JSON.parse(JSON.stringify(v));
const birlestir = (a: any[], b: any[]) => [...new Map([...a, ...b].map(x => [x.id, x])).values()];
type V = { fav: any[]; listeler: any[]; son: any[] };
const yerel = (): V => ({ fav: dizi(oku("fav")).slice(0, 500), listeler: dizi(oku("listeler")).slice(0, 200), son: dizi(oku("son")).slice(0, 30) });
const yeniFav = () => { const f = al().fav; return { sanatci: f.sanatci.slice(0, 200), album: f.album.slice(0, 200), liste: f.liste.slice(0, 200) }; };
function uygula(v: Partial<V>, ben?: Ben | null, yf?: any) {
  degistir(d => ({ fav: { ...d.fav, sarki: sarkilar(v.fav), ...(yf === undefined ? {} : { sanatci: dizi(yf?.sanatci), album: dizi(yf?.album), liste: dizi(yf?.liste) }) }, listeler: dizi(v.listeler).filter(x => x && x.ad).map(x => ({ ...x, l: sarkilar(x.l) })), gecmis: sarkilar(v.son), ...(ben === undefined ? {} : { ben: ben && typeof ben == "object" ? ben : {} }) }), true);
}
const profil = (v: V, t: any) => temiz({ uid: kim.uid, fav: t.favAcik ? v.fav : [], son: t.sonAcik ? v.son : [], listeler: v.listeler.filter(x => t.acikListeler.includes(x.id)) });
async function gonder() {
  clearTimeout(bekleyen); if (!kim || !h.ad) return; const v = yerel(), isaret = bayrak("kirli"), b = db.batch();
  const tercih = { ...h.tercih, ben: oku("ben") || {}, yeni: yeniFav() }; h.tercih = tercih;
  b.set(db.doc("users/" + kim.uid), temiz({ kullanici: h.ad, ...v, tercih })); b.set(db.doc("profiles/" + h.ad), profil(v, tercih)); await b.commit();
  if (bayrak("kirli") === isaret) bayrak("kirli", null);
}
const esitlenemedi = () => bildir("Eşitlenemedi. İnternetini kontrol et.");
yerelDegisti.f = () => { if (!ayar) return; bayrak("kirli", String(Date.now() + Math.random())); clearTimeout(bekleyen); bekleyen = setTimeout(() => gonder().catch(esitlenemedi), 2000); };
async function yukle(u: any) {
  kim = u; koy({ ad: null }); if (!u) return;
  const d = await db.doc("users/" + u.uid).get(); if (!d.exists) return;
  const v = d.data(); koy({ ad: v.kullanici, tercih: { ...bosTercih(), ...v.tercih } });
  const sahip = bayrak("sahip"), bt = v.tercih?.ben, dolu = bt && Object.keys(bt).length;
  if (sahip === u.uid) {
    if (!bayrak("kirli")) uygula(v, dolu ? bt : undefined, v.tercih?.yeni); else await gonder();
  } else {
    const y: V = sahip ? { fav: [], listeler: [], son: [] } : yerel(), uzak = v.tercih?.yeni || {}, burada: any = sahip ? {} : yeniFav();
    uygula({ fav: birlestir(dizi(v.fav), y.fav), listeler: birlestir(dizi(v.listeler), y.listeler), son: birlestir(y.son, dizi(v.son)).slice(0, 30) }, dolu ? bt : sahip ? null : undefined,
      { sanatci: birlestir(dizi(uzak.sanatci), dizi(burada.sanatci)), album: birlestir(dizi(uzak.album), dizi(burada.album)), liste: birlestir(dizi(uzak.liste), dizi(burada.liste)) });
    bayrak("sahip", u.uid); await gonder();
  }
}
const bosalt = () => uygula({}, null, null);
async function hesapOlustur(ad: string) {
  const ref = db.doc("usernames/" + ad); if ((await ref.get()).exists) return false;
  const sahip = bayrak("sahip"); if (sahip && sahip !== kim.uid) bosalt();
  const tercih = { ...bosTercih(), ben: oku("ben") || {}, yeni: yeniFav() }, v = yerel(), b = db.batch();
  b.set(ref, { uid: kim.uid }); b.set(db.doc("users/" + kim.uid), temiz({ kullanici: ad, ...v, tercih })); b.set(db.doc("profiles/" + ad), profil(v, tercih)); await b.commit();
  bayrak("sahip", kim.uid); bayrak("kirli", null); koy({ ad, tercih }); return true;
}
const betik = (ad: string) => new Promise((ok, no) => document.head.append(Object.assign(document.createElement("script"), { src: "https://www.gstatic.com/firebasejs/10.12.2/firebase-" + ad + "-compat.js", onload: ok, onerror: no })));
export async function hesapBaslat() {
  if (!ayar) return;
  try {
    if (!fb()) { await betik("app"); await Promise.all([betik("auth"), betik("firestore")]); }
    fb().initializeApp(ayar); auth = fb().auth(); db = fb().firestore();
    auth.onAuthStateChanged((u: any) => { kim = u; koy({ durum: u ? "acik" : "kapali" }); yukle(u).then(() => { if (u && !h.ad) hesapPenceresi(); }).catch(esitlenemedi); });
  } catch { koy({ durum: "hata" }); }
}
const AD = /^[a-z0-9_]{3,20}$/;
export function HesapPenceresi() {
  const s = useHesap(), d = useDurum(); const [ad, setAd] = useState(""); const [ara, setAra] = useState(""); const [silSor, setSilSor] = useState(false);
  const [t, setT] = useState<any>(() => ({ ...bosTercih(), ...h.tercih }));
  useEffect(() => setT({ ...bosTercih(), ...s.tercih }), [s.ad]);
  const dene = (f: () => Promise<unknown>) => async () => { koy({ mesaj: "" }); try { await f(); } catch { koy({ mesaj: "İşlem tamamlanamadı." }); } };
  const giris = dene(async () => { await auth.signInWithPopup(new (fb().auth.GoogleAuthProvider)()); koy({ pencere: false }); });
  const cikis = dene(async () => { await gonder(); await auth.signOut(); bosalt(); bayrak("sahip", null); bayrak("kirli", null); koy({ pencere: false }); });
  const sil = dene(async () => { await kim.reauthenticateWithPopup(new (fb().auth.GoogleAuthProvider)()); clearTimeout(bekleyen); const b = db.batch(); for (const y of ["profiles/" + h.ad, "usernames/" + h.ad, "users/" + kim.uid]) b.delete(db.doc(y)); await b.commit(); koy({ ad: null }); bayrak("sahip", null); bayrak("kirli", null); await kim.delete(); koy({ pencere: false }); });
  const Kutu = ({ v, f, c, ozel }: { v: boolean; f: (x: boolean) => void; c: string; ozel?: boolean }) => <label className="ayar"><span translate={ozel ? "no" : undefined}>{c}</span><input type="checkbox" checked={v} onChange={e => f(e.target.checked)} /></label>;
  return <Pencere baslik="Hesap" kapat={() => koy({ pencere: false })}><div className="hesapic">
    {s.durum === "hata" ? <p>Hesap servisine ulaşılamadı. İnternetini kontrol et.</p> : s.durum === "bekliyor" ? <p>Bağlanılıyor…</p> :
    s.durum === "kapali" ? <><p>Giriş yapınca favorilerin, listelerin ve profilin eşitlenir.</p><button className="dugme" onClick={giris}>Google ile giriş yap</button></> :
    !s.ad ? <form onSubmit={e => { e.preventDefault(); const a = ad.trim().toLowerCase(); if (!AD.test(a)) { koy({ mesaj: "3-20 karakter: a-z, 0-9, _" }); return; } dene(async () => { if (!(await hesapOlustur(a))) koy({ mesaj: "Bu kullanıcı adı alınmış." }); else bildir("Hesabın hazır"); })(); }}>
      <input autoFocus value={ad} onChange={e => setAd(e.target.value)} placeholder="Kullanıcı adı seç" aria-label="Kullanıcı adı seç" maxLength={20} autoCapitalize="none" /><small>3-20 karakter: a-z, 0-9, _</small><button className="dugme">Hesabı oluştur</button><button type="button" className="dugme ikincil" onClick={dene(async () => { await auth.signOut(); koy({ pencere: false }); })}>Çıkış yap</button></form> : <>
      <b translate="no">@{s.ad}</b><button className="dugme" onClick={() => { koy({ pencere: false }); git("#/profil"); }}>Profilimi düzenle</button>
      <Kutu c="Favorilerim herkese açık" v={t.favAcik} f={x => setT({ ...t, favAcik: x })} /><Kutu c="Son dinlediklerim herkese açık" v={t.sonAcik} f={x => setT({ ...t, sonAcik: x })} />
      {!!d.listeler.length && <small>Herkese açık listeler</small>}{d.listeler.map(l => <Kutu key={l.id} ozel c={l.ad} v={t.acikListeler.includes(l.id)} f={x => setT({ ...t, acikListeler: x ? [...t.acikListeler, l.id] : t.acikListeler.filter((i: any) => i !== l.id) })} />)}
      <button className="dugme ikincil" onClick={dene(async () => { h.tercih = { ...h.tercih, favAcik: t.favAcik, sonAcik: t.sonAcik, acikListeler: t.acikListeler }; await gonder(); koy({ mesaj: "Eşitlendi." }); })}>Paylaşımı kaydet</button>
      <form className="yanyana" onSubmit={e => { e.preventDefault(); const a = ara.trim().replace(/^@/, "").toLowerCase(); if (AD.test(a)) { koy({ pencere: false }); git("#/u/" + a); } else koy({ mesaj: "Kullanıcı bulunamadı." }); }}><input value={ara} onChange={e => setAra(e.target.value)} placeholder="Kullanıcı ara" aria-label="Kullanıcı ara" maxLength={21} autoCapitalize="none" /><button className="dugme ikincil">Profili gör</button></form>
      <button className="dugme ikincil" onClick={cikis}>Çıkış yap</button><button className="dugme tehlike" onClick={() => setSilSor(true)}>Hesabımı sil</button></>}
    <p role="status">{s.mesaj}</p><a href="../gizlilik.html" target="_blank" rel="noopener">Gizlilik</a>
  </div>{silSor && <Sor baslik="Hesabın ve buluttaki verilerin silinsin mi?" evet="Hesabı sil" tamam={sil} kapat={() => setSilSor(false)} />}</Pencere>;
}
export function Kilit({ metin, children }: { metin: string; children: React.ReactNode }) {
  const s = useHesap(); if (s.durum === "yok" || s.durum === "acik") return <>{children}</>;
  return <Bos baslik={metin} metin={s.durum === "hata" ? "Hesap servisine ulaşılamadı. İnternetini kontrol et." : undefined}><button className="dugme" disabled={s.durum === "bekliyor"} onClick={() => hesapPenceresi()}>Google ile giriş yap</button><a href="../gizlilik.html">Gizlilik</a></Bos>;
}
export const SIMGELER = ["🎧", "🎤", "🎸", "🎹", "🥁", "🌙", "🔥", "💜"], RENKLER = ["#6b34ff", "#e0367a", "#1d9bf0", "#12a36d", "#f08a1d", "#d93a3a"];
const fotoUygun = (f: unknown): f is string => typeof f == "string" && f.length < 60000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f);
export function Avatar({ boy }: { boy: number }) { const b = useDurum().ben; return <span className="avatar" translate="no" style={{ width: boy, height: boy, fontSize: boy * 0.48, background: RENKLER.includes(b.renk!) ? b.renk : RENKLER[0] }}>{fotoUygun(b.foto) ? <img src={b.foto} alt="" /> : SIMGELER.includes(b.simge!) ? b.simge : SIMGELER[0]}</span>; }
function ProfilIc() {
  const d = useDurum(), s = useHesap(), b = d.ben, dosya = useRef<HTMLInputElement>(null);
  const k = (y: Ben) => degistir(x => ({ ben: { ...x.ben, ...y } }));
  const foto = async (f?: File) => { if (!f) return; const u = URL.createObjectURL(f); try { const r = new Image(); r.src = u; await r.decode(); const n = Math.min(r.naturalWidth, r.naturalHeight), c = Object.assign(document.createElement("canvas"), { width: 192, height: 192 }); c.getContext("2d")!.drawImage(r, (r.naturalWidth - n) / 2, (r.naturalHeight - n) / 2, n, n, 0, 0, 192, 192); const v = c.toDataURL("image/jpeg", 0.8); if (!fotoUygun(v)) throw Error(); k({ foto: v }); } catch { bildir("Bu fotoğraf açılamadı."); } finally { URL.revokeObjectURL(u); } };
  const sayi = [["#/favoriler", "Favoriler", d.fav.sarki.length], ["#/listelerim", "Listelerim", d.listeler.length], ["#/gecmis", "Son dinlenenler", d.gecmis.length]] as const;
  return <><h1>Profil</h1><div className="panel profil"><Avatar boy={112} />{s.ad && <small translate="no">@{s.ad}</small>}
    <input type="text" value={typeof b.ad == "string" ? b.ad : ""} onChange={e => k({ ad: e.target.value })} maxLength={30} placeholder="Adını yaz" aria-label="Adını yaz" translate="no" />
    <textarea value={typeof b.hakkinda == "string" ? b.hakkinda : ""} onChange={e => k({ hakkinda: e.target.value })} maxLength={120} rows={2} placeholder="Hakkında bir şeyler yaz" aria-label="Hakkında" translate="no" />
    <div className="dugmeler"><button className="dugme ikincil" onClick={() => dosya.current!.click()}>Fotoğraf seç</button>{b.foto ? <button className="dugme ikincil" onClick={() => k({ foto: "" })}>Fotoğrafı kaldır</button> : <button className="dugme ikincil" onClick={() => k({ simge: SIMGELER[(SIMGELER.indexOf(b.simge || SIMGELER[0]) + 1) % SIMGELER.length] })}>Simgeyi değiştir</button>}<input ref={dosya} id="bendosya" type="file" accept="image/*" hidden onChange={e => { foto(e.target.files?.[0]); e.target.value = ""; }} /></div>
    <div className="renkler" role="group" aria-label="Profil rengi">{RENKLER.map(r => <button key={r} aria-label={"Profil rengi " + r} aria-pressed={(b.renk || RENKLER[0]) === r} style={{ background: r }} onClick={() => k({ renk: r })} />)}</div>
    {s.durum === "acik" && <button className="dugme ikincil" onClick={() => hesapPenceresi()}>Hesap ve paylaşım ayarları</button>}</div>
    <div className="sayilar">{sayi.map(x => <a key={x[1]} className="panel" href={x[0]}><b>{x[2]}</b><small>{x[1]}</small></a>)}</div><SevilenSanatcilar /></>;
}
export const Profil = () => <Kilit metin="Profilini görmek için giriş yap."><ProfilIc /></Kilit>;
// başkasının profili: yalnızca beklenen alanlar alınır, resimler yalnızca Deezer'dan
const guvenli = (l: any): Sarki[] => sarkilar(l).filter(p => Number.isSafeInteger(p.id) && Number.isSafeInteger(p.artist.id) && typeof p.artist.name == "string").slice(0, 200).map(p => ({ id: p.id, title: p.title.slice(0, 200), preview: "", artist: { id: p.artist.id, name: p.artist.name.slice(0, 100) }, album: { id: Number(p.album?.id) || 0, cover_small: resimUygun(p.album?.cover_small), cover_medium: resimUygun(p.album?.cover_medium) } }));
function Baskasi({ ad }: { ad: string }) {
  const s = useVeri(async () => { const d = await db.doc("profiles/" + ad).get(); if (!d.exists) return []; const v = d.data(); return ([["Favoriler", guvenli(v.fav), false], ["Son dinlenenler", guvenli(v.son), false], ...dizi(v.listeler).slice(0, 20).map(x => [String(x?.ad).slice(0, 60), guvenli(x?.l), true])] as [string, Sarki[], boolean][]).filter(x => x[1].length); }, "u" + ad);
  return <><h1 translate="no">@{ad}</h1><Yukle s={s}>{l => (l.length ? <>{l.map((x, i) => <Bolum key={i} baslik={x[0]}><Satirlar l={x[1]} /></Bolum>)}</> : <Bos baslik="Kullanıcı bulunamadı ya da paylaşılan bir şey yok." />)}</Yukle></>;
}
export const KullaniciSayfa = ({ ad }: { ad: string }) => (AD.test(ad) && ayar ? <Kilit metin="Profilleri görmek için giriş yap."><Baskasi ad={ad} /></Kilit> : <Bos baslik="Kullanıcı bulunamadı." />);
