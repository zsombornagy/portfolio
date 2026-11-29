function setupCardDragging(grid) {
  const positions = new Map([...grid.querySelectorAll('.card')].map(card => [card, { x: 0, y: 0 }]));
  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  let gesture = null;
  let suppressClick = null;
  let layer = 0;

  function place(card, x, y) {
    const position = positions.get(card);
    if (position.x === x && position.y === y) return;
    position.x = x;
    position.y = y;
    card.style.setProperty('--card-x', x + 'px');
    card.style.setProperty('--card-y', y + 'px');
  }

  function layout() {
    return [...positions].map(([card, { x, y }]) => {
      const left = card.offsetLeft;
      const top = card.offsetTop;
      const width = card.offsetWidth;
      const height = card.offsetHeight;
      // Allow a card to hang a little over the edge, even in a single-column grid.
      const overhang = Math.min(48, width * .15);
      return { card, x, y, left, top, width, height,
        minX: -left - overhang, maxX: grid.clientWidth - left - width + overhang,
        minY: -top, maxY: grid.clientHeight - top - height };
    });
  }

  function start(card, x, y, id) {
    suppressClick = null;
    if (!card || gesture) return;
    gesture = { card, x, y, id, started: performance.now(), slots: null };
  }

  function move(x, y) {
    if (!gesture) return;
    const { card } = gesture;
    const dx = x - gesture.x;
    const dy = y - gesture.y;
    if (!gesture.slots) {
      if (Math.hypot(dx, dy) < 6) return;
      const rect = card.getBoundingClientRect();
      const gripX = clamp((gesture.x - window.scrollX - rect.left) / rect.width, 0, 1);
      const gripY = clamp((gesture.y - window.scrollY - rect.top) / rect.height, 0, 1);
      card.style.transformOrigin = gripX * 100 + '% ' + gripY * 100 + '%';
      gesture.armX = 2 * gripX - 1;
      gesture.armY = 1 - 2 * gripY;
      gesture.slots = layout();
      gesture.slot = gesture.slots.find(slot => slot.card === card);
      gesture.originalTear = card.dataset.torn;
      const photoBottom = card.querySelector('.card-photo').getBoundingClientRect().bottom;
      gesture.heldPiece = gesture.y - window.scrollY < photoBottom ? 'photo' : 'caption';
      gesture.canTear = Math.random() < .2;
      if (gesture.originalTear) card.dataset.torn = gesture.heldPiece;
      card.style.setProperty('--card-layer', ++layer);
      card.classList.add('dragging');
    }

    const slot = gesture.slot;
    const tx = clamp(slot.x + dx, slot.minX, slot.maxX);
    const ty = clamp(slot.y + dy, slot.minY, slot.maxY);
    place(card, tx, ty);
    const angle = clamp((dx * gesture.armY + dy * gesture.armX) * .08, -7, 7);
    card.style.setProperty('--card-angle', angle + 'deg');

    const pull = Math.hypot(dx, dy);
    if (!card.dataset.torn && gesture.canTear && pull >= Math.min(110, slot.width * .3)) {
      card.dataset.torn = gesture.heldPiece;
    }
    if (card.dataset.torn) {
      card.style.setProperty('--tear-drift', clamp(-dx * .2, -36, 36) + 'px');
      card.style.setProperty('--tear-gap', clamp(pull * .12, 8, 28) + 'px');
    }

    // Measure from the start of this drag so nudges never accumulate per pointer event.
    for (const other of gesture.slots) {
      if (other === slot) continue;
      const cx = other.left + other.x + other.width / 2 - (slot.left + tx + slot.width / 2);
      const cy = other.top + other.y + other.height / 2 - (slot.top + ty + slot.height / 2);
      const overlapX = (slot.width + other.width) / 2 - Math.abs(cx);
      const overlapY = (slot.height + other.height) / 2 - Math.abs(cy);
      let pushX = 0, pushY = 0;
      if (overlapX > 0 && overlapY > 0) {
        if (overlapX < overlapY) pushX = Math.sign(cx || dx) * Math.min(24, overlapX * .45);
        else pushY = Math.sign(cy || dy) * Math.min(24, overlapY * .45);
      }
      place(other.card, clamp(other.x + pushX, other.minX, other.maxX),
        clamp(other.y + pushY, other.minY, other.maxY));
    }
  }

  function finish(cancelled) {
    if (gesture?.slots) {
      const { card, slots } = gesture;
      if (cancelled) {
        for (const slot of slots) place(slot.card, slot.x, slot.y);
        if (gesture.originalTear) card.dataset.torn = gesture.originalTear;
        else delete card.dataset.torn;
      }
      card.classList.remove('dragging');
      card.style.removeProperty('--card-angle');
      card.style.removeProperty('--tear-drift');
      card.style.removeProperty('--tear-gap');
      suppressClick = card;
    }
    gesture = null;
  }

  grid.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' || !event.isPrimary || event.button !== 0) return;
    const card = event.target.closest('.card');
    start(card, event.pageX, event.pageY, event.pointerId);
    card?.setPointerCapture(event.pointerId);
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
    if (gesture?.id === event.pointerId) finish(true);
  });

  // A quick vertical swipe scrolls. Hold briefly or start sideways to pick up a card.
  grid.addEventListener('touchstart', event => {
    if (event.touches.length !== 1) return finish(true);
    const touch = event.touches[0];
    start(event.target.closest('.card'), touch.pageX, touch.pageY, 'touch');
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
      place(slot.card, clamp(slot.x, slot.minX, slot.maxX), clamp(slot.y, slot.minY, slot.maxY));
    }
  }).observe(grid);
}
