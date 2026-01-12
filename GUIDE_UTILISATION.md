# Guide d'utilisation - Application de Gestion Commerciale

## 📋 Table des matières
1. [Ajouter un Produit](#ajouter-un-produit)
2. [Ajouter un Client](#ajouter-un-client)
3. [Gérer le Stock](#gérer-le-stock)
4. [Ajouter un Fournisseur](#ajouter-un-fournisseur)
5. [Créer un Inventaire](#créer-un-inventaire)
6. [Créer une Facture](#créer-une-facture)
7. [Créer un Bon de Commande](#créer-un-bon-de-commande)
8. [Créer un Bon de Livraison](#créer-un-bon-de-livraison)
9. [Gérer les Dépenses](#gérer-les-dépenses)
10. [Gérer les Confiés/Versements](#gérer-les-confiésversements)

---

## 📦 Ajouter un Produit

1. **Accéder à la page Produits**
   - Cliquez sur "📦 Produits" dans le menu de gauche

2. **Ouvrir le formulaire d'ajout**
   - Cliquez sur le bouton **"+ Ajouter un produit"** en haut à droite de la page

3. **Remplir le formulaire**
   - **Nom** : Nom du produit (obligatoire)
   - **Catégorie** : Sélectionnez une catégorie existante ou créez-en une nouvelle
   - **Prix d'achat** : Prix auquel vous achetez le produit (en GNF)
   - **Prix de vente** : Prix auquel vous vendez le produit (en GNF)
   - **Stock actuel** : Quantité actuelle en stock
   - **Seuil minimum** : Quantité minimale avant alerte (pour les alertes de stock faible)
   - **Unité** : Unité de mesure (unité, kg, litre, etc.)
   - **Description** : Description optionnelle du produit

4. **Enregistrer**
   - Cliquez sur **"Enregistrer"** pour créer le produit

**Note** : Les produits avec un stock inférieur ou égal au seuil minimum apparaîtront dans les alertes du tableau de bord.

---

## 👥 Ajouter un Client

1. **Accéder à la page Clients**
   - Cliquez sur "👥 Clients" dans le menu de gauche

2. **Ouvrir le formulaire d'ajout**
   - Cliquez sur le bouton **"+ Ajouter un client"** en haut à droite

3. **Remplir le formulaire**
   - **Nom** : Nom du client (obligatoire)
   - **Prénom** : Prénom du client
   - **Email** : Adresse email du client
   - **Téléphone** : Numéro de téléphone
   - **Adresse** : Adresse complète
   - **Ville** : Ville du client
   - **Code postal** : Code postal (optionnel)

4. **Enregistrer**
   - Cliquez sur **"Enregistrer"** pour créer le client

**Note** : Les clients peuvent avoir des crédits (dettes) qui seront suivis automatiquement lors des ventes à crédit.

---

## 📋 Gérer le Stock

### Entrée de Stock (Approvisionnement)

1. **Accéder à la page Stock**
   - Cliquez sur "📋 Stock" dans le menu de gauche

2. **Ouvrir le formulaire d'entrée**
   - Cliquez sur le bouton **"+ Entrée de stock"** ou **"+ Sortie de stock"**
   - Sélectionnez **"Entrée"** dans le type de mouvement

3. **Remplir le formulaire**
   - **Produit** : Sélectionnez le produit dans la liste déroulante
   - **Quantité** : Quantité à ajouter au stock
   - **Prix unitaire** : Prix unitaire d'achat (en GNF)
   - **Motif** : Raison de l'entrée (ex: "Achat fournisseur", "Retour", etc.)
   - **Référence** : Référence du document (bon de commande, facture, etc.)

4. **Enregistrer**
   - Cliquez sur **"Enregistrer"** pour valider l'entrée
   - Le stock du produit sera automatiquement mis à jour

### Sortie de Stock (Vente)

1. **Même processus que l'entrée**
   - Sélectionnez **"Sortie"** dans le type de mouvement
   - Remplissez les mêmes champs
   - Le stock sera automatiquement déduit

**Note** : Tous les mouvements de stock sont enregistrés dans l'historique et peuvent être consultés sur la page Stock.

---

## 🏢 Ajouter un Fournisseur

1. **Accéder à la page Fournisseurs**
   - Cliquez sur "🏢 Fournisseurs" dans le menu de gauche

2. **Ouvrir le formulaire d'ajout**
   - Cliquez sur le bouton **"+ Ajouter un fournisseur"** en haut à droite

3. **Remplir le formulaire**
   - **Nom** : Nom de l'entreprise fournisseur (obligatoire)
   - **Contact** : Nom de la personne de contact
   - **Email** : Adresse email
   - **Téléphone** : Numéro de téléphone
   - **Adresse** : Adresse complète
   - **Ville** : Ville
   - **Code postal** : Code postal (optionnel)

4. **Enregistrer**
   - Cliquez sur **"Enregistrer"** pour créer le fournisseur

**Note** : Les dettes fournisseurs sont suivies automatiquement lors des achats à crédit.

---

## 📊 Créer un Inventaire

1. **Accéder à la page Inventaire**
   - Cliquez sur "📊 Inventaire" dans le menu de gauche

2. **Créer un nouvel inventaire**
   - Cliquez sur le bouton **"+ Nouvel inventaire"** en haut à droite

3. **Remplir le formulaire**
   - **Date** : Date de l'inventaire
   - **Description** : Description ou motif de l'inventaire

4. **Ajouter les produits**
   - Pour chaque produit, entrez :
     - **Produit** : Sélectionnez le produit
     - **Stock théorique** : Stock calculé automatiquement
     - **Stock réel** : Stock réellement compté
     - **Écart** : Différence (calculé automatiquement)

5. **Enregistrer**
   - Cliquez sur **"Enregistrer"** pour créer l'inventaire
   - Les écarts seront calculés automatiquement

**Note** : L'inventaire permet de comparer le stock théorique (calculé) avec le stock réel (compté physiquement).

---

## 🧾 Créer une Facture

1. **Accéder à la page Factures**
   - Cliquez sur "🧾 Factures" dans le menu de gauche

2. **Créer une nouvelle facture**
   - Cliquez sur le bouton **"+ Nouvelle facture"** en haut à droite

3. **Sélectionner le client**
   - Choisissez le client dans la liste déroulante

4. **Ajouter des articles**
   - Cliquez sur **"+ Ajouter un article"**
   - Pour chaque article :
     - **Produit** : Sélectionnez le produit
     - **Quantité** : Quantité vendue
     - **Prix unitaire** : Prix de vente unitaire (pré-rempli avec le prix de vente du produit)
     - Le montant total est calculé automatiquement

5. **Régler le paiement**
   - **Montant total** : Calculé automatiquement
   - **Montant payé** : Montant payé par le client
   - **Montant restant** : Calculé automatiquement (montant total - montant payé)

6. **Enregistrer**
   - Cliquez sur **"Enregistrer"** pour créer la facture
   - Le stock sera automatiquement déduit
   - Si le montant restant > 0, un crédit client sera créé

7. **Exporter en PDF**
   - Cliquez sur l'icône **📄** à côté de la facture pour télécharger le PDF

---

## 📝 Créer un Bon de Commande

1. **Accéder à la page Bons Commande**
   - Cliquez sur "📝 Bons Commande" dans le menu de gauche

2. **Créer un nouveau bon**
   - Cliquez sur le bouton **"+ Nouveau bon de commande"** en haut à droite

3. **Sélectionner le fournisseur**
   - Choisissez le fournisseur dans la liste déroulante

4. **Ajouter des articles**
   - Cliquez sur **"+ Ajouter un article"**
   - Pour chaque article :
     - **Produit** : Sélectionnez le produit
     - **Quantité** : Quantité commandée
     - **Prix unitaire** : Prix d'achat unitaire
     - Le montant total est calculé automatiquement

5. **Enregistrer**
   - Cliquez sur **"Enregistrer"** pour créer le bon de commande
   - Le statut sera "En attente" par défaut

6. **Changer le statut**
   - Vous pouvez changer le statut (En attente, Confirmé, Livré, Annulé) en cliquant sur le statut dans la liste

7. **Exporter en PDF**
   - Cliquez sur l'icône **📄** pour télécharger le PDF

---

## 🚚 Créer un Bon de Livraison

1. **Accéder à la page Bons Livraison**
   - Cliquez sur "🚚 Bons Livraison" dans le menu de gauche

2. **Créer un nouveau bon**
   - Cliquez sur le bouton **"+ Nouveau bon de livraison"** en haut à droite

3. **Sélectionner le client et la facture**
   - Choisissez le client dans la liste déroulante
   - Sélectionnez la facture associée (optionnel)

4. **Ajouter des articles**
   - Les articles peuvent être pré-remplis depuis la facture
   - Vous pouvez ajouter ou modifier les articles manuellement

5. **Enregistrer**
   - Cliquez sur **"Enregistrer"** pour créer le bon de livraison

6. **Exporter en PDF**
   - Cliquez sur l'icône **📄** pour télécharger le PDF

---

## 💸 Gérer les Dépenses

1. **Accéder à la page Dépenses**
   - Cliquez sur "💸 Dépenses" dans le menu de gauche

2. **Ajouter une dépense**
   - Cliquez sur le bouton **"+ Ajouter une dépense"** en haut à droite

3. **Remplir le formulaire**
   - **Description** : Description de la dépense (obligatoire)
   - **Montant** : Montant de la dépense (en GNF)
   - **Catégorie** : Catégorie de la dépense (ex: Transport, Électricité, Loyer, etc.)
   - **Date** : Date de la dépense

4. **Enregistrer**
   - Cliquez sur **"Enregistrer"** pour créer la dépense

5. **Filtrer les dépenses**
   - Utilisez les filtres par date ou catégorie pour voir des dépenses spécifiques

**Note** : Les dépenses sont prises en compte dans le calcul du bénéfice sur le tableau de bord.

---

## 💰 Gérer les Confiés/Versements

1. **Accéder à la page Confié/Versement**
   - Cliquez sur "💰 Confié/Versement" dans le menu de gauche

2. **Enregistrer un montant confié**
   - Cliquez sur **"+ Nouveau confié"** en haut à droite
   - Sélectionnez le client
   - Entrez le montant confié
   - Le solde restant sera calculé automatiquement

3. **Enregistrer un versement**
   - Cliquez sur **"+ Nouveau versement"** en haut à droite
   - Sélectionnez le client
   - Entrez le montant versé
   - Le solde restant sera mis à jour automatiquement

**Note** : Le système calcule automatiquement le solde restant en soustrayant les versements du montant confié initial.

---

## 💡 Conseils et Astuces

- **Recherche** : Utilisez la barre de recherche en haut de chaque page pour filtrer rapidement les éléments
- **Modification** : Cliquez sur l'icône ✏️ à côté d'un élément pour le modifier
- **Suppression** : Cliquez sur l'icône 🗑️ pour supprimer un élément (avec confirmation)
- **Alertes** : Consultez le tableau de bord pour voir les alertes de stock faible et les clients débiteurs
- **Exports PDF** : Tous les documents (factures, bons de commande, bons de livraison) peuvent être exportés en PDF
- **Statistiques** : Le tableau de bord affiche automatiquement les statistiques (CA, dépenses, bénéfice, etc.)

---

## 🔐 Rôles et Permissions

- **Admin** : Accès complet à toutes les fonctionnalités
- **Employé** : Accès aux fonctionnalités de base (peut être limité selon la configuration)

---

Pour toute question ou problème, consultez le fichier `TROUBLESHOOTING.md` ou contactez le support.

