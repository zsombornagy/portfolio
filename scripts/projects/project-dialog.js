function setupProjectDialog(dialog, detail, settings) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let drag = null;
  let motion = null;
  let closing = false;
  let backdropPress = false;
  let swipe = null;

  function updateScrolling() {
    dialog.classList.toggle('fits', dialog.open && dialog.scrollHeight <= dialog.clientHeight);
  }
  const sizeObserver = new ResizeObserver(updateScrolling);
  sizeObserver.observe(dialog);
  sizeObserver.observe(detail);
  // Keep scroll input in the modal while leaving the page's native scrollbar in place.
  dialog.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey) return;
      if ((event.target === dialog && outside(event)) || dialog.scrollHeight <= dialog.clientHeight) {
        event.preventDefault();
      }
    },
    { passive: false },
  );
  dialog.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    if (event.key === ' ' && event.target.closest('button')) return;
    const page = dialog.clientHeight;
    const distance = {
      ArrowUp: -40,
      ArrowDown: 40,
      PageUp: -page,
      PageDown: page,
      Home: -dialog.scrollHeight,
      End: dialog.scrollHeight,
      ' ': event.shiftKey ? -page : page,
    }[event.key];
    if (distance === undefined) return;
    event.preventDefault();
    dialog.scrollBy(0, distance);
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
    swipe = null;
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

  // Measure only the last part of the gesture so a pause cancels a flick.
  function sampleMotion(samples, point, time) {
    while (samples.length && time - samples[0].time > 100) samples.shift();
    samples.push({ x: point.clientX, y: point.clientY, time });
  }

  function shouldDismiss(distance, size, recentDistance, elapsed) {
    return Math.abs(distance) >= size * settings.dismiss_fraction ||
      (Math.abs(distance) >= settings.flick_min_px && elapsed <= 120 &&
       Math.sign(distance) * recentDistance >= settings.flick_speed_px_ms * Math.max(16, elapsed));
  }

  // Observe a deliberate sideways swipe on a long card without taking over Safari's scrolling.
  dialog.addEventListener('touchstart', event => {
    swipe = null;
    if (closing || event.touches.length !== 1 || dialog.classList.contains('fits') ||
        !detail.contains(event.target) || event.target.closest('a, button')) return;
    const touch = event.touches[0];
    swipe = { x: touch.clientX, y: touch.clientY, samples: [], scroll: dialog.scrollTop };
    sampleMotion(swipe.samples, touch, event.timeStamp);
  }, { passive: true });
  dialog.addEventListener('touchmove', event => {
    if (swipe) sampleMotion(swipe.samples, event.touches[0], event.timeStamp);
  }, { passive: true });
  dialog.addEventListener('touchend', event => {
    if (!swipe) return;
    const start = swipe;
    swipe = null;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const sample = start.samples[0];
    if (Math.abs(dx) > 2 * Math.abs(dy) &&
        shouldDismiss(dx, dialog.offsetWidth, touch.clientX - sample.x, event.timeStamp - sample.time) &&
        Math.abs(dialog.scrollTop - start.scroll) < 2) dismiss(Math.sign(dx) * innerWidth, dy);
  }, { passive: true });
  dialog.addEventListener('touchcancel', () => { swipe = null; });

  dialog.addEventListener('click', (event) => {
    if (backdropPress && event.target === dialog && outside(event)) dismiss();
    backdropPress = false;
  });
  dialog.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || closing) return;
    backdropPress = event.target === dialog && outside(event);
    if (backdropPress || event.target.closest('button, a')) return;
    if (event.pointerType === 'touch' && !dialog.classList.contains('fits')) return;
    if (event.target === dialog &&
        event.clientX >= dialog.getBoundingClientRect().left + dialog.clientLeft + dialog.clientWidth) return;
    if (event.pointerType === 'mouse') event.preventDefault();
    if (event.pointerType !== 'touch') dialog.setPointerCapture(event.pointerId);
    drag = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      samples: [{ x: event.clientX, y: event.clientY, time: event.timeStamp }],
      active: false,
    };
  });
  dialog.addEventListener('pointermove', (event) => {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.active) {
      if (Math.hypot(dx, dy) < 6) return;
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
    sampleMotion(drag.samples, event, event.timeStamp);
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
    if (event.type === 'pointerup') {
      const sample = gesture.samples[0];
      const elapsed = event.timeStamp - sample.time;
      if (Math.abs(dx) > Math.abs(dy)) {
        if (shouldDismiss(dx, dialog.offsetWidth, event.clientX - sample.x, elapsed)) {
          dismiss(Math.sign(dx) * innerWidth, dy);
          return;
        }
      } else if (dy > 0 && shouldDismiss(dy, dialog.offsetHeight, event.clientY - sample.y, elapsed)) {
        dismiss(dx, innerHeight);
        return;
      }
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
    swipe = null;
    backdropPress = false;
    dialog.style.removeProperty('transform');
    dialog.classList.remove('dragging', 'closing');
    dialog.showModal();
    dialog.scrollTop = 0;
    updateScrolling();
    animate(
      [
        { transform: 'translateY(24px) scale(.99)', opacity: 0.85 },
        { transform: 'none', opacity: 1 },
      ],
      settings.open_ms,
      'cubic-bezier(.18, .85, .28, 1)',
    );
  };
}
