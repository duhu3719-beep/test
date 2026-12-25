import { useEffect, useRef } from 'react';

interface GamepadCallbacks {
  onLeft?: () => void;
  onRight?: () => void;
  onConfirm?: () => void;
  onBack?: () => void;
}

export function useGamepad(callbacks: GamepadCallbacks, enabled = true): void {
  const cbRef = useRef(callbacks);
  cbRef.current = callbacks;

  useEffect(() => {
    if (!enabled || typeof navigator === 'undefined' || !navigator.getGamepads) return;
    let raf = 0;
    let lastDir = 0;
    let lastConfirm = false;
    let lastBack = false;

    const poll = () => {
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (pad) {
        const ax = pad.axes?.[0] || 0;
        const left = pad.buttons?.[14]?.pressed || ax < -0.55;
        const right = pad.buttons?.[15]?.pressed || ax > 0.55;
        const confirm = Boolean(pad.buttons?.[0]?.pressed);
        const back = Boolean(pad.buttons?.[1]?.pressed);
        const now = performance.now();
        if (left && now - lastDir > 170) {
          lastDir = now;
          cbRef.current.onLeft?.();
        } else if (right && now - lastDir > 170) {
          lastDir = now;
          cbRef.current.onRight?.();
        }
        if (confirm && !lastConfirm) cbRef.current.onConfirm?.();
        if (back && !lastBack) cbRef.current.onBack?.();
        lastConfirm = confirm;
        lastBack = back;
      }
      raf = window.requestAnimationFrame(poll);
    };
    raf = window.requestAnimationFrame(poll);
    return () => window.cancelAnimationFrame(raf);
  }, [enabled]);
}
