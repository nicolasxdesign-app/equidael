// The two button motions that follow the pointer (src/design.ts, global.css): radial starts its round fill where
// the pointer enters (--x, --y), magnetic leans the button towards the pointer (--mx, --my). Every other motion is
// CSS only, and this does nothing for it. One set of listeners on the document, so buttons added later work too.
// Without it, radial grows from the centre and magnetic stands still: nothing breaks.

const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

/** The motion that applies to this button: the closest data-btn above it (<html>, or a row of the proof sheet). */
const motionOf = (button: Element) => button.parentElement?.closest('[data-btn]')?.getAttribute('data-btn');
const buttonAt = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>('.btn-motion') : null);

document.addEventListener('pointerover', (event) => {
  const button = buttonAt(event.target);
  if (!button || button.contains(event.relatedTarget as Node | null) || motionOf(button) !== 'radial') return;
  const box = button.getBoundingClientRect();
  button.style.setProperty('--x', `${((event.clientX - box.left) / box.width) * 100}%`);
  button.style.setProperty('--y', `${((event.clientY - box.top) / box.height) * 100}%`);
});

// magnetic: the button glides towards a target instead of jumping to it. Each frame it covers 18% of what is left,
// so it follows the pointer smoothly and springs back softly when the pointer leaves (target 0). One loop for all.
const magnets = new Map<HTMLElement, { x: number; y: number; tx: number; ty: number }>();
let frame = 0;

function glide() {
  frame = 0;
  for (const [button, m] of magnets) {
    m.x += (m.tx - m.x) * 0.18;
    m.y += (m.ty - m.y) * 0.18;
    const done = Math.abs(m.tx - m.x) < 0.05 && Math.abs(m.ty - m.y) < 0.05;
    if (done && m.tx === 0 && m.ty === 0) {
      button.style.removeProperty('--mx');
      button.style.removeProperty('--my');
      magnets.delete(button);
      continue;
    }
    button.style.setProperty('--mx', `${m.x.toFixed(2)}px`);
    button.style.setProperty('--my', `${m.y.toFixed(2)}px`);
  }
  if (magnets.size) frame = requestAnimationFrame(glide);
}

function aim(button: HTMLElement, tx: number, ty: number) {
  const m = magnets.get(button) ?? { x: 0, y: 0, tx: 0, ty: 0 };
  m.tx = tx;
  m.ty = ty;
  magnets.set(button, m);
  if (!frame) frame = requestAnimationFrame(glide);
}

document.addEventListener('pointermove', (event) => {
  const button = buttonAt(event.target);
  if (!button || !finePointer.matches || reducedMotion.matches || motionOf(button) !== 'magnetic') return;
  const box = button.getBoundingClientRect();
  // Towards the pointer: at most 8 px sideways and 5 px up or down, measured from the button's resting place.
  const m = magnets.get(button);
  const centreX = box.left + box.width / 2 - (m?.x ?? 0);
  const centreY = box.top + box.height / 2 - (m?.y ?? 0);
  const dx = Math.max(-1, Math.min(1, (event.clientX - centreX) / (box.width / 2)));
  const dy = Math.max(-1, Math.min(1, (event.clientY - centreY) / (box.height / 2)));
  aim(button, dx * 8, dy * 5);
});

document.addEventListener('pointerout', (event) => {
  const button = buttonAt(event.target);
  if (!button || button.contains(event.relatedTarget as Node | null) || !magnets.has(button)) return;
  aim(button, 0, 0);
});
