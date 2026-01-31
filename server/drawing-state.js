import crypto from "crypto";

export class DrawingState {
  constructor() {
    this.strokes = [];
    this.undoStack = [];
    this.currentStroke = null;
  }

  beginStroke(userId, config) {
    this.currentStroke = {
      id: crypto.randomUUID(),
      userId,
      color: config.color,
      width: config.width,
      points: []
    };
  }

  addPoint(point) {
    if (this.currentStroke) {
      this.currentStroke.points.push(point);
    }
  }

  commitStroke() {
    if (this.currentStroke) {
      this.strokes.push(this.currentStroke);
      this.currentStroke = null;
      this.undoStack = [];
    }
  }

  undo() {
    if (this.strokes.length > 0) {
      this.undoStack.push(this.strokes.pop());
    }
  }

  redo() {
    if (this.undoStack.length > 0) {
      this.strokes.push(this.undoStack.pop());
    }
  }

  getStrokes() {
    return this.strokes;
  }
}
