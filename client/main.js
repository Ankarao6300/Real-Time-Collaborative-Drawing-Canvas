import { CanvasManager } from "./canvas.js";
import { connectSocket } from "./websocket.js";

/* Canvas setup */
const canvas = document.getElementById("canvas");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener("resize", () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});

const manager = new CanvasManager(canvas);

/* Toolbar controls */
const colorPicker = document.getElementById("colorPicker");
let currentColor = colorPicker.value;

colorPicker.addEventListener("input", e => {
  currentColor = e.target.value;
});

/* Application state */
let strokes = [];
let drawing = false;
let currentStroke = null;

/* WebSocket connection */
const socket = connectSocket({
  init(data) {
    strokes = data.strokes;
    manager.redraw(strokes);
  },

  start(config) {
    // Another user started drawing
    strokes.push({ ...config, points: [] });
  },

  move(point) {
    if (strokes.length === 0) return;
    strokes[strokes.length - 1].points.push(point);
    manager.redraw(strokes);
  },

  sync(serverStrokes) {
    strokes = serverStrokes;
    manager.redraw(strokes);
  }
});

/* Pointer events */
canvas.addEventListener("pointerdown", e => {
  drawing = true;

  currentStroke = {
    color: currentColor,
    width: 3,
    points: [{ x: e.clientX, y: e.clientY }]
  };

  // Optimistic local render
  strokes.push(currentStroke);
  manager.redraw(strokes);

  socket.emit("draw:start", {
    color: currentStroke.color,
    width: currentStroke.width
  });
});

canvas.addEventListener("pointermove", e => {
  if (!drawing || !currentStroke) return;

  const point = { x: e.clientX, y: e.clientY };
  currentStroke.points.push(point);
  manager.redraw(strokes);

  socket.emit("draw:move", point);
});

canvas.addEventListener("pointerup", () => {
  drawing = false;
  currentStroke = null;
  socket.emit("draw:end");
});

canvas.addEventListener("pointerleave", () => {
  drawing = false;
  currentStroke = null;
});

/* Undo / Redo */
document.getElementById("undo").onclick = () => socket.emit("undo");
document.getElementById("redo").onclick = () => socket.emit("redo");
