// Otomatik tema (telefonun açık/koyu ayarı) ve çalan şarkının kapağından renk.
import { useEffect, useState } from "react";
import { useCalar, simdiki } from "./calar";
import { Durum } from "./veri";

const KOYU = ["aurora", "gece", "altin"];
const acikMi = () => !!matchMedia?.("(prefers-color-scheme: light)").matches;
export function useTema(d: Durum) {
  const [, tik] = useState(0);
  useEffect(() => { if (!d.oto || !matchMedia) return; const m = matchMedia("(prefers-color-scheme: light)"), f = () => tik(x => x + 1); m.addEventListener?.("change", f); return () => m.removeEventListener?.("change", f); }, [d.oto]);
  const sec = d.oto && acikMi() ? "acik" : KOYU.includes(d.tema) ? d.tema : d.tema === "acik" && !d.oto ? "acik" : "aurora";
  useEffect(() => { const e = document.documentElement; e.dataset.tema = sec; e.style.filter = ""; }, [sec, d.ton]);
}
// kapaktan baskın renk: küçük bir tuvale çizip parlak, doygun pikselleri ortalar (resim izin vermezse sessizce vazgeçer)
async function baskin(src: string): Promise<[number, number, number] | null> {
  try {
    const r = new Image(); r.crossOrigin = "anonymous"; r.src = src; await r.decode();
    const c = Object.assign(document.createElement("canvas"), { width: 24, height: 24 }), x = c.getContext("2d")!; x.drawImage(r, 0, 0, 24, 24);
    const v = x.getImageData(0, 0, 24, 24).data; let R = 0, G = 0, B = 0, n = 0;
    for (let i = 0; i < v.length; i += 4) { const mx = Math.max(v[i], v[i + 1], v[i + 2]), mn = Math.min(v[i], v[i + 1], v[i + 2]); if (mx - mn < 40 || mx < 70) continue; R += v[i]; G += v[i + 1]; B += v[i + 2]; n++; }
    return n > 8 ? [Math.round(R / n), Math.round(G / n), Math.round(B / n)] : null;
  } catch { return null; }
}
export function useSarkiRengi(d: Durum) {
  const c = useCalar(), p = simdiki(), src = p?.album?.cover_medium || p?.album?.cover_small || "";
  useEffect(() => {
    const s = document.documentElement.style, sil = () => ["--ana", "--parlak"].forEach(k => s.removeProperty(k));
    if (!d.renkli || !src || d.tema === "acik" && !d.oto) { sil(); return; } let iptal = false;
    baskin(src).then(k => { if (iptal) return; if (!k) { sil(); return; } const [r, g, b] = k; s.setProperty("--ana", `rgb(${r},${g},${b})`); s.setProperty("--parlak", `rgb(${Math.min(255, r + 40)},${Math.min(255, g + 40)},${Math.min(255, b + 40)})`); });
    return () => { iptal = true; };
  }, [d.renkli, src, d.tema, d.oto]);
  void c;
}
