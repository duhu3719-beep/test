export function saveDraft<T>(key: string, value: T): void {
  try {
    sessionStorage.setItem(`lbaj_draft_${key}`, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function loadDraft<T>(key: string, fallback: T): T {
  try {
    const raw = sessionStorage.getItem(`lbaj_draft_${key}`);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function clearDraft(key: string): void {
  try {
    sessionStorage.removeItem(`lbaj_draft_${key}`);
  } catch {
    // ignore
  }
}
