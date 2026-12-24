"""Titres de presse en français pour chaque marché suivi par les bots de Jack Bours (titre, journal, date, lien). Les bots ne s'en servent pas pour décider."""
import json, sys, time, html, datetime as dt, urllib.request, urllib.parse, pathlib, email.utils, xml.etree.ElementTree as ET
SUJETS = {
    "CW8.PA": "bourse mondiale marchés actions", "ESE.PA": "S&P 500 Wall Street", "PUST.PA": "Nasdaq bourse", "ETZ.PA": "bourses européennes Stoxx 600", "PAEEM.PA": "marchés émergents bourse", "CACC.PA": "CAC 40",
    "PHAU.MI": "cours de l'or once", "PHAG.MI": "cours de l'argent métal", "PHPT.MI": "cours du platine", "COPA.MI": "cours du cuivre", "BRNT.MI": "prix du pétrole Brent", "AIGA.MI": "cours matières premières agricoles blé maïs",
    "MC.PA": "LVMH action bourse", "AI.PA": "Air Liquide action bourse", "TTE.PA": "TotalEnergies action bourse", "SU.PA": "Schneider Electric action bourse", "BNP.PA": "BNP Paribas action bourse", "OR.PA": "L'Oréal action bourse",
    "AAPL": "Apple action bourse", "MSFT": "Microsoft action bourse", "NVDA": "Nvidia action bourse", "AMZN": "Amazon action bourse", "GOOGL": "Alphabet Google action bourse", "JNJ": "Johnson & Johnson action bourse",
    "BTC": "Bitcoin cours", "ETH": "Ethereum cours", "XRP": "XRP Ripple crypto", "BNB": "BNB Binance Coin crypto", "ADA": "Cardano ADA crypto", "DOGE": "Dogecoin crypto", "LTC": "Litecoin crypto", "LINK": "Chainlink crypto", "BCH": "Bitcoin Cash crypto", "XLM": "Stellar XLM crypto", "TRX": "Tron TRX crypto", "DOT": "Polkadot DOT crypto",
}
fichier = pathlib.Path(sys.argv[1]) / "infos.json"
try: infos = json.loads(fichier.read_text(encoding="utf8"))["infos"]
except Exception: infos = {}
limite = dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=10); ok = 0
for sym, sujet in SUJETS.items():
    u = "https://news.google.com/rss/search?" + urllib.parse.urlencode({"q": sujet + " when:7d", "hl": "fr", "gl": "FR", "ceid": "FR:fr"})
    try:
        r = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (Jack Bours, projet personnel)"})
        x = ET.fromstring(urllib.request.urlopen(r, timeout=25).read()); L = []
        for it in x.iter("item"):
            d = email.utils.parsedate_to_datetime(it.findtext("pubDate")); lien = it.findtext("link") or ""; src = (it.findtext("source") or "").strip(); titre = html.unescape(it.findtext("title") or "").strip()
            if src and titre.endswith(" - " + src): titre = titre[: -len(src) - 3]
            if d < limite or not lien.startswith("https://news.google.com/") or not titre: continue
            L.append({"t": titre[:180], "s": src[:40], "d": int(d.timestamp()), "l": lien})
        L.sort(key=lambda a: -a["d"]); vus = set(); L = [a for a in L[:12] if not (a["t"].lower() in vus or vus.add(a["t"].lower()))][:3]
        if L: infos[sym] = L; ok += 1
        print(sym, len(L), L[0]["t"] if L else "", flush=True)
    except Exception as e: print(sym, "échec", e, flush=True)
    time.sleep(1)
fichier.write_text(json.dumps({"maj": dt.datetime.now(dt.timezone.utc).isoformat(timespec="minutes"), "infos": infos}, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
print(ok, "sujets à jour")
