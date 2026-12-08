// Başarılar: rozetler gerçek kullanıma göre kazanılır; her rozet bir avatar çerçevesinin kilidini açar.
import { istatistik } from "./kisisel";
import { Durum, oku } from "./veri";

export type Rozet = { id: string; ad: string; simge: string; acik: string; n: number; h: number; cerceve: string };
export const CERCEVELER = ["neon", "kalp", "yesil", "altin", "alev", "elmas", "mor", "mavi", "kirmizi", "turkuaz", "platin", "gul", "lime", "bakir", "buz"];
export const cerceveGecerli = (c: unknown): c is string => typeof c == "string" && CERCEVELER.includes(c);
export function rozetHesapla(d: Durum, kayit: number): Rozet[] {
  const st = istatistik(), oyunPuan = Number(oku("rekor_puan")) || 0, calma = Object.values(st.s).reduce((t, x) => t + x.n, 0), sanatci = new Set(d.gecmis.map(x => x.artist.id)).size;
  const r = (id: string, ad: string, simge: string, acik: string, n: number, h: number, cerceve: string): Rozet => ({ id, ad, simge, acik, n: Math.min(n, h), h, cerceve });
  return [
    r("kasif", "Müzik Kâşifi", "🧭", "5 farklı sanatçı dinle", sanatci, 5, "neon"),
    r("asik", "Müzik Aşığı", "💜", "10 şarkıyı favorile", d.fav.sarki.length, 10, "kalp"),
    r("usta", "Playlist Ustası", "🎼", "Bir playlist oluştur", d.listeler.length, 1, "yesil"),
    r("erken", "Erken Üye", "✦", "2026 sonundan önce katıl", kayit && kayit < Date.UTC(2027, 0, 1) ? 1 : 0, 1, "altin"),
    r("atesli", "Ateşli Dinleyici", "🔥", "50 şarkı dinle", calma, 50, "alev"),
    r("maraton", "Maratoncu", "🏃", "500 şarkı dinle", calma, 500, "elmas"),
    r("koleksiyon", "Koleksiyoncu", "📚", "5 playlist oluştur", d.listeler.length, 5, "mor"),
    r("oyuncu", "Oyun Ustası", "🎮", "Bir oyunda 100 puan yap", oyunPuan, 100, "mavi"),
    r("yildiz", "Yıldız Koleksiyonu", "⭐", "50 şarkıyı favorile", d.fav.sarki.length, 50, "kirmizi"),
    r("avci", "Sanatçı Avcısı", "🎯", "20 farklı sanatçı dinle", Math.max(Object.keys(st.a).length, sanatci), 20, "turkuaz"),
    r("efsane", "Dinleme Efsanesi", "👑", "2000 şarkı dinle", calma, 2000, "platin"),
    r("sanatsever", "Sanatsever", "🎤", "5 sanatçıyı favorile", d.fav.sanatci.length, 5, "gul"),
    r("kral", "Playlist Kralı", "🏆", "10 playlist oluştur", d.listeler.length, 10, "lime"),
    r("seri", "Seri Ustası", "📅", "Günlük meydan okumada 7 gün seri yap", Number(oku("gunluk")?.seri) || 0, 7, "buz"),
    r("tur", "Tür Gezgini", "🌍", "5 farklı türde şarkı dinle", Object.keys(st.t).length, 5, "bakir"),
  ];
}
