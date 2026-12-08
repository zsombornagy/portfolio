(() => {
  const picker = document.querySelector('#ink-color');
  function applyColor() {
    document.documentElement.style.setProperty('--accent', picker.value);
  }

  picker.addEventListener('input', applyColor);
  picker.addEventListener('change', applyColor);
  picker.parentElement.hidden = false;
})();
