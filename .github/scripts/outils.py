"""Données des 11 outils et du Bot Trader de Jack Bours : prix d'une centaine de grandes actions (scan.json),
résultats des entreprises (resultats.json), achats et ventes déclarés par les élus de la Chambre américaine (elus.json).
Chaque fichier n'est remplacé que si la récupération a réussi."""
import json, sys, time, re, io, zipfile, subprocess, tempfile, datetime as dt, urllib.request, urllib.parse, pathlib, xml.etree.ElementTree as ET
OUT = pathlib.Path(sys.argv[1]); UA = {"User-Agent": "Mozilla/5.0 (Jack Bours, projet personnel)"}; NOW = dt.datetime.now(dt.timezone.utc)
LIMITE = NOW.date() if NOW.hour >= 21 else NOW.date() - dt.timedelta(days=1); MAJ = NOW.isoformat(timespec="minutes")
FR = "AC.PA Accor|AI.PA Air Liquide|AIR.PA Airbus|MT.AS ArcelorMittal|CS.PA Axa|BNP.PA BNP Paribas|EN.PA Bouygues|BVI.PA Bureau Veritas|CAP.PA Capgemini|CA.PA Carrefour|ACA.PA Crédit Agricole|BN.PA Danone|DSY.PA Dassault Systèmes|FGR.PA Eiffage|ENGI.PA Engie|EL.PA EssilorLuxottica|RMS.PA Hermès|KER.PA Kering|LR.PA Legrand|OR.PA L’Oréal|MC.PA LVMH|ML.PA Michelin|ORA.PA Orange|RI.PA Pernod Ricard|PUB.PA Publicis|RNO.PA Renault|SAF.PA Safran|SGO.PA Saint-Gobain|SAN.PA Sanofi|SU.PA Schneider Electric|GLE.PA Société Générale|STLAP.PA Stellantis|STMPA.PA STMicroelectronics|HO.PA Thales|TTE.PA TotalEnergies|URW.PA Unibail|VIE.PA Veolia|DG.PA Vinci|ERF.PA Eurofins|ALO.PA Alstom"
EU = "ASML.AS ASML|ADYEN.AS Adyen|INGA.AS ING|SAP.DE SAP|SIE.DE Siemens|ALV.DE Allianz|DTE.DE Deutsche Telekom|BMW.DE BMW|ADS.DE Adidas|BAS.DE BASF|ITX.MC Inditex (Zara)|IBE.MC Iberdrola|SAN.MC Santander|ENEL.MI Enel|ENI.MI Eni|RACE.MI Ferrari|UCG.MI UniCredit|NOKIA.HE Nokia"
US = "AAPL Apple|MSFT Microsoft|NVDA Nvidia|AMZN Amazon|GOOGL Alphabet (Google)|META Meta (Facebook)|TSLA Tesla|AVGO Broadcom|JPM JPMorgan|V Visa|MA Mastercard|JNJ Johnson & Johnson|LLY Eli Lilly|UNH UnitedHealth|PG Procter & Gamble|KO Coca-Cola|PEP PepsiCo|COST Costco|WMT Walmart|HD Home Depot|MCD McDonald’s|NKE Nike|SBUX Starbucks|DIS Disney|NFLX Netflix|ADBE Adobe|CRM Salesforce|ORCL Oracle|INTC Intel|AMD AMD|QCOM Qualcomm|MU Micron|CSCO Cisco|IBM IBM|XOM ExxonMobil|CVX Chevron|BA Boeing|CAT Caterpillar|GE GE Aerospace|MMM 3M|F Ford|GM General Motors|UBER Uber|ABNB Airbnb|PYPL PayPal|SHOP Shopify|SPOT Spotify|COIN Coinbase|PLTR Palantir|PFE Pfizer|MRK Merck|T AT&T|BAC Bank of America|GS Goldman Sachs"
noms = {}; pays = {}
for bloc, p in ((FR, "France"), (EU, "Europe"), (US, "États-Unis")):
    for l in bloc.split("|"): s, n = l.split(" ", 1); noms[s] = n; pays[s] = p

# Titres suivis en plus, hors de la règle des feux testée sur la liste du dessus : nom, groupe, une phrase
PLUS = {
    "18M2.DE": ("ETF Zone euro, gros dividendes", "ETF", "De grandes entreprises de la zone euro qui versent de gros dividendes."),
    "2B79.DE": ("ETF Digitalisation", "ETF", "Des entreprises du numérique dans le monde entier : paiement, cloud, services en ligne."),
    "IS3Q.DE": ("ETF Monde qualité", "ETF", "Des entreprises des pays riches choisies parce qu’elles sont rentables et peu endettées."),
    "10A4.DU": ("ETF Nasdaq 100 Amundi", "ETF", "100 grandes entreprises cotées aux États-Unis, surtout dans la technologie."),
    "1SO.F": ("Samsonite", "Actions européennes", ""), "SYENS.BR": ("Syensqo", "Actions européennes", ""), "TTWO": ("Take-Two (GTA)", "Actions américaines", ""),
}

def lire(u, essais=3, delai=30):
    for k in range(essais):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=delai).read()
        except Exception as e:
            if k == essais - 1: print("échec", u[:110], e, flush=True); return None
            time.sleep(4 * (k + 1))

def ecrit(nom, d): (OUT / nom).write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")), encoding="utf8"); print("écrit", nom, (OUT / nom).stat().st_size // 1024, "ko", flush=True)

def prix(sym, debut):
    p1 = int(dt.datetime.combine(debut, dt.time(), dt.timezone.utc).timestamp())
    b = lire(f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(sym)}?period1={p1}&period2={int(time.time())}&interval=1d&events=div%2Csplit")
    try:
        d = json.loads(b)["chart"]["result"][0]; dec = d["meta"].get("gmtoffset", 0); o = {}
        for t, x in zip(d["timestamp"], d["indicators"]["adjclose"][0]["adjclose"]):
            j = dt.datetime.fromtimestamp(t + dec, dt.timezone.utc).date()
            if x and x > 0 and j <= LIMITE and j.weekday() < 5: o[j] = x
        return d["meta"].get("currency"), o
    except Exception as e: print(sym, "illisible", e, flush=True); return None, {}

# Cote trop récente ou trop peu échangée : les jours manquants viennent du même fonds sur une autre place
JUMEAU = {"10A4.DU": "6AQQ.DE"}
def complete(o, j):
    r = {}; avant = None; f = 1.0
    for d in sorted(j):  # une part divisée en plusieurs (chute de plus de 80 % en un jour) est recollée
        if avant and j[d] < avant * .2: f *= avant / j[d]
        avant = j[d]; r[d] = j[d] * f
    communs = [d for d in o if d in r]
    if not communs: return o
    k = sorted(o[d] / r[d] for d in communs)[len(communs) // 2]; print("jumeau", len(o), "+", len(r), "rapport", round(k, 3), "écart max", round(max(abs(o[d] / r[d] / k - 1) for d in communs), 3), flush=True)
    return {**{d: x * k for d, x in r.items()}, **o}

def scan():
    debut = dt.date(2021, 7, 1); fx = prix("EURUSD=X", debut)[1]; P = {}; dev = {}
    for s in noms:
        c, o = prix(s, debut); time.sleep(.5)
        if c in ("EUR", "USD") and len(o) > 300: P[s] = o; dev[s] = c
        else: print("écarté", s, c, len(o), flush=True)
    E = {}; devE = {}
    for s in PLUS:
        c, o = prix(s, debut); time.sleep(.5)
        if s in JUMEAU: o = complete(o, prix(JUMEAU[s], debut)[1]); time.sleep(.5)
        if c in ("EUR", "USD") and len(o) > 210: E[s] = o; devE[s] = c
        else: print("écarté (en plus)", s, c, len(o), flush=True)
    if len(P) < .8 * len(noms) or len(fx) < 300: print("scan incomplet", len(P)); return
    jours = sorted({j for o in P.values() for j in o}); jours = [j for j in jours if sum(j in o for o in P.values()) > len(P) * .2]
    def ligne(o):
        r = []; der = None
        for j in jours: der = o.get(j, der); r.append(None if der is None else float(f"{der:.5g}"))
        return r
    ecrit("scan.json", {"maj": MAJ, "debut": debut.isoformat(), "jours": [(j - debut).days for j in jours], "noms": {s: noms[s] for s in P}, "pays": {s: pays[s] for s in P}, "devise": dev, "change": ligne(fx), "prix": {s: ligne(o) for s, o in P.items()},
        "plus": {s: {"nom": PLUS[s][0], "groupe": PLUS[s][1], "dit": PLUS[s][2], "devise": devE[s], "prix": ligne(o)} for s, o in E.items()}})

def resultats():
    noms_c = {"OperatingRevenue": "ventes", "NetIncome": "benef", "OrdinarySharesNumber": "titres", "CashDividendsPaid": "div", "TotalDebt": "dette", "CashAndCashEquivalents": "caisse"}; champs = list(noms_c); R = {}
    types = ",".join(a + c for a in ("quarterly", "annual") for c in champs); p1 = int(time.time()) - 6 * 366 * 86400
    suivies = {**noms, **{s: v[0] for s, v in PLUS.items() if v[1] != "ETF"}}
    for s in suivies:
        b = lire(f"https://query1.finance.yahoo.com/ws/fundamentals-timeseries/v1/finance/timeseries/{urllib.parse.quote(s)}?symbol={urllib.parse.quote(s)}&type={types}&period1={p1}&period2={int(time.time())}", 2); time.sleep(.5)
        try: L = json.loads(b)["timeseries"]["result"]
        except Exception: continue
        r = {}
        for bloc in L:
            t = bloc["meta"]["type"][0]
            for v in bloc.get(t) or []:
                if not v: continue
                k = "an" if t.startswith("annual") else "tri"; c = noms_c[t.replace("annual", "").replace("quarterly", "")]
                r.setdefault(k, {}).setdefault(v["asOfDate"], {})[c] = v["reportedValue"]["raw"]; r["devise"] = v.get("currencyCode")
        o = {k: [dict(d=d, **x) for d, x in sorted(r.get(k, {}).items()) if "ventes" in x or "benef" in x][-6:] for k in ("tri", "an")}
        titres = [(d, x["titres"]) for k in ("an", "tri") for d, x in r.get(k, {}).items() if x.get("titres")]
        if o["an"] or o["tri"]: R[s] = {"devise": r.get("devise"), "titres": max(titres)[1] if titres else None, **o}
    print("résultats", len(R)); 
    if len(R) >= 40: ecrit("resultats.json", {"maj": MAJ, "noms": {s: suivies[s] for s in R}, "resultats": R})

LIGNE = re.compile(r"^\s*(?:(SP|JT|DC)\s+)?(.*?)\s+(S \(partial\)|P|S|E)\s+(\d\d/\d\d/\d{4})\s+(\d\d/\d\d/\d{4})\s+(\$\S.*?)\s*$")
STOP = re.compile(r"^\s*(F\s+S\s*:|S\s+O\s*:|D\s*:|L\s*:|C\s*:|FILING|SUBHOLDING|DESCRIPTION|\* For|ID\s+Owner|Type\s|I CERTIFY)")
jour = lambda s: dt.datetime.strptime(s, "%m/%d/%Y").date().isoformat()
def declaration(txt):
    rows = []; cur = None; suite = False
    for l in txt.replace("\x00", "").splitlines():
        m = LIGNE.match(l)
        if m:
            cur = {"actif": m[2], "sens": {"P": "achat", "E": "échange"}.get(m[3], "vente"), "date": jour(m[4]), "montant": m[6]}; rows.append(cur); suite = True; continue
        if not suite or cur is None: continue
        s = l.strip()
        if not s or STOP.match(l): suite = bool(not s and "[" not in cur["actif"]); continue
        parts = re.split(r"\s{2,}", s)
        if re.fullmatch(r"\$[\d,]+", parts[-1]) and cur["montant"].endswith("-"): cur["montant"] += " " + parts.pop()
        cur["actif"] += " " + " ".join(parts)
    for r in rows:
        a = " ".join(r["actif"].split()); t = re.findall(r"\(([A-Z][A-Z0-9.\-/]{0,9})\)", a); g = re.findall(r"\[([A-Z]{2})\]", a)
        r["sym"] = t[-1] if t else None; r["genre"] = g[-1] if g else None
        r["actif"] = re.sub(r"\s*(\[[A-Z]{2}\]|\([A-Z][A-Z0-9.\-/]{0,9}\))", "", a).strip(" -")[:70]
        n = [int(x.replace(",", "")) for x in re.findall(r"\$([\d,]+)", r.pop("montant"))]; r["de"] = n[0] if n else None; r["a"] = n[1] if len(n) > 1 else None
    return rows
def elus():
    F = []
    for an in {NOW.year, (NOW - dt.timedelta(days=60)).year}:
        b = lire(f"https://disclosures-clerk.house.gov/public_disc/financial-pdfs/{an}FD.zip")
        if not b: continue
        z = zipfile.ZipFile(io.BytesIO(b)); x = ET.fromstring(z.read([n for n in z.namelist() if n.lower().endswith(".xml")][0]))
        for m in x.iter("Member"):
            f = {c.tag: (c.text or "").strip() for c in m}
            if f.get("FilingType") == "P" and f.get("FilingDate"): F.append((jour(f["FilingDate"]), f["DocID"], f.get("Year") or an, " ".join(m for m in f"{f.get('First', '')} {f.get('Last', '')}".split() if m.strip(".").lower() not in ("mr", "mrs", "ms", "dr", "hon")), f.get("StateDst", "")))
    F.sort(reverse=True); limite = (NOW - dt.timedelta(days=75)).date().isoformat(); L = [f for f in F if f[0] >= limite][:90]; pel = [f for f in F if f[3].lower().endswith("pelosi") and f not in L][:6]; O = []; vides = 0
    for depot, doc, an, nom, etat in L + pel:
        u = f"https://disclosures-clerk.house.gov/public_disc/ptr-pdfs/{an}/{doc}.pdf"; b = lire(u, 2); time.sleep(.4)
        if not b: continue
        with tempfile.NamedTemporaryFile(suffix=".pdf") as t:
            t.write(b); t.flush(); txt = subprocess.run(["pdftotext", "-layout", t.name, "-"], capture_output=True, timeout=60).stdout.decode("utf8", "replace")
        r = declaration(txt); vides += not r
        r = [y for y in r if y["genre"] in ("ST", "OP", "EF", None) or y["sym"]]
        for y in r:
            if y["date"] > depot: y["date"] = None  # date impossible dans la déclaration d'origine
        gros = sorted(r, key=lambda y: -(y["de"] or 0))[:12]  # les 12 plus grosses par déclaration, pour que personne ne remplisse la liste
        for y in gros: O.append({**y, "elu": nom, "etat": etat, "depot": depot, "u": u, "autres": len(r) - len(gros)})
    print("élus :", len(L), "déclarations,", len(O), "opérations,", vides, "illisibles (scannées)")
    if O: O.sort(key=lambda o: (o["depot"], o["elu"], o["de"] or 0), reverse=True); ecrit("elus.json", {"maj": MAJ, "operations": O[:400]})

ko = []
for f in (scan, resultats, elus):
    try: f()
    except Exception as e: ko.append(f.__name__); print("ERREUR", f.__name__, repr(e), flush=True)
if ko: sys.exit("À revoir : " + ", ".join(ko))
