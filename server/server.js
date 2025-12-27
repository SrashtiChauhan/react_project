const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");
require("dotenv").config();

const User = require("./models/User");
const Group = require("./models/Group");

const authRoutes = require("./routes/authRoutes");
const groupRoutes = require("./routes/groupRoutes");
const resourceRoutes = require("./routes/resourceRoutes");

const app = express();

/* ===================== MIDDLEWARE ===================== */
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());

/* 🔥 SERVE UPLOADS (THIS FIXES YOUR ERROR) */
app.use("/uploads", express.static("uploads"));

/* ===================== ROUTES ===================== */
app.use("/api/auth", authRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/resources", resourceRoutes);

/* ===================== DB ===================== */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => {
    console.error("MongoDB error:", err);
    process.exit(1);
  });

/* ===================== SERVER ===================== */
const server = http.createServer(app);

/* ===================== SOCKET.IO ===================== */
const io = new Server(server, {
  cors: { origin: "http://localhost:5173" },
});

/* ===================== SOCKET AUTH ===================== */
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Auth token missing"));

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("_id name email");
    if (!user) return next(new Error("User not found"));

    socket.user = user;
    next();
  } catch (err) {
    next(new Error("Auth failed"));
  }
});

/* ===================== SOCKET EVENTS ===================== */
io.on("connection", (socket) => {
  socket.on("join-group", (groupId) => socket.join(groupId));

  socket.on("send-message", async ({ groupId, text }) => {
    if (!text?.trim()) return;

    await Group.updateOne(
      { _id: groupId },
      { $push: { chat: { sender: socket.user._id, text } } }
    );

    const group = await Group.findById(groupId);
    const msg = group.chat[group.chat.length - 1];
    await msg.populate("sender", "name email");

    io.to(groupId).emit("new-message", msg);
  });

  socket.on("delete-message", async ({ groupId, messageId }) => {
    const group = await Group.findById(groupId).select("admins");
    if (!group) return;

    const isAdmin = group.admins.some(
      (id) => id.toString() === socket.user._id.toString()
    );
    if (!isAdmin) return;

    await Group.updateOne(
      { _id: groupId },
      { $pull: { chat: { _id: messageId } } }
    );

    io.to(groupId).emit("message-deleted", messageId);
  });
});

/* ===================== START ===================== */
server.listen(5000, () => {
  console.log("🚀 Server + Socket.IO running on port 5000");
});
