const sqlite = require('node:sqlite');
const db = new sqlite.DatabaseSync('E:\\restaurant\\restaurant\\cuisine-luxe-dashboard\\server\\restaurant.db');
const rows = db.prepare(`
  SELECT e.Prenom || ' ' || e.Nom AS name, e.Tel AS phone, p.Libelle_Poste AS poste
  FROM Employe e
  LEFT JOIN Affectation a ON e.id_Employe = a.id_Employe AND a.Date_fin IS NULL
  LEFT JOIN Poste p ON a.id_Poste = p.id_Poste
  ORDER BY p.Libelle_Poste
`).all();
console.log("┌──────────────────────────┬────────────┬──────────────────────┐");
console.log("│ Name                     │ Phone      │ Role                 │");
console.log("├──────────────────────────┼────────────┼──────────────────────┤");
for (const r of rows) {
  const name = (r.name || '').padEnd(24).slice(0,24);
  const phone = (r.phone || '').padEnd(10).slice(0,10);
  const poste = (r.poste || 'N/A').padEnd(20).slice(0,20);
  console.log(`│ ${name} │ ${phone} │ ${poste} │`);
}
console.log("└──────────────────────────┴────────────┴──────────────────────┘");
db.close();
