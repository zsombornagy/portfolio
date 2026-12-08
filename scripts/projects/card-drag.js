function setupCardDragging(board) {
  const page = board.closest('main');
  const positions = new Map([...board.querySelectorAll('.card')].map(card => [card, { x: 0, y: 0, angle: 0 }]));
  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  let gesture = null;
  let cardToSuppressClick = null;
  let layer = 0;

  const reset = document.querySelector('.reset-cards');
  let lastMovedCard;
  reset.addEventListener('click', () => {
    finish(true);
    positions.clear();
    for (const card of board.querySelectorAll('.card')) {
      card.removeAttribute('data-torn');
      for (const element of [card, ...card.querySelectorAll('.card-piece')]) {
        element.style.removeProperty('transform');
        element.style.removeProperty('--card-layer');
      }
      positions.set(card, { x: 0, y: 0, angle: 0 });
    }
    layer = 0;
    cardToSuppressClick = null;
    reset.hidden = true;
    lastMovedCard?.focus({ preventScroll: true });
  });

  let frame = 0;
  function place(element, x, y, angle = positions.get(element)?.angle ?? 0) {
    const position = positions.get(element);
    if (position?.x === x && position.y === y && position.angle === angle) return;
    positions.set(element, { x, y, angle });
    element.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle}deg)`;
  }

  function slotFor(element, bounds) {
    const card = element.closest('.card');
    const left = bounds.boardX + card.offsetLeft + (element === card ? 0 : element.offsetLeft);
    const top = bounds.boardY + card.offsetTop + (element === card ? 0 : element.offsetTop);
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    // Let paper hang over the side while keeping its center within reach.
    return { element, card, ...positions.get(element), left, top, width, height,
      minX: bounds.left - left - width / 2, maxX: bounds.right - left - width / 2,
      minY: bounds.top - top, maxY: bounds.bottom - top - height };
  }

  function pageBounds() {
    const origin = board.getBoundingClientRect();
    const paper = page.getBoundingClientRect();
    const { scrollX, scrollY } = window;
    return {
      boardX: origin.left + scrollX, boardY: origin.top + scrollY,
      left: paper.left + scrollX, right: paper.right + scrollX,
      top: paper.top + scrollY, bottom: paper.bottom + scrollY,
    };
  }

  function start(target, anchorPageX, anchorPageY, id) {
    cardToSuppressClick = null;
    const card = target.closest('.card');
    if (!card || gesture) return;
    const piece = target.closest('.card-piece') || card.querySelector('.card-photo');
    const element = card.hasAttribute('data-torn') ? piece : card;
    gesture = { card, piece, element, anchorPageX, anchorPageY, id, started: performance.now(), slots: null };
  }

  function pickUp(element) {
    const slot = gesture.slots.find(slot => slot.element === element);
    // Keep the grabbed point under the pointer as the surface turns about its center.
    gesture.gripX = gesture.lastPageX - slot.left - slot.x - slot.width / 2;
    gesture.gripY = gesture.lastPageY - slot.top - slot.y - slot.height / 2;
    gesture.anchorPageX = gesture.lastPageX;
    gesture.anchorPageY = gesture.lastPageY;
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

  function move(clientX, clientY) {
    if (!gesture) return;
    if (!gesture.slots) {
      const dx = clientX + window.scrollX - gesture.anchorPageX;
      const dy = clientY + window.scrollY - gesture.anchorPageY;
      if (Math.hypot(dx, dy) < 6) return;
      const bounds = pageBounds();
      gesture.lastPageX = gesture.anchorPageX;
      gesture.lastPageY = gesture.anchorPageY;
      gesture.slots = Array.from(positions.keys(), element => slotFor(element, bounds));
      if (gesture.element === gesture.card && Math.random() < .2) {
        gesture.halves = Array.from(gesture.card.querySelectorAll('.card-piece'), piece => slotFor(piece, bounds));
      }
      pickUp(gesture.element);
      board.classList.add('is-dragging');
      lastMovedCard = gesture.card;
      reset.hidden = false;
    }
    gesture.clientX = clientX;
    gesture.clientY = clientY;
    if (!frame) frame = requestAnimationFrame(update);
  }

  // Keep the grab point under a stationary finger while it scrolls to another section.
  function scrollAtEdge(now) {
    const edge = 56;
    const y = gesture.clientY;
    const depth = y < edge ? y - edge : Math.max(0, y - (window.innerHeight - edge));
    const elapsed = Math.min(32, now - (gesture.frameTime ?? now - 16));
    gesture.frameTime = now;
    if (!depth) return;
    const before = window.scrollY;
    const speed = clamp(depth / edge, -1, 1);
    window.scrollBy({ top: Math.sign(speed) * Math.ceil(Math.abs(speed) * elapsed * .8), behavior: 'instant' });
    if (window.scrollY !== before) frame = requestAnimationFrame(update);
  }

  function update(now) {
    frame = 0;
    if (now !== undefined) scrollAtEdge(now);
    const x = gesture.clientX + window.scrollX;
    const y = gesture.clientY + window.scrollY;
    if (x === gesture.lastPageX && y === gesture.lastPageY) return;
    if (gesture.halves && Math.hypot(x - gesture.anchorPageX, y - gesture.anchorPageY) >= Math.min(110, gesture.slot.width * .3)) {
      tear();
      gesture.halves = null;
    }
    const { slot, gripX, gripY } = gesture;
    const dx = x - gesture.anchorPageX;
    const dy = y - gesture.anchorPageY;
    const torque = 2 * (dy * gripX / slot.width - dx * gripY / slot.height);
    const angle = clamp(slot.angle + torque * .08, -7, 7);
    const turn = (angle - slot.angle) * Math.PI / 180;
    const tx = clamp(slot.x + dx + gripX * (1 - Math.cos(turn)) + gripY * Math.sin(turn), slot.minX, slot.maxX);
    const ty = clamp(slot.y + dy - gripX * Math.sin(turn) + gripY * (1 - Math.cos(turn)), slot.minY, slot.maxY);
    const last = positions.get(slot.element);
    const stepX = tx - last.x, stepY = ty - last.y;
    place(slot.element, tx, ty, angle);
    gesture.lastPageX = x;
    gesture.lastPageY = y;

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
      board.classList.remove('is-dragging');
      cardToSuppressClick = gesture.card;
    }
    gesture = null;
  }

  board.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' || !event.isPrimary || event.button !== 0) return;
    start(event.target, event.pageX, event.pageY, event.pointerId);
    if (gesture?.id === event.pointerId) gesture.element.setPointerCapture(event.pointerId);
  });
  window.addEventListener('pointermove', event => {
    if (gesture?.id === event.pointerId) move(event.clientX, event.clientY);
  });
  window.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    if (gesture.slots) move(event.clientX, event.clientY);
    finish(false);
  });
  function cancelPointer(event) {
    if (gesture?.id === event.pointerId) finish(true);
  }
  board.addEventListener('lostpointercapture', cancelPointer);
  window.addEventListener('pointercancel', cancelPointer);

  // A quick vertical swipe scrolls. Hold briefly or start sideways to pick up a card.
  board.addEventListener('touchstart', event => {
    if (event.touches.length !== 1) return finish(true);
    const touch = event.touches[0];
    start(event.target, touch.pageX, touch.pageY, 'touch');
  }, { passive: true });
  board.addEventListener('touchmove', event => {
    if (gesture?.id !== 'touch') return;
    if (!event.cancelable || event.touches.length !== 1) return finish(true);
    const touch = event.touches[0];
    const dx = touch.pageX - gesture.anchorPageX;
    const dy = touch.pageY - gesture.anchorPageY;
    if (!gesture.slots && Math.abs(dy) > Math.abs(dx) && performance.now() - gesture.started < 220) {
      if (Math.abs(dy) >= 6) finish(false);
      return;
    }
    move(touch.clientX, touch.clientY);
    if (gesture.slots) event.preventDefault();
  }, { passive: false });
  board.addEventListener('touchend', event => {
    if (gesture?.id !== 'touch') return;
    if (gesture.slots) move(event.changedTouches[0].clientX, event.changedTouches[0].clientY);
    finish(false);
  });
  board.addEventListener('touchcancel', () => finish(true));
  window.addEventListener('scroll', () => {
    if (gesture?.slots && !frame) frame = requestAnimationFrame(update);
  }, { passive: true });
  window.addEventListener('blur', () => finish(true));

  board.addEventListener('click', event => {
    if (event.detail && cardToSuppressClick && cardToSuppressClick === event.target.closest('.card')) {
      event.stopPropagation();
      event.preventDefault();
      cardToSuppressClick = null;
    }
  }, true);

  const resize = new ResizeObserver(() => {
    finish(true);
    const bounds = pageBounds();
    const slots = Array.from(positions.keys(), element => slotFor(element, bounds));
    for (const slot of slots) {
      place(slot.element, clamp(slot.x, slot.minX, slot.maxX), clamp(slot.y, slot.minY, slot.maxY));
    }
  });
  resize.observe(page);
  resize.observe(board);
}
