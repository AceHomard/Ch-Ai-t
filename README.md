# ChAIt

## Phase 1 : Planification et Configuration

- **Définir les exigences et l'architecture globale**
    - Rédiger un document de spécifications (fonctionnalités, cas d'utilisation, gestion des utilisateurs, etc.).
    - Dessiner l'architecture globale avec les 3 services Docker (Frontend, Backend, IA/vLLM).
- **Mise en place de l'environnement de développement**
    - Créer le dépôt GitHub du projet.
    - Choisir la solution de base de données (PostgreSQL, Supabase ou Firebase). **Supabase** chosen
    - Préparer les Dockerfiles et le fichier `docker-compose.yml` pour chaque service.

## Phase 2 : Développement du Backend avec FastAPI

- **Configuration de FastAPI**
    - Installer FastAPI, uvicorn, et les dépendances nécessaires.
    - Configurer la structure de projet (gestion des routes, fichiers, etc.).
- **Gestion des utilisateurs et authentification**
    - Créer les endpoints pour l'inscription, la connexion et la gestion des sessions (JWT ou autre méthode).
- **Implémentation des WebSockets**
    - Mettre en place un endpoint WebSocket pour gérer les messages en temps réel.
    - Tester la communication de base avec un client de test.
- **Intégration de l'API Mistral**
    - Créer un endpoint qui relaie les requêtes vers l'API publique de Mistral.
    - Vérifier la récupération et le traitement des réponses.
- **Préparation de la modération**
    - Esquisser l'intégration avec le serveur vLLM (par exemple, une fonction qui envoie le message pour modération).

## Phase 3 : Développement du Frontend avec Next.js & TypeScript

- **Initialisation du projet Next.js**
    - Créer le squelette du projet en TypeScript.
    - Configurer les pages de connexion, d'inscription et l'interface du chat.
- **Intégration des WebSockets**
    - Implémenter la connexion WebSocket dans les composants React pour recevoir et envoyer des messages.
    - Tester l'interaction en temps réel avec le backend.
- **Affichage des messages et gestion de l'UI**
    - Concevoir une interface utilisateur inspirée d'IRC/Discord.
    - Gérer l'affichage des messages, notifications et interactions (poser une question à Mistral, etc.).

## Phase 4 : Intégration et Tests de l'IA

- **Intégration de l'API Mistral**
    - Relier le frontend à l'endpoint FastAPI qui interroge Mistral.
    - Afficher les réponses de Mistral dans le flux de chat.
- **Mise en place de vLLM pour la modération**
    - Configurer et lancer le serveur vLLM dans un conteneur Docker.
    - Intégrer l'appel à vLLM depuis FastAPI pour modérer les messages.
- **Tests unitaires et d'intégration**
    - Écrire des tests pour s’assurer que chaque service (authentification, WebSockets, intégration IA) fonctionne correctement.

## Phase 5 : Optimisation, Sécurité et Documentation

- **Optimisation des performances**
    - Améliorer la gestion des connexions WebSocket (déconnexion, reconnexion, gestion des erreurs).
    - Optimiser les appels à l’API Mistral et à vLLM.
- **Sécurisation de l'application**
    - Mettre en place les mesures de sécurité pour l'authentification, la validation des entrées et la protection des endpoints.
- **Documentation et README**
    - Rédiger une documentation détaillée expliquant la configuration du projet, le démarrage avec Docker, et l'utilisation des différents endpoints.
    - Inclure des instructions pour les tests et la déploiement.

## Phase 6 : Déploiement et Finalisation

- **Déploiement sur un environnement de staging/local**
    - Utiliser Docker Compose pour lancer l'ensemble des services.
    - Effectuer des tests d'intégration et de bout en bout en conditions réelles.
- **Retour d'expérience et ajustements**
    - Corriger les bugs et améliorer l'UX/UI selon les retours.
    - Peaufiner la documentation.


# Document de Spécifications : Application de Chat avec Mistral

## 1. Introduction

### Objectif du projet
L'objectif de ce projet est de développer une application de chat en temps réel, inspirée de services comme IRC ou Discord, où les utilisateurs peuvent discuter entre eux, poser des questions à l'API publique de Mistral, et interagir avec un modérateur basé sur vLLM pour la modération des messages.

### Technologies utilisées
- **Frontend** : Next.js avec TypeScript et React
- **Backend** : FastAPI (Python)
- **Base de données** : PostgreSQL / **Supabase** / Firebase (à choisir)
- **Modération** : vLLM
- **WebSockets** : pour la communication en temps réel

## 2. Fonctionnalités

### 2.1 Gestion des utilisateurs
- **Inscription** : Les utilisateurs peuvent s’inscrire avec une adresse email et un mot de passe. Lors de l'inscription, un email de confirmation est envoyé pour vérifier l'identité de l'utilisateur.
- **Connexion** : Les utilisateurs peuvent se connecter en utilisant leur email et leur mot de passe. Une session est créée avec un token JWT pour assurer une authentification sécurisée.
- **Déconnexion** : Les utilisateurs peuvent se déconnecter de l'application à tout moment, invalidant ainsi leur session.
- **Gestion des profils** : Les utilisateurs peuvent modifier leur profil (par exemple, changer leur nom d’utilisateur, leur photo de profil).

### 2.2 Chat en temps réel
- **Messagerie en temps réel** : Les utilisateurs peuvent envoyer et recevoir des messages instantanément dans des salons de discussion via WebSockets.
- **Création de salons** : Les utilisateurs peuvent créer de nouveaux salons de discussion. Chaque salon peut avoir des règles définies (par exemple, ouvert à tous, privé, modéré, etc.).
- **Interaction avec l’IA de Mistral** : Les utilisateurs peuvent poser des questions via l'API publique de Mistral. Mistral répond dans le chat comme un utilisateur normal.
- **Historique des messages** : Les messages envoyés dans chaque salon sont sauvegardés dans la base de données et peuvent être récupérés pour consultation ultérieure.

### 2.3 Modération avec vLLM
- **Modérateur automatique** : Un modérateur virtuel tourne en permanence dans le salon pour modérer les messages via vLLM.
- **Filtrage des messages** : Les messages sont envoyés au serveur vLLM pour une modération avant d’être affichés dans le chat. Si le message est jugé inapproprié, il est rejeté ou filtré.
- **Modération par utilisateur humain** : En cas de doute ou si l'IA de vLLM ne peut pas trancher, un modérateur humain peut intervenir pour analyser le message.

## 3. Cas d’utilisation

### Cas d’utilisation 1 : Inscription et connexion d'un utilisateur
**Acteurs** : Utilisateur  
**Préconditions** : L'utilisateur doit avoir une adresse email valide.  
**Scénario principal** :  
1. L'utilisateur navigue sur la page d'inscription.
2. Il entre son email et son mot de passe.
3. L'utilisateur reçoit un email de confirmation.
4. Une fois confirmé, l'utilisateur peut se connecter avec son email et son mot de passe.

**Post-conditions** : L'utilisateur est connecté et redirigé vers le chat.

### Cas d’utilisation 2 : Envoi de messages
**Acteurs** : Utilisateur  
**Préconditions** : L'utilisateur est connecté à l'application.  
**Scénario principal** :  
1. L'utilisateur rejoint un salon de chat.
2. Il tape un message et l'envoie.
3. Le message est transmis en temps réel à tous les autres utilisateurs dans le salon.
4. Le message est également modéré via vLLM avant d'être affiché.

**Post-conditions** : Le message est visible pour tous les autres utilisateurs, à condition qu'il ait passé la modération.

### Cas d’utilisation 3 : Interaction avec l’IA de Mistral
**Acteurs** : Utilisateur, IA de Mistral  
**Préconditions** : L'utilisateur est connecté et dans un salon de chat.  
**Scénario principal** :  
1. L'utilisateur pose une question à l'IA via un bouton ou une commande dédiée.
2. La question est envoyée à l'API Mistral.
3. L'IA répond dans le chat avec une réponse pertinente.
4. La réponse est affichée en temps réel.

**Post-conditions** : L'utilisateur reçoit une réponse de Mistral dans le chat.

## 4. Architecture et Gestion des données

### 4.1 Architecture générale
L'architecture sera basée sur trois services principaux :
- **Frontend (Next.js)** : Gère l'interface utilisateur et les interactions en temps réel via WebSockets.
- **Backend (FastAPI)** : Gère la logique de l'application, les routes API pour l'inscription, la connexion, l'envoi de messages, et l'intégration avec l'API Mistral et vLLM.
- **Modération (vLLM)** : Service de modération des messages.

Ces services seront conteneurisés avec Docker, et communiquent via API REST pour le backend, et WebSockets pour les messages en temps réel.

### 4.2 Base de données
La base de données va stocker :
- **Utilisateurs** : Informations d'authentification, profils, etc.
- **Messages** : Contenu des messages envoyés dans les salons.
- **Salons** : Liste des salons et leurs participants.

La solution choisie (PostgreSQL, Supabase ou Firebase) dépendra des besoins de performance et de scalabilité.

## 5. Sécurité
- **Authentification** : Utilisation de JWT pour sécuriser les connexions.
- **Protection des données personnelles** : Toutes les informations sensibles seront stockées de manière sécurisée (par exemple, les mots de passe sont hachés).
- **Filtrage des messages** : Tous les messages seront modérés avant d’être affichés, pour éviter les contenus inappropriés.

## 6. Tests et Validation
- **Tests unitaires** : Des tests seront écrits pour chaque composant (authentification, gestion des messages, intégration API Mistral, modération).
- **Tests d'intégration** : Vérification de la bonne communication entre les différents services via API et WebSockets.
