// Opens the encrypted case study in the browser. File layout: HMAC-SHA256 (32) | salt (16) | iv (16) | AES-256-CBC data.
(() => {
  const form = document.getElementById('lock');
  const input = document.getElementById('password');
  const button = form.querySelector('button');
  const message = document.getElementById('message');
  const STORE = 'volvo-key'; // kept for this browser tab only, so a refresh does not ask again

  const file = fetch('volvo.enc').then((r) => {
    if (!r.ok) throw new Error('missing');
    return r.arrayBuffer();
  });
  file.catch(() => {});

  const deriveKey = async (password, salt) => {
    const text = new TextEncoder().encode(password.normalize('NFC').trim());
    const base = await crypto.subtle.importKey('raw', text, 'PBKDF2', false, ['deriveBits']);
    return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, base, 512);
  };

  // Checks the HMAC first, so a wrong password or a damaged file is rejected before decrypting.
  const open = async (keys, data) => {
    const macKey = await crypto.subtle.importKey('raw', keys.slice(32), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    if (!(await crypto.subtle.verify('HMAC', macKey, data.slice(0, 32), data.slice(32)))) throw new Error('password');
    const key = await crypto.subtle.importKey('raw', keys.slice(0, 32), 'AES-CBC', false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-CBC', iv: data.slice(48, 64) }, key, data.slice(64));
    return new TextDecoder().decode(plain);
  };

  const show = (html) => {
    document.open();
    document.write(html);
    document.close();
    scrollTo(0, 0);
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    button.disabled = true;
    message.textContent = '';
    let data;
    try {
      data = await file;
    } catch {
      message.textContent = 'The project could not be loaded. Refresh the page and try again.';
      button.disabled = false;
      return;
    }
    try {
      const key = await deriveKey(input.value, data.slice(32, 48));
      const html = await open(key, data);
      try { sessionStorage.setItem(STORE, btoa(String.fromCharCode(...new Uint8Array(key)))); } catch {}
      show(html);
    } catch {
      message.textContent = 'That password is not correct. Please try again.';
      button.disabled = false;
      input.select();
    }
  });

  (async () => {
    try {
      const saved = sessionStorage.getItem(STORE);
      if (!saved) return;
      show(await open(Uint8Array.from(atob(saved), (c) => c.charCodeAt(0)), await file));
    } catch {
      try { sessionStorage.removeItem(STORE); } catch {}
    }
  })();
})();
