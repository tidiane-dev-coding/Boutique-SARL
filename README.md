# Application de Gestion Commerciale

Application web complète de gestion commerciale professionnelle développée avec la stack MERN (MongoDB, Express, React, Node.js).

## 🚀 Fonctionnalités

### 1. Authentification & Sécurité
- Inscription / Connexion avec JWT
- Rôles (admin, employé)
- Protection des routes (frontend & backend)

### 2. Gestion des Produits
- CRUD complet des produits
- Catégories, prix d'achat/vente, stock
- Alerte automatique lorsque stock ≤ seuil minimum

### 3. Gestion du Stock
- Entrée de stock (approvisionnement)
- Sortie de stock (vente)
- Mise à jour automatique du stock
- Historique des mouvements

### 4. Clients & Crédit
- CRUD clients
- Gestion des ventes à crédit
- Suivi du solde client
- Historique des paiements

### 5. Fournisseurs
- CRUD fournisseurs
- Suivi des dettes fournisseurs
- Historique des règlements

### 6. Confié & Versement
- Gestion des montants confiés
- Enregistrement des versements
- Calcul automatique du solde restant

### 7. Factures
- Création de factures
- Numérotation automatique
- Statut : payé / non payé / partiel
- Export PDF

### 8. Bons de Commande
- Création de bons de commande fournisseurs
- Suivi du statut (en attente, confirmé, livré, annulé)
- Export PDF

### 9. Bons de Livraison
- Création de bons de livraison clients
- Liaison avec les factures
- Export PDF

### 10. Inventaire
- Calcul automatique du stock final
- Historique des inventaires
- Détection des écarts

### 11. Dépenses
- Enregistrement des dépenses
- Catégories
- Filtres par date

### 12. Tableau de Bord
- Chiffre d'affaires
- Dépenses totales
- Bénéfice
- Produits en rupture
- Clients débiteurs
- Graphiques dynamiques (Recharts)

## 📋 Prérequis

- Node.js (v18 ou supérieur)
- MongoDB (local ou Atlas)
- npm ou yarn

## 🔧 Installation

### 1. Cloner le projet

```bash
git clone <repository-url>
cd Commerce
```

### 2. Installer les dépendances

```bash
# Installer toutes les dépendances (root, backend, frontend)
npm run install-all

# Ou manuellement :
npm install
cd backend && npm install
cd ../frontend && npm install
```

### 3. Configuration Backend

Créer un fichier `.env` dans le dossier `backend/` :

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/commerce_db
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

**Important :** Changez `JWT_SECRET` par une clé secrète forte en production !

### 4. Configuration Frontend (optionnel)

Créer un fichier `.env` dans le dossier `frontend/` si vous voulez changer l'URL de l'API :

```env
VITE_API_URL=http://localhost:5000/api
```

### 5. Démarrer MongoDB

Assurez-vous que MongoDB est en cours d'exécution :

```bash
# Windows
net start MongoDB

# Linux/Mac
sudo systemctl start mongod
# ou
mongod
```

### 6. Lancer l'application

```bash
# Depuis la racine du projet
npm run dev

# Cela lancera simultanément :
# - Backend sur http://localhost:5000
# - Frontend sur http://localhost:3000
```

Ou manuellement :

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

## 📚 Documentation API

### Base URL
```
http://localhost:5000/api
```

### Authentification

Toutes les routes (sauf `/auth/login` et `/auth/register`) nécessitent un token JWT dans le header :
```
Authorization: Bearer <token>
```

### Endpoints Principaux

#### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Profil utilisateur (protégé)

#### Produits
- `GET /api/products` - Liste des produits
- `GET /api/products/:id` - Détails d'un produit
- `POST /api/products` - Créer un produit
- `PUT /api/products/:id` - Modifier un produit
- `DELETE /api/products/:id` - Supprimer un produit
- `GET /api/products/categories/list` - Liste des catégories

#### Stock
- `GET /api/stock` - Historique des mouvements
- `POST /api/stock/entree` - Entrée de stock
- `POST /api/stock/sortie` - Sortie de stock

#### Clients
- `GET /api/clients` - Liste des clients
- `GET /api/clients/:id` - Détails d'un client
- `POST /api/clients` - Créer un client
- `PUT /api/clients/:id` - Modifier un client
- `DELETE /api/clients/:id` - Supprimer un client
- `GET /api/clients/:id/history` - Historique client

#### Fournisseurs
- `GET /api/fournisseurs` - Liste des fournisseurs
- `GET /api/fournisseurs/:id` - Détails d'un fournisseur
- `POST /api/fournisseurs` - Créer un fournisseur
- `PUT /api/fournisseurs/:id` - Modifier un fournisseur
- `DELETE /api/fournisseurs/:id` - Supprimer un fournisseur
- `GET /api/fournisseurs/:id/history` - Historique fournisseur

#### Factures
- `GET /api/factures` - Liste des factures
- `GET /api/factures/:id` - Détails d'une facture
- `POST /api/factures` - Créer une facture
- `PUT /api/factures/:id/payment` - Enregistrer un paiement
- `GET /api/factures/:id/pdf` - Télécharger le PDF

#### Bons de Commande
- `GET /api/bons-commande` - Liste des bons
- `GET /api/bons-commande/:id` - Détails d'un bon
- `POST /api/bons-commande` - Créer un bon
- `PUT /api/bons-commande/:id/status` - Modifier le statut
- `GET /api/bons-commande/:id/pdf` - Télécharger le PDF

#### Bons de Livraison
- `GET /api/bons-livraison` - Liste des bons
- `GET /api/bons-livraison/:id` - Détails d'un bon
- `POST /api/bons-livraison` - Créer un bon
- `GET /api/bons-livraison/:id/pdf` - Télécharger le PDF

#### Confié/Versement
- `GET /api/confie` - Liste des confiés
- `GET /api/confie/:id` - Détails
- `POST /api/confie` - Créer un confié
- `POST /api/confie/:id/versement` - Ajouter un versement
- `PUT /api/confie/:id` - Modifier
- `DELETE /api/confie/:id` - Supprimer

#### Inventaire
- `GET /api/inventaire` - Liste des inventaires
- `GET /api/inventaire/:id` - Détails
- `POST /api/inventaire` - Créer un inventaire
- `GET /api/inventaire/current-stock` - Stock actuel

#### Dépenses
- `GET /api/depenses` - Liste des dépenses
- `GET /api/depenses/:id` - Détails
- `POST /api/depenses` - Créer une dépense
- `PUT /api/depenses/:id` - Modifier
- `DELETE /api/depenses/:id` - Supprimer
- `GET /api/depenses/categories/list` - Liste des catégories

#### Tableau de Bord
- `GET /api/dashboard` - Statistiques globales

## 🗂️ Structure du Projet

```
Commerce/
├── backend/
│   ├── models/          # Modèles MongoDB
│   ├── controllers/     # Contrôleurs
│   ├── routes/         # Routes API
│   ├── middleware/      # Middleware (auth, etc.)
│   ├── utils/          # Utilitaires (PDF, tokens, etc.)
│   └── server.js        # Point d'entrée
├── frontend/
│   ├── src/
│   │   ├── components/  # Composants réutilisables
│   │   ├── pages/       # Pages de l'application
│   │   ├── services/    # Services API
│   │   ├── context/     # Context React (Auth)
│   │   └── App.jsx      # Composant principal
│   └── package.json
└── package.json         # Scripts globaux
```

## 🎨 Technologies Utilisées

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **MongoDB** - Base de données
- **Mongoose** - ODM MongoDB
- **JWT** - Authentification
- **bcryptjs** - Hashage des mots de passe
- **PDFKit** - Génération de PDF

### Frontend
- **React** - Bibliothèque UI
- **Vite** - Build tool
- **React Router** - Routing
- **Tailwind CSS** - Framework CSS
- **Recharts** - Graphiques
- **Axios** - Client HTTP
- **React Hot Toast** - Notifications

## 🔐 Sécurité

- Mots de passe hashés avec bcrypt
- Authentification JWT
- Protection des routes backend
- Validation des données
- Gestion des erreurs

## 📝 Notes

- Les factures génèrent automatiquement des sorties de stock
- Les bons de commande livrés génèrent automatiquement des entrées de stock
- Les paiements clients mettent à jour automatiquement le solde
- Les inventaires mettent à jour automatiquement le stock réel des produits

## 🐛 Dépannage

### MongoDB ne se connecte pas
- Vérifiez que MongoDB est en cours d'exécution
- Vérifiez l'URI dans `.env`
- Vérifiez les permissions MongoDB

### Erreurs CORS
- Vérifiez que le backend écoute sur le bon port
- Vérifiez la configuration CORS dans `server.js`

### Erreurs de token
- Vérifiez que le token est bien envoyé dans les headers
- Vérifiez que `JWT_SECRET` est défini dans `.env`

## 📄 Licence

ISC

## 👨‍💻 Auteur

Développé avec ❤️ pour la gestion commerciale

---

**Note :** Cette application est prête pour la production mais nécessite quelques ajustements de sécurité supplémentaires (rate limiting, validation plus stricte, etc.) avant un déploiement en production.

