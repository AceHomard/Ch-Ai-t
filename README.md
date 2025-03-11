# 🚀 Chat App – Chat en Temps Réel

## 🌐 https://ch-a-it.vercel.app/

![Room a 2 + mistral](image.png)

## 📌 Introduction

Ce projet est une application de chat en temps réel inspirée de services comme IRC et Discord. Les utilisateurs peuvent discuter entre eux et poser des questions à l'API publique de Mistral.

## 📝 Comment ça marche

1. **Crée un utilisateur :**  
   Commence par créer un utilisateur avec un nom d'utilisateur unique pour te démarquer.

2. **Ajoute un ami :**  
   Une fois connecté, tu peux rechercher d'autres utilisateurs et leur envoyer une demande d'ami pour pouvoir discuter avec eux en privé.

3. **Crée une salle de discussion :**  
   Crée une salle de chat où toi et tes amis pourrez discuter ensemble. Tu peux inviter tes amis à rejoindre la discussion.

4. **Interagis avec Mistral :**  
   Pour poser des questions à Mistral, il suffit d'utiliser la commande `/mistral` avant ton prompt, comme ceci : `/mistral Capital de la France ?`. Cela permet de soumettre ta question directement à l'API de Mistral.

## 🛠️ Technologies Utilisées

### **Frontend**
- [Next.js](https://nextjs.org/) avec **TypeScript** et **React**
- [Tailwind CSS](https://tailwindcss.com/) pour le design

### **Backend**
- [FastAPI](https://fastapi.tiangolo.com/) (Python)
- [Supabase](https://supabase.com/) pour la base de données
- **WebSockets** pour la communication en temps réel

## 🚀 Fonctionnalités
- 💬 Chat en temps réel avec WebSockets
- 🔐 Authentification JWT (FastAPI & Next.js)
- 📦 Stockage des messages dans Supabase
- 🌐 Interface responsive et moderne avec Tailwind
