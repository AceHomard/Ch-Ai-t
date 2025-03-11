# 🚀 Chat App – Real-Time Chat

## 🌐 https://ch-a-it.vercel.app/

![Room a 2 + mistral](image.png)

## 📌 Introduction

This project is a real-time chat application inspired by services like IRC and Discord. Users can chat with each other and ask questions to the public Mistral API.

## 📝 How It Works

1. **Create a User:**  
   Start by creating a user with a unique username to stand out.

2. **Add a Friend:**  
   Once logged in, you can search for other users and send them a friend request to chat privately.

3. **Create a Chat Room:**  
   Create a chat room where you and your friends can talk together. You can invite your friends to join the conversation.

4. **Interact with Mistral:**  
   To ask Mistral a question, simply use the `/mistral` command before your prompt, like this: `/mistral Capital of France?`. This sends your question directly to the Mistral API.

## 🛠️ Technologies Used

### **Frontend**
- [Next.js](https://nextjs.org/) with **TypeScript** and **React**
- [Tailwind CSS](https://tailwindcss.com/) for styling

### **Backend**
- [FastAPI](https://fastapi.tiangolo.com/) (Python)
- [Supabase](https://supabase.com/) for the database
- **WebSockets** for real-time communication

## 🚀 Features
- 💬 Real-time chat with WebSockets
- 🔐 JWT Authentication (FastAPI & Next.js)
- 📦 Message storage in Supabase
- 🌐 Modern and responsive UI with Tailwind
