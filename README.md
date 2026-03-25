# CollabDocs – Real-Time Collaborative Document Editor
## CodTech Internship Task 3

---

## 📁 Project Structure

```
collab-editor/
├── server/              ← Node.js + Express + Socket.IO backend
│   ├── models/
│   │   └── Document.js
│   ├── index.js
│   ├── .env
│   └── package.json
└── client/              ← React.js frontend
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Home.js / Home.css
    │   │   └── Editor.js / Editor.css
    │   ├── context/
    │   │   └── SocketContext.js
    │   ├── hooks/
    │   │   └── useDocument.js
    │   ├── App.js
    │   └── index.js
    └── package.json
```

---

## ✅ Prerequisites — Install These First

### 1. Node.js (v18 or higher)
Download from: https://nodejs.org/en/download
After installing, verify:
```
node --version    # Should show v18.x.x or higher
npm --version     # Should show 9.x.x or higher
```

### 2. MongoDB Community Server
Download from: https://www.mongodb.com/try/download/community
- Windows: Run the installer, choose "Complete" setup
- After install, MongoDB runs as a Windows Service automatically

Verify MongoDB is running:
```
# Windows: Check Services app for "MongoDB"
# Or run:
mongod --version
```

---

## 🚀 Setup & Run — Step by Step

### STEP 1: Open TWO terminal windows (you need both running simultaneously)

---

### TERMINAL 1 — Setup & Start the Backend (Server)

```bash
# 1. Navigate into the server folder
cd collab-editor/server

# 2. Install all server dependencies
npm install

# This installs:
#   express      — web server framework
#   socket.io    — real-time WebSocket communication
#   mongoose     — MongoDB database connector
#   cors         — allow frontend to talk to backend
#   dotenv       — load .env config file
#   uuid         — generate unique document IDs
#   nodemon      — auto-restart server on file changes (dev only)

# 3. Start the server
npm run dev

# Expected output:
# ✅ MongoDB connected
# 🚀 Server running at http://localhost:5000
```

---

### TERMINAL 2 — Setup & Start the Frontend (Client)

```bash
# 1. Navigate into the client folder
cd collab-editor/client

# 2. Install all client dependencies
npm install

# This installs:
#   react              — UI library
#   react-dom          — renders React to browser
#   react-scripts      — create-react-app build tools
#   socket.io-client   — WebSocket client to connect to server
#   axios              — HTTP requests (create/list documents)
#   uuid               — generate unique IDs
#   react-router-dom   — navigation between pages

# 3. Start the React app
npm start

# Expected output:
# Compiled successfully!
# Local: http://localhost:3000
# Browser opens automatically
```

---

## 🌐 How to Use

1. Open **http://localhost:3000** in your browser
2. Click **"+ New Document"** to create a document
3. You'll be taken to the editor page
4. **To collaborate:** Copy the URL from your browser and open it in another browser tab or window
5. Both windows will see each other's edits in real time!

---

## 🔧 Troubleshooting

### "Cannot connect to MongoDB"
- Make sure MongoDB service is running
- Windows: Open Services → Find "MongoDB Server" → Start it
- Or run `mongod` in a terminal

### "Port 5000 already in use"
- Change PORT in `server/.env` to 5001 or another number

### "npm not found"
- Reinstall Node.js from nodejs.org

### Frontend shows blank page
- Make sure the server (Terminal 1) is running BEFORE starting the client
- Check browser console (F12) for errors

---

## 🎯 Features

- ✅ Real-time collaborative editing with Socket.IO
- ✅ Multiple users shown with colored avatars
- ✅ Auto-save every 2 seconds to MongoDB
- ✅ Document list with create/delete
- ✅ Editable document titles (synced in real-time)
- ✅ Word and character count
- ✅ Copy link to share document
- ✅ Save status indicator

---

## 📦 Tech Stack

| Layer    | Technology            |
|----------|-----------------------|
| Frontend | React.js              |
| Backend  | Node.js + Express     |
| Realtime | Socket.IO             |
| Database | MongoDB + Mongoose    |
| Routing  | React Router DOM      |
| HTTP     | Axios                 |
