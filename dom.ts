type Child = Node | string | null | undefined | false;
type Attrs = Partial<{
  class: string;
  id: string;
  href: string;
  src: string;
  alt: string;
  type: string;
  title: string;
  target: string;
  rel: string;
  width: number;
  height: number;
  role: string;
  'aria-label': string;
  'aria-selected': string;
  disabled: boolean;
  onclick: (e: MouseEvent) => void;
}>;

/** Tiny hyperscript helper: h('div', {class:'x'}, 'text', child) */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs?: Attrs | null,
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === false) continue;
      if (k === 'class') node.className = String(v);
      else if (k === 'onclick') node.onclick = v as (e: MouseEvent) => void;
      else if (k === 'disabled') (node as HTMLButtonElement).disabled = true;
      else node.setAttribute(k, String(v));
    }
  }
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    node.append(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return node;
}

export function clear(node: Element): void {
  node.textContent = '';
}
