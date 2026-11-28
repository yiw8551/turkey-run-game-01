// Keyboard, mouse and touch input. The game polls `pressed` edges once a
// frame (jump buffers briefly so a press just before landing still counts)
// and reads `ducking` as a held state.

const JUMP_CODES = ['Space', 'ArrowUp', 'KeyW'];
const DUCK_CODES = ['ArrowDown', 'KeyS'];

export function createInput(canvas, handlers) {
  const state = {
    jumpQueuedAt: -Infinity,
    ducking: false,
    now: () => performance.now() / 1000,
  };

  const queueJump = () => {
    state.jumpQueuedAt = state.now();
    handlers.onAnyGesture();
  };

  window.addEventListener('keydown', (event) => {
    if (JUMP_CODES.includes(event.code)) {
      if (!event.repeat) queueJump();
      event.preventDefault();
    } else if (DUCK_CODES.includes(event.code)) {
      state.ducking = true;
      event.preventDefault();
    } else if (event.code === 'Enter') {
      handlers.onConfirm();
      handlers.onAnyGesture();
    } else if (event.code === 'KeyP') {
      handlers.onPause();
    } else if (event.code === 'KeyM') {
      handlers.onMute();
    }
  });

  window.addEventListener('keyup', (event) => {
    if (DUCK_CODES.includes(event.code)) state.ducking = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    handlers.onAnyGesture();
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1280;
    const y = ((event.clientY - rect.top) / rect.height) * 720;
    if (handlers.onTap(x, y)) return; // a button took the tap
    queueJump();
  });

  let touchStartY = null;
  canvas.addEventListener('touchstart', (event) => {
    touchStartY = event.touches[0].clientY;
  }, { passive: true });
  canvas.addEventListener('touchmove', (event) => {
    if (touchStartY !== null && event.touches[0].clientY - touchStartY > 36) {
      state.ducking = true;
    }
  }, { passive: true });
  canvas.addEventListener('touchend', () => {
    state.ducking = false;
    touchStartY = null;
  });

  return {
    // True once per buffered jump press, within the buffer window.
    takeJump() {
      if (state.now() - state.jumpQueuedAt < 0.12) {
        state.jumpQueuedAt = -Infinity;
        return true;
      }
      return false;
    },
    get ducking() {
      return state.ducking;
    },
  };
}
