# B2B Groceries Supply Chain Platform (Maghreb Supply)

Une plateforme B2B de chaîne d'approvisionnement spécialement conçue et adaptée pour le marché marocain. Elle connecte de manière transparente les épiceries de quartier (**Hanouts**) et les distributeurs locaux de produits de grande consommation (FMCG).

L'objectif principal est de moderniser le commerce traditionnel de proximité en automatisant l'approvisionnement secondaire, en assurant un suivi de stock temps réel et en mettant en œuvre un filtrage par proximité géographique.

---

## 🚀 Fonctionnalités Clés

1. **Rôles Applicatifs Définis (RBAC)** :
   - **Épicier (Hanout)** : Visualiser les grossistes à proximité, comparer les prix de gros des marques marocaines populaires (Centrale Danone, Lesieur, Dari, Aïcha, Sidi Ali), passer des commandes en un clic, suivre leur livraison et gérer leur propre inventaire interne.
   - **Distributeur** : Gérer les fiches articles, les prix de gros spéciaux, ajuster les niveaux de stock et traiter instantanément les commandes reçues avec mise à jour automatisée de l'inventaire.
   - **Administrateur** : Valider les enregistrements et numéro ICE des grossistes, animer les règlements de litiges, et piloter les indicateurs clés d'activité globale du marché.

2. **Système de Filtrage par Proximité** :
   - Indexation géographique par coordonnées GPS de chaque établissement.
   - Classement des distributeurs par distance kilométrique par rapport à la localisation exacte du Hanout pour optimiser la logistique urbaine (Casablanca, Marrakech, Rabat, Tanger etc.).

3. **Mise à Jour Dynamique et Atomique des Stocks** :
   - Cohérence stricte de l'inventaire. Dès qu'une commande est validée, le stock du grossiste décrémente automatiquement. Si une commande est annulée, le stock est immédiatement recrédité via des transactions SQL concurrentes sûres.

---

## 🏗️ Architecture Technologique Globale

```
 ┌────────────────────────┐         REST API (JSON / JWT)         ┌────────────────────────┐
 │      FRONTEND          │ <───────────────────────────────────> │        BACKEND         │
 │  React 19 & Redux      │                                       │   Spring Boot 3.x      │
 └────────────────────────┘                                       └────────────────────────┘
             │                                                                │
             ▼                                                                ▼
   Gestion d'état locale                                              Mappers JPA & Sécurité
   Redux Toolkit & Slices                                             Spring Security + MyBatis
                                                                              │
                                                                              ▼
                                                                  ┌────────────────────────┐
                                                                  │      BASE DE DONNÉES   │
                                                                  │      MySQL 8.0         │
                                                                  └────────────────────────┘
```

### ☕ Backend (Spring Boot 3.x)
- **Framework Principal** : Spring Boot avec contrôleurs REST.
- **Sécurité** : Spring Security + Authentification par Token JWT (stateless) avec rôles assignés (`ROLE_HANOUT`, `ROLE_DISTRIBUTOR`, `ROLE_ADMIN`).
- **Accès Données** : Spring Data JPA / Hibernate pour la gestion des relations ORM de haute performance.
- **Gestion des Transactions** : Annotation `@Transactional(isolation = Isolation.REPEATABLE_READ)` sur les méthodes de commande pour éviter les lectures fantômes et la survente (Race Conditions) sur les stocks FMCG hautement sollicités.
- **Calcul de Distance** : Utilisation de la formule de **Haversine** nativement dans les requêtes de projection de base de données pour trier les distributeurs environnants.

### ⚛️ Frontend (React & Redux Toolkit)
- **Framework** : React 19 et Vite.
- **Gestion Globale de l'État** : Redux Toolkit pour stocker :
  - L'état de l'utilisateur connecté (profil et rôles).
  - La géolocalisation actuelle de l'utilisateur (Latitude / Longitude).
  - Le panier d'achat temporaire par distributeur.
  - Le cache des produits, commandes et stocks locaux filtrables.
- **Design & Ergonomie** : Tailwind CSS, mobile-first, optimisé pour les téléphones portables d'entrée de gamme couramment utilisés par les commerçants de quartier.

---

## 🗄️ Structure de la Base de Données

Le schéma relationnel SQL complet est disponible sous la racine dans le fichier `schema.sql`.

### Description des Tables Majeures :
- `users` : Contient les informations d'authentification et de contact.
- `roles` : Les trois rôles d'accès RBAC fondamentaux.
- `stores` : Référence l'emplacement physique du point de vente, ses coordonnées GPS, sa ville/quartier et son ICE valide.
- `products` : Référentiel national des produits FMCG du marché de l'agroalimentaire marocain.
- `stocks` : Association de chaque distributeur au produit physique avec gestion de quantité, prix d'usine et seuils d'alertes.
- `orders` & `order_items` : Journal de transactions d'achat figeant les prix unitaires lors du checkout.

---

## 🛠️ Instructions d'Installation et Lancement

### 1. Préparation de la Base de Données MySQL
Créez une base de données locale et exécutez le script SQL d'initialisation :
```bash
mysql -u root -p < schema.sql
```

### 2. Configuration & Lancement du Backend (Java Spring Boot)
1. Ouvrez le projet backend sous votre IDE favori.
2. Éditez le fichier `src/main/resources/application.properties` pour configurer le port de service et vos accès MySQL :
   ```properties
   server.port=8080
   spring.datasource.url=jdbc:mysql://localhost:3306/maghreb_supply_db?useSSL=false&serverTimezone=UTC
   spring.datasource.username=VOTRE_UTILISATEUR
   spring.datasource.password=VOTRE_MOT_DE_PASSE
   spring.jpa.hibernate.ddl-auto=validate
   ```
3. Compilez et démarrez l'application :
   ```bash
   ./mvnw clean spring-boot:run
   ```

### 3. Configuration & Lancement du Frontend (React)
1. Installez les paquets requis via NPM :
   ```bash
   npm install
   ```
2. Créez un fichier `.env` à la racine pour cibler l'API Spring Boot locale :
   ```env
   VITE_API_URL=http://localhost:8080/api
   ```
3. Démarrez l'environnement de développement local :
   ```bash
   npm run dev
   ```
