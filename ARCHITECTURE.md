# 📐 Architecture Technique - App Gestion Foncière

## 🏗️ Vue d'ensemble

L'application est construite en 3 couches :

Frontend (Navigateur)
↓
Backend (Node.js/Express)
↓
Database (JSON Local)

---

## 🔧 Composants Clés

### 1. SERVER.JS (Backend Principal)

Responsabilités:
- Démarrer serveur Express port 3000
- Servir fichiers statiques (HTML/CSS/JS)
- Gérer routes API GET/POST
- Créer/lire data.json
- Initialiser données démo

Routes:
- GET / → Servir index.html
- GET /api/dossiers → Retourner tous les dossiers
- POST /api/dossiers → Créer nouveau dossier

---

### 2. INDEX.HTML (Structure Page)

Sections:
- loginPage → Formulaire authentification
- dashboardPage → Page principale après login
- tabs → Onglets Dossiers/Carte
- modals → Popups détails et création

CDN Utilisés:
- Font Awesome (icônes)
- Leaflet (cartographie)
- OpenStreetMap (fond de carte)

---

### 3. STYLE.CSS (Design & UX)

Palette Couleurs:
- Primary: #667eea (bleu) + #764ba2 (violet)
- Success: #27ae60 (vert)
- Danger: #e74c3c (rouge)

Badges Statut:
- Soumis: jaune (#ffeaa7)
- En cours: bleu clair (#74b9ff)
- Validé: vert clair (#55efc4)

Animations:
- slideIn: Glisse vers bas (0.5s)
- fadeIn: Apparition (0.3s)
- Hover: Transform up (2px)

Responsive:
- Desktop: 1200px max
- Mobile: 768px breakpoint


### 4. SCRIPT.JS (Logique Frontend)

Variables Globales:
- currentUser = null (Utilisateur connecté)
- map = null (Instance Leaflet)
- markers = [] (Array marqueurs)

Fonctions Principales:

Authentification:
- loginForm submit event
- Valide email/password
- localStorage.setItem('currentUser')
- Appelle showDashboard()

Affichage Dossiers:
- loadDossiers()
- fetch('/api/dossiers')
- Parse JSON réponse
- Remplit tableau HTML dynamiquement

Gestion Onglets:
- switchTab(tab)
- Enlève classe .active tous tabs
- Ajoute .active au tab cliqué
- Si carte: appelle initMap()

Cartographie Leaflet:
- initMap()
- L.map initialise carte
- Charge OpenStreetMap tiles
- fetch /api/dossiers
- Crée marqueurs pour chaque dossier
- Ajoute popup au clic

Création Dossier:
- newDossierForm submit
- Récupère données du formulaire
- POST /api/dossiers
- Ferme modal
- Refresh loadDossiers()

---

## 📊 Flux de Données Complet

### Au Chargement (DOMContentLoaded)
1. Vérifier localStorage.currentUser
2. Si existe → showDashboard()
3. Sinon → Afficher loginPage

### Login Utilisateur
User tape email + password
↓
Valide: agent@conservation.gn / password123
↓
localStorage.setItem('currentUser')
↓
showDashboard()
↓
loadDossiers()
↓
fetch /api/dossiers
↓
Rempli tableau HTML

### Créer Dossier
Clic "+ Nouveau Dossier"
↓
Modal formulaire affichée
↓
User remplit N°, propriétaire, localité, statut
↓
Submit event
↓
POST /api/dossiers {données}
↓
Server: Lit data.json, ajoute dossier, sauvegarde
↓
Réponse: {id, numero, ...}
↓
Modal fermée
↓
loadDossiers() → Tableau mis à jour

### Visualiser Carte
Clic onglet "Carte"
↓
switchTab('carte')
↓
initMap() exécutée
↓
Leaflet initialise <div id="map">
↓
fetch /api/dossiers
↓
Pour chaque dossier:
- Récupère latitude/longitude
- Crée L.marker([lat, lng])
- Ajoute popup bindPopup()
- Ajoute à map
↓
Marqueurs affichés sur carte

### Consulter Détails
Clic "Voir" tableau OU clic marqueur
↓
viewDossier(id)
↓
fetch /api/dossiers
↓
find() cherche dossier par ID
↓
Remplit modal avec infos
↓
Modal affichée


---

## 🗂️ Structure Fichiers Data

### data.json (Auto-créé au démarrage)

Contient 2 collections:

users:
- id: identifiant unique
- email: agent@conservation.gn
- password: password123
- role: agent

dossiers:
- id: identifiant auto-incrémenté
- numero: TF-2024-001
- proprietaire: Alpha Diallo
- localite: Kaloum
- latitude: 9.5412
- longitude: -13.7944
- statut: Validé / En cours / Soumis

---

## 🔐 Sécurité (Actuelle et Futur)

### Sécurité Actuelle
- ✅ Authentification email/password
- ✅ LocalStorage pour session
- ⚠️ Password stocké en dur (démo seulement)

### Améliorations Futures
- [ ] JWT tokens (signature crypto)
- [ ] Password hashing (bcrypt)
- [ ] HTTPS/SSL obligatoire
- [ ] CORS pour API distantes
- [ ] Rate limiting (protection attaques)
- [ ] Audit trail (traçabilité actions)

---

## 🎯 Points d'Extension Futur

### Intégration QGIS
QGIS Desktop
↓ Export SHP (shapefile)
↓
App Web
↓ Upload fichier
↓
Node.js (GDAL/OGR)
↓ Conversion → GeoJSON
↓
PostgreSQL+PostGIS
↓
Affichage Leaflet carte

### Upload Fichiers
Form input type="file"
↓
POST /api/upload
↓
Serveur: Sauvegarde /uploads/dossier-{id}/
↓
Retourne chemin fichier
↓
Stocke référence dans data.json

### Base Données PostgreSQL
Remplacer data.json par:
- PostgreSQL (SGBDR robuste)
- PostGIS (extension géospatiale)
- Requêtes SQL optimisées
- Index pour recherche rapide

---

## ⚙️ Commandes Développement

Démarrer serveur:
npm start

Arrêter serveur:
Ctrl+C

Installer dépendance:
npm install [package-name]

Vérifier structure:
dir /s

Tester API:
Invoke-WebRequest http://localhost:3000/api/dossiers

---

## 📈 Performances & Scalabilité

### Actuel (JSON)
- Petit projet: 0-1000 dossiers OK
- Temps réponse: <100ms
- Limite: Tout en mémoire

### Futur (PostgreSQL)
- Gros projet: 10000+ dossiers OK
- Indexation: Requêtes <1ms
- Scalabilité: Multi-serveurs possible

---

## 🎓 Contexte Académique

Auteur: Pierre Vitus
Formation: M1 Aménagement Territoire
Université: Voronezh (Russie)
Spécialité: Ingénieur Géomaticien & Urbaniste
Contexte: Service Conservation Foncière, Conakry, Guinée

Objectifs:
- Résoudre problématiques numérisation cadastre
- Intégrer géomatique (cartographie, SIG)
- Proposer solution modulaire scalable
- Documenter processus immatriculation foncière

---

Documentation technique complète pour M1/M2 🎓

