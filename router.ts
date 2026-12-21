export interface Route {
  goal?: string;
  level?: string;
  res?: string;
  item?: string;
}

export function parseRoute(): Route {
  const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  return { goal: p[0], level: p[1], res: p[2], item: p[3] };
}

export function href(...parts: Array<string | undefined>): string {
  return '#/' + parts.filter(Boolean).map((x) => encodeURIComponent(x as string)).join('/');
}

export function go(h: string): void {
  location.hash = h;
}
