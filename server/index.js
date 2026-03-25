const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
require("dotenv").config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }));
app.use(express.json());

// ─── MongoDB Document Schema ───────────────────────────────────────────────
mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/collabeditor")
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB error:", err));

const documentSchema = new mongoose.Schema({
  _id: { type: String, default: uuidv4 },
  title: { type: String, default: "Untitled Document" },
  content: { type: String, default: "" },
  updatedAt: { type: Date, default: Date.now },
});

const Document = mongoose.model("Document", documentSchema);

// ─── REST API Routes ───────────────────────────────────────────────────────

// Get all documents
app.get("/api/documents", async (req, res) => {
  try {
    const docs = await Document.find().sort({ updatedAt: -1 });
    res.json(docs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single document
app.get("/api/documents/:id", async (req, res) => {
  try {
    let doc = await Document.findById(req.params.id);
    if (!doc) {
      doc = await Document.create({ _id: req.params.id });
    }
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new document
app.post("/api/documents", async (req, res) => {
  try {
    const doc = await Document.create({
      _id: uuidv4(),
      title: req.body.title || "Untitled Document",
      content: "",
    });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete document
app.delete("/api/documents/:id", async (req, res) => {
  try {
    await Document.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── In-memory active users tracker ──────────────────────────────────────
const activeUsers = {}; // { docId: [ { socketId, name, color } ] }

const COLORS = [
  "#e74c3c","#3498db","#2ecc71","#f39c12",
  "#9b59b6","#1abc9c","#e67e22","#e91e63",
];

// ─── Socket.IO Real-Time Logic ─────────────────────────────────────────────
io.on("connection", (socket) => {
  console.log(`🔌 User connected: ${socket.id}`);

  // Join document room
  socket.on("join-document", async ({ docId, userName }) => {
    socket.join(docId);
    socket.docId = docId;
    socket.userName = userName;

    // Assign color
    const colorIndex = Object.values(activeUsers).flat().length % COLORS.length;
    const userColor = COLORS[colorIndex];
    socket.userColor = userColor;

    // Track active user
    if (!activeUsers[docId]) activeUsers[docId] = [];
    activeUsers[docId].push({ socketId: socket.id, name: userName, color: userColor });

    // Send current document content
    try {
      let doc = await Document.findById(docId);
      if (!doc) doc = await Document.create({ _id: docId });
      socket.emit("load-document", { content: doc.content, title: doc.title });
    } catch (err) {
      console.error(err);
    }

    // Notify room of updated active users
    io.to(docId).emit("active-users", activeUsers[docId]);
    console.log(`📄 ${userName} joined doc: ${docId}`);
  });

  // Receive content changes and broadcast to others
  socket.on("send-changes", ({ delta, docId }) => {
    socket.to(docId).emit("receive-changes", delta);
  });

  // Save document to DB
  socket.on("save-document", async ({ docId, content, title }) => {
    try {
      await Document.findByIdAndUpdate(
        docId,
        { content, title, updatedAt: Date.now() },
        { upsert: true, new: true }
      );
      socket.emit("document-saved");
    } catch (err) {
      console.error("Save error:", err);
    }
  });

  // Cursor position broadcast
  socket.on("cursor-move", ({ docId, position, name, color }) => {
    socket.to(docId).emit("cursor-update", {
      socketId: socket.id,
      position,
      name,
      color,
    });
  });

  // Disconnect handler
  socket.on("disconnect", () => {
    const docId = socket.docId;
    if (docId && activeUsers[docId]) {
      activeUsers[docId] = activeUsers[docId].filter(
        (u) => u.socketId !== socket.id
      );
      io.to(docId).emit("active-users", activeUsers[docId]);
    }
    console.log(`🔴 User disconnected: ${socket.id}`);
  });
});

// ─── Start Server ──────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
