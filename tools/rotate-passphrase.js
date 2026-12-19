(function () {
  const fileEl = document.getElementById('vaultFile');
  const oldEl = document.getElementById('oldPass');
  const newEl = document.getElementById('newPass');
  const btn = document.getElementById('rotateBtn');
  const statusEl = document.getElementById('status');

  function setStatus(msg, isErr) {
    statusEl.textContent = msg;
    statusEl.className = 'status ' + (isErr ? 'err' : 'ok');
  }

  function b64ToBytes(b64) {
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  function bytesToB64(bytes) {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  async function deriveKey(passphrase, salt, iterations) {
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: salt, iterations: iterations, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  btn.addEventListener('click', async () => {
    try {
      const file = fileEl.files && fileEl.files[0];
      if (!file) return setStatus('Please select data/vault.enc.js first.', true);
      const oldPass = oldEl.value;
      const newPass = newEl.value;
      if (!oldPass) return setStatus('Please enter the current passphrase.', true);
      if (!newPass || newPass.length < 8) return setStatus('New passphrase must be at least 8 characters.', true);

      setStatus('Decrypting & re-encrypting...', false);
      const raw = await file.text();
      const marker = 'window.ICOACH_VAULT = ';
      const idx = raw.indexOf(marker);
      if (idx === -1) return setStatus('Invalid vault.enc.js format.', true);
      const jsonStr = raw.slice(idx + marker.length).trim().replace(/;$/, '');
      const vault = JSON.parse(jsonStr);

      let plaintextBytes;
      if (vault.mode === 'public') {
        plaintextBytes = new TextEncoder().encode(JSON.stringify(vault.payload));
      } else {
        const oldKey = await deriveKey(oldPass, b64ToBytes(vault.salt), vault.iterations || 300000);
        const decBuf = await crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: b64ToBytes(vault.iv) },
          oldKey,
          b64ToBytes(vault.ciphertext)
        );
        plaintextBytes = new Uint8Array(decBuf);
      }

      const newSalt = crypto.getRandomValues(new Uint8Array(16));
      const newIv = crypto.getRandomValues(new Uint8Array(12));
      const iterations = 300000;
      const newKey = await deriveKey(newPass, newSalt, iterations);
      const encBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: newIv }, newKey, plaintextBytes);

      const newVault = {
        version: 2,
        mode: 'encrypted',
        kdf: 'PBKDF2-SHA256',
        iterations: iterations,
        salt: bytesToB64(newSalt),
        iv: bytesToB64(newIv),
        ciphertext: bytesToB64(new Uint8Array(encBuf))
      };

      const output = '// AES-256-GCM Encrypted Course Vault rotated via tools/rotate-passphrase.html\nwindow.ICOACH_VAULT = ' + JSON.stringify(newVault) + ';\n';
      const blob = new Blob([output], { type: 'application/javascript;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'vault.enc.js';
      a.click();
      URL.revokeObjectURL(url);
      setStatus('Success! Save the downloaded vault.enc.js into data/vault.enc.js.', false);
    } catch (e) {
      setStatus('Failed: ' + (e && e.message ? e.message : 'Wrong current passphrase or corrupt file.'), true);
    }
  });
})();
