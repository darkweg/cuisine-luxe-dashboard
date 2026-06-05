import express from "express";
import cors from "cors";
import sqlite from "node:sqlite";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const db = new sqlite.DatabaseSync(join(__dirname, "restaurant.db"));
db.exec("PRAGMA foreign_keys = ON");

function q(sql) {
  const stmt = db.prepare(sql);
  return stmt.all();
}

function run(sql) {
  db.exec(sql);
}

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    name: "Cuisine Luxe API",
    version: "1.0",
    database: "SQLite",
    endpoints: [
      "/api/dashboard/kpis",
      "/api/dashboard/recent-orders",
      "/api/dashboard/top-products",
      "/api/produits",
      "/api/commandes",
      "/api/commandes/:id",
      "/api/stock",
      "/api/employes",
      "/api/recettes",
      "/api/fournisseurs",
      "/api/factures",
      "/api/auth/login",
    ],
  });
});

app.get("/api/dashboard/kpis", (req, res) => {
  const rev = q("SELECT COALESCE(SUM(Montant_Total),0) AS t FROM Commande")[0];
  const ord = q("SELECT COUNT(*) AS t FROM Commande")[0];
  const prod = q("SELECT COUNT(*) AS t FROM Produit")[0];
  const sup = q("SELECT COALESCE(SUM(Quantite*Prix_Unitaire),0) AS t FROM Approvisionnement")[0];
  res.json({
    monthlyRevenue: `€${(rev.t / 100).toFixed(2)}`,
    totalOrders: ord.t,
    bestSellers: `${prod.t} dishes`,
    supplyExpenses: `€${(sup.t / 100).toFixed(2)}`,
  });
});

app.get("/api/dashboard/recent-orders", (req, res) => {
  const rows = q("SELECT c.id_Commande,c.Type,c.Montant_Total,c.Date FROM Commande c ORDER BY c.Date DESC LIMIT 6");
  res.json(rows.map(r => ({
    id: `#${r.id_Commande}`, table: r.Type === 'Sur place' ? 'Dine-in' : r.Type,
    items: 0, total: `€${(r.Montant_Total / 100).toFixed(2)}`, status: "Delivered", server: "Staff",
  })));
});

app.get("/api/dashboard/top-products", (req, res) => {
  const rows = q("SELECT p.Nom,COALESCE(SUM(lc.Quantite),0) AS s FROM Produit p LEFT JOIN Ligne_Commande lc ON p.id_Produit=lc.id_Produit GROUP BY p.id_Produit ORDER BY s DESC LIMIT 5");
  const max = Math.max(...rows.map(r => r.s), 1);
  res.json(rows.map(r => ({ name: r.Nom, sold: r.s, pct: Math.round(r.s / max * 100) })));
});

app.get("/api/produits", (req, res) => {
  const rows = q("SELECT p.*,COALESCE(lc.Prix_Unitaire,0) AS prix FROM Produit p LEFT JOIN Ligne_Commande lc ON p.id_Produit=lc.id_Produit GROUP BY p.id_Produit");
  res.json(rows.map(r => ({
    id: r.id_Produit, name: r.Nom, category: r.Description || 'Plat',
    price: r.prix || Math.floor(Math.random() * 30) + 10,
    img: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
  })));
});

app.post("/api/produits", (req, res) => {
  const { name, category } = req.body;
  run(`INSERT INTO Produit(Nom,Description,id_Createur) VALUES('${name.replace(/'/g, "''")}','${category.replace(/'/g, "''")}',1)`);
  const r = q("SELECT MAX(id_Produit) AS id FROM Produit")[0];
  res.json({ id: r.id });
});

app.delete("/api/produits/:id", (req, res) => {
  run(`DELETE FROM Produit WHERE id_Produit=${req.params.id}`);
  res.json({ ok: true });
});

app.get("/api/commandes", (req, res) => {
  const rows = q("SELECT c.*,COALESCE(SUM(lc.Quantite),0) AS ti FROM Commande c LEFT JOIN Ligne_Commande lc ON c.id_Commande=lc.id_Commande GROUP BY c.id_Commande ORDER BY c.Date DESC");
  res.json(rows.map(r => ({
    id: `#${r.id_Commande}`,
    type: r.Type === 'Sur place' ? 'On-site' : r.Type === 'À livrer' ? 'Delivery' : r.Type,
    items: [], amount: r.Montant_Total / 100, status: "Delivered", server: "Staff",
    time: r.Date ? r.Date.split(' ')[1] || r.Date : '',
  })));
});

app.get("/api/commandes/:id", (req, res) => {
  const cmd = q(`SELECT * FROM Commande WHERE id_Commande=${req.params.id}`);
  if (!cmd.length) return res.status(404).json({ error: "not found" });
  const c = cmd[0];
  const items = q(`SELECT lc.*,p.Nom FROM Ligne_Commande lc JOIN Produit p ON lc.id_Produit=p.id_Produit WHERE lc.id_Commande=${req.params.id}`);
  res.json({
    id: `#${c.id_Commande}`,
    type: c.Type === 'Sur place' ? 'On-site' : c.Type === 'À livrer' ? 'Delivery' : c.Type,
    items: items.map(i => ({ name: i.Nom, qty: i.Quantite, price: i.Prix_Unitaire / 100 })),
    amount: c.Montant_Total / 100, status: "Delivered", server: "Staff", time: c.Date,
  });
});

app.get("/api/stock", (req, res) => {
  const rows = q("SELECT i.Nom,s.Quantite_Actuelle,s.Seuil_Alerte,i.Unite_de_Mesure FROM Stock s JOIN Ingredient i ON s.id_Ingredient=i.id_Ingredient");
  res.json(rows.map(r => ({ name: r.Nom, stock: r.Quantite_Actuelle, threshold: r.Seuil_Alerte, unit: r.Unite_de_Mesure, updated: "Today" })));
});

app.get("/api/employes", (req, res) => {
  const rows = q("SELECT e.*,p.Libelle_Poste AS poste FROM Employe e LEFT JOIN Affectation a ON e.id_Employe=a.id_Employe AND a.Date_fin IS NULL LEFT JOIN Poste p ON a.id_Poste=p.id_Poste ORDER BY e.Nom");
  res.json(rows.map(r => ({
    id: r.id_Employe, name: `${r.Prenom} ${r.Nom}`,
    role: r.poste || 'Staff',
    department: r.poste === 'Cuisinier' ? 'Kitchen' : r.poste === 'Serveur' ? 'Floor' : r.poste === 'Directeur General' ? 'Management' : 'Operations',
    salary: `€${(r.Salaire / 100).toFixed(2)}`,
  })));
});

app.get("/api/recettes", (req, res) => {
  const produits = q("SELECT * FROM Produit");
  res.json(produits.map(p => {
    const ings = q(`SELECT i.Nom,cp.Quantite_Utilisee,i.Unite_de_Mesure FROM Composition_Produit cp JOIN Ingredient i ON cp.id_Ingredient=i.id_Ingredient WHERE cp.id_Produit=${p.id_Produit}`);
    return {
      name: p.Nom, category: p.Description || 'Plat', time: p.Duree_Cuisson || '30 min', chef: "Chef",
      ingredients: ings.map(i => ({ name: i.Nom, qty: `${i.Quantite_Utilisee} ${i.Unite_de_Mesure}` })),
      steps: ["Prepare ingredients.", "Cook according to recipe.", "Plate and serve."],
    };
  }));
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const emp = q(`SELECT * FROM Employe WHERE Tel='${(password || email).replace(/'/g, "''")}'`);
  if (!emp.length) return res.status(401).json({ error: "Invalid credentials" });
  const e = emp[0];
  const p = q(`SELECT p.Libelle_Poste FROM Affectation a JOIN Poste p ON a.id_Poste=p.id_Poste WHERE a.id_Employe=${e.id_Employe} AND a.Date_fin IS NULL`);
  const pn = p.length ? p[0].Libelle_Poste : "";
  let role = "admin";
  if (pn.includes("Cuisinier") || pn.includes("Chef")) role = "chef";
  else if (pn.includes("Serveur")) role = "server";
  else if (pn.includes("Stock") || pn.includes("Magasin")) role = "stock";
  else if (pn.includes("Directeur")) role = "director";
  res.json({ user: { name: `${e.Prenom} ${e.Nom}`, email: e.Tel, role } });
});

app.get("/api/fournisseurs", (req, res) => {
  res.json(q("SELECT * FROM Fournisseur ORDER BY id_Fournisseur DESC"));
});

app.get("/api/factures", (req, res) => {
  res.json(q("SELECT * FROM Facture ORDER BY Date DESC"));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`API server on http://localhost:${PORT}`));
