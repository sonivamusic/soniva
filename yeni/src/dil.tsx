// 6 dil: arayüz Türkçe yazılır, ekrandaki metinler sözlükten çevrilir. translate="no" (şarkı, sanatçı, liste adları) çevrilmez.
import { useEffect, useState } from "react";
import { SOZ, KALIP } from "./sozluk";
import { Pencere } from "./bilesen";
export const DILLER = [["tr", "Türkçe"], ["en", "English"], ["de", "Deutsch"], ["fr", "Français"], ["es", "Español"], ["ar", "العربية"]];
const oku = () => { try { const d = localStorage.getItem("dil"); return DILLER.some(x => x[0] === d) ? d! : "tr"; } catch { return "tr"; } };
let dil = oku();
const kalip: [RegExp, string[]][] = KALIP.map(([k, v]) => [new RegExp("^" + k.split(/\{\d\}/).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.+?)") + "$"), v]);
export const sesDili = () => ({ tr: "tr-TR", en: "en-US", de: "de-DE", fr: "fr-FR", es: "es-ES", ar: "ar-SA" } as Record<string, string>)[dil];
export function cevir(m: string): string {
  if (dil === "tr") return m; const k = m.trim(); if (!k) return m; const i = DILLER.findIndex(x => x[0] === dil) - 1;
  const bul = (t: string): string | undefined => { if (Object.hasOwn(SOZ, t)) return SOZ[t][i]; const n = t.replace(/^[^\p{L}\p{N}%(“"]+/u, ""); if (n !== t && Object.hasOwn(SOZ, n)) return t.slice(0, t.length - n.length) + SOZ[n][i]; };
  let s = bul(k); if (s === undefined) for (const [r, c] of kalip) { const e = k.match(r); if (e) { s = c[i].replace(/\{(\d)/g, "{$1").replace(/\{(\d)\}/g, (_, n) => bul(e[+n + 1]) ?? e[+n + 1]); break; } }
  if (s === undefined && k.includes(" · ")) { const p = k.split(" · "), c = p.map(x => cevir(x)); if (c.some((x, j) => x !== p[j])) s = c.join(" · "); }
  return s === undefined ? m : m.replace(k, () => s!);
}
type A = { tr: string; son: string }; const asil = new WeakMap<Node, Record<string, A>>();
function alan(n: Node, ad: string, al: () => string, yaz: (v: string) => void) { let h = asil.get(n); if (!h) asil.set(n, (h = {})); const s = al(); let x = h[ad]; if (!x || s !== x.son) x = h[ad] = { tr: s, son: s }; x.son = cevir(x.tr); if (x.son !== s) yaz(x.son); }
const OZ = ["placeholder", "aria-label", "title", "alt"];
function uygula() {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n: Node | null;
  while ((n = w.nextNode())) { const t = n as Text; if (!t.parentElement?.closest("script,style,textarea,[translate=no]")) alan(t, "t", () => t.data, v => { t.data = v; }); }
  for (const e of document.querySelectorAll("[placeholder],[aria-label],[title],[alt]")) for (const a of OZ) if (e.hasAttribute(a) && !e.closest("[translate=no]")) alan(e, a, () => e.getAttribute(a)!, v => e.setAttribute(a, v));
}
const dinle = new Set<() => void>();
let izleyici: MutationObserver | null = null;
const secenek = { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: OZ };
function yenile() { izleyici?.disconnect(); uygula(); izleyici?.observe(document.body, secenek); }
export function dilKur(d: string) { dil = d; try { localStorage.setItem("dil", d); localStorage.setItem("dil_secildi", "1"); } catch {} yon(); yenile(); dinle.forEach(f => f()); }
const yon = () => { document.documentElement.lang = dil; document.documentElement.dir = dil === "ar" ? "rtl" : "ltr"; };
export function dilBaslat() { yon(); izleyici = new MutationObserver(yenile); yenile(); }
export function DilSec() { const [d, set] = useState(dil); useEffect(() => { const f = () => set(dil); dinle.add(f); return () => { dinle.delete(f); }; }, []); return <select aria-label="Dil" value={d} onChange={e => dilKur(e.target.value)}>{DILLER.map(x => <option key={x[0]} value={x[0]} translate="no">{x[1]}</option>)}</select>; }
export function DilSorusu({ sonra }: { sonra: () => void }) {
  return <Pencere baslik="Dil seç · Language" kapat={() => { dilKur(dil); sonra(); }}><div className="menu" translate="no">{DILLER.map(x => <button key={x[0]} lang={x[0]} dir="auto" onClick={() => { dilKur(x[0]); sonra(); }}>{x[1]}</button>)}</div></Pencere>;
}
