import express from "express";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { Server } from "socket.io";
import { createRoom } from "./rooms.js";

/* --------------------------------------------------
   Setup __dirname (required for ES modules)
-------------------------------------------------- */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* --------------------------------------------------
   App & Server
-------------------------------------------------- */
const app = express();
const server = http.createServer(app);

/* --------------------------------------------------
   Socket.IO with CORS (IMPORTANT for Render)
-------------------------------------------------- */
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

/* --------------------------------------------------
   Serve Client (Frontend)
-------------------------------------------------- */
const clientPath = path.join(__dirname, "../client");
app.use(express.static(clientPath));

app.get("/", (req, res) => {
  res.sendFile(path.join(clientPath, "index.html"));
});

/* --------------------------------------------------
   Collaborative Room Logic
-------------------------------------------------- */
const room = createRoom(io);

io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);

  room.addUser(socket);

  socket.on("draw:start", (data) => room.startStroke(socket, data));
  socket.on("draw:move", (point) => room.extendStroke(socket, point));
  socket.on("draw:end", () => room.endStroke());
  socket.on("undo", () => room.undo());
  socket.on("redo", () => room.redo());

  socket.on("disconnect", () => {
    console.log("🔴 User disconnected:", socket.id);
    room.removeUser(socket);
  });
});

/* --------------------------------------------------
   Start Server (Render Compatible)
-------------------------------------------------- */
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
