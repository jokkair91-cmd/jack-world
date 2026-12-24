"""Récupère les clôtures quotidiennes (dividendes compris) des ETF, matières et actions suivis par les bots de Jack Bours.
Tout est converti en euros. Le résultat va sur la branche « prix », lue par l'appli."""
import json, sys, time, datetime as dt, urllib.request, pathlib
DEBUT = dt.date(2008, 1, 1)
BOTS = {
    "etf": ["CW8.PA", "ESE.PA", "PUST.PA", "ETZ.PA", "PAEEM.PA", "CACC.PA"],
    "matieres": ["PHAU.MI", "PHAG.MI", "PHPT.MI", "COPA.MI", "BRNT.MI", "AIGA.MI"],
    "actions": ["MC.PA", "AI.PA", "TTE.PA", "SU.PA", "BNP.PA", "OR.PA", "AAPL", "MSFT", "NVDA", "AMZN", "GOOGL", "JNJ"],
}
# On ne garde que des journées terminées : la bourse américaine ferme au plus tard à 21 h UTC.
maintenant = dt.datetime.now(dt.timezone.utc)
LIMITE = maintenant.date() if maintenant.hour >= 21 else maintenant.date() - dt.timedelta(days=1)

def lire(sym):
    p1 = int(dt.datetime.combine(DEBUT, dt.time(), dt.timezone.utc).timestamp())
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{sym}?period1={p1}&period2={int(time.time())}&interval=1d&events=div%2Csplit"
    for essai in range(4):
        try:
            r = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Jack Bours, projet personnel)"})
            d = json.load(urllib.request.urlopen(r, timeout=30))["chart"]["result"][0]
            break
        except Exception as e:
            print(sym, "essai", essai + 1, e, flush=True); time.sleep(5 * (essai + 1))
    else:
        return None
    dec = d["meta"].get("gmtoffset", 0); v = d["indicators"]["adjclose"][0]["adjclose"]; o = {}
    for t, x in zip(d["timestamp"], v):
        j = dt.datetime.fromtimestamp(t + dec, dt.timezone.utc).date()
        if x and x > 0 and j <= LIMITE: o[j] = x
    print(sym, d["meta"].get("currency"), d["meta"].get("longName"), len(o), min(o), max(o), flush=True)
    return {"devise": d["meta"].get("currency"), "nom": d["meta"].get("longName"), "prix": o}

sortie = pathlib.Path(sys.argv[1]); sortie.mkdir(parents=True, exist_ok=True)
change = lire("EURUSD=X"); echecs = []
if not change: sys.exit("Pas de taux de change : on garde les anciens prix.")
for bot, syms in BOTS.items():
    lus = {}
    for s in syms:
        r = lire(s); time.sleep(1)
        if r and r["devise"] in ("EUR", "USD"): lus[s] = r
        else: echecs.append(s)
    if len(lus) < len(syms): print("Incomplet :", bot, "- fichier non remplacé"); continue
    jours = sorted({j for r in lus.values() for j in r["prix"] if j.weekday() < 5}); taux = None; T = {}
    for j in sorted(set(jours) | set(change["prix"])):
        taux = change["prix"].get(j, taux); T[j] = taux
    out = {"maj": maintenant.isoformat(timespec="minutes"), "jours": [(j - DEBUT).days for j in jours], "debut": DEBUT.isoformat(), "prix": {}, "noms": {s: r["nom"] for s, r in lus.items()}}
    for s, r in lus.items():
        ligne = []; der = None
        for j in jours:  # jour férié sur une seule place : on garde le dernier prix
            x = r["prix"].get(j)
            if x is not None: der = x / T[j] if r["devise"] == "USD" and T[j] else (x if r["devise"] == "EUR" else None)
            ligne.append(None if der is None else float(f"{der:.5g}"))
        out["prix"][s] = ligne
    (sortie / f"{bot}.json").write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False), encoding="utf8")
    print("écrit", bot, len(jours), "jours")
if echecs: sys.exit("Prix manquants : " + ", ".join(echecs))
