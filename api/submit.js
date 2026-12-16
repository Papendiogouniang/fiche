// Reçoit une fiche envoyée par le formulaire et l'enregistre dans MongoDB Atlas.
// La connexion Atlas est dans api/_config.js (ou dans les variables d'environnement Vercel).
const { MongoClient } = require('mongodb');
const config = require('./_config');
const URI = process.env.MONGODB_URI || config.MONGODB_URI;
const DB = process.env.MONGODB_DB || config.MONGODB_DB || 'sunu_agro';

let clientPromise = null;
function getClient() {
  if (!clientPromise) {
    if (!URI) throw new Error('MONGODB_URI manquant');
    clientPromise = new MongoClient(URI).connect();
  }
  return clientPromise;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Méthode non autorisée' });
    return;
  }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const values = body && body.values;
    if (!values || typeof values !== 'object' || Array.isArray(values)) {
      res.status(400).json({ error: 'Données invalides' });
      return;
    }

    // Nettoyage : uniquement du texte, longueur limitée, noms de champs compatibles MongoDB
    const champs = {};
    let n = 0;
    for (const [k, v] of Object.entries(values)) {
      if (++n > 300) break;
      if (typeof k !== 'string' || k.length > 200) continue;
      const cle = k.replace(/[.$]/g, '_');
      champs[cle] = String(v == null ? '' : v).slice(0, 5000);
    }
    if (!champs['Nom et Prénom']) {
      res.status(400).json({ error: 'Le nom est obligatoire' });
      return;
    }

    const client = await getClient();
    const db = client.db(DB);
    const r = await db.collection('fiches').insertOne({ recueLe: new Date(), champs });
    res.status(200).json({ ok: true, id: r.insertedId });
  } catch (e) {
    console.error(e);
    clientPromise = null;
    res.status(500).json({ error: 'Erreur serveur' });
  }
};
