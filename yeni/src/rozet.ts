// Başarılar: rozetler gerçek kullanıma göre kazanılır; her rozet bir avatar çerçevesinin kilidini açar.
import { istatistik } from "./kisisel";
import { Durum } from "./veri";

export type Rozet = { id: string; ad: string; simge: string; acik: string; n: number; h: number; cerceve: string };
export const CERCEVELER = ["neon", "kalp", "yesil", "altin", "alev", "elmas", "mor"];
export const cerceveGecerli = (c: unknown): c is string => typeof c == "string" && CERCEVELER.includes(c);
export function rozetHesapla(d: Durum, kayit: number): Rozet[] {
  const calma = Object.values(istatistik().s).reduce((t, x) => t + x.n, 0), sanatci = new Set(d.gecmis.map(x => x.artist.id)).size;
  const r = (id: string, ad: string, simge: string, acik: string, n: number, h: number, cerceve: string): Rozet => ({ id, ad, simge, acik, n: Math.min(n, h), h, cerceve });
  return [
    r("kasif", "Müzik Kâşifi", "🧭", "5 farklı sanatçı dinle", sanatci, 5, "neon"),
    r("asik", "Müzik Aşığı", "💜", "10 şarkıyı favorile", d.fav.sarki.length, 10, "kalp"),
    r("usta", "Playlist Ustası", "🎼", "Bir playlist oluştur", d.listeler.length, 1, "yesil"),
    r("erken", "Erken Üye", "✦", "2026 sonundan önce katıl", kayit && kayit < Date.UTC(2027, 0, 1) ? 1 : 0, 1, "altin"),
    r("atesli", "Ateşli Dinleyici", "🔥", "50 şarkı dinle", calma, 50, "alev"),
    r("maraton", "Maratoncu", "🏃", "500 şarkı dinle", calma, 500, "elmas"),
    r("koleksiyon", "Koleksiyoncu", "📚", "5 playlist oluştur", d.listeler.length, 5, "mor"),
  ];
}
