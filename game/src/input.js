// Keyboard + mouse input. The world reads this every frame, so a control
// answers in the same frame the key or mouse moves — no input lag by design.

export class Input {
  constructor() {
    this.keys = new Set();
    this.pressed = new Set(); // keys hit since the last frame was consumed
    this.mouseY = null; // canvas-space target height, null until the mouse moves
    this.mouseDown = false;
    this.clicked = false; // a click since the last frame
  }

  attach(canvas) {
    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
        event.preventDefault();
      }
      if (!event.repeat) this.pressed.add(event.code);
      this.keys.add(event.code);
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.code);
    });
    canvas.addEventListener('mousemove', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    });
    canvas.addEventListener('mousedown', (event) => {
      event.preventDefault();
      this.mouseDown = true;
      this.clicked = true;
      const rect = canvas.getBoundingClientRect();
      this.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    });
    window.addEventListener('mouseup', () => {
      this.mouseDown = false;
    });
    canvas.addEventListener('touchstart', (event) => {
      event.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const touch = event.touches[0];
      this.mouseY = ((touch.clientY - rect.top) / rect.height) * canvas.height;
      this.clicked = true;
    }, { passive: false });
    canvas.addEventListener('touchmove', (event) => {
      event.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const touch = event.touches[0];
      this.mouseY = ((touch.clientY - rect.top) / rect.height) * canvas.height;
    }, { passive: false });
  }

  down(code) {
    return this.keys.has(code);
  }

  // True once per physical press; the world consumes these each frame.
  wasPressed(code) {
    return this.pressed.has(code);
  }

  endFrame() {
    this.pressed.clear();
    this.clicked = false;
  }
}
