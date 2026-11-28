// Keep each name as a single text node so its kerning and selection survive a tap.
for (const word of document.querySelectorAll('.printed-name')) {
  const text = word.firstChild;
  if (!text?.length) continue;
  const letters = typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter().segment(text.data), part => part.segment)
    : Array.from(text.data);
  const wear = new Map();
  word.addEventListener('click', event => {
    if (event.button !== 0 || !window.getSelection().isCollapsed) return;
    const box = word.getBoundingClientRect();
    const range = document.createRange();
    let offset = 0;
    for (const letter of letters) {
      range.setStart(text, offset);
      offset += letter.length;
      range.setEnd(text, offset);
      const glyph = range.getBoundingClientRect();
      if (event.clientX < glyph.left || event.clientX > glyph.right) continue;
      const count = wear.get(offset) || 0;
      if (count >= 3 || !letter.trim()) return;
      const mark = document.createElement('i');
      mark.className = 'paper-scratch';
      mark.setAttribute('aria-hidden', 'true');
      const x = Math.max(glyph.left + glyph.width * .22, Math.min(event.clientX, glyph.right - glyph.width * .22));
      const y = Math.max(box.height * .22, Math.min(event.clientY - box.top, box.height * .79));
      mark.style.left = (x - box.left) / box.width * 100 + '%';
      mark.style.top = y / box.height * 100 + (count === 1 ? 6 : count === 2 ? -5 : 0) + '%';
      mark.style.rotate = (-34 + Math.random() * 24) + 'deg';
      word.append(mark);
      wear.set(offset, count + 1);
      return;
    }
  });
}
