const LITE_KEY = 'lbaj_lite_mode_v1';

let lite = false;

try {
  lite = localStorage.getItem(LITE_KEY) === '1';
} catch {
  lite = false;
}

export function applyLiteModeClass(enabled: boolean): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('lite-mode', enabled);
}

export function isLiteMode(): boolean {
  return lite;
}

export function toggleLiteMode(): boolean {
  lite = !lite;
  try {
    localStorage.setItem(LITE_KEY, lite ? '1' : '0');
  } catch {
    // ignore
  }
  applyLiteModeClass(lite);
  return lite;
}

// Initialize immediately on client import
applyLiteModeClass(lite);
