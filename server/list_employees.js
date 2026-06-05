import { join, dirname } from "path";
import { fileURLToPath } from "url";
import sqlite from "node:sqlite";

const __dirname = dirname(fileURLToPath(import.meta.url));
const db = new sqlite.DatabaseSync(join(__dirname, "restaurant.db"));

const rows = db.prepare(`SELECT e.Prenom||' '||e.Nom AS name, e.Tel, p.Libelle_Poste FROM Employe e JOIN Affectation a ON e.id_Employe=a.id_Employe JOIN Poste p ON a.id_Poste=p.id_Poste WHERE a.Date_fin IS NULL`).all();

for (const r of rows) {
  let role = "admin";
  const poste = r.Libelle_Poste;
  if (poste.includes("Cuisinier") || poste.includes("Chef")) role = "chef";
  else if (poste.includes("Serveur")) role = "server";
  else if (poste.includes("Stock") || poste.includes("Magasin")) role = "stock";
  else if (poste.includes("Directeur")) role = "director";
  console.log(r.Tel + "  " + r.name.padEnd(22) + " " + role.padEnd(10) + " " + poste);
}
