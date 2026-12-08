// Başka uygulamadan liste alma: yapıştırılan satırlar ("Sanatçı - Şarkı") ya da CSV (Exportify, SONİVA CSV'si) Deezer'da eşleştirilir.
import { useRef, useState } from "react";
import { Sarki, api, bildir } from "./veri";
import { Pencere } from "./bilesen";
import { listeEkle } from "./ek";

const SINIR = 100;
// CSV satırı: tırnaklı alanları ve virgülü destekler
const hucreler = (s: string): string[] => { const r: string[] = []; let a = "", t = false; for (let i = 0; i < s.length; i++) { const c = s[i]; if (t) { if (c === '"') { if (s[i + 1] === '"') { a += '"'; i++; } else t = false; } else a += c; } else if (c === '"') t = true; else if (c === "," ) { r.push(a); a = ""; } else a += c; } r.push(a); return r.map(x => x.trim()); };
export type Istek = { baslik: string; sanatci: string; ham: string };
export function ayristir(metin: string): Istek[] {
  const satir = metin.replace(/^﻿/, "").split(/\r?\n/).map(x => x.trim()).filter(Boolean), cikti: Istek[] = [];
  const ilk = satir[0] ? hucreler(satir[0]).map(x => x.toLocaleLowerCase("en")) : [], ib = ilk.findIndex(x => ["track name", "title", "track", "şarkı", "song"].includes(x)), ia = ilk.findIndex(x => ["artist name(s)", "artist name", "artist", "sanatçı"].includes(x));
  if (ib >= 0 && ia >= 0) { for (const s of satir.slice(1)) { const h = hucreler(s); const b = h[ib], a = (h[ia] || "").split(/[;,]/)[0].trim(); if (b) cikti.push({ baslik: b.slice(0, 150), sanatci: a.slice(0, 100), ham: (a + " " + b).trim() }); } return cikti.slice(0, SINIR); }
  for (const s of satir) { const x = s.replace(/^\s*\d+[.)]\s+/, "").replace(/^[-•*]\s+/, ""); if (x.length < 2) continue; const p = x.split(/\s+[-–—]\s+/); cikti.push({ baslik: (p.length > 1 ? p.slice(1).join(" - ") : x).slice(0, 150), sanatci: p.length > 1 ? p[0].slice(0, 100) : "", ham: x.slice(0, 200) }); }
  return cikti.slice(0, SINIR);
}
const eslesme = async (i: Istek): Promise<Sarki | null> => {
  const dene = async (q: string) => { const r = await api<{ data: Sarki[] }>("search?q=" + encodeURIComponent(q) + "&limit=1"); return r.data?.[0] || null; };
  try { if (i.sanatci && i.baslik) { const a = await dene(`artist:"${i.sanatci.replace(/"/g, "")}" track:"${i.baslik.replace(/"/g, "")}"`); if (a) return a; } return await dene(i.ham); } catch { return null; }
};
export function IceAktar({ kapat }: { kapat: () => void }) {
  const [metin, setMetin] = useState(""), [ad, setAd] = useState("İçe aktarılan liste"), [durum, setDurum] = useState<{ n: number; t: number } | null>(null), [sonuc, setSonuc] = useState<{ bulunan: number; yok: string[] } | null>(null), dosya = useRef<HTMLInputElement>(null);
  const baslat = async () => {
    const l = ayristir(metin); if (!l.length) { bildir("Listede şarkı bulunamadı."); return; }
    const bulunan: Sarki[] = [], yok: string[] = [];
    for (let k = 0; k < l.length; k++) { setDurum({ n: k, t: l.length }); const p = await eslesme(l[k]); if (p && !bulunan.some(x => x.id === p.id)) bulunan.push(p); else if (!p) yok.push(l[k].ham); }
    setDurum(null); setSonuc({ bulunan: bulunan.length, yok });
    if (bulunan.length) { listeEkle(ad.trim() || "İçe aktarılan liste", bulunan); if (yok.length) bildir(`${bulunan.length} şarkı eklendi, ${yok.length} şarkı bulunamadı.`); }
  };
  return <Pencere baslik="Listeyi içe aktar" kapat={kapat}><div className="pduzenle">
    {sonuc ? <><p role="status">{`${sonuc.bulunan} şarkı eklendi, ${sonuc.yok.length} şarkı bulunamadı.`}</p>{!!sonuc.yok.length && <details><summary>Bulunamayanlar</summary><ul translate="no">{sonuc.yok.slice(0, 50).map((x, i) => <li key={i}>{x}</li>)}</ul></details>}<div className="dugmeler"><button className="dugme" onClick={kapat}>Tamam</button></div></> : <>
      <small>Spotify veya başka bir uygulamadan şarkı listeni yapıştır (her satıra bir şarkı: “Sanatçı - Şarkı”) ya da bir CSV dosyası seç (örneğin Exportify'dan). En çok {SINIR} şarkı alınır.</small>
      <input type="text" value={ad} onChange={e => setAd(e.target.value)} maxLength={60} aria-label="Yeni playlist adı" translate="no" />
      <textarea value={metin} onChange={e => setMetin(e.target.value)} rows={8} aria-label="Şarkı listesi" placeholder={"Tarkan - Kuzu Kuzu\nSezen Aksu - Firuze"} translate="no" disabled={!!durum} />
      <div className="dugmeler"><button className="dugme ikincil" disabled={!!durum} onClick={() => dosya.current!.click()}>CSV veya metin dosyası seç</button><input ref={dosya} type="file" accept=".csv,.txt,text/csv,text/plain" hidden onChange={async e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) { if (f.size > 500000) { bildir("Dosya çok büyük."); return; } setMetin(await f.text()); } }} />
        <button className="dugme" disabled={!metin.trim() || !!durum} onClick={baslat}>{durum ? `Eşleştiriliyor: ${durum.n + 1}/${durum.t}` : "İçe aktar"}</button></div></>}</div></Pencere>;
}
