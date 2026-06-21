const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
fs.mkdirSync(uploadsDir);
}

const storage = multer.diskStorage({
destination: (req, file, cb) => { cb(null, uploadsDir); },
filename: (req, file, cb) => { cb(null, Date.now() + path.extname(file.originalname)); }
});
const upload = multer({ storage });

const dataFile = path.join(__dirname, 'data.json');

if (!fs.existsSync(dataFile)) {
fs.writeFileSync(dataFile, JSON.stringify({
dossiers: [
{ id: 1, numero: 'TF-2024-001', proprietaire: 'Alpha Diallo', localite: 'Kaloum', latitude: 9.5412, longitude: -13.7944, statut: 'Validé', fichier: null },
{ id: 2, numero: 'TF-2024-002', proprietaire: 'Marie Koita', localite: 'Dixinn', latitude: 9.5548, longitude: -13.7867, statut: 'En cours', fichier: null }
]
}, null, 2));
}

app.get('/api/dossiers', (req, res) => {
const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
res.json(data.dossiers);
});

app.post('/api/dossiers', upload.single('fichier'), (req, res) => {
const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
const newDossier = {
id: Math.max(...data.dossiers.map(d => d.id), 0) + 1,
numero: req.body.numero,
proprietaire: req.body.proprietaire,
localite: req.body.localite,
latitude: req.body.latitude ? parseFloat(req.body.latitude) : null,
longitude: req.body.longitude ? parseFloat(req.body.longitude) : null,
statut: req.body.statut,
fichier: req.file ? req.file.filename : null
};
data.dossiers.push(newDossier);
fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
res.json(newDossier);
});

app.delete('/api/dossiers/:id', (req, res) => {
const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
const id = parseInt(req.params.id);
const index = data.dossiers.findIndex(d => d.id === id);
if (index === -1) return res.status(404).json({ error: 'Non trouvé' });
const dossier = data.dossiers[index];
if (dossier.fichier) {
const filePath = path.join(uploadsDir, dossier.fichier);
if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
}
data.dossiers.splice(index, 1);
fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
res.json({ message: 'Supprimé' });
});

app.get('/translations.json', (req, res) => {
res.sendFile(path.join(__dirname, 'public', 'translations.json'));
});

app.listen(PORT, () => {
console.log(`✅ Serveur lancé sur http://localhost:${PORT}`);
console.log(`📂 Uploads: ${uploadsDir}`);
});
