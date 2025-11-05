export class HistoryManager {
  constructor() {
    this.undoStack = [];
    this.redoStack = [];
    this.maxSize = 50;
  }

  pushState(state) {
    this.undoStack.push(JSON.parse(JSON.stringify(state)));
    
    // Limit stack size
    if (this.undoStack.length > this.maxSize) {
      this.undoStack.shift();
    }
    
    // Clear redo stack when new action is performed
    this.redoStack = [];
  }

  undo() {
    if (this.undoStack.length < 2) return null;
    
    const currentState = this.undoStack.pop();
    this.redoStack.push(currentState);
    
    return this.undoStack[this.undoStack.length - 1];
  }

  redo() {
    if (this.redoStack.length === 0) return null;
    
    const state = this.redoStack.pop();
    this.undoStack.push(state);
    
    return state;
  }

  canUndo() {
    return this.undoStack.length > 1;
  }

  canRedo() {
    return this.redoStack.length > 0;
  }

  getCurrentState() {
    return this.undoStack.length > 0 
      ? this.undoStack[this.undoStack.length - 1] 
      : null;
  }
}