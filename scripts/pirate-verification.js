// Load the widget only when the Worker requests verification for this browser.
let turnstileReady;

function loadTurnstile() {
  if (!turnstileReady) {
    turnstileReady = new Promise((resolve, reject) => {
      const script = document.createElement('script');

      const fail = () => {
        clearTimeout(timeout);
        delete window.onPirateTurnstileLoad;
        script.remove();
        turnstileReady = null;
        reject(new Error('verification_failed'));
      };

      const timeout = setTimeout(fail, 15000);

      window.onPirateTurnstileLoad = () => {
        clearTimeout(timeout);
        delete window.onPirateTurnstileLoad;
        resolve(window.turnstile);
      };

      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onPirateTurnstileLoad';
      script.onerror = fail;
      document.head.append(script);
    });
  }

  return turnstileReady;
}

async function verifyPirateVisitor(sitekey, container, signal) {
  const api = await loadTurnstile();
  signal.throwIfAborted();

  const mount = document.createElement('div');
  container.append(mount);

  let widget;
  let cancel;
  let timeout;

  try {
    return await new Promise((resolve, reject) => {
      cancel = () => reject(new Error('verification_failed'));

      signal.addEventListener('abort', cancel, { once: true });
      timeout = setTimeout(cancel, 120000);

      widget = api.render(mount, {
        sitekey,
        action: 'pirate_chat',
        size: 'compact',
        appearance: 'interaction-only',
        callback: resolve,
        'error-callback': cancel,
        'expired-callback': cancel,
        'timeout-callback': cancel,
      });
    });
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', cancel);
    if (widget !== undefined) api.remove(widget);
    mount.remove();
  }
}
