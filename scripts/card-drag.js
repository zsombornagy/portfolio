function setupCardDragging(grid) {
  const positions = new Map([...grid.querySelectorAll('.card')].map(card => [card, { x: 0, y: 0, angle: 0 }]));
  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  let gesture = null;
  let suppressClick = null;
  let layer = 0;

  let frame = 0;
  function place(element, x, y, angle = positions.get(element)?.angle ?? 0) {
    const position = positions.get(element);
    if (position?.x === x && position.y === y && position.angle === angle) return;
    positions.set(element, { x, y, angle });
    element.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle}deg)`;
  }

  function slotFor(element, boardWidth, boardHeight) {
    const card = element.closest('.card');
    const left = card.offsetLeft + (element === card ? 0 : element.offsetLeft);
    const top = card.offsetTop + (element === card ? 0 : element.offsetTop);
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    const overhang = Math.min(48, width * .15);
    return { element, card, ...positions.get(element), left, top, width, height,
      minX: -left - overhang, maxX: boardWidth - left - width + overhang,
      minY: -top, maxY: boardHeight - top - height };
  }

  function layout(elements = positions.keys()) {
    const width = grid.clientWidth;
    const height = grid.clientHeight;
    return Array.from(elements, element => slotFor(element, width, height));
  }

  function start(target, x, y, id) {
    suppressClick = null;
    const card = target.closest('.card');
    if (!card || gesture) return;
    const piece = target.closest('.card-piece') || card.querySelector('.card-photo');
    const element = card.hasAttribute('data-torn') ? piece : card;
    gesture = { card, piece, element, x, y, id, started: performance.now(), slots: null };
  }

  function pickUp(element) {
    const slot = gesture.slots.find(slot => slot.element === element);
    // Keep the grabbed point under the pointer as the surface turns about its center.
    gesture.gripX = gesture.lastX - gesture.boardX - slot.left - slot.x - slot.width / 2;
    gesture.gripY = gesture.lastY - gesture.boardY - slot.top - slot.y - slot.height / 2;
    gesture.x = gesture.lastX;
    gesture.y = gesture.lastY;
    gesture.element = element;
    gesture.slot = slot;
    element.style.setProperty('--card-layer', ++layer);
    element.classList.add('dragging');
  }

  function tear() {
    const { card, piece, slot, halves } = gesture;
    const last = positions.get(card);
    positions.delete(card);
    card.dataset.torn = '';
    card.classList.remove('dragging');
    card.style.removeProperty('transform');
    card.style.removeProperty('--card-layer');
    gesture.slots = gesture.slots.filter(other => other !== slot);
    // Transfer the intact card's pose to both halves before moving just the held one.
    const radians = last.angle * Math.PI / 180;
    for (const half of halves) {
      const cx = half.left + half.width / 2 - (slot.left + slot.width / 2);
      const cy = half.top + half.height / 2 - (slot.top + slot.height / 2);
      half.x = last.x + cx * (Math.cos(radians) - 1) - cy * Math.sin(radians);
      half.y = last.y + cx * Math.sin(radians) + cy * (Math.cos(radians) - 1);
      half.angle = last.angle;
      place(half.element, half.x, half.y, last.angle);
      half.element.style.setProperty('--card-layer', layer);
      gesture.slots.push(half);
    }
    pickUp(piece);
  }

  function move(x, y) {
    if (!gesture) return;
    if (!gesture.slots) {
      if (Math.hypot(x - gesture.x, y - gesture.y) < 6) return;
      const board = grid.getBoundingClientRect();
      gesture.boardX = board.left + window.scrollX;
      gesture.boardY = board.top + window.scrollY;
      gesture.lastX = gesture.x;
      gesture.lastY = gesture.y;
      gesture.slots = layout();
      if (gesture.element === gesture.card && Math.random() < .2) {
        gesture.halves = layout(gesture.card.querySelectorAll('.card-piece'));
      }
      if (gesture.id !== 'touch') grid.setPointerCapture(gesture.id);
      pickUp(gesture.element);
      grid.classList.add('is-dragging');
    }
    gesture.nextX = x;
    gesture.nextY = y;
    if (!frame) frame = requestAnimationFrame(update);
  }

  function update() {
    frame = 0;
    const { nextX: x, nextY: y } = gesture;
    if (x === gesture.lastX && y === gesture.lastY) return;
    if (gesture.halves && Math.hypot(x - gesture.x, y - gesture.y) >= Math.min(110, gesture.slot.width * .3)) {
      tear();
      gesture.halves = null;
    }
    const { slot, gripX, gripY } = gesture;
    const dx = x - gesture.x;
    const dy = y - gesture.y;
    const torque = 2 * (dy * gripX / slot.width - dx * gripY / slot.height);
    const angle = clamp(slot.angle + torque * .08, -7, 7);
    const turn = (angle - slot.angle) * Math.PI / 180;
    const tx = clamp(slot.x + dx + gripX * (1 - Math.cos(turn)) + gripY * Math.sin(turn), slot.minX, slot.maxX);
    const ty = clamp(slot.y + dy - gripX * Math.sin(turn) + gripY * (1 - Math.cos(turn)), slot.minY, slot.maxY);
    const last = positions.get(slot.element);
    const stepX = tx - last.x, stepY = ty - last.y;
    place(slot.element, tx, ty, angle);
    gesture.lastX = x;
    gesture.lastY = y;

    // Push only on contact and in the direction of travel. Leaving a neighbor never pulls it back.
    for (const other of gesture.slots) {
      if (other.card === slot.card) continue;
      const parked = positions.get(other.element);
      const cx = other.left + parked.x + other.width / 2 - (slot.left + tx + slot.width / 2);
      const cy = other.top + parked.y + other.height / 2 - (slot.top + ty + slot.height / 2);
      const overlapX = (slot.width + other.width) / 2 - Math.abs(cx);
      const overlapY = (slot.height + other.height) / 2 - Math.abs(cy);
      if (overlapX <= 0 || overlapY <= 0) continue;
      if (overlapX < overlapY && stepX * cx > 0) {
        const push = Math.sign(stepX) * Math.min(overlapX, Math.abs(stepX)) * .45;
        const nx = clamp(parked.x + push, Math.max(other.minX, other.x - 24), Math.min(other.maxX, other.x + 24));
        place(other.element, nx, parked.y);
      } else if (overlapY <= overlapX && stepY * cy > 0) {
        const push = Math.sign(stepY) * Math.min(overlapY, Math.abs(stepY)) * .45;
        const ny = clamp(parked.y + push, Math.max(other.minY, other.y - 24), Math.min(other.maxY, other.y + 24));
        place(other.element, parked.x, ny);
      }
    }
  }

  function finish(cancelled) {
    if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      if (!cancelled) update();
    }
    if (gesture?.slots) {
      gesture.element.classList.remove('dragging');
      grid.classList.remove('is-dragging');
      suppressClick = gesture.card;
    }
    gesture = null;
  }

  grid.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' || !event.isPrimary || event.button !== 0) return;
    start(event.target, event.pageX, event.pageY, event.pointerId);
    if (gesture?.id === event.pointerId) gesture.element.setPointerCapture(event.pointerId);
  });
  grid.addEventListener('pointermove', event => {
    if (gesture?.id === event.pointerId) move(event.pageX, event.pageY);
  });
  grid.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    if (gesture.slots) move(event.pageX, event.pageY);
    finish(false);
  });
  grid.addEventListener('lostpointercapture', event => {
    if (gesture?.id === event.pointerId && !grid.hasPointerCapture(event.pointerId)) finish(true);
  });

  // A quick vertical swipe scrolls. Hold briefly or start sideways to pick up a card.
  grid.addEventListener('touchstart', event => {
    if (event.touches.length !== 1) return finish(true);
    const touch = event.touches[0];
    start(event.target, touch.pageX, touch.pageY, 'touch');
  }, { passive: true });
  grid.addEventListener('touchmove', event => {
    if (gesture?.id !== 'touch') return;
    if (!event.cancelable || event.touches.length !== 1) return finish(true);
    const touch = event.touches[0];
    const dx = touch.pageX - gesture.x;
    const dy = touch.pageY - gesture.y;
    if (!gesture.slots && Math.abs(dy) > Math.abs(dx) && performance.now() - gesture.started < 220) {
      if (Math.abs(dy) >= 6) finish(false);
      return;
    }
    move(touch.pageX, touch.pageY);
    if (gesture.slots) event.preventDefault();
  }, { passive: false });
  grid.addEventListener('touchend', event => {
    if (gesture?.id !== 'touch') return;
    if (gesture.slots) move(event.changedTouches[0].pageX, event.changedTouches[0].pageY);
    finish(false);
  });
  grid.addEventListener('touchcancel', () => finish(true));
  window.addEventListener('blur', () => finish(true));

  grid.addEventListener('click', event => {
    if (event.detail && suppressClick && suppressClick === event.target.closest('.card')) {
      event.stopPropagation();
      event.preventDefault();
      suppressClick = null;
    }
  }, true);

  new ResizeObserver(() => {
    finish(true);
    for (const slot of layout()) {
      place(slot.element, clamp(slot.x, slot.minX, slot.maxX), clamp(slot.y, slot.minY, slot.maxY));
    }
  }).observe(grid);
}
