// Hesap: Google ile giriş, kullanıcı adı, eşitleme, profil. Klasik sürümle aynı Firebase projesi ve aynı belge biçimi.
import { SevilenSanatcilar, istatistik } from "./kisisel";
import { kodla, paylas } from "./oyun";
import { cal } from "./calar";
import { listeEkle } from "./ek";
import { aktarAc } from "./aktarim";
import { Ikon } from "./ikon";
import { ProfilGorunum } from "./profil2";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Logo } from "./ikon";
import { bildirimOkundu, useBildirim } from "./ortakveri";
import { cerceveGecerli, rozetHesapla } from "./rozet";
import { Ben, Sarki, al, bildir, degistir, dizi, favDegistir, gonderAc, haftaAdi, oku, olayEkle, resimUygun, sade, sarkilar, useDurum, yerelDegisti } from "./veri";
import { Bolum, Bos, Kart, Pencere, Satirlar, Sor, Yukle, git } from "./bilesen";

type H = { adT: number; durum: "yok" | "bekliyor" | "acik" | "kapali" | "hata"; ad: string | null; tercih: any; pencere: boolean; mesaj: string };
const ayar = (window as any).SONIVA_FIREBASE;
let h: H = { adT: 0, durum: ayar ? "bekliyor" : "yok", ad: null, tercih: {}, pencere: false, mesaj: "" };
const dinleyen = new Set<() => void>(); const koy = (y: Partial<H>) => { h = { ...h, ...y }; dinleyen.forEach(f => f()); };
export const useHesap = () => useSyncExternalStore(f => { dinleyen.add(f); return () => { dinleyen.delete(f); }; }, () => h);
export const hesapBaglam = () => ({ db, uid: kim?.uid as string | undefined });
export const hesapPenceresi = (pencere = true) => koy({ pencere, mesaj: "" });
const fb = () => (window as any).firebase;
let auth: any, db: any, kim: any = null, bekleyen: any;
const bosTercih = () => ({ favAcik: false, sonAcik: false, kartAcik: false, oyunAcik: false, acikListeler: [] as any[] });
const bayrak = (k: string, v?: string | null) => { try { if (v === undefined) return localStorage.getItem(k); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} return null; };
const temiz = (v: any) => JSON.parse(JSON.stringify(v));
const birlestir = (a: any[], b: any[]) => [...new Map([...a, ...b].map(x => [x.id, x])).values()];
type V = { fav: any[]; listeler: any[]; son: any[] };
const yerel = (): V => ({ fav: dizi(oku("fav")).slice(0, 500), listeler: dizi(oku("listeler")).slice(0, 200), son: dizi(oku("son")).slice(0, 30) });
const yeniFav = () => { const f = al().fav; return { sanatci: f.sanatci.slice(0, 200), album: f.album.slice(0, 200), liste: f.liste.slice(0, 200) }; };
function uygula(v: Partial<V>, ben?: Ben | null, yf?: any) {
  degistir(d => ({ fav: { ...d.fav, sarki: sarkilar(v.fav), ...(yf === undefined ? {} : { sanatci: dizi(yf?.sanatci), album: dizi(yf?.album), liste: dizi(yf?.liste) }) }, listeler: dizi(v.listeler).filter(x => x && x.ad).map(x => ({ ...x, l: sarkilar(x.l) })), gecmis: sarkilar(v.son), ...(ben === undefined ? {} : { ben: ben && typeof ben == "object" ? ben : {} }) }), true);
}
const OLAY = ["liste", "oyun"];
// profilden okunan etkinlikler (başkasından geldiği için süzülür)
const olaylar = (l: any): { t: number; tip: string; ad: string; p?: number }[] => (Array.isArray(l) ? l : []).filter(x => x && OLAY.includes(x.tip) && Number.isSafeInteger(x.t) && typeof x.ad == "string").slice(0, 20).map(x => ({ t: x.t, tip: x.tip, ad: x.ad.slice(0, 60), ...(Number.isSafeInteger(x.p) && x.p > 0 ? { p: Math.min(x.p, 1e7) } : {}) }));
const olaylarim = () => { try { return olaylar(JSON.parse(localStorage.getItem("y_olay") || "[]")); } catch { return []; } };
const hafta = (acik = false) => { const e = oku("y_hafta"); if (!e || e.w !== haftaAdi()) return null; const p = Number.isSafeInteger(e.p) && e.p > 0 ? Math.min(e.p, 1e7) : 0, d = acik && Number.isSafeInteger(e.d) && e.d > 0 ? Math.min(e.d, 1e6) : 0; return p || d ? { w: e.w, p, d } : null; };
const profil = (v: V, t: any) => temiz({ uid: kim.uid, fav: t.favAcik ? v.fav : [], son: t.sonAcik ? v.son : [], ...(t.sonAcik ? { aktif: Date.now() } : {}), ...(hafta(t.sonAcik) ? { hafta: hafta(t.sonAcik) } : {}), ...(olaylarim().length ? { olaylar: olaylarim() } : {}), listeler: v.listeler.filter(x => t.acikListeler.includes(x.id)) });
let adTHam: any = null; // kullanıcı adı son değişim zamanı (Firestore zaman damgası); her kayıtta aynen geri yazılır
async function gonder() {
  clearTimeout(bekleyen); if (!kim || !h.ad) return; const v = yerel(), isaret = bayrak("kirli"), b = db.batch();
  const tercih = { ...h.tercih, ben: oku("ben") || {}, yeni: yeniFav(), joker: oku("y_joker") || undefined }; h.tercih = tercih;
  b.set(db.doc("users/" + kim.uid), { ...temiz({ kullanici: h.ad, ...v, tercih }), ...(adTHam ? { adT: adTHam } : {}) }); b.set(db.doc("profiles/" + h.ad), profil(v, tercih)); const hf = hafta(tercih.sonAcik); if (hf) b.set(db.doc("sira/" + hf.w + "/kisiler/" + h.ad), { uid: kim.uid, p: hf.p, ...(hf.d ? { d: hf.d } : {}) }); await b.commit();
  if (bayrak("kirli") === isaret) bayrak("kirli", null);
  if (tercih.kartAcik) await kartYaz().catch(() => {});
}
// Profil kartı (ad, hakkında, fotoğraf): ayrı belge, yalnızca kullanıcı açarsa. Klasik sürüm bu belgeye dokunmaz.
const kart = (b: any) => temiz({ uid: kim.uid, ad: String(b.ad || "").slice(0, 30), hakkinda: String(b.hakkinda || "").slice(0, 120), foto: fotoUygun(b.foto) ? b.foto : "", simge: String(b.simge || "").slice(0, 8), renk: String(b.renk || "").slice(0, 7), kapak: kapakUygun(b.kapak) ? b.kapak : "", turler: dizi(b.turler).filter(x => typeof x == "string").slice(0, 3).map(x => x.slice(0, 20)), tur: String(enCokTur() || "").slice(0, 30), cerceve: cerceveGecerli(b.cerceve) ? b.cerceve : "", uye: (ilkKayit() || Infinity) < Date.UTC(2027, 0, 1) });
const enCokTur = () => Object.entries(istatistik().t).sort((a, b) => b[1] - a[1])[0]?.[0], ilkKayit = () => { const t = Date.parse(kim?.metadata?.creationTime || ""); return isNaN(t) ? 0 : t; };
const kartYaz = () => db.doc("kartlar/" + h.ad).set(kart(oku("ben") || {}));
export { ilkKayit };
// Belgeyi canlı izler: değişince ekran kendiliğinden güncellenir. Okunamazsa 30 saniyede bir yeniden dener.
function useCanli(yol: string) {
  const [x, setX] = useState<{ bitti: boolean; hata?: boolean; v: any }>({ bitti: false, v: null });
  useEffect(() => {
    let canli = true, kapat: any, t: any; setX({ bitti: false, v: null });
    const geldi = (d: any) => canli && setX({ bitti: true, v: d.exists ? d.data() : null });
    const olmadi = () => { if (!canli) return; setX({ bitti: true, hata: true, v: null }); clearTimeout(t); t = setTimeout(bagla, 30000); };
    function bagla() { try { kapat?.(); const r = db.doc(yol); if (r.onSnapshot) kapat = r.onSnapshot(geldi, olmadi); else r.get().then(geldi, olmadi); } catch { olmadi(); } }
    bagla(); addEventListener("soniva-tazele", bagla);
    return () => { canli = false; clearTimeout(t); kapat?.(); removeEventListener("soniva-tazele", bagla); };
  }, [yol]);
  return x;
}
// arkadaş listesi başka cihazdan değişirse burada da güncellenir
let izleKapat: any;
function izle(uid: string) { izleKapat?.(); izleKapat = db.doc("users/" + uid).onSnapshot?.((d: any) => { if (!d.exists || d.metadata?.hasPendingWrites || kim?.uid !== uid || !h.ad) return; const yeni = arkadaslar(d.data().tercih), tl = takipListe(d.data().tercih); if (yeni.join() !== arkadaslar(h.tercih).join() || JSON.stringify(tl) !== JSON.stringify(takipListe(h.tercih))) koy({ tercih: { ...h.tercih, arkadaslar: yeni, takipListe: tl } }); }, () => {}); }
async function paylasimKaydet(t: any) {
  const eski = !!h.tercih.kartAcik; let kartAcik = !!t.kartAcik, olmadi = false, kod = "";
  if (kartAcik !== eski || kartAcik) try { await (kartAcik ? kartYaz() : db.doc("kartlar/" + h.ad).delete()); } catch (e: any) { olmadi = true; kartAcik = eski; kod = String(e?.code || e?.message || "").slice(0, 60); }
  for (const id of (t.acikListeler || []).filter((x: any) => !(h.tercih.acikListeler || []).includes(x))) { const ad = al().listeler.find(x => x.id === id)?.ad; if (ad) olayEkle({ tip: "liste", ad }); }
  h.tercih = { ...h.tercih, favAcik: t.favAcik, sonAcik: t.sonAcik, oyunAcik: !!t.oyunAcik, acikListeler: t.acikListeler, kartAcik }; await gonder(); koy({ tercih: h.tercih, mesaj: olmadi ? "Profil kartı kaydedilemedi. (" + kod + ")" : "Eşitlendi." });
}
// Arkadaş listesi kişiye özeldir (users belgesinde tercih.arkadaslar)
const arkadaslar = (t: any): string[] => dizi<any>(t?.arkadaslar).filter(x => typeof x == "string" && AD.test(x)).slice(0, 200);
async function arkadasDegistir(ad: string, ekle: boolean) {
  if (!h.ad) { hesapPenceresi(); return false; }
  if (ekle) {
    if (ad === h.ad) { bildir("Kendini takip edemezsin."); return false; }
    try { if (!(await db.doc("profiles/" + ad).get()).exists) { bildir("Kullanıcı bulunamadı."); return false; } } catch { bildir("İşlem tamamlanamadı."); return false; }
  }
  const once = h.tercih, l = arkadaslar(once).filter(x => x !== ad);
  if (ekle && l.length >= 200) { bildir("Takip listen dolu."); return false; }
  koy({ tercih: { ...once, arkadaslar: ekle ? [ad, ...l] : l } });
  try { await gonder(); } catch { koy({ tercih: once }); bildir("Eşitlenemedi. İnternetini kontrol et."); return false; }
  await takipciYaz(ad, ekle).catch(() => {});
  // karşı tarafın gelen kutusuna "seni takip etti" bildirimi (en iyi çaba; aynı kişi için tek belge, takip bırakılınca silinir)
  try { const r = db.doc("gelen/" + ad + "/ogeler/" + h.ad + "_takip"); if (ekle) await r.set(temiz({ kimden: h.ad, uid: kim.uid, t: Date.now(), tip: "takip", ad: h.ad })); else await r.delete(); } catch {}
  bildir(ekle ? "Takip ediliyor" : "Takip bırakıldı"); return true;
}
// Takip edilen playlist'ler (kişiye özel, tercih.takipListe): { u: sahibi, id: liste no, ad }
type TL = { u: string; id: number | string; ad: string };
const takipListe = (t: any): TL[] => dizi<any>(t?.takipListe).filter(x => x && typeof x.u == "string" && AD.test(x.u) && (typeof x.id == "number" || (typeof x.id == "string" && x.id.length < 40)) && typeof x.ad == "string").map(x => ({ u: x.u, id: x.id, ad: x.ad.slice(0, 60) })).slice(0, 100);
async function listeTakipDegistir(u: string, id: number | string, ad: string, ekle: boolean) {
  if (!h.ad) { hesapPenceresi(); return false; }
  if (ekle && u === h.ad) { bildir("Kendi playlist'ini takip edemezsin."); return false; }
  const once = h.tercih, l = takipListe(once).filter(x => !(x.u === u && x.id === id));
  if (ekle && l.length >= 100) { bildir("Takip listen dolu."); return false; }
  koy({ tercih: { ...once, takipListe: ekle ? [{ u, id, ad }, ...l] : l } });
  try { await gonder(); } catch { koy({ tercih: once }); bildir("Eşitlenemedi. İnternetini kontrol et."); return false; }
  bildir(ekle ? "Playlist takip ediliyor" : "Playlist takibi bırakıldı"); return true;
}
// Takipçiler: takipciler/{takip edilen}/kisiler/{takip eden}. Listeyi sahibi görür; sahibi açarsa herkes.
async function takipciYaz(ad: string, ekle: boolean) {
  const r = db.doc("takipciler/" + ad + "/kisiler/" + h.ad); if (!ekle) return r.delete();
  const p = await db.doc("profiles/" + ad).get(); await r.set({ uid: kim.uid, hedef: p.data().uid });
}
function useTakipciler(ad: string, sahip: string | undefined) {
  const [x, setX] = useState<{ bitti: boolean; l: string[] | null }>({ bitti: false, l: null });
  useEffect(() => {
    let canli = true, kapat: any, t: any; setX({ bitti: false, l: null }); if (!sahip) return;
    const geldi = (q: any) => canli && setX({ bitti: true, l: q.docs.filter((d: any) => AD.test(d.id) && d.data().hedef === sahip).map((d: any) => d.id).slice(0, 500) });
    const olmadi = () => { if (!canli) return; setX({ bitti: true, l: null }); clearTimeout(t); t = setTimeout(bagla, 30000); };
    function bagla() { try { kapat?.(); const c = db.collection("takipciler/" + ad + "/kisiler").limit(500); if (c.onSnapshot) kapat = c.onSnapshot(geldi, olmadi); else c.get().then(geldi, olmadi); } catch { olmadi(); } }
    bagla(); return () => { canli = false; clearTimeout(t); kapat?.(); };
  }, [ad, sahip]);
  return x;
}
async function takipcileriTemizle() {
  const sil = (y: string) => db.doc(y).delete().catch(() => {});
  try { const q = await db.collection("takipciler/" + h.ad + "/kisiler").limit(500).get(); await Promise.all(q.docs.map((d: any) => sil("takipciler/" + h.ad + "/kisiler/" + d.id))); } catch {}
  await Promise.all([...arkadaslar(h.tercih).map(x => sil("takipciler/" + x + "/kisiler/" + h.ad)), sil("takipciler/" + h.ad)]);
}
function Takipciler() {
  const s = useHesap(), t = useTakipciler(s.ad!, kim?.uid), ayarDoc = useCanli("takipciler/" + s.ad), acik = ayarDoc.v?.acik === true;
  const ac = async (v: boolean) => { try { await db.doc("takipciler/" + s.ad).set({ uid: kim.uid, acik: v }); bildir("Eşitlendi."); } catch { bildir("İşlem tamamlanamadı."); } };
  return <><label className="ayar"><span>Takipçi sayımı ve listemi herkese göster</span><input type="checkbox" checked={acik} onChange={e => ac(e.target.checked)} /></label>
    {!t.bitti ? <p className="soluk">Yükleniyor…</p> : !t.l ? <Bos baslik="Takipçiler şu anda okunamıyor." /> : !t.l.length ? <Bos baslik="Henüz takipçin yok." /> : <><p className="soluk">{`${t.l.length} takipçi`}</p><ul>{t.l.map(x => <KisiSatiri key={x} ad={x} />)}</ul></>}</>;
}
const esitlenemedi = () => bildir("Eşitlenemedi. İnternetini kontrol et.");
yerelDegisti.f = () => { if (!ayar) return; bayrak("kirli", String(Date.now() + Math.random())); clearTimeout(bekleyen); bekleyen = setTimeout(() => gonder().catch(esitlenemedi), 2000); };
async function yukle(u: any) {
  kim = u; adTHam = null; izleKapat?.(); izleKapat = null; koy({ ad: null, adT: 0 }); if (!u) return;
  const d = await db.doc("users/" + u.uid).get(); if (!d.exists) return;
  const v = d.data(); adTHam = v.adT || null; jokerBirlestir(v.tercih?.joker); koy({ adT: ms(v.adT), ad: v.kullanici, tercih: { ...bosTercih(), ...v.tercih } }); setTimeout(() => izle(u.uid), 0);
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
// Oyun jokerleri hesaba bağlı (tercih.joker = { g: gün, n: kullanılan }); aynı günde cihazlar arasında büyük olan geçerli
function jokerBirlestir(c: any) {
  const d = new Date(), bugun = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(), gec = (x: any) => (x && typeof x.g == "string" && Number.isSafeInteger(x.n) && x.n >= 0 ? { g: x.g, n: x.n } : null), a = gec(c), b = gec(oku("y_joker"));
  const s = a && b && a.g === bugun && b.g === bugun ? { g: bugun, n: Math.max(a.n, b.n) } : a && a.g === bugun ? a : b && b.g === bugun ? b : null;
  try { if (s) localStorage.setItem("y_joker", JSON.stringify(s)); else localStorage.removeItem("y_joker"); } catch {}
}
const bosalt = () => { try { localStorage.removeItem("y_olay"); localStorage.removeItem("y_hafta"); localStorage.removeItem("y_joker"); } catch {} uygula({}, null, null); };
const ms = (t: any) => (typeof t?.toMillis == "function" ? Number(t.toMillis()) || 0 : 0);
const SURE_AD = 7 * 864e5;
const eskiAdlar = (t: any): string[] => dizi<any>(t?.eskiAdlar).filter(x => typeof x == "string" && AD.test(x)).slice(0, 5);
export const adHakki = () => (h.adT ? h.adT + SURE_AD : 0);
// Kullanıcı adını değiştirir; eski ad yeni adı gösteren bir yönlendirme olarak kalır. Boş dönerse tamam, doluysa hata metni.
async function adDegistir(yeni: string): Promise<string> {
  const eski = h.ad; if (!kim || !eski) return "İşlem tamamlanamadı.";
  if (!AD.test(yeni)) return "3-20 karakter: a-z, 0-9, _";
  if (yeni === eski) return "Bu zaten kullanıcı adın.";
  if (adHakki() > Date.now()) return "Kullanıcı adını haftada bir kez değiştirebilirsin.";
  // alınmış sayılmaz: benim eski adım ya da değişimden 30 gün geçmiş eski ad
  const var_ = await db.doc("usernames/" + yeni).get();
  if (var_.exists) { const u = var_.data(), sb = ms(u.sb); if (!u.yeni || !(u.uid === kim.uid || (sb && sb + 30 * 864e5 <= Date.now()))) return "Bu kullanıcı adı alınmış."; }
  await gonder();
  const v = yerel(), tercih = { ...h.tercih, ben: oku("ben") || {}, yeni: yeniFav(), eskiAdlar: [eski, ...eskiAdlar(h.tercih).filter(x => x !== eski && x !== yeni)].slice(0, 5) };
  const [ayar, kartVar, ...hedefler] = await Promise.all([db.doc("takipciler/" + eski).get(), db.doc("kartlar/" + eski).get().catch(() => null),
    ...arkadaslar(tercih).map(x => db.doc("takipciler/" + x + "/kisiler/" + eski).get().then((d: any) => (d.exists ? [x, d.data().hedef] : null)).catch(() => null))]);
  const b = db.batch(), pr = (a: string) => db.doc("profiles/" + a);
  b.set(db.doc("usernames/" + yeni), { uid: kim.uid }); b.update(db.doc("usernames/" + eski), { yeni, sb: fb().firestore.FieldValue.serverTimestamp() });
  b.set(db.doc("users/" + kim.uid), { ...temiz({ kullanici: yeni, ...v, tercih }), adT: fb().firestore.FieldValue.serverTimestamp() });
  b.set(pr(yeni), profil(v, tercih)); b.delete(pr(eski));
  if (kartVar?.exists) { if (tercih.kartAcik) b.set(db.doc("kartlar/" + yeni), kart(oku("ben") || {})); b.delete(db.doc("kartlar/" + eski)); }
  await b.commit();
  const g = await db.doc("users/" + kim.uid).get().catch(() => null); adTHam = g?.data?.()?.adT || null;
  h.tercih = tercih; koy({ ad: yeni, adT: ms(adTHam) || Date.now(), tercih });
  // yeni ad kayıtlıyken: takipçi ayarı ve benim takip kayıtlarım yeni ada taşınır (başarısız olursa bir sonraki açılışta yeniden denenir)
  bayrak("y_tasima", JSON.stringify({ eski, yeni, ayar: ayar.exists ? !!ayar.data().acik : null, hedefler: hedefler.filter(Boolean) }));
  await tasimaBitir().catch(() => {});
  return "";
}
async function tasimaBitir() {
  const r = bayrak("y_tasima"); if (!r || !kim) return; let t: any; try { t = JSON.parse(r); } catch { bayrak("y_tasima", null); return; }
  if (t.yeni !== h.ad || !AD.test(t.eski) || !AD.test(t.yeni)) { bayrak("y_tasima", null); return; }
  const b = db.batch();
  if (t.ayar !== null) { b.set(db.doc("takipciler/" + t.yeni), { uid: kim.uid, acik: !!t.ayar }); }
  for (const [x, hedef] of t.hedefler as [string, string][]) if (AD.test(x) && typeof hedef == "string") { b.set(db.doc("takipciler/" + x + "/kisiler/" + t.yeni), { uid: kim.uid, hedef }); b.delete(db.doc("takipciler/" + x + "/kisiler/" + t.eski)); }
  await b.commit(); if (t.ayar !== null) await db.doc("takipciler/" + t.eski).delete().catch(() => {}); bayrak("y_tasima", null);
}
// Takip ettiğim biri adını değiştirdiyse listemdeki adı güncellerim (en çok 12 saatte bir bakılır)
async function adlariDuzelt() {
  if (!kim || !h.ad) return; const t = h.tercih, adlar = [...new Set([...arkadaslar(t), ...takipListe(t).map(x => x.u)])]; if (!adlar.length) return;
  if (Date.now() - (Number(bayrak("y_adkontrol")) || 0) < 12 * 36e5) return; bayrak("y_adkontrol", String(Date.now()));
  const harita = new Map<string, string>();
  await Promise.all(adlar.map(async a => { try { let x = a; for (let i = 0; i < 5; i++) { const d = await db.doc("usernames/" + x).get(), y = d.exists && d.data().yeni; if (typeof y != "string" || !AD.test(y)) break; x = y; } if (x !== a) harita.set(a, x); } catch {} }));
  if (!harita.size) return;
  const f = (a: string) => harita.get(a) || a, once = arkadaslar(t);
  koy({ tercih: { ...t, arkadaslar: [...new Set(once.map(f))].filter(x => x !== h.ad), takipListe: takipListe(t).map(x => ({ ...x, u: f(x.u) })) } }); await gonder();
  for (const [a, y] of harita) if (once.includes(a)) { await takipciYaz(y, true).catch(() => {}); db.doc("takipciler/" + a + "/kisiler/" + h.ad).delete().catch(() => {}); }
}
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
    auth.onAuthStateChanged((u: any) => { kim = u; koy({ durum: u ? "acik" : "kapali" }); yukle(u).then(() => { if (u && !h.ad) hesapPenceresi(); else if (u) tasimaBitir().then(adlariDuzelt).catch(() => {}); }).catch(esitlenemedi); });
  } catch { koy({ durum: "hata" }); }
}
const AD = /^[a-z0-9_]{3,20}$/;
export function HesapPenceresi({ kapi }: { kapi?: boolean }) {
  const s = useHesap(), d = useDurum(); const [ad, setAd] = useState(""); const [silSor, setSilSor] = useState(false);
  const [t, setT] = useState<any>(() => ({ ...bosTercih(), ...h.tercih }));
  useEffect(() => setT({ ...bosTercih(), ...s.tercih }), [s.ad]);
  const kayitli = { ...bosTercih(), ...s.tercih }, degisti = JSON.stringify([t.favAcik, t.sonAcik, !!t.kartAcik, !!t.oyunAcik, t.acikListeler]) !== JSON.stringify([kayitli.favAcik, kayitli.sonAcik, !!kayitli.kartAcik, !!kayitli.oyunAcik, kayitli.acikListeler]);
  const dene = (f: () => Promise<unknown>) => async () => { koy({ mesaj: "" }); try { await f(); } catch { koy({ mesaj: "İşlem tamamlanamadı." }); } };
  // Uygulama içi tarayıcılarda (Google izin vermez) ya da açılır pencere engellenirse giriş takılabilir: ipucu göster
  const gomulu = /Electron|\bClaude\/|; wv\)|FBAN|FBAV|Instagram/.test(navigator.userAgent);
  const giris = dene(async () => {
    const t = setTimeout(() => koy({ mesaj: "Giriş penceresi açılmıyor mu? Siteyi Chrome, Edge veya Safari'de aç." }), gomulu ? 0 : 15000);
    try { await auth.signInWithPopup(new (fb().auth.GoogleAuthProvider)()); koy({ pencere: false, mesaj: "" }); }
    catch (e: any) { const k = String(e?.code); koy({ mesaj: k === "auth/popup-blocked" ? "Açılır pencere engellendi. Tarayıcıda bu site için izin ver." : k === "auth/popup-closed-by-user" || k === "auth/cancelled-popup-request" ? "Giriş penceresi kapatıldı." : k === "auth/unauthorized-domain" ? "Bu adres için giriş izni yok." : "Giriş yapılamadı. Siteyi Chrome, Edge veya Safari'de açıp tekrar dene." }); }
    finally { clearTimeout(t); }
  });
  const linkKopyala = async () => { try { await navigator.clipboard.writeText(location.href); bildir("Adres kopyalandı, tarayıcına yapıştır."); } catch { window.prompt("SONİVA", location.href); } };
  const cikis = dene(async () => { await gonder(); await auth.signOut(); bosalt(); bayrak("sahip", null); bayrak("kirli", null); koy({ pencere: false }); });
  const sil = dene(async () => { await kim.reauthenticateWithPopup(new (fb().auth.GoogleAuthProvider)()); clearTimeout(bekleyen); await takipcileriTemizle(); try { await db.doc("kartlar/" + h.ad).delete(); } catch (e) { if (h.tercih.kartAcik) throw e; } const b = db.batch(); await Promise.all(eskiAdlar(h.tercih).map(x => db.doc("usernames/" + x).delete().catch(() => {}))); for (const y of ["profiles/" + h.ad, "usernames/" + h.ad, "users/" + kim.uid]) b.delete(db.doc(y)); await b.commit(); koy({ ad: null }); bayrak("sahip", null); bayrak("kirli", null); await kim.delete(); koy({ pencere: false }); });
  const Kutu = ({ v, f, c, ozel }: { v: boolean; f: (x: boolean) => void; c: string; ozel?: boolean }) => <label className="ayar"><span translate={ozel ? "no" : undefined}>{c}</span><input type="checkbox" checked={v} onChange={e => f(e.target.checked)} /></label>;
  // kapi: giriş yapılmadan uygulama kullanılamaz; pencere yerine tam sayfa giriş ekranı
  const kap = (c: React.ReactNode) => kapi ? <main className="girisekrani"><Logo boy={64} /><h1>SONİVA</h1><p className="soluk">Devam etmek için giriş yap.</p>{c}</main> : <Pencere baslik="Hesap" kapat={() => koy({ pencere: false })}>{c}</Pencere>;
  return kap(<><div className="hesapic">
    {s.durum === "hata" ? <><p>Hesap servisine ulaşılamadı. İnternetini kontrol et.</p><button className="dugme" onClick={() => location.reload()}>Tekrar dene</button></> : s.durum === "bekliyor" ? <p>Bağlanılıyor…</p> :
    s.durum === "kapali" ? <><p>Giriş yapınca favorilerin, listelerin ve profilin eşitlenir.</p><button className="dugme" onClick={giris}>Google ile giriş yap</button>{gomulu && <><small>Bu pencerede Google girişi çalışmayabilir.</small><button className="dugme ikincil" onClick={linkKopyala}>Adresi kopyala (Chrome / Edge'de aç)</button></>}</> :
    !s.ad ? <form onSubmit={e => { e.preventDefault(); const a = ad.trim().toLowerCase(); if (!AD.test(a)) { koy({ mesaj: "3-20 karakter: a-z, 0-9, _" }); return; } dene(async () => { if (!(await hesapOlustur(a))) koy({ mesaj: "Bu kullanıcı adı alınmış." }); else bildir("Hesabın hazır"); })(); }}>
      <input autoFocus value={ad} onChange={e => setAd(e.target.value)} placeholder="Kullanıcı adı seç" aria-label="Kullanıcı adı seç" maxLength={20} autoCapitalize="none" /><small>3-20 karakter: a-z, 0-9, _</small><button className="dugme">Hesabı oluştur</button><button type="button" className="dugme ikincil" onClick={dene(async () => { await auth.signOut(); koy({ pencere: false }); })}>Çıkış yap</button></form> : <>
      <div className="hesapust"><Avatar boy={56} /><span translate="no"><b>{d.ben.ad || "@" + s.ad}</b><small>@{s.ad}</small></span></div>
      <div className="hizli">{([["#/u/" + s.ad, "Profilim nasıl görünüyor"]] as const).map(x => <button key={x[0]} className="dugme ikincil" onClick={() => { koy({ pencere: false }); git(x[0]); }}>{x[1]}</button>)}</div>
      <h3>Profili düzenle</h3><ProfilDuzenle />
      <h3>Herkese açık olanlar</h3><small>Kapalı olan hiçbir şey başkalarına görünmez.</small>
      <Kutu c="Adım, fotoğrafım ve hakkımda yazım herkese açık" v={t.kartAcik} f={x => setT({ ...t, kartAcik: x })} />
      <Kutu c="Favorilerim herkese açık" v={t.favAcik} f={x => setT({ ...t, favAcik: x })} /><Kutu c="Son dinlediklerim herkese açık" v={t.sonAcik} f={x => setT({ ...t, sonAcik: x })} />
      {!!d.listeler.length && <small>Herkese açık listeler</small>}{d.listeler.map(l => <Kutu key={l.id} ozel c={l.ad} v={t.acikListeler.includes(l.id)} f={x => setT({ ...t, acikListeler: x ? [...t.acikListeler, l.id] : t.acikListeler.filter((i: any) => i !== l.id) })} />)}
      <button className="dugme" disabled={!degisti} onClick={dene(() => paylasimKaydet(t))}>Kaydet</button>
      {degisti && <small>Kaydedilmemiş değişiklikler var.</small>}
      <button className="dugme ikincil" onClick={() => paylas("SONİVA: @" + s.ad, location.origin + location.pathname + "#/u/" + s.ad)}>Profil linkimi paylaş</button>
      <button className="dugme ikincil" onClick={cikis}>Çıkış yap</button><button className="dugme tehlike" onClick={() => setSilSor(true)}>Hesabımı sil</button></>}
    <p role="status">{s.mesaj}</p><a href="../gizlilik.html" target="_blank" rel="noopener">Gizlilik</a>
  </div>{silSor && <Sor baslik="Hesabın ve buluttaki verilerin silinsin mi?" evet="Hesabı sil" tamam={sil} kapat={() => setSilSor(false)} />}</>);
}
export function Kilit({ metin, children }: { metin: string; children: React.ReactNode }) {
  const s = useHesap(); if (s.durum === "yok" || s.durum === "acik") return <>{children}</>;
  return <Bos baslik={metin} metin={s.durum === "hata" ? "Hesap servisine ulaşılamadı. İnternetini kontrol et." : undefined}><button className="dugme" disabled={s.durum === "bekliyor"} onClick={() => hesapPenceresi()}>Google ile giriş yap</button><a href="../gizlilik.html">Gizlilik</a></Bos>;
}
export const SIMGELER = ["🎧", "🎤", "🎸", "🎹", "🥁", "🌙", "🔥", "💜"], RENKLER = ["#6b34ff", "#e0367a", "#1d9bf0", "#12a36d", "#f08a1d", "#d93a3a", "#00b8d9", "#14b8a6", "#84cc16", "#eab308", "#f97316", "#ef4444", "#ec4899", "#a855f7", "#8b5cf6", "#6366f1", "#64748b", "#78716c"];
const kapakUygun = (f: unknown): f is string => typeof f == "string" && f.length < 60000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f);
const TURSEC = ["Pop", "Rock", "Hip-Hop", "Elektronik", "Caz", "Klasik", "Arabesk", "Türkçe Pop"];
const fotoUygun = (f: unknown): f is string => typeof f == "string" && f.length < 60000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f);
export function Avatar({ boy }: { boy: number }) { return <Yuz boy={boy} b={useDurum().ben} />; }
export function Yuz({ boy, b }: { boy: number; b: Ben }) { return <span className={"avatar" + (cerceveGecerli(b.cerceve) ? " cb-" + b.cerceve : "")} translate="no" style={{ width: boy, height: boy, fontSize: boy * 0.48, background: RENKLER.includes(b.renk!) ? b.renk : RENKLER[0] }}>{fotoUygun(b.foto) ? <img src={b.foto} alt="" /> : SIMGELER.includes(b.simge!) ? b.simge : SIMGELER[0]}</span>; }
function ProfilDuzenle() {
  const d = useDurum(), b = d.ben, dosya = useRef<HTMLInputElement>(null), kdosya = useRef<HTMLInputElement>(null);
  const kapak = async (f?: File) => { if (!f) return; const u = URL.createObjectURL(f); try { const r = new Image(); r.src = u; await r.decode(); const o = Math.min(1, 640 / r.naturalWidth), w = Math.round(r.naturalWidth * o), h2 = Math.round(r.naturalHeight * o), c = Object.assign(document.createElement("canvas"), { width: 640, height: 240 }); const m = Math.max(640 / w, 240 / h2); c.getContext("2d")!.drawImage(r, (640 - w * m) / 2, (240 - h2 * m) / 2, w * m, h2 * m); const v = c.toDataURL("image/jpeg", 0.6); if (!kapakUygun(v)) throw Error(); k({ kapak: v }); } catch { bildir("Bu fotoğraf açılamadı."); } finally { URL.revokeObjectURL(u); } };
  const k = (y: Ben) => degistir(x => ({ ben: { ...x.ben, ...y } }));
  const foto = async (f?: File) => { if (!f) return; const u = URL.createObjectURL(f); try { const r = new Image(); r.src = u; await r.decode(); const n = Math.min(r.naturalWidth, r.naturalHeight), c = Object.assign(document.createElement("canvas"), { width: 192, height: 192 }); c.getContext("2d")!.drawImage(r, (r.naturalWidth - n) / 2, (r.naturalHeight - n) / 2, n, n, 0, 0, 192, 192); const v = c.toDataURL("image/jpeg", 0.8); if (!fotoUygun(v)) throw Error(); k({ foto: v }); } catch { bildir("Bu fotoğraf açılamadı."); } finally { URL.revokeObjectURL(u); } };
  return <div className="pduzenle">
    <AdDegistir />
    <input type="text" value={typeof b.ad == "string" ? b.ad : ""} onChange={e => k({ ad: e.target.value })} maxLength={30} placeholder="Adını yaz" aria-label="Adını yaz" translate="no" />
    <textarea value={typeof b.hakkinda == "string" ? b.hakkinda : ""} onChange={e => k({ hakkinda: e.target.value })} maxLength={120} rows={2} placeholder="Hakkında bir şeyler yaz" aria-label="Hakkında" translate="no" />
    <div className="dugmeler"><button className="dugme ikincil" onClick={() => dosya.current!.click()}>Fotoğraf seç</button>{b.foto ? <button className="dugme ikincil" onClick={() => k({ foto: "" })}>Fotoğrafı kaldır</button> : <button className="dugme ikincil" onClick={() => k({ simge: SIMGELER[(SIMGELER.indexOf(b.simge || SIMGELER[0]) + 1) % SIMGELER.length] })}>Simgeyi değiştir</button>}<input ref={dosya} id="bendosya" type="file" accept="image/*" hidden onChange={e => { foto(e.target.files?.[0]); e.target.value = ""; }} /></div>
    <div className="dugmeler"><button className="dugme ikincil" onClick={() => kdosya.current!.click()}>Kapak fotoğrafı seç</button>{b.kapak && <button className="dugme ikincil" onClick={() => k({ kapak: "" })}>Kapağı kaldır</button>}<input ref={kdosya} type="file" accept="image/*" hidden onChange={e => { kapak(e.target.files?.[0]); e.target.value = ""; }} /></div>
    <div className="p2turs" role="group" aria-label="Sevdiğin türler (en çok 3)">{TURSEC.map(t => { const a = (b.turler || []).includes(t); return <button key={t} type="button" aria-pressed={a} onClick={() => { const l = b.turler || []; k({ turler: a ? l.filter(x => x !== t) : l.length < 3 ? [...l, t] : l }); }}>{t}</button>; })}</div>
    <div className="renkler" role="group" aria-label="Profil rengi">{RENKLER.map(r => <button key={r} aria-label={"Profil rengi " + r} aria-pressed={(b.renk || RENKLER[0]) === r} style={{ background: r }} onClick={() => k({ renk: r })} />)}</div>
    </div>;
}
function AdDegistir() {
  const s = useHesap(); const [a, setA] = useState(""), [sor, setSor] = useState(false), [m, setM] = useState(""), [mesgul, setMesgul] = useState(false);
  if (s.durum !== "acik" || !s.ad) return null;
  const hak = adHakki(), bekle = hak > Date.now(), yeni = a.trim().toLowerCase();
  const yap = async () => { setSor(false); setMesgul(true); setM(""); try { const r = await adDegistir(yeni); if (r) setM(r); else { setA(""); bildir("Kullanıcı adın değişti"); } } catch { setM("İşlem tamamlanamadı."); } setMesgul(false); };
  return <div className="adduzen"><b>Kullanıcı adı</b><small translate="no">@{s.ad}</small>
    <input type="text" value={a} onChange={e => setA(e.target.value)} placeholder="Yeni kullanıcı adı" aria-label="Yeni kullanıcı adı" maxLength={20} autoCapitalize="none" translate="no" disabled={bekle || mesgul} />
    <button className="dugme ikincil" disabled={bekle || mesgul || !AD.test(yeni) || yeni === s.ad} onClick={() => setSor(true)}>Kullanıcı adını değiştir</button>
    <small>{bekle ? "Bir sonraki değiştirme hakkın: " + new Date(hak).toLocaleDateString(document.documentElement.lang || "tr", { day: "numeric", month: "long" }) : "Haftada bir kez değiştirebilirsin. 3-20 karakter: a-z, 0-9, _"}</small>
    {m && <small role="alert">{m}</small>}
    {sor && <Sor baslik={`Kullanıcı adın @${s.ad} yerine @${yeni} olsun mu? Bir hafta boyunca tekrar değiştiremezsin.`} evet="Değiştir" tamam={yap} kapat={() => setSor(false)} />}</div>;
}
function ProfilIc() {
  const d = useDurum(), s = useHesap(), b = d.ben;
  const tk = useTakipciler(s.ad || "", s.ad ? kim?.uid : undefined);
  const renk = RENKLER.includes(b.renk!) ? b.renk! : RENKLER[0], ct = Date.parse(kim?.metadata?.creationTime || "");
  return <ProfilGorunum d={d} ad={s.ad} kapak={kapakUygun(b.kapak) ? b.kapak : undefined} turler={dizi(b.turler).filter(x => typeof x == "string").slice(0, 3)} renk={renk} avatar={boy => <Yuz boy={boy} b={b} />} takipci={tk.l ? tk.l.length : "–"} takipEdilen={arkadaslar(s.tercih).length} kayit={isNaN(ct) ? undefined : ct} sonAcik={!!s.tercih?.sonAcik} zil={<a className="p2ik" href="#/gelen" aria-label="Gelen kutusu"><Ikon a="zil" /><GelenRozet /></a>} duzenle={() => hesapPenceresi()} paylas={() => paylas("SONİVA'da profilim", s.ad ? location.origin + location.pathname + "#/u/" + s.ad : undefined)} />;
}
export const Profil = () => <Kilit metin="Profilini görmek için giriş yap."><ProfilIc /></Kilit>;
// başkasının profili: yalnızca beklenen alanlar alınır, resimler yalnızca Deezer'dan
const guvenli = (l: any): Sarki[] => sarkilar(l).filter(p => Number.isSafeInteger(p.id) && Number.isSafeInteger(p.artist.id) && typeof p.artist.name == "string").slice(0, 200).map(p => ({ id: p.id, title: p.title.slice(0, 200), preview: "", artist: { id: p.artist.id, name: p.artist.name.slice(0, 100) }, album: { id: Number(p.album?.id) || 0, cover_small: resimUygun(p.album?.cover_small), cover_medium: resimUygun(p.album?.cover_medium) } }));
function Baskasi({ ad }: { ad: string }) {
  const ben = useHesap(), arkadas = arkadaslar(ben.tercih).includes(ad); const [mesgul, setMesgul] = useState(false);
  const p = useCanli("profiles/" + ad), kk = useCanli("kartlar/" + ad).v as Ben | null, k = (ben.ad === ad ? { ...(oku("ben") || {}), tur: enCokTur(), uye: (ilkKayit() || Infinity) < Date.UTC(2027, 0, 1) } : kk) as Ben | null;
  const v = p.v && { k, l: ([["Favoriler", guvenli(p.v.fav), false], ["Son dinlenenler", guvenli(p.v.son), false], ...dizi<any>(p.v.listeler).slice(0, 20).map(x => [String(x?.ad).slice(0, 60), guvenli(x?.l), true, x?.id])] as [string, Sarki[], boolean, any?][]).filter(x => x[1].length) };
  const benim = ben.ad === ad, listeler = v ? v.l.filter(x => x[2]) : [], digerleri = v ? v.l.filter(x => !x[2]) : [];
  const [acik, setAcik] = useState(-1), [tumu, setTumu] = useState<string[]>([]), [kimler, setKimler] = useState(false);
  const t = useTakipciler(ad, typeof p.v?.uid == "string" ? p.v.uid : undefined);
  useEffect(() => { if (p.bitti && !p.v && !p.hata) db.doc("usernames/" + ad).get().then((d: any) => { const y = d.exists && d.data().yeni; if (typeof y == "string" && AD.test(y)) git("#/u/" + y); }).catch(() => {}); }, [p.bitti, p.v, p.hata, ad]);
  if (!p.bitti) return <p className="soluk">Yükleniyor…</p>;
  if (!v) return <Bos baslik={p.hata ? "İşlem tamamlanamadı." : "Kullanıcı bulunamadı."} />;
  const paySarki = guvenli(p.v?.fav).concat(guvenli(p.v?.son)).filter((x, i, l) => l.findIndex(y => y.id === x.id) === i), paySan = [...new Set(paySarki.map(x => x.artist.id))], sayac = new Map<string, number>(); paySarki.forEach(x => sayac.set(x.artist.name, (sayac.get(x.artist.name) || 0) + 1)); const enSan = [...sayac.entries()].sort((x, y) => y[1] - x[1])[0];
  const renk = RENKLER.includes(k?.renk!) ? k!.renk : RENKLER[0], ortak = zevk(guvenli(p.v?.fav).concat(guvenli(p.v?.son)));
  return <div className="kisiprofil">
    <header className="p2kart" style={{ "--pr": renk } as React.CSSProperties}><div className="p2kapak" aria-hidden="true" style={kapakUygun(k?.kapak) ? { backgroundImage: `url(${k!.kapak})` } : undefined} />
      <div className="p2kim"><span className="p2av"><Yuz boy={84} b={k || {}} /></span>{(k as any)?.uye === true && <span className="p2uye">✦ SONİVA Member</span>}</div>
      <div className="p2metin"><h1 translate="no">{k?.ad ? String(k.ad).slice(0, 30) : "@" + ad}</h1>{k?.ad && <small translate="no">@{ad}</small>}{k?.hakkinda && <p translate="no">{String(k.hakkinda).slice(0, 120)}</p>}{dizi(k?.turler).length > 0 && <div className="p2tur">{dizi(k?.turler).slice(0, 3).filter(x => typeof x == "string").map(x => <span key={x} translate="no">{x.slice(0, 20)}</span>)}</div>}{!benim && ortak && <small className="zevk" translate="yes">{`Ortak zevk %${ortak.yuzde} · ${ortak.sanatci} ortak sanatçı`}</small>}</div>
      <div className="p2dugme dugmeler">{benim ? <button className="dugme" onClick={() => hesapPenceresi()}>Profili düzenle</button> : <button className="takip" aria-pressed={arkadas} disabled={mesgul || ben.durum !== "acik"} onClick={async () => { setMesgul(true); await arkadasDegistir(ad, !arkadas); setMesgul(false); }}>{arkadas ? "Takip ediliyor" : "Takip et"}</button>}
        <button className="dugme ikincil" onClick={() => paylas("SONİVA: @" + ad, location.origin + location.pathname + "#/u/" + ad)}>Profili paylaş</button></div></header>
    <div className="p2sayi"><div className="panel"><b>{paySarki.length}</b><small>Şarkı</small></div><div className="panel"><b>{paySan.length}</b><small>Sanatçı</small></div>{t.l ? <button className="panel sayibag" aria-expanded={kimler} onClick={() => setKimler(!kimler)}><b>{t.l.length}</b>{" "}<small>Takipçi</small></button> : <div className="panel"><b>–</b><small>Takipçi</small></div>}</div>
    <Bolum baslik="Müzik Dünyam"><div className="panel p2dunya">{enSan || (k as any)?.tur ? <>{(k as any)?.tur ? <><small>EN ÇOK DİNLENEN TÜR</small><b translate="no">{String((k as any).tur).slice(0, 30)}</b></> : <><small>EN ÇOK DİNLENEN SANATÇI</small><b translate="no">{enSan![0]}</b></>}{paySarki[0] && <small translate="no">{paySarki[0].title + " · " + paySarki[0].artist.name}</small>}</> : <div className="p2bos"><b>Müzik zevki paylaşılmıyor</b></div>}</div></Bolum>
    {!benim && !arkadas && <p className="soluk">Takip ettiğin kişi seni takipçilerinde görür.</p>}
    {kimler && t.l && <div className="arkadaslar">{t.l.length ? <ul>{t.l.map(x => <KisiSatiri key={x} ad={x} />)}</ul> : <p className="soluk">Henüz takipçi yok.</p>}</div>}
    {!k && <p className="soluk">Ad ve fotoğraf paylaşılmıyor.</p>}{benim && !ben.tercih?.kartAcik && <p className="soluk">Profil kartın kapalı: başkaları adını, fotoğrafını ve kapağını görmez. Hesap ve paylaşım ayarlarından açabilirsin.</p>}
    {!!listeler.length && <Bolum baslik="Herkese açık playlist'ler"><div className="plkartlar">{listeler.map((x, i) => <button key={i} aria-expanded={acik === i} onClick={() => setAcik(acik === i ? -1 : i)}><span className="plkapak">{x[1][0]?.album.cover_medium ? <img src={x[1][0].album.cover_medium} alt="" /> : "♫"}</span><b translate="no">{x[0]}</b><small>{`${x[1].length} şarkı`}</small></button>)}</div>{listeler[acik] && <>{!benim && listeler[acik][3] != null && (() => { const x = listeler[acik], t = takipListe(ben.tercih).some(y => y.u === ad && y.id === x[3]); return <div className="dugmeler"><button className="takip" aria-pressed={t} disabled={mesgul || ben.durum !== "acik"} onClick={async () => { setMesgul(true); await listeTakipDegistir(ad, x[3], x[0], !t); setMesgul(false); }}>{t ? "Playlist takip ediliyor" : "Playlist'i takip et"}</button><ListeIslem ad={x[0]} l={x[1]} /></div>; })()}<Satirlar l={listeler[acik][1]} /></>}</Bolum>}
    {digerleri.map(x => { const hepsi = tumu.includes(x[0]); return <Bolum key={x[0]} baslik={x[0]}><Satirlar l={hepsi ? x[1] : x[1].slice(0, 5)} />{x[1].length > 5 && <div className="dugmeler"><button className="dugme ikincil" onClick={() => setTumu(hepsi ? tumu.filter(y => y !== x[0]) : [...tumu, x[0]])}>{hepsi ? "Daha az göster" : "Tümünü gör"}</button></div>}</Bolum>; })}
    {!v.l.length && <Bos baslik="Paylaşılan bir şey yok." />}</div>;
}
// arkadaş etkinliği: paylaşıyorsa son dinlediği şarkı canlı görünür
// "Son aktif" yalnızca kişi son dinlediklerini herkese açtıysa görünür
const zaman = (t: unknown): string => {
  if (typeof t != "number" || !Number.isFinite(t) || t <= 0) return ""; const dk = Math.max(0, Math.floor((Date.now() - t) / 6e4));
  return dk < 3 ? "Son aktif: şimdi" : dk < 60 ? `Son aktif: ${dk} dk önce` : dk < 1440 ? `Son aktif: ${Math.floor(dk / 60)} sa önce` : `Son aktif: ${Math.min(Math.floor(dk / 1440), 365)} gün önce`;
};
function KisiSatiri({ ad }: { ad: string }) { return <KisiGovde ad={ad} pr={useCanli("profiles/" + ad).v} />; }
const TEPKILER = ["👍", "🔥", "😍", "🎉"];
// arkadaşın dinlediği şarkıya tepki: onun gelen kutusuna düşer (aynı şarkıya tek tepki)
async function tepkiGonder(ad: string, p: Sarki, e: string) {
  if (!h.ad) { hesapPenceresi(); return; }
  try { await db.doc("gelen/" + ad + "/ogeler/" + h.ad + "_t" + p.id).set(temiz({ kimden: h.ad, uid: kim.uid, t: Date.now(), tip: "tepki", ad: e, sarkilar: [mini(p)] })); bildir("Tepkin gönderildi"); } catch { bildir("Gönderilemedi."); }
}
function KisiGovde({ ad, pr }: { ad: string; pr: any }) {
  const k = useCanli("kartlar/" + ad).v as Ben | null, sonlar = guvenli(pr?.son), son = sonlar[0]; const [, tik] = useState(0); const [ac, setAc] = useState(false);
  useEffect(() => { const i = setInterval(() => tik(x => x + 1), 6e4); return () => clearInterval(i); }, []); const simdi = !!son && typeof pr?.aktif == "number" && Date.now() - pr.aktif < 4 * 6e4, aktif = simdi ? "Şu an dinliyor" : zaman(pr?.aktif), z = zevk(guvenli(pr?.fav).concat(guvenli(pr?.son)));
  return <li className="panel kisi"><div className="kisisatir"><a href={"#/u/" + ad}><Yuz boy={52} b={k || {}} /><span translate="no"><b>{k?.ad ? String(k.ad).slice(0, 30) : "@" + ad}</b>{son ? <><small>{son.title + " · " + son.artist.name}</small></> : <small translate="yes">Paylaşılan etkinlik yok</small>}{(aktif || (z && z.yuzde > 0)) && <span className="durumsatir">{aktif && <small className={"aktif" + (simdi ? " simdi" : "")} translate="yes">{(simdi ? "🎧 " : "") + aktif}</small>}{z && z.yuzde > 0 && <small className="zevk" translate="yes">{`Ortak zevk %${z.yuzde}`}</small>}</span>}</span></a>
    {son && <button className="yuvar sondinledi" aria-label={"Çal: " + son.title} onClick={() => cal([son])}><Ikon a="cal" /></button>}
    {sonlar.length > 0 && <button className="yuvar" aria-expanded={ac} aria-label="Son dinlediklerini göster" onClick={() => setAc(!ac)}>{ac ? "▴" : "▾"}</button>}</div>
    {ac && <ol className="son5">{sonlar.slice(0, 5).map(p => <li key={p.id}><span translate="no">{p.title + " · " + p.artist.name}</span><button className="yuvar" aria-label={"Çal: " + p.title} onClick={() => cal([p])}><Ikon a="cal" /></button><button className="yuvar" aria-label={"Favoriye ekle: " + p.title} onClick={() => { if (al().fav.sarki.some(x => x.id === p.id)) bildir("Zaten favorilerinde"); else { favDegistir("sarki", sade(p)); bildir("Favorilere eklendi"); } }}>♡</button><span className="tepkiler">{TEPKILER.map(e => <button key={e} aria-label={"Tepki: " + e} onClick={() => tepkiGonder(ad, p, e)}>{e}</button>)}</span></li>)}</ol>}</li>;
}
// arkadaşların profillerini canlı izler
function useProfiller(l: string[]) {
  const [m, setM] = useState<Record<string, any>>({}); const k = l.join(",");
  useEffect(() => {
    let canli = true; const kapat: any[] = [], t: any[] = [];
    l.forEach((a, n) => {
      const geldi = (d: any) => canli && setM(x => ({ ...x, [a]: d.exists ? d.data() : null }));
      const olmadi = () => { if (!canli) return; setM(x => ({ ...x, [a]: x[a] ?? null })); clearTimeout(t[n]); t[n] = setTimeout(bagla, 30000); };
      function bagla() { try { kapat[n]?.(); const d = db.doc("profiles/" + a); if (d.onSnapshot) kapat[n] = d.onSnapshot(geldi, olmadi); else d.get().then(geldi, olmadi); } catch { olmadi(); } }
      bagla();
    });
    return () => { canli = false; t.forEach(clearTimeout); kapat.forEach(f => f?.()); };
  }, [k]);
  return m;
}
// etkinlik akışı + arkadaşların son dinledikleri özeti
function Akis({ l, pr }: { l: string[]; pr: Record<string, any> }) {
  const olay: { ad: string; t: number; tip: string; metin: string; p?: number }[] = [], say = new Map<number, { p: Sarki; n: number }>(), san = new Map<string, number>();
  for (const a of l) {
    const x = pr[a]; if (!x) continue; const sonlar = guvenli(x.son);
    if (sonlar[0] && Number.isSafeInteger(x.aktif)) olay.push({ ad: a, t: x.aktif, tip: "dinledi", metin: sonlar[0].title + " · " + sonlar[0].artist.name });
    for (const o of olaylar(x.olaylar)) olay.push({ ad: a, t: o.t, tip: o.tip, metin: o.ad, p: o.p });
    for (const p of sonlar) { say.set(p.id, { p, n: (say.get(p.id)?.n || 0) + 1 }); san.set(p.artist.name, (san.get(p.artist.name) || 0) + 1); }
  }
  olay.sort((a, b) => b.t - a.t);
  const top = [...say.values()].sort((a, b) => b.n - a.n).slice(0, 3), sa = [...san.entries()].sort((a, b) => b[1] - a[1])[0];
  return <>
    {top.length > 0 && <section className="panel ozet"><h3>Arkadaşlarının son dinledikleri</h3><ol>{top.map(x => <li key={x.p.id}><span translate="no">{x.p.title + " · " + x.p.artist.name}</span><small translate="yes">{`${x.n} dinleme`}</small><button className="yuvar" aria-label={"Çal: " + x.p.title} onClick={() => cal([x.p])}><Ikon a="cal" /></button></li>)}</ol>{sa && <small translate="yes">En çok dinlenen sanatçı: <b translate="no">{sa[0]}</b></small>}</section>}
    {olay.length ? <ul className="akis">{olay.slice(0, 30).map((o, i) => <li key={i} className="panel olay"><span><a href={"#/u/" + o.ad} translate="no">@{o.ad}</a> <b translate="yes">{o.tip == "dinledi" ? "🎧 Dinledi" : o.tip == "liste" ? "📂 Yeni playlist açtı" : "🎮 Oyun oynadı"}</b></span><small translate="no">{o.metin}{o.p ? " · " : ""}</small>{o.p ? <small translate="yes">{`${o.p} puan`}</small> : null}<small translate="yes">{gecen(o.t)}</small></li>)}</ul> : <p className="soluk">Henüz paylaşılan etkinlik yok.</p>}</>;
}
const Sekmeler = ({ s }: { s: string }) => <nav className="cipler sekme">{[["arkadaslar", "Arkadaş etkinliği"], ["gelen", "Gelen kutusu"], ["takipciler", "Takipçiler"], ["arkadas-ara", "Arkadaş bul"]].map(x => <a key={x[0]} href={"#/" + x[0]} aria-current={s === x[0] ? "page" : undefined}>{x[1]}{x[0] === "gelen" && <GelenRozet />}</a>)}</nav>;
function ArkadasListesi() {
  const s = useHesap(), l = arkadaslar(s.tercih), pr = useProfiller(l); const [g, setG] = useState("hepsi"); const [, tik] = useState(0);
  useEffect(() => { const i = setInterval(() => tik(x => x + 1), 6e4); return () => clearInterval(i); }, []);
  if (!l.length) return <Bos baslik="Henüz kimseyi takip etmiyorsun."><a className="dugme" href="#/arkadas-ara">Arkadaş bul</a></Bos>;
  const simdi = (x: string) => { const p = pr[x]; return !!guvenli(p?.son)[0] && typeof p?.aktif == "number" && Date.now() - p.aktif < 4 * 6e4; };
  const zv = (x: string) => zevk(guvenli(pr[x]?.fav).concat(guvenli(pr[x]?.son)))?.yuzde ?? -1;
  // şu an dinleyenler üstte, sonra en son aktif olanlar
  let sirali = [...l].sort((a, b) => Number(simdi(b)) - Number(simdi(a)) || (Number.isSafeInteger(pr[b]?.aktif) ? pr[b].aktif : 0) - (Number.isSafeInteger(pr[a]?.aktif) ? pr[a].aktif : 0));
  if (g == "dinleyen") sirali = sirali.filter(simdi); else if (g == "uyumlu") sirali = sirali.filter(x => zv(x) >= 0).sort((a, b) => zv(b) - zv(a));
  return <><nav className="cipler sekme ince" role="group" aria-label="Filtre">{[["hepsi", "Hepsi"], ["akis", "Akış"], ["dinleyen", "Şu an dinleyenler"], ["uyumlu", "Ortak zevk"]].map(x => <button key={x[0]} aria-pressed={g === x[0]} onClick={() => setG(x[0])}>{x[1]}</button>)}</nav>
    {g == "akis" ? <Akis l={l} pr={pr} /> : sirali.length ? <ul>{sirali.map(x => <KisiGovde key={x} ad={x} pr={pr[x]} />)}</ul> : <p className="soluk">{g == "dinleyen" ? "Şu an müzik dinleyen arkadaşın yok." : "Ortak zevk hesaplanacak kadar paylaşılan veri yok."}</p>}</>;
}
// arama kimseyi eklemez: önce kişi gösterilir, ekleme profil sayfasından yapılır
function ArkadasArama() {
  const s = useHesap(); const [ad, setAd] = useState(""); const [sonuc, setSonuc] = useState<{ ad?: string; mesaj?: string }>({}); const [mesgul, setMesgul] = useState(false);
  const ara = async (e: React.FormEvent) => {
    e.preventDefault(); const a = ad.trim().replace(/^@/, "").toLowerCase(); if (!AD.test(a)) { setSonuc({ mesaj: "Kullanıcı bulunamadı." }); return; }
    setMesgul(true); setSonuc({}); try { setSonuc((await db.doc("profiles/" + a).get()).exists ? { ad: a } : { mesaj: "Kullanıcı bulunamadı." }); } catch { setSonuc({ mesaj: "İşlem tamamlanamadı." }); } setMesgul(false);
  };
  return <><form onSubmit={ara}><input value={ad} onChange={e => setAd(e.target.value)} placeholder="Arkadaşının kullanıcı adı" aria-label="Arkadaşının kullanıcı adı" maxLength={21} autoCapitalize="none" /><button className="dugme" disabled={mesgul}>Ara</button></form>
    <small className="soluk">Kullanıcı adını tam olarak yaz ya da aşağıdaki listeden seç.</small>
    {sonuc.ad && <ul><KisiSatiri key={sonuc.ad} ad={sonuc.ad} /></ul>}<p role="status">{sonuc.mesaj}</p>
    <SonivaKullanicilari /></>;
}
// SONİVA'yı kullanan kişiler: her yenilemede kullanıcı adı sırasında rastgele bir noktadan başlayıp farklı kişileri getirir
function SonivaKullanicilari() {
  const s = useHesap(); const [l, setL] = useState<string[] | null>(null); const [hata, setHata] = useState(false); const [mesgul, setMesgul] = useState(false);
  const getir = async () => {
    setMesgul(true); setHata(false);
    try {
      const FP = (window as any).firebase?.firestore?.FieldPath?.documentId?.(), harf = "abcdefghijklmnopqrstuvwxyz0123456789_"[Math.floor(Math.random() * 37)], c = () => db.collection("usernames"), id = (q: any) => q.docs.map((d: any) => String(d.id));
      let a: string[] = id(await (FP ? c().orderBy(FP).startAt(harf).limit(30) : c().limit(30)).get());
      if (FP && a.length < 20) a = [...a, ...id(await c().orderBy(FP).limit(30).get())];
      setL([...new Set(a)].filter(x => AD.test(x) && x !== s.ad).sort(() => Math.random() - 0.5).slice(0, 20));
    } catch { setHata(true); setL(x => x || []); }
    setMesgul(false);
  };
  useEffect(() => { if (s.ad) getir(); }, [s.ad]);
  return <><h2 className="oyunbaslik">SONİVA kullanıcıları</h2>
    <div className="dugmeler"><button className="dugme ikincil" disabled={mesgul} onClick={getir}>{mesgul ? "Yenileniyor…" : "Yenile"}</button></div>
    {hata && <p className="soluk" role="status">Liste şu an alınamadı.</p>}
    {l && (l.length ? <ul>{l.map(x => <KisiSatiri key={x} ad={x} />)}</ul> : !hata && <p className="soluk">Henüz başka kullanıcı yok.</p>)}</>;
}
function ArkadasIc({ sayfa }: { sayfa: string }) {
  const s = useHesap(), baslik = sayfa === "arkadas-ara" ? "Arkadaş bul" : sayfa === "takipciler" ? "Takipçiler" : sayfa === "gelen" ? "Gelen kutusu" : "Arkadaşlar";
  if (!s.ad) return <><h1>{baslik}</h1><Bos baslik="Önce bir kullanıcı adı seçmelisin."><button className="dugme" onClick={() => hesapPenceresi()}>Hesap</button></Bos></>;
  return <><h1>{baslik}</h1><div className="arkadaslar"><Sekmeler s={sayfa} />{sayfa === "arkadas-ara" ? <ArkadasArama /> : sayfa === "takipciler" ? <Takipciler /> : sayfa === "gelen" ? <GelenKutusu /> : <ArkadasListesi />}</div></>;
}
// başkasının herkese açık playlist'i: kendi listene kopyala ya da Spotify / YouTube Music'e aktar
function ListeIslem({ ad, l }: { ad: string; l: Sarki[] }) {
  return <><button className="dugme ikincil" onClick={() => listeEkle(ad, l)}>Kendi listeme kopyala</button><button className="dugme ikincil" onClick={() => gonderAc.f("liste", ad, l)}>Arkadaşa gönder</button><button className="dugme ikincil" onClick={() => aktarAc(ad, l)}>Spotify / YouTube Music'e aktar</button></>;
}
function TakipListeKart({ x }: { x: TL }) {
  const p = useCanli("profiles/" + x.u), [acik, setAcik] = useState(false);
  const liste = p.bitti && p.v ? dizi<any>(p.v.listeler).find(y => y?.id === x.id) : null, l = liste ? guvenli(liste.l) : [];
  return <li className="panel takipliste"><button aria-expanded={acik} onClick={() => setAcik(!acik)}><span className="plkapak">{l[0]?.album.cover_medium ? <img src={l[0].album.cover_medium} alt="" /> : "♫"}</span><span translate="no"><b>{x.ad}</b><small>@{x.u}</small></span><small>{!p.bitti ? "…" : liste ? `${l.length} şarkı` : "Artık paylaşılmıyor"}</small></button>
    <button className="dugme ikincil" aria-label={"Takibi bırak: " + x.ad} onClick={() => listeTakipDegistir(x.u, x.id, x.ad, false)}>Bırak</button>{acik && l.length > 0 && <div className="tlsarkilar"><div className="dugmeler"><ListeIslem ad={x.ad} l={l} /></div><Satirlar l={l} /></div>}</li>;
}
export function TakipListeleri() {
  const s = useHesap(), l = takipListe(s.tercih); if (!s.ad || !l.length) return null;
  return <Bolum baslik="Takip ettiğin playlist'ler"><ul className="arkadaslar">{l.map(x => <TakipListeKart key={x.u + "/" + x.id} x={x} />)}</ul></Bolum>;
}
// Gelen kutusu: güncel ad ve (varsa) eski adlar birlikte izlenir; belgelere hangi kutudan geldiği (_k) eklenir
function gelenIzle(adlar: string[], geldi: (q: any) => void, olmadi: () => void) {
  const parca: Record<string, any[]> = {}, kapatlar: any[] = [];
  for (const a of adlar) { const c = db.collection("gelen/" + a + "/ogeler").limit(50), ok = (q: any) => { parca[a] = q.docs.map((d: any) => ({ id: d.id, data: () => ({ ...d.data(), _k: a }) })); geldi({ docs: Object.values(parca).flat() }); }; if (c.onSnapshot) kapatlar.push(c.onSnapshot(ok, a === adlar[0] ? olmadi : () => {})); else c.get().then(ok, a === adlar[0] ? olmadi : () => {}); }
  return () => kapatlar.forEach(k => k?.());
}
// gelen kutusundaki öğe sayısı (canlı); menüde ve sekmede küçük rozet olarak görünür
export function GelenRozet() {
  const s = useHesap(); const [n, setN] = useState(0);
  useEffect(() => {
    if (!s.ad) { setN(0); return; } let canli = true, kapat: any, t: any;
    const geldi = (q: any) => canli && setN(q.docs.filter((d: any) => { const x = d.data(); return AD.test(String(x.kimden)) && ["sarki", "liste", "takip", "tepki"].includes(x.tip) && !x.okundu; }).length);
    const olmadi = () => { if (!canli) return; clearTimeout(t); t = setTimeout(bagla, 30000); };
    function bagla() { try { kapat?.(); kapat = gelenIzle([s.ad!, ...eskiAdlar(s.tercih)], geldi, olmadi); } catch { olmadi(); } }
    bagla(); return () => { canli = false; clearTimeout(t); kapat?.(); };
  }, [s.ad]);
  const toplam = n + useBildirim().filter(x => !x.okundu).length;
  return toplam ? <span className="rozet" aria-label={`${toplam} yeni`} translate="no">{toplam}</span> : null;
}
// Ortak zevk: iki kişinin favori ve son dinlediği şarkılardaki sanatçı benzerliği (yalnızca ikisi de paylaşıyorsa hesaplanır)
function zevk(b: Sarki[]) {
  const a = [...al().fav.sarki, ...al().gecmis]; if (!a.length || !b.length) return null;
  const say = (l: Sarki[]) => { const m = new Map<number, number>(); l.forEach(p => m.set(p.artist.id, (m.get(p.artist.id) || 0) + 1)); return m; };
  const x = say(a), y = say(b), n = (m: Map<number, number>) => Math.sqrt([...m.values()].reduce((s, v) => s + v * v, 0)); let dot = 0, sanatci = 0;
  x.forEach((v, k) => { const w = y.get(k); if (w) { dot += v * w; sanatci++; } });
  return { yuzde: Math.round((100 * dot) / (n(x) * n(y))), sanatci };
}
const gecen = (t: number) => { const dk = Math.max(0, Math.floor((Date.now() - t) / 6e4)); return dk < 2 ? "şimdi" : dk < 60 ? `${dk} dk önce` : dk < 1440 ? `${Math.floor(dk / 60)} sa önce` : `${Math.min(Math.floor(dk / 1440), 365)} gün önce`; };
const kisaKod = (t: string) => { let k = 5381; for (const c of t) k = (Math.imul(k, 33) ^ c.charCodeAt(0)) >>> 0; return k.toString(36); };
// haftalık sıralama: uygulamayı kullanan herkes (en çok 50 kişi, canlı); puan her zaman, dinleme yalnızca "Son dinlediklerim herkese açık" açıksa görünür
export function HaftaSiralamasi({ puan }: { puan: number }) {
  const s = useHesap(); const [r, setR] = useState<Record<string, { p: number; d: number }> | null>(null); const [sek, setSek] = useState<"p" | "d">("p"), [kim2, setKim] = useState<"herkes" | "ark">("herkes"); const ark = arkadaslar(s.tercih);
  useEffect(() => {
    if (!ayar || !s.ad) return; let canli = true, kapat: any = null, t: any = 0; const w = haftaAdi(); setR(null);
    const geldi = (q: any) => { if (!canli) return; const m: Record<string, { p: number; d: number }> = {}; (q.docs || []).forEach((d: any) => { const x = d.data(), p = x && Number.isSafeInteger(x.p) && x.p > 0 ? Math.min(x.p, 1e7) : 0, dn = x && Number.isSafeInteger(x.d) && x.d > 0 ? Math.min(x.d, 1e6) : 0; if (p || dn) m[d.id] = { p, d: dn }; }); setR(m); };
    const olmadi = () => { if (!canli) return; setR(o => o || {}); clearTimeout(t); t = setTimeout(bagla, 30000); };
    function bagla() { try { kapat?.(); const c = db.collection("sira/" + w + "/kisiler").orderBy(sek, "desc").limit(50); if (c.onSnapshot) kapat = c.onSnapshot(geldi, olmadi); else c.get().then(geldi, olmadi); } catch { olmadi(); } }
    bagla();
    return () => { canli = false; clearTimeout(t); kapat?.(); };
  }, [sek, s.ad]);
  // yeni sıralama satırı henüz yazılmamış arkadaşlar için profil belgesindeki haftalık değer de okunur
  const [f, setF] = useState<Record<string, { p: number; d: number }>>({}); const lk = ark.slice(0, 40).join(",");
  useEffect(() => {
    if (!ayar || !s.ad) return; let canli = true; const w = haftaAdi(), kapat: any[] = [], m: Record<string, { p: number; d: number }> = {};
    lk.split(",").filter(Boolean).forEach(a => {
      const geldi = (d: any) => { if (!canli) return; const x = d.exists ? d.data().hafta : null, p = x && Number.isSafeInteger(x.p) && x.p > 0 ? Math.min(x.p, 1e7) : 0, dn = x && Number.isSafeInteger(x.d) && x.d > 0 ? Math.min(x.d, 1e6) : 0; if (x && x.w === w && (p || dn)) m[a] = { p, d: dn }; else delete m[a]; setF({ ...m }); };
      try { const d = db.doc("profiles/" + a); if (d.onSnapshot) kapat.push(d.onSnapshot(geldi, () => {})); else d.get().then(geldi, () => {}); } catch {}
    });
    return () => { canli = false; kapat.forEach(k => k?.()); };
  }, [lk, s.ad]);
  if (!ayar || !s.ad) return null;
  const e = oku("y_hafta"), bu = e && e.w === haftaAdi(), benP = bu && Number.isSafeInteger(e.p) ? e.p : puan, benD = bu && Number.isSafeInteger(e.d) ? e.d : 0;
  const hepsi = [...Object.entries({ ...f, ...(r || {}) }).filter(([ad]) => ad !== s.ad && (kim2 === "herkes" || ark.includes(ad))).map(([ad, v]) => ({ ad, v: v[sek], ben: false })).filter(x => x.v > 0), ...((sek === "p" ? benP : benD) > 0 ? [{ ad: s.ad, v: sek === "p" ? benP : benD, ben: true }] : [])].sort((a, b) => b.v - a.v).slice(0, 20);
  return <Bolum baslik="Bu haftanın sıralaması"><div className="cipler"><button aria-pressed={sek === "p"} onClick={() => setSek("p")}>Oyun puanı</button><button aria-pressed={sek === "d"} onClick={() => setSek("d")}>En çok dinleyen</button></div>
    <div className="cipler"><button aria-pressed={kim2 === "herkes"} onClick={() => setKim("herkes")}>Herkes</button><button aria-pressed={kim2 === "ark"} onClick={() => setKim("ark")}>Arkadaşlarım</button></div>
    {hepsi.length ? <ol className="hafta">{hepsi.map((x, i) => <li key={x.ad} className={"panel" + (x.ben ? " ben" : "")}><b>{i + 1}</b><a href={"#/u/" + x.ad} translate="no">@{x.ad}</a><span>{sek === "p" ? `${x.v} puan` : `${x.v} şarkı`}</span></li>)}</ol> : <p className="soluk">{r ? (sek === "p" ? "Bu hafta henüz puan yok. Bir oyun oyna!" : "Bu hafta henüz dinleme yok.") : "Yükleniyor…"}</p>}
    <small className="soluk">Uygulamayı kullananların bu haftaki en yüksek 20 puanı canlı görünür. Puanın herkese açıktır. Her pazartesi sıfırlanır.</small></Bolum>;
}
// arkadaşa şarkı / playlist gönderme: yalnızca karşılıklı takipleşenlere
let gp: { tip: "sarki" | "liste"; ad: string; l: Sarki[]; skor?: number } | null = null; const gpDin = new Set<() => void>();
const gpKoy = (v: typeof gp) => { gp = v; gpDin.forEach(f => f()); };
gonderAc.f = (tip, ad, l, skor) => { if (!ayar) { bildir("Hesap servisine ulaşılamadı."); return; } if (!h.ad) { hesapPenceresi(); return; } gpKoy({ tip, ad, l: l.slice(0, 50), ...(skor === undefined ? {} : { skor }) }); };
const mini = (p: Sarki) => ({ id: p.id, title: p.title.slice(0, 200), artist: { id: p.artist.id, name: p.artist.name.slice(0, 100) }, album: { id: p.album?.id || 0, cover_small: p.album?.cover_small || "", cover_medium: p.album?.cover_medium || "" } });
export function GonderPenceresi() { const g = useSyncExternalStore(f => { gpDin.add(f); return () => { gpDin.delete(f); }; }, () => gp); return g && h.ad ? <GonderIc g={g} /> : null; }
function GonderIc({ g }: { g: NonNullable<typeof gp> }) {
  const s = useHesap(), t = useTakipciler(s.ad || "-", kim?.uid); const [mesgul, setMesgul] = useState("");
  const kar = arkadaslar(s.tercih).filter(x => t.l?.includes(x));
  const yolla = async (ad: string) => {
    setMesgul(ad);
    try {
      const t = Date.now(), yol = s.ad + "_" + (g.skor !== undefined ? "y" + t.toString(36) : g.tip == "sarki" ? "s" + g.l[0].id : "l" + kisaKod(g.ad));
      await db.doc("gelen/" + ad + "/ogeler/" + yol).set(temiz({ kimden: s.ad, uid: kim.uid, t, tip: g.tip, ad: g.ad.slice(0, 60), sarkilar: g.l.map(mini), ...(g.skor === undefined ? {} : { skor: g.skor }) }));
      try { await db.doc("gonderilen/" + s.ad + "/ogeler/" + ad + "_" + yol.slice(s.ad!.length + 1)).set(temiz({ alici: ad, yol, t, tip: g.tip, ad: g.ad.slice(0, 60), sarkilar: g.l.map(mini) })); } catch {}
      bildir("Gönderildi"); gpKoy(null); }
    catch { bildir("Gönderilemedi. Karşılıklı takipleşmeniz gerekir."); setMesgul(""); }
  };
  return <Pencere baslik={g.skor !== undefined ? "Arkadaşını yarışa çağır" : g.tip == "sarki" ? "Şarkıyı arkadaşına gönder" : "Playlist'i arkadaşına gönder"} kapat={() => gpKoy(null)}><div className="menu">
    <small translate="no">{g.ad}</small>
    {kar.length ? kar.map(x => <button key={x} translate="no" disabled={!!mesgul} onClick={() => yolla(x)}>@{x}</button>) : <p className="soluk">{t.l ? "Gönderebilmek için karşılıklı takipleşmen gerekir: sen onu, o da seni takip etmeli." : "Yükleniyor…"}</p>}</div></Pencere>;
}
function GelenKutusu() { const [g, setG] = useState<"g" | "o" | "e">("g"); const yeniE = useBildirim().filter(x => !x.okundu).length; return <><nav className="cipler" aria-label="Kutu"><button aria-pressed={g === "g"} onClick={() => setG("g")}>Gelenler</button><button aria-pressed={g === "e"} onClick={() => setG("e")}>Etkinlik{yeniE ? " (" + yeniE + ")" : ""}</button><button aria-pressed={g === "o"} onClick={() => setG("o")}>Gönderdiklerim</button></nav>{g === "o" ? <Gonderilenler /> : g === "e" ? <Etkinlik /> : <Gelenler />}</>; }
// uygulama içi bildirimler: ortak playlist'lerde başkalarının yaptığı değişiklikler (telefon bildirimi değil)
function Etkinlik() {
  const l = useBildirim(); useEffect(() => { const t = setTimeout(bildirimOkundu, 1500); return () => clearTimeout(t); }, []);
  return l.length ? <ul className="satirlar etkinlik">{l.map(x => <li key={x.id} className="panel"><a href={x.yol}><span>{x.metin}</span><small>{gecen(x.t)}</small></a></li>)}</ul> : <Bos baslik="Henüz etkinlik yok" metin="Ortak playlist'lerine biri şarkı eklediğinde ya da seni bir listeye eklediğinde burada görürsün." />;
}
// gönderdiklerim: her öğenin alıcı kutusundaki hali canlı izlenir (okundu / gönderildi / kaldırıldı); okunmamış olan iptal edilebilir
function Gonderilenler() {
  const s = useHesap(); const [l, setL] = useState<any[] | null>(null); const [dur, setDur] = useState<Record<string, any>>({}); const [hata, setHata] = useState(false);
  useEffect(() => {
    if (!s.ad) return; let canli = true; const kapat: any[] = [];
    try {
      const c = db.collection("gonderilen/" + s.ad + "/ogeler").limit(50);
      kapat.push(c.onSnapshot((q: any) => { if (!canli) return; setHata(false); setL(q.docs.map((d: any) => ({ ...d.data(), id: d.id })).filter((x: any) => typeof x.id == "string" && AD.test(String(x.alici)) && typeof x.yol == "string" && x.yol.length < 100 && (x.tip == "sarki" || x.tip == "liste") && typeof x.t == "number").sort((a: any, b: any) => b.t - a.t).slice(0, 50)); }, () => { if (canli) { setHata(true); setL(x => x || []); } }));
    } catch { setHata(true); setL([]); }
    return () => { canli = false; kapat.forEach(f => f?.()); };
  }, [s.ad]);
  const anahtar = (l || []).map(x => x.alici + "/" + x.yol).join("|");
  useEffect(() => {
    let canli = true; const kapat: any[] = [];
    for (const x of l || []) { const k = x.alici + "/" + x.yol; try { kapat.push(db.doc("gelen/" + x.alici + "/ogeler/" + x.yol).onSnapshot((d: any) => { if (!canli) return; const v = d.exists ? d.data() : null; setDur(o => ({ ...o, [k]: v && v.uid === kim?.uid && v.t === x.t ? { okundu: typeof v.okundu == "number" ? v.okundu : 0 } : { kalkti: true } })); }, () => {})); } catch {} }
    return () => { canli = false; kapat.forEach(f => f?.()); };
  }, [anahtar]);
  if (!l) return <p className="soluk">Yükleniyor…</p>;
  const kaldir = async (x: any, alicidanDa: boolean) => { try { if (alicidanDa) await db.doc("gelen/" + x.alici + "/ogeler/" + x.yol).delete(); await db.doc("gonderilen/" + s.ad + "/ogeler/" + x.id).delete(); bildir(alicidanDa ? "Gönderim arkadaşının kutusundan da silindi" : "Listenden kaldırıldı"); } catch { bildir("İşlem tamamlanamadı."); } };
  return <>{hata && <p className="soluk" role="status">Gönderdiklerin şu an alınamadı.</p>}{l.length ? <ul>{l.map(x => {
    const sk = guvenli(x.sarkilar), d = dur[x.alici + "/" + x.yol], baslik = String(x.ad || "").slice(0, 60);
    const durum = !d ? "…" : d.kalkti ? "Alıcının kutusunda yok" : d.okundu ? "✓✓ Okundu · " + gecen(d.okundu) : "✓ Gönderildi";
    return <li key={x.id} className="panel gelen"><span><small translate="yes">{(x.tip == "sarki" ? "Şarkı · " : "Playlist · ") + gecen(x.t)}</small><b translate="no">{x.tip == "sarki" && sk[0] ? sk[0].title + " · " + sk[0].artist.name : baslik}</b><small translate="no">@{x.alici}{x.tip == "liste" ? ` · ${sk.length} şarkı` : ""}</small><small className={d && d.okundu ? "okundu" : ""} translate="yes">{durum}</small></span>
      <div className="dugmeler"><button className="dugme" disabled={!sk.length} onClick={() => cal(sk)}>Çal</button>{d && !d.kalkti && <button className="dugme ikincil" onClick={() => kaldir(x, true)}>{d.okundu ? "Herkesten sil" : "İptal et"}</button>}{(!d || d.kalkti || d.okundu) && <button className="dugme ikincil" onClick={() => kaldir(x, false)}>Listemden kaldır</button>}</div></li>; })}</ul> : <Bos baslik="Henüz bir şey göndermedin."><small>Şarkının ⋯ menüsünden karşılıklı takipleştiğin arkadaşına gönderebilirsin.</small></Bos>}</>;
}
function Gelenler() {
  const s = useHesap(); const [l, setL] = useState<any[] | null>(null); const [hata, setHata] = useState(false); const [, tik] = useState(0);
  useEffect(() => {
    if (!s.ad) return; let canli = true, kapat: any, t: any; const isar = new Set<string>();
    const geldi = (q: any) => canli && (setHata(false), q.docs.forEach((d: any) => { const v = d.data(); if (typeof v.okundu != "number" && !isar.has(d.id)) { isar.add(d.id); try { db.doc("gelen/" + (v._k || s.ad) + "/ogeler/" + d.id).update({ okundu: Date.now() }).catch(() => {}); } catch {} } }), setL(q.docs.map((d: any) => ({ ...d.data(), id: d.id })).filter((x: any) => typeof x.id == "string" && x.id.length < 100 && AD.test(String(x.kimden)) && (x.tip == "sarki" || x.tip == "liste" || x.tip == "takip" || x.tip == "tepki") && typeof x.t == "number").sort((a: any, b: any) => b.t - a.t).slice(0, 50)));
    const olmadi = () => { if (!canli) return; setHata(true); setL(x => x || []); clearTimeout(t); t = setTimeout(bagla, 30000); };
    function bagla() { try { kapat?.(); kapat = gelenIzle([s.ad!, ...eskiAdlar(s.tercih)], geldi, olmadi); } catch { olmadi(); } }
    bagla(); const i = setInterval(() => tik(x => x + 1), 6e4); return () => { canli = false; clearTimeout(t); clearInterval(i); kapat?.(); };
  }, [s.ad]);
  if (!l) return <p className="soluk">Yükleniyor…</p>;
  const sil = async (id: string) => { try { await db.doc("gelen/" + (l.find(x => x.id === id)?._k || s.ad) + "/ogeler/" + id).delete(); setL(l.filter(x => x.id !== id)); } catch { bildir("İşlem tamamlanamadı."); } };
  return <>{hata && <p className="soluk" role="status">Gelen kutusu şu an alınamadı.</p>}{l.length ? <ul>{l.map(x => { const sk = guvenli(x.sarkilar), baslik = String(x.ad || "").slice(0, 60);
    if (x.tip == "tepki") return <li key={x.id} className="panel gelen"><span><small translate="yes">{"Tepki · " + gecen(x.t)}</small><b translate="no">@{x.kimden} {TEPKILER.includes(x.ad) ? x.ad : ""}</b><small translate="no">{sk[0] ? sk[0].title + " · " + sk[0].artist.name : ""}</small></span>
      <div className="dugmeler"><button className="dugme" disabled={!sk.length} onClick={() => cal(sk)}>Çal</button><button className="dugme ikincil" onClick={() => sil(x.id)}>Sil</button></div></li>;
    if (x.tip == "takip") return <li key={x.id} className="panel gelen"><span><small translate="yes">{"Takip · " + gecen(x.t)}</small><b translate="no">@{x.kimden}</b><small translate="yes">Seni takip etmeye başladı</small></span>
      <div className="dugmeler"><a className="dugme" href={"#/u/" + x.kimden}>Profili gör</a><button className="dugme ikincil" onClick={() => sil(x.id)}>Sil</button></div></li>;
    if (x.tip == "liste" && Number.isInteger(x.skor) && x.skor >= 0 && sk.length >= 4 && sk.length <= 8) return <li key={x.id} className="panel gelen"><span><small translate="yes">{"Yarış daveti · " + gecen(x.t)}</small><b translate="no">@{x.kimden}</b><small translate="yes">{`Skoru ${x.skor}/${sk.length}. Aynı soruları çöz, onu geç!`}</small></span>
      <div className="dugmeler"><a className="dugme" href={"#yaris=" + kodla({ i: sk.map(p => p.id), s: x.skor })}>Yarışa başla</a><button className="dugme ikincil" onClick={() => sil(x.id)}>Sil</button></div></li>;
    return <li key={x.id} className="panel gelen"><span><small translate="yes">{(x.tip == "sarki" ? "Şarkı · " : "Playlist · ") + gecen(x.t)}</small><b translate="no">{x.tip == "sarki" && sk[0] ? sk[0].title + " · " + sk[0].artist.name : baslik}</b><small translate="no">@{x.kimden}{x.tip == "liste" ? ` · ${sk.length} şarkı` : ""}</small></span>
      <div className="dugmeler"><button className="dugme" disabled={!sk.length} onClick={() => cal(sk)}>Çal</button>{x.tip == "sarki" ? <button className="dugme ikincil" disabled={!sk.length} onClick={() => { if (al().fav.sarki.some(p => p.id === sk[0].id)) bildir("Zaten favorilerinde"); else { favDegistir("sarki", sade(sk[0])); bildir("Favorilere eklendi"); } }}>Favoriye ekle</button> : <button className="dugme ikincil" disabled={!sk.length} onClick={() => listeEkle(baslik, sk)}>Listeme ekle</button>}<button className="dugme ikincil" onClick={() => sil(x.id)}>Sil</button></div></li>; })}</ul> : <Bos baslik="Gelen kutun boş."><small>Karşılıklı takipleştiğin arkadaşların sana şarkı ve playlist gönderebilir.</small></Bos>}</>;
}
export const Arkadaslar = ({ sayfa }: { sayfa: string }) => (ayar ? <Kilit metin="Arkadaşlarını görmek için giriş yap."><ArkadasIc key={sayfa} sayfa={sayfa} /></Kilit> : <Bos baslik="Hesap servisine ulaşılamadı. İnternetini kontrol et." />);
export const KullaniciSayfa = ({ ad }: { ad: string }) => (AD.test(ad) && ayar ? <Kilit metin="Profilleri görmek için giriş yap."><Baskasi ad={ad} /></Kilit> : <Bos baslik="Kullanıcı bulunamadı." />);
