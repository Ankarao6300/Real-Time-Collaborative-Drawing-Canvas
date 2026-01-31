export function connectSocket(handlers) {
  const socket = io();

  socket.on("init", handlers.init);
  socket.on("draw:start", handlers.start);
  socket.on("draw:move", handlers.move);
  socket.on("sync", handlers.sync);

  return socket;
}
