// Highlight a section's heading once the page has finished scrolling to it.
function setupSectionLinks() {
  let frame = 0;

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const heading = document.getElementById(link.hash.slice(1))?.querySelector('h2 span');
    if (!heading) return;
    cancelAnimationFrame(frame);
    heading.classList.remove('arrived');
    let last = window.scrollY;
    let still = 0;
    function settle() {
      still = window.scrollY === last ? still + 1 : 0;
      last = window.scrollY;
      if (still < 8) frame = requestAnimationFrame(settle);
      else heading.classList.add('arrived');
    }
    frame = requestAnimationFrame(settle);
  });
}
