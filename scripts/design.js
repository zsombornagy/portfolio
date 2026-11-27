// Restore the design before the body is painted, including when opening index.html locally.
(() => {
  const root = document.documentElement;
  const designs = document.currentScript.dataset.designs.split(' ');
  const key = 'portfolio.design';
  const browserColor = document.querySelector('meta[name="theme-color"]');

  function apply(design) {
    root.dataset.design = design;
    browserColor.content = getComputedStyle(root).getPropertyValue('--browser').trim();
  }

  try {
    const saved = localStorage.getItem(key);
    if (designs.includes(saved)) apply(saved);
  } catch {
    // The picker still works for this visit when storage is unavailable.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const picker = document.querySelector('.design-picker');
    for (const radio of picker.querySelectorAll('input')) {
      radio.checked = radio.value === root.dataset.design;
    }
    picker.addEventListener('change', (event) => {
      const design = event.target.value;
      apply(design);
      try {
        localStorage.setItem(key, design);
      } catch {
        // The selected design is already active.
      }
    });
    picker.hidden = false;
  });
})();
