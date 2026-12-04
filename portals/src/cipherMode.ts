import { useEffect, useState } from 'react';

// Share the main site's saved preference. This is a presentation mode, not access control.
export function readCipherMode(): boolean {
  try {
    return sessionStorage.getItem('ludwig_cipher_mode_v1') === '1' ||
      localStorage.getItem('ludwig_cipher_mode_v1') === '1';
  } catch {
    return false;
  }
}

export function useCipherMode(): boolean {
  const [enabled, setEnabled] = useState(readCipherMode);
  useEffect(() => {
    const sync = () => setEnabled(readCipherMode());
    window.addEventListener('storage', sync);
    window.addEventListener('pageshow', sync);
    window.addEventListener('ludwig-cipher-mode-changed', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('pageshow', sync);
      window.removeEventListener('ludwig-cipher-mode-changed', sync);
    };
  }, []);
  return enabled;
}
