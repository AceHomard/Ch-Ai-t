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
