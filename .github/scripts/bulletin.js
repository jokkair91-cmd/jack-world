// Bulletin de la semaine de Jack Desk : ajoute les feux de la dernière semaine finie, sans jamais toucher aux anciens, et refait le test sur le passé.
const fs = require("fs"), path = require("path"), R = require("../../desk/app/regles.js"), O = process.argv[2], lit = n => JSON.parse(fs.readFileSync(path.join(O, n + ".json"), "utf8"));
const D = lit("scan"), E = lit("etf"), T = R.jours(D), TE = R.jours(E), monde = T.map(t => { let i = TE.length - 1; while (i > 0 && TE[i] > t) i--; return E.prix["CW8.PA"][i]; });
let B = []; try { B = lit("bulletin").bulletins; } catch (e) { }
const i = R.derniereFinie(T, Date.now()).at(-1), jour = T[i];
if (!B.length || B.at(-1).jour < jour) { const f = R.feux(D, i), g = c => Object.keys(f).filter(s => f[s].feu === c); B.push({ jour, vert: g("vert"), rouge: g("rouge"), orange: g("orange") }); console.log("nouveau bulletin", new Date(jour).toISOString().slice(0, 10)); } else console.log("bulletin déjà fait");
fs.writeFileSync(path.join(O, "bulletin.json"), JSON.stringify({ maj: new Date().toISOString(), bulletins: B.slice(-160), test: R.test(D, monde) }));
