import { useTema, useSarkiRengi } from "./gorunum";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { bildirimBagla, useDurum } from "./veri";
import { koy, useCalar } from "./calar";
import { AltCalar, SiraListesi, TamEkran } from "./oynatici";
import { Bos } from "./bilesen";
import { Ikon, Logo } from "./ikon";
import * as S from "./sayfalar";
import { OrtakSayfa } from "./ortak";
import { ortakBaslat } from "./ortakveri";
import { DilSorusu, dilBaslat } from "./dil";
import { Kaydir, Tanitim } from "./kesif";
import { sayac } from "./calar";
import { MuzikProfili, SanaOzel, say } from "./kisisel";
import { Cevrimdisi, PaylasilanListe } from "./ek";
import { Oyunlar } from "./oyun";
import { AktarPenceresi, spotifyDonus } from "./aktarim";
import { BenzerSayfa, Orta } from "./benzer";
import { Basarilar } from "./basarilar";
import { Arkadaslar, Avatar, GelenRozet, GonderPenceresi, HesapPenceresi, Kilit, KullaniciSayfa, Profil, hesapBaglam, hesapBaslat, hesapPenceresi, useHesap } from "./hesap";
const MENU = [["", "ev", "Ana Sayfa"], ["ara", "ara", "Ara"], ["listelerim", "liste", "Playlist"], ["favoriler", "kalp", "Favoriler"], ["gecmis", "saat", "Geçmiş"], ["oyunlar", "oyun", "Oyunlar"]];
const GIRIS = ["listelerim", "favoriler", "gecmis"];
const oku = () => location.hash.replace(/^#\/?/, "").split("/").map(x => { try { return decodeURIComponent(x); } catch { return x; } });
function Sayfa({ y }: { y: string[] }) {
  const [a, b = ""] = y, sayi = /^\d+$/.test(b), hs = useHesap(), girisli = hs.durum === "yok" || hs.durum === "acik";
  if (!a) return <S.Ana />; if (a === "ara") return <S.AraSayfa q={b} />; if (a === "kesfet") return <S.Kesfet />; if (a === "ruh") return <S.Ruh />; if (a === "benzer" && sayi) return <BenzerSayfa id={b} />; if (a === "kaydir") return <Kaydir />; if (a === "muzik") return <MuzikProfili />; if (a === "ozel") return <SanaOzel />; if (a === "orta") return <Orta />; if (a === "oyunlar") return <Oyunlar />; if (a.startsWith("liste=")) return <PaylasilanListe kod={a.slice(6)} />; if (a.startsWith("yaris=")) return <Oyunlar yaris={a.slice(6)} />; if (a === "tur" && b) return <S.Tur q={b} />;
  if (a === "basarilar") return <Basarilar />; if (a === "ortak" && b) return <OrtakSayfa id={b} />; if (a === "sarki" && sayi) return <S.SarkiBilgi id={b} />; if (a === "sanatci" && sayi) return <S.SanatciSayfa id={b} />; if (a === "album" && sayi) return <S.AlbumSayfa id={b} />; if (a === "liste" && sayi) return <S.ListeSayfa id={b} />;
  if (a === "listelerim") return <S.Listelerim />; if (a === "benim-liste") return <S.BenimListe id={b} />; if (a === "favoriler") return <S.Favoriler t={b || "sarki"} />;
  if (a === "gecmis") return <S.Gecmis />; if (a === "ayarlar") return <Kilit metin="Ayarları görmek için giriş yap."><S.Ayarlar /></Kilit>; if (a === "profil") return <Profil />; if (a === "arkadaslar" || a === "arkadas-ara" || a === "takipciler" || a === "gelen") return <Arkadaslar sayfa={a} />; if (a === "u") return <KullaniciSayfa ad={b} />; if (a === "premium") return <S.Premium />;
  if (a === "kitaplik") return <><h1>Kitaplık</h1><nav className="kitaplik">{[["profil", "kisi", "Profil"], ["arkadaslar", "kisi", "Arkadaşlar"], ["ozel", "kesif", "Sana özel"], ["muzik", "mik", "Müzik profilim"], ["listelerim", "liste", "Playlist'lerim"], ["favoriler/album", "kitap", "Albümler"], ["oyunlar", "oyun", "Oyunlar"], ["gecmis", "saat", "Geçmiş"], ["premium", "tac", "SONİVA Premium"]].filter(m => girisli || ![...GIRIS, "favoriler/album", "profil", "arkadaslar", "ozel", "muzik", "ayarlar"].includes(m[0])).map(m => <a key={m[0]} href={"#/" + m[0]}><Ikon a={m[1]} />{m[2]}</a>)}</nav></>;
  return <Bos baslik="Sayfa bulunamadı"><a className="dugme" href="#/">Ana sayfa</a></Bos>;
}
function Uygulama() {
  const d = useDurum(), c = useCalar(), h = useHesap(); const [y, setY] = useState(oku()); const [mesaj, setMesaj] = useState("");
  useEffect(() => { const f = () => { setY(oku()); koy({ tam: false }); scrollTo(0, 0); }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  useEffect(() => { let t: any; bildirimBagla(m => { setMesaj(m); clearTimeout(t); t = setTimeout(() => setMesaj(""), 2600); }); }, []);
  useTema(d); useSarkiRengi(d);
  useEffect(() => { const b = hesapBaglam(); ortakBaslat(h.durum === "acik" && h.ad ? b.db : null, b.uid || null, h.ad); }, [h.durum, h.ad]);
  const [tanit, setTanit] = useState(() => { try { return !localStorage.getItem("tanitildi"); } catch { return false; } });
  useEffect(() => { const f = () => setTanit(true); addEventListener("soniva-tanit", f); return () => removeEventListener("soniva-tanit", f); }, []);
  const [dilsor, setDilsor] = useState(() => { try { return !localStorage.getItem("dil_secildi"); } catch { return false; } });
  const girisli = h.durum === "yok" || h.durum === "acik", su = y[0]; const secili = (k: string) => (su === k ? "page" : undefined);
  const kitaplikta = ["kitaplik", "oyunlar", "profil", "arkadaslar", "arkadas-ara", "takipciler", "u", "listelerim", "benim-liste", "ortak", "basarilar", "favoriler", "gecmis", "ayarlar", "premium", "muzik", "ozel"].includes(su);
  // giriş yapılmadan hiçbir şey yapılamaz (hesap servisi kapalıysa uygulama eskisi gibi açılır)
  if (!girisli) return <>{mesaj && <div className="bildirim" role="status">{mesaj}</div>}<HesapPenceresi kapi /></>;
  return <div className={"duzenek" + (c.sirada && c.kuyruk.length ? " sirali" : "") + (c.kuyruk.length ? " calarli" : "")}>
    <aside className="yan"><a className="marka" href="#/"><Logo /><b>SONİVA</b></a><nav>{MENU.filter(m => girisli || !GIRIS.includes(m[0])).map(m => <a key={m[0]} href={"#/" + m[0]} aria-current={secili(m[0])}><Ikon a={m[1]} />{m[2]}</a>)}</nav>
      {girisli && <><small>Kitaplığım</small><nav><a href="#/ozel" aria-current={secili("ozel")}><Ikon a="kesif" />Sana özel</a><a href="#/muzik" aria-current={secili("muzik")}><Ikon a="mik" />Müzik profilim</a><a href="#/profil" aria-current={secili("profil")}><Ikon a="kisi" />Profil</a><a href="#/arkadaslar" aria-current={secili("arkadaslar") || secili("arkadas-ara") || secili("takipciler")}><Ikon a="kisi" />Arkadaşlar<GelenRozet /></a><a href="#/favoriler/album"><Ikon a="kitap" />Albümler</a><a href="#/ayarlar" aria-current={secili("ayarlar")}><Ikon a="ayar" />Ayarlar</a></nav></>}
      {h.durum !== "yok" && <button className="hesapdugme" onClick={() => hesapPenceresi()}>{h.durum === "acik" ? <><Avatar boy={28} /><span translate="no">{h.ad ? "@" + h.ad : "Hesap"}</span></> : <><Ikon a="kisi" />Giriş yap</>}</button>}<a className="premiumkutu" href="#/premium"><Ikon a="tac" /><b>SONİVA Premium</b><small>Yakında</small></a></aside>
    <header className="ust"><a className="marka" href="#/"><Logo boy={30} /><b>SONİVA</b></a><span className="deneme">Deneme sürümü</span>{h.durum !== "yok" && <button className="yuvar" aria-label="Hesap" onClick={() => hesapPenceresi()}>{h.durum === "acik" ? <Avatar boy={32} /> : <Ikon a="kisi" />}</button>}<a className="yuvar" href="#/ayarlar" aria-label="Ayarlar"><Ikon a="ayar" /></a></header>
    <Cevrimdisi /><main key={y.join("/")}><Sayfa y={y} /></main>
    {c.sirada && !!c.kuyruk.length && <aside className="sirapanel"><header><h3>Çalma sırası</h3><button className="yuvar" aria-label="Sırayı kapat" onClick={() => koy({ sirada: false })}><Ikon a="kapat" /></button></header><SiraListesi /></aside>}
    <footer className="alt"><AltCalar /><nav className="altmenu">{[MENU[0], MENU[1]].map(m => <a key={m[0]} href={"#/" + m[0]} aria-current={secili(m[0]) || (m[0] === "ara" && su === "kesfet" ? "page" : undefined) || (m[0] === "" && !su ? "page" : undefined)}><Ikon a={m[1]} /><span>{m[2]}</span></a>)}<a href="#/kitaplik" aria-current={kitaplikta ? "page" : undefined}><Ikon a="kitap" /><span>Kitaplık</span></a></nav></footer>
    {c.tam && <TamEkran />}{h.pencere && <HesapPenceresi />}<GonderPenceresi /><AktarPenceresi />{dilsor && <DilSorusu sonra={() => setDilsor(false)} />}{tanit && !dilsor && <Tanitim kapat={() => { try { localStorage.setItem("tanitildi", "1"); } catch {} setTanit(false); }} />}<div className="bildirim" role="status">{mesaj}</div>
  </div>;
}
sayac.f = say;
hesapBaslat();
spotifyDonus();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("../sw.js").catch(() => {});
dilBaslat();
createRoot(document.getElementById("kok")!).render(<Uygulama />);
