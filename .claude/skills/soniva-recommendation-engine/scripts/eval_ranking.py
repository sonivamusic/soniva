import sys, json, re, subprocess, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "soniva-quality-guardian" / "scripts"))
from harness import *
"""Sıralama davranışı: 👍 sanatçı yükseltme, 👎 gizleme, yalnızca aynı tür, kalıcılık."""
r = Report("öneri")
SETUP = """()=>{const mk=(id,s,tur)=>({id,title:'T'+id,preview:'',tur,artist:{id:100+id,name:'A'+id},album:{id},a:{bpm:100},s:{ikisi:s,beat:s,melodi:s,enerji:s,tini:s}});
secili={...mk(99,1,1)};delete secili.s;sonuc=[mk(1,.80,1),mk(2,.77,1),mk(3,.60,2)];favGor=false;ciz()}"""
names = "[...document.querySelectorAll('#izgara .k b')].slice(1).map(b=>b.textContent)"
with app() as (p, err, calls):
    p.evaluate(SETUP); r.check("puana göre sıralama", p.evaluate(names) == ["T1", "T2"], str(p.evaluate(names)))
    p.evaluate("()=>{sevdi=[{id:555,a:102}];ciz()}"); r.check("beğenilen sanatçı +0.05 ile öne geçiyor", p.evaluate(names)[0] == "T2", str(p.evaluate(names)))
    p.evaluate("()=>{sevmedi=[2];ciz()}"); r.check("gizlenen şarkı listede yok", "T2" not in p.evaluate(names))
    p.evaluate("()=>{sevmedi=[];sevdi=[];$('tur').checked=false;ciz()}"); r.check("tür süzgeci kapalıyken hepsi", len(p.evaluate(names)) == 3)
    p.evaluate("()=>{$('tur').checked=true;ciz()}"); r.check("tür süzgeci farklı türü eliyor", "T3" not in p.evaluate(names))
    c = p.locator('#izgara .k').nth(1); c.locator('.daha').click(); p.locator('#sarkimenu button', has_text="Bunu önerme").click()
    p.reload(); r.check("👎 tercihi kalıcı", p.evaluate("sevmedi.length") == 1)
    r.check("sayfa hatası yok", not err, "; ".join(err[:3]))
r.done()
