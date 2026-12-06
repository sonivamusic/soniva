// Tek bir ses öğesi: kuyruk, karıştır, tekrar, ilerleme.
import { useSyncExternalStore } from "react";
import { Sarki, al, api, bildir, degistir, sade } from "./veri";
export const ses = new Audio(); ses.volume = al().ses;
type C = { kuyruk: Sarki[]; i: number; caliyor: boolean; t: number; sure: number; karisik: boolean; tekrar: "yok" | "hepsi" | "bir"; tam: boolean; sirada: boolean; uyku: number };
let c: C = { kuyruk: [], i: 0, caliyor: false, t: 0, sure: 0, karisik: false, tekrar: "yok", tam: false, sirada: false, uyku: 0 };
const dinleyen = new Set<() => void>();
export const koy = (y: Partial<C>) => { c = { ...c, ...y }; dinleyen.forEach(f => f()); };
export const useCalar = () => useSyncExternalStore(f => { dinleyen.add(f); return () => { dinleyen.delete(f); }; }, () => c);
export const simdiki = () => c.kuyruk[c.i];
let uykuS: any;
export function uykuKur(dk: number) { clearTimeout(uykuS); koy({ uyku: dk }); if (dk) uykuS = setTimeout(() => { ses.pause(); koy({ uyku: 0, tam: false }); }, dk * 60000); }
let istek = 0;
async function yukle() {
  const p = simdiki(); if (!p) return; const n = ++istek; ses.pause(); koy({ t: 0, sure: 0 });
  try {
    // Deezer önizleme adresleri zamanla geçersizleşir; her çalışta tazesi istenir
    let url = ""; try { url = (await api<Sarki>("track/" + p.id, true)).preview || ""; } catch { url = p.preview || ""; }
    if (n !== istek) return; if (!url) throw Error("yok");
    ses.src = url; await ses.play();
    if (al().gecmisAcik) degistir(d => ({ gecmis: [sade(p), ...d.gecmis.filter(x => x.id !== p.id)].slice(0, 30) }));
    if ("mediaSession" in navigator) { navigator.mediaSession.metadata = new MediaMetadata({ title: p.title, artist: p.artist.name, artwork: p.album.cover_medium ? [{ src: p.album.cover_medium }] : [] }); navigator.mediaSession.setActionHandler("nexttrack", () => ileri()); navigator.mediaSession.setActionHandler("previoustrack", geri); }
  } catch (e: any) { if (n === istek && e?.name !== "AbortError") bildir(e?.name === "NotAllowedError" ? "Çalmak için oynat düğmesine dokun" : "Bu şarkı çalınamadı"); }
}
export function cal(liste: Sarki[], i = 0) { if (!liste.length) return; koy({ kuyruk: liste.slice(), i }); yukle(); }
export function karisikCal(l: Sarki[]) { koy({ karisik: true }); cal(l.slice().sort(() => Math.random() - 0.5), 0); }
export function ileri(kendiliginden = false) {
  if (!c.kuyruk.length) return;
  if (kendiliginden && c.tekrar === "bir") { ses.currentTime = 0; ses.play().catch(() => {}); return; }
  let j = c.i + 1; if (c.karisik && c.kuyruk.length > 1) { do { j = Math.floor(Math.random() * c.kuyruk.length); } while (j === c.i); }
  if (j >= c.kuyruk.length) { if (c.tekrar !== "hepsi" && kendiliginden) return; j = 0; }
  koy({ i: j }); yukle();
}
export function geri() { if (!c.kuyruk.length) return; if (ses.currentTime > 3) { ses.currentTime = 0; return; } koy({ i: (c.i - 1 + c.kuyruk.length) % c.kuyruk.length }); yukle(); }
export function oynat() { if (!simdiki()) return; if (!ses.src) { yukle(); return; } ses.paused ? ses.play().catch(() => {}) : ses.pause(); }
export const sirayaEkle = (p: Sarki) => { if (!c.kuyruk.length) cal([p]); else { koy({ kuyruk: [...c.kuyruk, p] }); bildir("Sıraya eklendi"); } };
export const siradanCikar = (j: number) => { if (j !== c.i) koy({ kuyruk: c.kuyruk.filter((_, k) => k !== j), i: j < c.i ? c.i - 1 : c.i }); };
export const atla = (j: number) => { koy({ i: j }); yukle(); };
export function sesAyar(v: number) { ses.volume = v; ses.muted = false; degistir(() => ({ ses: v })); }
ses.addEventListener("play", () => koy({ caliyor: true })); ses.addEventListener("pause", () => koy({ caliyor: false }));
export const sayac = { f: (_: Sarki | undefined) => {} };
ses.addEventListener("timeupdate", () => { koy({ t: ses.currentTime, sure: ses.duration || 0 }); sayac.f(c.kuyruk[c.i]); });
ses.addEventListener("ended", () => { if (al().otoSonraki || c.tekrar === "bir") ileri(true); });
addEventListener("keydown", e => {
  const h = e.target as HTMLElement; if (e.ctrlKey || e.metaKey || e.altKey || h.closest?.("input,textarea,select,button,a,dialog:not(.tam)")) return;
  if (e.code === "Space") oynat(); else if (e.key === "ArrowRight") ses.currentTime += 5; else if (e.key === "ArrowLeft") ses.currentTime -= 5; else if (e.key.toLowerCase() === "n") ileri(); else if (e.key.toLowerCase() === "p") geri(); else if (e.key.toLowerCase() === "m") ses.muted = !ses.muted; else return; e.preventDefault();
});
