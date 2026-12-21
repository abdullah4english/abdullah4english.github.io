const KEY = 'flDone';
let done: Record<string, number> = {};
try { done = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { done = {}; }

export const isDone = (id: string): boolean => !!done[id];

export function markDone(id: string): void {
  done[id] = 1;
  try { localStorage.setItem(KEY, JSON.stringify(done)); } catch { /* ignore */ }
}
