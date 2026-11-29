// controls.js — Keyboard + mouse (design-rules.md §1).
// Running is automatic to the right (no run button); SPACE jump; DOWN Hide
// (hide in the hiding spot); SHIFT dash. ENTER / button click = start /
// play again. One button = one action. Jump is impossible while hiding.
export function attachControls(canvas, handlers) {
  const onKey = (e) => {
    if (e.repeat) return;
    if (e.code === 'Space' || e.code === 'ArrowUp') {
      e.preventDefault();
      handlers.jump();
    } else if (e.code === 'ArrowDown') {
      e.preventDefault();
      handlers.hide();
    } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      e.preventDefault();
      handlers.dash();
    } else if (e.code === 'Enter') {
      handlers.confirm();
    }
  };
  window.addEventListener('keydown', onKey);

  const onClick = (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    handlers.click(x, y);
  };
  canvas.addEventListener('click', onClick);

  return () => {
    window.removeEventListener('keydown', onKey);
    canvas.removeEventListener('click', onClick);
  };
}
