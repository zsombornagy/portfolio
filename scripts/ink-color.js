(() => {
  const picker = document.querySelector('#ink-color');
  const menu = document.querySelector('#ink-preset');
  const presets = Array.from(menu.options).filter(option => option.value);

  function applyColor() {
    const color = picker.value;
    const match = presets.find(option => option.value.toLowerCase() === color);
    menu.value = match ? match.value : '';
    document.documentElement.classList.toggle('custom-ink', color !== picker.defaultValue.toLowerCase());
    document.documentElement.style.setProperty('--accent', color);
  }

  if (presets.length) {
    picker.value = presets[Math.floor(Math.random() * presets.length)].value;
  }
  applyColor();
  menu.addEventListener('change', () => {
    picker.value = menu.value;
    applyColor();
  });
  picker.addEventListener('input', applyColor);
  picker.addEventListener('change', applyColor);
  picker.parentElement.hidden = false;
})();
