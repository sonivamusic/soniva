import { useId } from "react";
const Y: Record<string, string> = {
  ev: "M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10", ara: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5", kesif: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.500l-2 5-5 2 2-5z",
  liste: "M4 6h12M4 12h8M4 18h8M17 11v7M17 11l4 2M15 18a2 1.600 0 1 0 .1 0", kalp: "M12 20S3 14.500 3 8.500C3 5.500 5.500 4 7.700 4c2 0 3.500 1.200 4.300 2.500C12.800 5.200 14.300 4 16.300 4 18.500 4 21 5.500 21 8.500 21 14.500 12 20 12 20z",
  saat: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2", kitap: "M5 4v16M10 4v16M14 5l5 15", ayar: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4", tac: "M4 18h16M4 16 3 7l5 4 4-7 4 7 5-4-1 9z",
  oyun: "M7 8h10a5 5 0 0 1 4.500 7c-1 3-3.500 3-5.500 0h-8c-2 3-4.500 3-5.500 0A5 5 0 0 1 7 8zM8 11v3M6.500 12.500h3M16 11.500h.01M18 13.500h.01", kisi: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0", mik: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3", cal: "M8 5l12 7-12 7z", dur: "M8 5v14M16 5v14", ileri: "M5 5l10 7-10 7zM19 5v14", geri: "M19 5 9 12l10 7zM5 5v14",
  kar: "M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5", tekrar: "M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3", sira: "M4 6h16M4 12h16M4 18h10", ses: "M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6",
  zil: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4", kilit: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3", kamera: "M4 8h4l2-3h4l2 3h4v11H4zM12 11a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", yildiz: "M12 3l2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z", kupa: "M8 4h8v6a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 14v4M8 20h8", kulak: "M4 14v-2a8 8 0 0 1 16 0v2M4 14h4v6H4zM16 14h4v6h-4z",
  nokta: "M5 12h.01M12 12h.01M19 12h.01", kapat: "M6 6l12 12M18 6 6 18", arti: "M12 5v14M5 12h14", yukari: "M12 19V5M6 11l6-6 6 6", asagi: "M12 5v14M6 13l6 6 6-6", buyut: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"
};
export function Ikon({ a, dolu }: { a: string; dolu?: boolean }) { return <svg className={"ikon" + (dolu ? " dolu" : "")} viewBox="0 0 24 24" aria-hidden="true"><path d={Y[a]} /></svg>; }
export function Logo({ boy = 32 }: { boy?: number }) {
  const id = "sg" + useId().replace(/:/g, "");
  return <svg width={boy} height={boy} viewBox="0 0 64 64" aria-hidden="true" className="logo"><defs><linearGradient id={id} x1="0" y1="1" x2="1" y2="0"><stop offset="0" style={{ stopColor: "var(--ana)" }} /><stop offset=".6" style={{ stopColor: "var(--parlak)" }} /><stop offset="1" style={{ stopColor: "var(--acik)" }} /></linearGradient></defs>
    <path d="M48 12C36 4 17 9 18 21c1 11 28 9 29 21 1 13-20 19-33 9" fill="none" stroke={"url(#" + id + ")"} strokeWidth="9" strokeLinecap="round" /><path d="M46 13C35 8 22 12 22 20" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round" /></svg>;
}
