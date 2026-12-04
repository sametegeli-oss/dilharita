#!/usr/bin/env python3
"""Ortak 10 cümlelik dersleri üretir → data/sentences/dersler.json

Dil Harita · Dil Yolu · Konuşkan aynı ders tanımını kullanır (dh-ilerleme.js okur):
  • birim = modül serisi ("B1-M23 Past Cont."; " · P1" parça eki atılır)
  • birimin cümleleri parça sırasıyla dolaşılır; Dil Yolu'nun temizKayit kuralıyla
    açıklama/not kayıtları atılır; aynı İngilizce cümle (küçük harf, boşluk sade) bir kez alınır
  • sırayla 10'ar cümle = 1 ders; sonda 5'ten az kalırsa önceki derse eklenir
Çıktı: {"v":1,"boy":10,"b":{"<birim>":[[id,id,...],[...]]}}

Dizine yeni modül eklenince bu betiği yeniden çalıştır:
  python3 tools/dersler-uret.py
Çalıştırılmazsa dh-ilerleme.js eksik birimler için dizinden (kimlik sırasıyla, -V2 kopyalar
aslıyla tek) aynı kuralla ders kurar; yani yeni birim yine her uygulamada görünür.
"""
import json, os, re

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
VERI = os.path.join(KOK, "data", "sentences")
BOY, ALT = 10, 5

def birim_adi(mod):
    return re.sub(r"\s*·\s*P\d+\s*$", "", str(mod)).strip()

KOTU = re.compile(r"→|=>|\bvs\.?\s|Summary:|^\s*(Using|Confusing|Mixing)\b|\s-\s.*\s-\s")
def temiz(s):
    """dilyolu/veri.js temizKayit ile aynı kural; geçerli İngilizce metni ya da None döner."""
    if not s or not s.get("id") or not s.get("en"):
        return None
    en = str(s["en"])
    if KOTU.search(en):
        return None
    t = re.sub(r"\s*\([^)]*\)", "", en)
    t = re.sub(r"\s+([.,!?])", r"\1", t)
    t = re.sub(r"\s{2,}", " ", t).strip()
    if not t or not re.search(r"[a-z]", t, re.I):
        return None
    n = len(t.split(" "))
    if n < 2 or n > 32 or re.search(r"[()]", t):
        return None
    return t

def bol(ids):
    out = [ids[i:i + BOY] for i in range(0, len(ids), BOY)]
    if len(out) > 1 and len(out[-1]) < ALT:
        son = out.pop()
        out[-1] = out[-1] + son
    return out

def main():
    ix = json.load(open(os.path.join(VERI, "index.json"), encoding="utf-8"))
    birimler = {}
    for m in ix.get("modules", []):
        birimler.setdefault(birim_adi(m["mod"]), []).append(m)
    sonuc = {}
    for b, parcalar in birimler.items():
        gor, ids = set(), []
        for m in parcalar:
            yol = os.path.join(VERI, "mod", m["f"] + ".json")
            try:
                d = json.load(open(yol, encoding="utf-8"))
            except Exception:
                d = []
            kay = d if isinstance(d, list) else (d.get("rows") or d.get("sentences") or [])
            sira = {x.get("id"): x for x in kay if isinstance(x, dict)}
            for i in m.get("ids", []):
                x = sira.get(i)
                t = temiz(x) if x else None
                if not t:
                    continue
                k = re.sub(r"\s+", " ", t.lower()).strip()
                if k in gor:
                    continue
                gor.add(k)
                ids.append(i)
        if ids:
            sonuc[b] = bol(ids)
    cikti = {"v": 1, "boy": BOY, "b": sonuc}
    json.dump(cikti, open(os.path.join(VERI, "dersler.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    top = sum(len(v) for v in sonuc.values())
    print(len(sonuc), "birim,", top, "ders,", sum(len(i) for v in sonuc.values() for i in v), "cümle")

if __name__ == "__main__":
    main()
