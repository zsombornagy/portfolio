function setupProjectDialog(dialog, detail, settings) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let drag = null;
  let motion = null;
  let closing = false;
  let backdropPress = false;

  function updateScrolling() {
    detail.classList.toggle('scrollable', detail.scrollHeight > detail.clientHeight + 1);
  }
  const sizeObserver = new ResizeObserver(updateScrolling);
  sizeObserver.observe(detail);
  sizeObserver.observe(detail.querySelector('.detailbody'));
  // Keep scroll input in the modal while leaving the page's native scrollbar in place.
  dialog.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey) return;
      if (!detail.contains(event.target) || detail.scrollHeight <= detail.clientHeight) {
        event.preventDefault();
      }
    },
    { passive: false },
  );
  dialog.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    if (event.key === ' ' && event.target.closest('button')) return;
    const page = detail.clientHeight;
    const distance = {
      ArrowUp: -40,
      ArrowDown: 40,
      PageUp: -page,
      PageDown: page,
      Home: -detail.scrollHeight,
      End: detail.scrollHeight,
      ' ': event.shiftKey ? -page : page,
    }[event.key];
    if (distance === undefined) return;
    event.preventDefault();
    detail.scrollBy(0, distance);
  });

  function animate(frames, duration, easing, finish) {
    motion?.cancel();
    motion = null;
    if (reducedMotion.matches) {
      finish?.();
      return;
    }
    const animation = dialog.animate(frames, { duration, easing, fill: 'both' });
    motion = animation;
    animation.onfinish = () => {
      if (motion !== animation) return;
      motion = null;
      animation.cancel();
      finish?.();
    };
  }

  function offset(x, y) {
    return 'translate3d(' + x + 'px,' + y + 'px,0)';
  }

  function dismiss(x = 0, y = 16) {
    if (!dialog.open || closing) return;
    closing = true;
    drag = null;
    dialog.classList.remove('dragging');
    dialog.classList.add('closing');
    animate(
      [
        {
          transform: getComputedStyle(dialog).transform,
          opacity: getComputedStyle(dialog).opacity,
        },
        { transform: offset(x, y), opacity: 0 },
      ],
      settings.close_ms,
      'ease-in',
      () => dialog.close(),
    );
  }

  const closeButton = dialog.querySelector('.close');
  closeButton.addEventListener('click', () => dismiss());
  // A tap during a scroll fling can end without a synthesized click.
  closeButton.addEventListener(
    'touchend',
    (event) => {
      if (event.touches.length || event.changedTouches.length !== 1) return;
      const touch = event.changedTouches[0];
      if (document.elementFromPoint(touch.clientX, touch.clientY) === closeButton) {
        event.preventDefault();
        dismiss();
      }
    },
    { passive: false },
  );
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    dismiss();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    motion?.cancel();
    motion = null;
    drag = null;
    closing = false;
    dialog.style.removeProperty('transform');
    dialog.classList.remove('dragging', 'closing');
  });

  function outside(event) {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  }

  dialog.addEventListener('click', (event) => {
    if (backdropPress && event.target === dialog && outside(event)) dismiss();
    backdropPress = false;
  });
  dialog.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || closing) return;
    backdropPress = event.target === dialog && outside(event);
    if (backdropPress || event.target.closest('button, a')) return;
    if (
      event.target === detail &&
      event.clientX >= detail.getBoundingClientRect().left + detail.clientWidth
    )
      return;
    if (event.pointerType === 'mouse') event.preventDefault();
    if (event.pointerType !== 'touch') dialog.setPointerCapture(event.pointerId);
    drag = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      horizontalOnly: event.pointerType === 'touch' && detail.classList.contains('scrollable'),
      active: false,
    };
  });
  dialog.addEventListener('pointermove', (event) => {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.active) {
      if (Math.hypot(dx, dy) < 6) return;
      // On a long card the browser owns vertical swipes, including those on photos.
      if (drag.horizontalOnly && Math.abs(dy) >= Math.abs(dx)) {
        drag = null;
        return;
      }
      if (event.pointerType === 'touch') dialog.setPointerCapture(event.pointerId);
      const transform = getComputedStyle(dialog).transform;
      const current = new DOMMatrix(transform === 'none' ? undefined : transform);
      motion?.cancel();
      motion = null;
      drag.originX = current.m41;
      drag.originY = current.m42;
      drag.active = true;
      dialog.classList.add('dragging');
    }
    dialog.style.transform = offset(drag.originX + dx, drag.originY + dy);
  });

  function release(event) {
    if (event.pointerId !== drag?.id) return;
    const gesture = drag;
    drag = null;
    if (!gesture.active) return;
    dialog.classList.remove('dragging');
    const dx = event.clientX - gesture.startX;
    const dy = event.clientY - gesture.startY;
    const sideways =
      Math.abs(dx) >=
      Math.min(dialog.offsetWidth * settings.sideways_fraction, settings.sideways_max_px);
    const down = !gesture.horizontalOnly &&
      dy >= Math.min(dialog.offsetHeight * settings.downward_fraction, settings.downward_max_px);
    if (event.type === 'pointerup' && (sideways || down)) {
      if (sideways && (!down || Math.abs(dx) > dy)) dismiss(Math.sign(dx) * innerWidth, dy);
      else dismiss(dx, innerHeight);
      return;
    }
    const from = dialog.style.transform;
    dialog.style.removeProperty('transform');
    animate(
      [{ transform: from }, { transform: 'none' }],
      settings.spring_back_ms,
      'cubic-bezier(.2, 1.4, .35, 1)',
    );
  }
  dialog.addEventListener('pointerup', release);
  dialog.addEventListener('pointercancel', release);
  dialog.addEventListener('lostpointercapture', (event) => {
    if (event.target === dialog) release(event);
  });

  return function show() {
    closing = false;
    drag = null;
    backdropPress = false;
    dialog.style.removeProperty('transform');
    dialog.classList.remove('dragging', 'closing');
    dialog.showModal();
    detail.scrollTop = 0;
    updateScrolling();
    animate(
      [
        { transform: 'translateY(28px) scale(.96)', opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      settings.open_ms,
      'cubic-bezier(.18, .85, .28, 1)',
    );
  };
}
