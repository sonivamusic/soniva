// "Uygulamayı indir / yükle": Android Chrome'un yükleme isteği erkenden yakalanır, Ayarlar'daki düğme bunu kullanır
let istek: any = null; const din = new Set<() => void>();
if (typeof window !== "undefined") {
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); istek = e; din.forEach(f => f()); });
  addEventListener("appinstalled", () => { istek = null; din.forEach(f => f()); });
}
export const kurAbone = (f: () => void) => { din.add(f); return () => { din.delete(f); }; };
export const kurHazir = () => !!istek;
export const kurulu = () => { try { return matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true; } catch { return false; } };
export const ios = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
export async function kurIste(): Promise<"kuruldu" | "vazgecti" | "yok"> {
  if (!istek) return "yok"; const i = istek; istek = null; din.forEach(f => f());
  try { await i.prompt(); const s = await i.userChoice; return s && s.outcome === "accepted" ? "kuruldu" : "vazgecti"; } catch { return "vazgecti"; }
}
