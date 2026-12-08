// Başarılar sayfası: rozetler (gerçek kullanıma göre) ve her rozetin açtığı avatar çerçeveleri.
import { Yuz, ilkKayit } from "./hesap";
import { Bolum } from "./bilesen";
import { cerceveGecerli, rozetHesapla } from "./rozet";
import { degistir, useDurum } from "./veri";

export function Basarilar() {
  const d = useDurum(), r = rozetHesapla(d, ilkKayit()), secili = cerceveGecerli(d.ben.cerceve) ? d.ben.cerceve : "", kazanilan = r.filter(x => x.n >= x.h).length;
  const sec = (c: string) => degistir(x => ({ ben: { ...x.ben, cerceve: c } }));
  return <div className="basarilar"><h1>Başarılar</h1><p className="p2soluk">{kazanilan + "/" + r.length + " rozet kazandın"}</p>
    <Bolum baslik="Rozetler"><div className="bs-rozetler">{r.map(x => { const ok = x.n >= x.h; return <div key={x.id} className={"panel bs-rozet" + (ok ? " kazanildi" : "")}><span className="bs-simge" translate="no" aria-hidden="true">{ok ? x.simge : "🔒"}</span><b>{x.ad}</b><small>{x.acik}</small>{!ok && x.h > 1 && <><progress value={x.n} max={x.h} aria-label={x.ad} /><small translate="no">{x.n + " / " + x.h}</small></>}</div>; })}</div></Bolum>
    <Bolum baslik="Avatar çerçeveleri"><p className="p2soluk">Her rozet bir çerçeve açar. Seçtiğin çerçeveyi arkadaşların da görür (profil kartın açıksa).</p>
      <div className="cerceveler"><button className="panel cerceve" aria-pressed={!secili} onClick={() => sec("")}><Yuz boy={56} b={d.ben} /><small>Çerçevesiz</small></button>
        {r.map(x => { const ok = x.n >= x.h; return <button key={x.cerceve} className="panel cerceve" disabled={!ok} aria-pressed={secili === x.cerceve} onClick={() => sec(x.cerceve)}><Yuz boy={56} b={{ ...d.ben, cerceve: x.cerceve }} /><small>{ok ? x.ad : "🔒 " + x.ad}</small></button>; })}</div></Bolum></div>;
}
