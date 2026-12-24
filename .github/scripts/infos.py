"""Titres de presse en français pour chaque marché suivi par les bots de Jack Bours (titre, journal, date, lien). Les bots ne s'en servent pas pour décider."""
import json, sys, time, html, datetime as dt, urllib.request, urllib.parse, pathlib, email.utils, xml.etree.ElementTree as ET
SUJETS = {
    "CW8.PA": "bourse mondiale marchés actions", "ESE.PA": "S&P 500 Wall Street", "PUST.PA": "Nasdaq bourse", "ETZ.PA": "bourses européennes Stoxx 600", "PAEEM.PA": "marchés émergents bourse", "CACC.PA": "CAC 40",
    "PHAU.MI": "cours de l'or once", "PHAG.MI": "cours de l'argent métal", "PHPT.MI": "cours du platine", "COPA.MI": "cours du cuivre", "BRNT.MI": "prix du pétrole Brent", "AIGA.MI": "cours matières premières agricoles blé maïs",
    "MC.PA": "LVMH action bourse", "AI.PA": "Air Liquide action bourse", "TTE.PA": "TotalEnergies action bourse", "SU.PA": "Schneider Electric action bourse", "BNP.PA": "BNP Paribas action bourse", "OR.PA": "L'Oréal action bourse",
    "AAPL": "Apple action bourse", "MSFT": "Microsoft action bourse", "NVDA": "Nvidia action bourse", "AMZN": "Amazon action bourse", "GOOGL": "Alphabet Google action bourse", "JNJ": "Johnson & Johnson action bourse",
    "BTC": "Bitcoin cours", "ETH": "Ethereum cours", "XRP": "XRP Ripple crypto", "BNB": "BNB Binance Coin crypto", "ADA": "Cardano ADA crypto", "DOGE": "Dogecoin crypto", "LTC": "Litecoin crypto", "LINK": "Chainlink crypto", "BCH": "Bitcoin Cash crypto", "XLM": "Stellar XLM crypto", "TRX": "Tron TRX crypto", "DOT": "Polkadot DOT crypto",
}
# Le titre doit contenir l'un de ces mots, et venir d'un journal connu
MOTS = {
    "CW8.PA": ["bourses mondiales", "marchés mondiaux", "marchés actions", "msci world"], "ESE.PA": ["s&p 500", "s&p500", "wall street"], "PUST.PA": ["nasdaq"], "ETZ.PA": ["stoxx", "bourses européennes", "l'europe", "bourses en europe"], "PAEEM.PA": ["émergents"], "CACC.PA": ["cac 40", "cac40"],
    "PHAU.MI": ["l'or ", "once d'or", "métal jaune"], "PHAG.MI": ["argent métal", "l'argent", "métaux précieux"], "PHPT.MI": ["platine"], "COPA.MI": ["cuivre"], "BRNT.MI": ["brent", "pétrole"], "AIGA.MI": ["blé", "maïs", "céréales", "soja", "matières premières agricoles"],
    "MC.PA": ["lvmh"], "AI.PA": ["air liquide"], "TTE.PA": ["totalenergies"], "SU.PA": ["schneider"], "BNP.PA": ["bnp"], "OR.PA": ["l'oréal", "l'oreal"],
    "AAPL": ["apple"], "MSFT": ["microsoft"], "NVDA": ["nvidia"], "AMZN": ["amazon"], "GOOGL": ["alphabet", "google"], "JNJ": ["johnson & johnson", "j&j"],
    "BTC": ["bitcoin", "btc"], "ETH": ["ethereum", "ether "], "XRP": ["xrp", "ripple"], "BNB": ["bnb", "binance"], "ADA": ["cardano"], "DOGE": ["dogecoin"], "LTC": ["litecoin"], "LINK": ["chainlink"], "BCH": ["bitcoin cash"], "XLM": ["stellar", "xlm"], "TRX": ["tron", "trx"], "DOT": ["polkadot"],
}
JOURNAUX = ["les echos", "zonebourse", "bfm", "boursorama", "boursier", "investir", "le revenu", "capital", "le figaro", "le monde", "la tribune", "reuters", "challenges", "usine nouvelle", "franceinfo", "france info", "l'echo", "agefi", "abc bourse", "idéal investisseur", "ideal investisseur", "terre-net", "réussir", "la france agricole", "energynews", "journal du coin", "cryptoast", "cointribune", "coin academy", "beincrypto", "journal du token", "le parisien", "ouest-france", "le point", "l'express", "libération", "tf1", "rfi", "numerama", "01net", "actu crypto", "moneyvox", "tradingsat", "euronews", "la dépêche", "20 minutes", "les numériques", "frandroid", "clubic"]
REFUS = ["cotation", "cours action", "convertir", "prévision de prix", "price", "forecast", "comment acheter", "où acheter"]
fichier = pathlib.Path(sys.argv[1]) / "infos.json"
try: infos = json.loads(fichier.read_text(encoding="utf8"))["infos"]
except Exception: infos = {}
# Les autres actions du chercheur : leur nom suffit
import re
try: noms = json.loads((fichier.parent / "scan.json").read_text(encoding="utf8")); noms = {**noms["noms"], **{s: v["nom"] for s, v in noms.get("plus", {}).items() if v["groupe"] != "ETF"}}
except Exception: noms = {}
for sym, nom in noms.items():
    if sym not in SUJETS: court = re.sub(r"\s*\(.*\)", "", nom).replace("’", "'"); SUJETS[sym] = f'"{court}" action bourse'; MOTS[sym] = [court.lower()]
limite = dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=14); ok = 0
for sym, sujet in SUJETS.items():
    u = "https://news.google.com/rss/search?" + urllib.parse.urlencode({"q": sujet + " when:14d", "hl": "fr", "gl": "FR", "ceid": "FR:fr"})
    try:
        r = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (Jack Bours, projet personnel)"})
        x = ET.fromstring(urllib.request.urlopen(r, timeout=25).read()); L = []
        for it in x.iter("item"):
            d = email.utils.parsedate_to_datetime(it.findtext("pubDate")); lien = it.findtext("link") or ""; src = (it.findtext("source") or "").strip(); titre = html.unescape(it.findtext("title") or "").strip()
            if src and titre.endswith(" - " + src): titre = titre[: -len(src) - 3]
            if d < limite or not lien.startswith("https://news.google.com/") or not titre: continue
            bas = titre.lower().replace("’", "'") + " "
            if not any((re.search(r"(?<!\w)" + re.escape(m) + r"(?!\w)", bas) if sym in noms else m in bas) for m in MOTS[sym]) or any(m in bas for m in REFUS) or not any(j in src.lower().replace("’", "'") for j in JOURNAUX): continue
            if sym == "BTC" and "bitcoin cash" in bas: continue
            L.append({"t": titre[:180], "s": src[:40], "d": int(d.timestamp()), "l": lien})
        L = sorted(L[:15], key=lambda a: -a["d"]); vus = set(); L = [a for a in L if not (a["t"].lower() in vus or vus.add(a["t"].lower()))][:3]
        infos[sym] = L; ok += bool(L)
        print(sym, len(L), L[0]["t"] if L else "", flush=True)
    except Exception as e: print(sym, "échec", e, flush=True)
    time.sleep(1)
fichier.write_text(json.dumps({"maj": dt.datetime.now(dt.timezone.utc).isoformat(timespec="minutes"), "infos": infos}, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
print(ok, "sujets à jour")
