(() => {
  const picker = document.querySelector('#ink-color');
  const storageKey = 'portfolio-ink-color';
  function applyColor() {
    document.documentElement.classList.toggle('custom-ink', picker.value !== picker.defaultValue.toLowerCase());
    document.documentElement.style.setProperty('--accent', picker.value);
  }

  try {
    const saved = localStorage.getItem(storageKey);
    if (/^#[0-9a-f]{6}$/i.test(saved)) {
      picker.value = saved;
      applyColor();
    }
  } catch {
    // File previews and private browsing can restrict storage.
  }

  picker.addEventListener('input', applyColor);
  picker.addEventListener('change', () => {
    applyColor();
    try {
      localStorage.setItem(storageKey, picker.value);
    } catch {
      // The selected ink still applies for this visit.
    }
  });
  picker.parentElement.hidden = false;
})();
