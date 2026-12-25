import { useEffect } from 'react';

interface ShortcutOptions {
  enabled?: boolean;
  onEnter?: () => void;
  onSpace?: () => void;
  onArrowLeft?: () => void;
  onArrowRight?: () => void;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export function useKeyboardShortcuts({
  enabled = true,
  onEnter,
  onSpace,
  onArrowLeft,
  onArrowRight,
}: ShortcutOptions): void {
  useEffect(() => {
    if (!enabled) return;
    const handler = (e: KeyboardEvent) => {
      const typing = isTypingTarget(e.target);
      if (e.key === 'Enter' && onEnter && !typing && !e.shiftKey && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        onEnter();
      } else if (e.key === ' ' && onSpace && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        onSpace();
      } else if (e.key === 'ArrowLeft' && onArrowLeft && !typing) {
        e.preventDefault();
        onArrowLeft();
      } else if (e.key === 'ArrowRight' && onArrowRight && !typing) {
        e.preventDefault();
        onArrowRight();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [enabled, onEnter, onSpace, onArrowLeft, onArrowRight]);
}
