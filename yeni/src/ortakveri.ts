// Ortak playlist verisi: Firestore "ortak/{id}". Üyeler (en çok 10) şarkı ekleyip çıkarabilir; sahip üye ekler ve listeyi siler.
import { useSyncExternalStore } from "react";
import { Sarki, bildir, sade } from "./veri";

export type Ortak = { id: string; ad: string; sahip: string; uid: string; uyeler: string[]; uyeUid: string[]; sarkilar: Sarki[]; t: number };
const AD = /^[a-z0-9_]{3,20}$/;
let db: any = null, uid = "", kullanici = "", liste: Ortak[] = [], kapat: any = null, yuklendi = false; const dinleyen = new Set<() => void>(); const yay = () => dinleyen.forEach(f => f());
export const useOrtakListe = () => useSyncExternalStore(f => { dinleyen.add(f); return () => { dinleyen.delete(f); }; }, () => liste);
export const ortakYuklendi = () => yuklendi;
const temizSarki = (p: any): Sarki | null => p && Number.isSafeInteger(p.id) && typeof p.title == "string" && p.artist && Number.isSafeInteger(p.artist.id) && typeof p.artist.name == "string" ? { id: p.id, title: p.title.slice(0, 200), preview: "", duration: Number(p.duration) || 0, artist: { id: p.artist.id, name: p.artist.name.slice(0, 100) }, album: { id: Number(p.album?.id) || 0, cover_small: typeof p.album?.cover_small == "string" && p.album.cover_small.startsWith("https://") ? p.album.cover_small : "", cover_medium: typeof p.album?.cover_medium == "string" && p.album.cover_medium.startsWith("https://") ? p.album.cover_medium : "" } } : null;
const guvenli = (d: any, id: string): Ortak | null => d && typeof d.ad == "string" && typeof d.sahip == "string" && AD.test(d.sahip) && Array.isArray(d.uyeler) && Array.isArray(d.uyeUid) && Array.isArray(d.sarkilar) ? { id, ad: d.ad.slice(0, 60), sahip: d.sahip, uid: String(d.uid), uyeler: d.uyeler.filter((x: any) => typeof x == "string" && AD.test(x)).slice(0, 10), uyeUid: d.uyeUid.filter((x: any) => typeof x == "string").slice(0, 10), sarkilar: d.sarkilar.map(temizSarki).filter(Boolean).slice(0, 200) as Sarki[], t: Number(d.t) || 0 } : null;
// hesap.tsx giriş/çıkışta çağırır
export function ortakBaslat(d: any, u: string | null, a: string | null) {
  kapat?.(); kapat = null; liste = []; yuklendi = false; yay(); db = d; uid = u || ""; kullanici = a || ""; if (!d || !u || !a) return;
  try {
    const q = d.collection("ortak").where("uyeUid", "array-contains", u).limit(30);
    const geldi = (s: any) => { liste = s.docs.map((x: any) => guvenli(x.data(), x.id)).filter(Boolean).sort((x: Ortak, y: Ortak) => y.t - x.t); yuklendi = true; yay(); }, hata = () => { yuklendi = true; yay(); };
    if (q.onSnapshot) kapat = q.onSnapshot(geldi, hata); else q.get().then(geldi, hata);
  } catch { yuklendi = true; }
}
const yaz = async (o: Ortak, y: Record<string, unknown>) => { try { await db.doc("ortak/" + o.id).update({ ...y, t: Date.now() }); return true; } catch { bildir("İşlem tamamlanamadı."); return false; } };
export const uidBul = async (ad: string): Promise<string | null> => { try { const d = await db.doc("usernames/" + ad).get(); return d.exists && typeof d.data().uid == "string" ? d.data().uid : null; } catch { return null; } };
export async function ortakOlustur(adi: string, kisiler: string[]): Promise<string | null> {
  if (!db || !uid || !kullanici) return null; const ad = adi.trim().slice(0, 60); if (!ad) return null;
  const u: { ad: string; uid: string }[] = [{ ad: kullanici, uid }]; for (const k of kisiler.slice(0, 9)) { const x = await uidBul(k); if (x && !u.some(y => y.uid === x)) u.push({ ad: k, uid: x }); }
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  try { await db.doc("ortak/" + id).set({ ad, sahip: kullanici, uid, uyeler: u.map(x => x.ad), uyeUid: u.map(x => x.uid), sarkilar: [], t: Date.now() }); return id; } catch { bildir("Ortak playlist oluşturulamadı."); return null; }
}
export async function ortakSarkiEkle(o: Ortak, p: Sarki) { if (o.sarkilar.some(x => x.id === p.id)) { bildir("Zaten listede"); return; } if (o.sarkilar.length >= 200) { bildir("Liste dolu (200 şarkı)."); return; } if (await yaz(o, { sarkilar: [...o.sarkilar, sade(p)].map(temizSarki).filter(Boolean) })) bildir("Ortak listeye eklendi"); }
export const ortakSarkiSil = (o: Ortak, p: Sarki) => yaz(o, { sarkilar: o.sarkilar.filter(x => x.id !== p.id) });
export async function ortakUyeEkle(o: Ortak, ad: string) { if (o.uyeler.length >= 10) { bildir("En çok 10 kişi olabilir."); return false; } const x = await uidBul(ad); if (!x) { bildir("Kullanıcı bulunamadı."); return false; } if (o.uyeUid.includes(x)) return true; return yaz(o, { uyeler: [...o.uyeler, ad], uyeUid: [...o.uyeUid, x] }); }
export async function ortakAyril(o: Ortak) { const i = o.uyeUid.indexOf(uid); if (i < 0) return false; return yaz(o, { uyeler: o.uyeler.filter((_, j) => j !== i), uyeUid: o.uyeUid.filter((_, j) => j !== i) }); }
export async function ortakSil(o: Ortak) { try { await db.doc("ortak/" + o.id).delete(); return true; } catch { bildir("Silinemedi."); return false; } }
export const benimAdim = () => kullanici;
