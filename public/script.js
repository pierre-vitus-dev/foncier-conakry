let currentUser = null;
let map = null;
let currentLanguage = localStorage.getItem('language') || 'fr';
let translations = {};

// Charger les traductions
async function loadTranslations() {
try {
const response = await fetch('/translations.json');
translations = await response.json();
applyLanguage(currentLanguage);
} catch (error) {
console.error('Erreur chargement traductions:', error);
}
}

// Appliquer une langue
function applyLanguage(lang) {
currentLanguage = lang;
localStorage.setItem('language', lang);
const t = translations[lang] || translations.fr;

// Mise à jour UI
if (document.getElementById('appTitle')) document.getElementById('appTitle').textContent = '🏛️ ' + t.appTitle;
if (document.getElementById('appSubtitle')) document.getElementById('appSubtitle').textContent = t.appSubtitle;
if (document.getElementById('demoText')) document.getElementById('demoText').textContent = t.demoText;
if (document.getElementById('navTitle')) document.getElementById('navTitle').textContent = t.appTitle;
if (document.getElementById('dossiersTab')) document.getElementById('dossiersTab').textContent = t.dossiers;
if (document.getElementById('carteTab')) document.getElementById('carteTab').textContent = t.carte;
if (document.getElementById('newDossierBtn')) document.getElementById('newDossierBtn').textContent = t.newDossier;
if (document.getElementById('formTitle')) document.getElementById('formTitle').textContent = t.newDossier;
if (document.getElementById('createBtn')) document.getElementById('createBtn').textContent = t.creerDossier;
if (document.getElementById('logoutBtn')) document.getElementById('logoutBtn').textContent = t.logout;
if (document.getElementById('labelLocalite')) document.getElementById('labelLocalite').textContent = t.localite;
if (document.getElementById('labelStatut')) document.getElementById('labelStatut').textContent = t.statut;
if (document.getElementById('labelFile')) document.getElementById('labelFile').textContent = t.uploadFile;
const _applyLanguageOriginal = applyLanguage;
applyLanguage = function(lang) {
    _applyLanguageOriginal(lang);
    const t = translations[lang] || translations.fr;
    const emailSpan = document.getElementById('userEmail');
    if (emailSpan && t.profil) emailSpan.textContent = t.profil;
};if (document.getElementById('tableNumero')) {
document.getElementById('tableNumero').textContent = t.numero;
document.getElementById('tablePropietaire').textContent = t.proprietaire;
document.getElementById('tableLocalite').textContent = t.localite;
document.getElementById('tableStatut').textContent = t.statut;
}
if (document.getElementById('languageSelector')) document.getElementById('languageSelector').value = lang;
if (document.getElementById('languageSelector2')) document.getElementById('languageSelector2').value = lang;
if (document.getElementById('emailInput')) document.getElementById('emailInput').placeholder = t.email;
if (document.getElementById('passwordInput')) document.getElementById('passwordInput').placeholder = t.password;
if (document.getElementById('loginBtn')) document.getElementById('loginBtn').textContent = t.login;

loadDossiers();
}

function changeLanguage(lang) {
applyLanguage(lang);
}

// Initialisation au chargement
window.addEventListener('DOMContentLoaded', () => {
loadTranslations();
initLoginMap();
const user = localStorage.getItem('currentUser');
if (user) {
currentUser = JSON.parse(user);
showDashboard();
}

// Event listener login
document.getElementById('loginForm').addEventListener('submit', handleLogin);
document.getElementById('newDossierForm').addEventListener('submit', handleCreateDossier);
});

// Gestion du login
function handleLogin(e) {
e.preventDefault();
const email = document.getElementById('emailInput').value;
const password = document.getElementById('passwordInput').value;

if (email === 'agent@conservation.gn' && password === 'password123') {
currentUser = { email: email };
localStorage.setItem('currentUser', JSON.stringify(currentUser));
showDashboard();
} else {
alert('Email ou mot de passe incorrect !');
}
}

// Afficher le dashboard
function showDashboard() {
document.getElementById('loginPage').style.display = 'none';
document.getElementById('dashboardPage').style.display = 'block';
document.getElementById('userEmail').textContent = currentUser.email;
loadDossiers();
}

// Déconnexion
function logout() {
localStorage.removeItem('currentUser');
currentUser = null;
document.getElementById('dashboardPage').style.display = 'none';
document.getElementById('loginPage').style.display = 'block';
}

// Changer d'onglet
function switchTab(tabName) {
document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
document.getElementById(tabName + '-tab').classList.add('active');
event.target.closest('.tab-btn').classList.add('active');

if (tabName === 'carte') {
setTimeout(() => {
if (!map) {
initMap();
addMarkers();
} else {
map.invalidateSize();
}
}, 300);
}
}

// Charger les dossiers
async function loadDossiers() {
try {
const response = await fetch('/api/dossiers');
const dossiers = await response.json();
const tbody = document.getElementById('dossiersBody');
if (!tbody) return;

tbody.innerHTML = '';
const t = translations[currentLanguage] || translations.fr;

dossiers.forEach(d => {
const row = tbody.insertRow();
let badgeClass = 'badge-soumis';
if (d.statut === 'En cours') badgeClass = 'badge-encours';
if (d.statut === 'Validé') badgeClass = 'badge-valide';

row.innerHTML = `<td>${d.numero}</td><td>${d.proprietaire}</td><td>${d.localite}</td><td><span class="badge ${badgeClass}">${d.statut}</span></td><td><button onclick="viewDossier(${d.id})">${t.voir}</button> <button class="delete-btn" onclick="deleteDossier(${d.id})">${t.supprimer}</button></td>`;
});
} catch (error) {
console.error('Erreur chargement dossiers:', error);
}
}

// Voir un dossier
function viewDossier(id) {
alert('Dossier #' + id);
}

// Supprimer un dossier
function deleteDossier(id) {
const t = translations[currentLanguage] || translations.fr;
if (confirm('Êtes-vous sûr de vouloir supprimer ce dossier ?')) {
fetch(`/api/dossiers/${id}`, { method: 'DELETE' }).then(() => loadDossiers());
}
}

// Modal - Nouveau dossier
function showFormModal() {
document.getElementById('formModal').classList.add('show');
}

function closeFormModal() {
document.getElementById('formModal').classList.remove('show');
}

// Créer un dossier
function handleCreateDossier(e) {
e.preventDefault();
const formData = new FormData();
formData.append('numero', document.getElementById('numero').value);
formData.append('proprietaire', document.getElementById('proprietaire').value);
formData.append('localite', document.getElementById('localite').value);
formData.append('latitude', document.getElementById('latitude').value || '');
formData.append('longitude', document.getElementById('longitude').value || '');
formData.append('statut', document.getElementById('statut').value);

const fichier = document.getElementById('fichier').files[0];
if (fichier) formData.append('fichier', fichier);

fetch('/api/dossiers', { method: 'POST', body: formData }).then(response => {
if (response.ok) {
closeFormModal();
document.getElementById('newDossierForm').reset();
loadDossiers();
}
});
}

// Fermer modal au clic outside
window.onclick = function(event) {
const modal = document.getElementById('formModal');
if (event.target === modal) {
closeFormModal();
}
};

// Carte - Initialisation
function initLoginMap() {
const mapElement = document.getElementById('loginMapBackground');
if (!mapElement || mapElement._leaflet_map) return;

const loginMap = L.map('loginMapBackground').setView([9.5, -10.5], 7);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
attribution: '© OpenStreetMap',
opacity: 0.5
}).addTo(loginMap);

L.circleMarker([9.5412, -13.7944], {
radius: 8,
fillColor: '#2d5016',
color: '#2d5016',
weight: 2,
opacity: 1,
fillOpacity: 0.8
}).bindPopup('Conakry').addTo(loginMap);
}

function initMap() {
if (map) return;
map = L.map('map').setView([9.5412, -13.7944], 12);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
attribution: '© OpenStreetMap',
maxZoom: 19
}).addTo(map);
}

function addMarkers() {
if (!map) return;
fetch('/api/dossiers').then(r => r.json()).then(dossiers => {
dossiers.forEach(d => {
let lat = 9.5412, lng = -13.7944;
if (d.latitude && d.longitude) {
lat = d.latitude;
lng = d.longitude;
} else {
const coords = {
'Kaloum': [9.5412, -13.7944],
'Dixinn': [9.5548, -13.7867],
'Ratoma': [9.5180, -13.8012],
'Coyah': [9.4800, -13.8500]
};
if (coords[d.localite]) [lat, lng] = coords[d.localite];
}
L.marker([lat, lng]).bindPopup(`<b>${d.numero}</b><br>${d.proprietaire}`).addTo(map);
});
});
}

// Remplacer la fonction viewDossier
viewDossier = function(id) {
fetch('/api/dossiers').then(r => r.json()).then(dossiers => {
const dossier = dossiers.find(d => d.id === id);
if (dossier) {
const t = translations[currentLanguage] || translations.fr;
let infoText = `${t.numero}: ${dossier.numero}\n${t.proprietaire}: ${dossier.proprietaire}\n${t.localite}: ${dossier.localite}\n${t.statut}: ${dossier.statut}`;
if (dossier.latitude && dossier.longitude) {
infoText += `\nCoordonnées: ${dossier.latitude}, ${dossier.longitude}`;
}
alert(infoText);
}
});
};
