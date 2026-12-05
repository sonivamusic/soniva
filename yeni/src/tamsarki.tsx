// Tam şarkı: YouTube araması ve resmi gömülü oynatıcı (klasik sürümdeki eşleştirme).
import { useEffect, useRef, useState } from "react";
import { Sarki, oku } from "./veri";
import { ileri, ses, useCalar } from "./calar";
const anahtar = () => (window as any).SONIVA_YT?.apiKey;
const duz = (t: string) => t.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[^\p{L}\p{N}]/gu, "");
const yalin = (t: string) => duz(t.replace(/\s*[([][^)\]]*[)\]]/g, "").replace(/\s+(feat\.?|ft\.)\s.*$/i, "")) || duz(t);
const GUN30 = 30 * 864e5;
async function bul(p: Sarki): Promise<string | null> {
  const k = oku("yt_video") || {}, e = k[p.id]; if (e && Date.now() - e.z < GUN30 && /^[\w-]{11}$/.test(e.v)) return e.v;
  const r = await fetch("https://www.googleapis.com/youtube/v3/search?" + new URLSearchParams({ part: "snippet", type: "video", videoEmbeddable: "true", maxResults: "8", q: p.artist.name + " " + p.title, key: anahtar() })); if (!r.ok) throw Error();
  const ad = yalin(p.title), san = duz(p.artist.name), asil = duz(p.title);
  const v: string | undefined = ((await r.json()).items || []).map((x: any) => { const b = duz(String(x.snippet?.title || "").replace(/&#39;/g, "'").replace(/&amp;/g, "&")), c = duz(String(x.snippet?.channelTitle || "")), v = x.id?.videoId; if (!/^[\w-]{11}$/.test(v || "") || !b.includes(ad) || !(b.includes(san) || c.includes(san))) return null; let n = c.includes(san) ? 2 : 0; if (/topic|official|vevo/.test(c + " " + b)) n++; for (const s of ["karaoke", "cover", "live", "remix", "slowed", "sped", "instrumental", "reaction"]) if (b.includes(s) && !asil.includes(s)) n -= 5; return { v, n }; }).filter((x: any) => x && x.n > -3).sort((a: any, b: any) => b.n - a.n)[0]?.v;
  if (v) try { localStorage.setItem("yt_video", JSON.stringify({ ...k, [p.id]: { v, z: Date.now() } })); } catch {}
  return v || null;
}
let soz: Promise<void> | null = null;
const ytApi = () => (soz ||= new Promise<void>((ok, no) => { const w = window as any; if (w.YT?.Player) return ok(); w.onYouTubeIframeAPIReady = () => ok(); const s = Object.assign(document.createElement("script"), { src: "https://www.youtube.com/iframe_api", onerror: () => { soz = null; s.remove(); no(Error()); } }); document.head.append(s); }));
export const tamKonum: { f: null | (() => number) } = { f: null };
export function TamSarki({ p }: { p: Sarki }) {
  const c = useCalar(); const [acik, setAcik] = useState<number | null>(null); const [m, setM] = useState(""); const kutu = useRef<HTMLDivElement>(null); const surdur = useRef(false);
  useEffect(() => { if (surdur.current) { surdur.current = false; setAcik(p.id); } else if (acik !== p.id) { setAcik(null); setM(""); } }, [p.id]);
  useEffect(() => { if (c.caliyor && acik === p.id && !surdur.current) setAcik(null); }, [c.caliyor]);
  useEffect(() => { if (acik !== p.id) return; let iptal = false, o: any; ses.pause(); setM("YouTube'da aranıyor…");
    (async () => { const v = await bul(p); if (iptal) return; if (!v) { setM("Eşleşen video bulunamadı."); setAcik(null); return; } await ytApi(); if (iptal) return; const yer = document.createElement("div"); kutu.current!.replaceChildren(yer); ses.pause(); setM("Video, bu pencere açıkken çalar.");
      o = new (window as any).YT.Player(yer, { host: "https://www.youtube-nocookie.com", videoId: v, width: "100%", height: "100%", playerVars: { autoplay: 1, playsinline: 1, rel: 0 }, events: { onReady: () => { tamKonum.f = () => o.getCurrentTime(); }, onError: () => { setM("Bu video burada oynatılamıyor."); setAcik(null); }, onStateChange: (e: any) => { if (e.data === 0 && c.kuyruk.length > 1) { surdur.current = true; ileri(); } } } }); })().catch(() => { if (!iptal) { setM("YouTube araması şu an kullanılamıyor (günlük sınır dolmuş olabilir)."); setAcik(null); } });
    return () => { iptal = true; tamKonum.f = null; try { o?.destroy(); } catch {} kutu.current?.replaceChildren(); }; }, [acik]);
  if (!anahtar()) return null;
  return <div className="tamsarkialan"><div ref={kutu} className={"ytalan" + (acik === p.id ? " acik" : "")} />
    <button className="dugme ikincil" onClick={() => { if (acik === p.id) { setAcik(null); setM(""); } else setAcik(p.id); }}>{acik === p.id ? "30 saniyelik önizlemeye dön" : "Tam şarkıyı dinle"}</button>
    {m && <small role="status">{m} {m.startsWith("Video") ? "" : <a href={"https://www.youtube.com/results?search_query=" + encodeURIComponent(p.artist.name + " " + p.title)} target="_blank" rel="noopener">YouTube'da aç</a>}</small>}</div>;
}
