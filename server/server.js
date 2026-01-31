import express from "express";
import http from "http";
import { Server } from "socket.io";
import { createRoom } from "./rooms.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve frontend
app.use(express.static("client"));

// Create one collaborative room
const room = createRoom(io);

io.on("connection", socket => {
  room.addUser(socket);

  socket.on("draw:start", data => room.startStroke(socket, data));
  socket.on("draw:move", point => room.extendStroke(socket, point));
  socket.on("draw:end", () => room.endStroke());
  socket.on("undo", () => room.undo());
  socket.on("redo", () => room.redo());

  socket.on("disconnect", () => room.removeUser(socket));
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});

