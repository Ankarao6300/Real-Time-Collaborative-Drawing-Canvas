import { DrawingState } from "./drawing-state.js";
import crypto from "crypto";

export function createRoom(io) {
  const state = new DrawingState();
  const users = new Map();

  function broadcastSync() {
    io.emit("sync", state.getStrokes());
  }

  return {
    addUser(socket) {
      const userId = crypto.randomUUID();
      users.set(socket.id, userId);

      socket.emit("init", {
        userId,
        strokes: state.getStrokes()
      });
    },

    startStroke(socket, config) {
      state.beginStroke(users.get(socket.id), config);
      socket.broadcast.emit("draw:start", config);
    },

    extendStroke(socket, point) {
      state.addPoint(point);
      socket.broadcast.emit("draw:move", point);
    },

    endStroke() {
      state.commitStroke();
    },

    undo() {
      state.undo();
      broadcastSync();
    },

    redo() {
      state.redo();
      broadcastSync();
    },

    removeUser(socket) {
      users.delete(socket.id);
    }
  };
}
