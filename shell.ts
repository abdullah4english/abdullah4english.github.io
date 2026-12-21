import { h } from '../dom';
import { getLang, toggleLang } from '../i18n';
import { t } from '../i18n';

export interface Shell { root: HTMLElement; view: HTMLElement; langBtn: HTMLButtonElement }

export function buildShell(app: HTMLElement): Shell {
  const langBtn = h('button', { class: 'pillbtn', type: 'button', 'aria-label': 'Language', onclick: () => toggleLang() }, getLang() === 'tr' ? 'EN' : 'TR');
  const header = h('header', { class: 'head' },
    h('a', { class: 'logo', href: '#/', 'aria-label': 'Abdullah Free Library' },
      h('img', { src: '/logo.png', alt: '', width: 54, height: 54 }),
      h('span', null, 'Abdullah Free Library')),
    h('span', { class: 'hr' },
      h('a', { class: 'pillbtn', href: '/' }, '← ' + t('Ana sayfa', 'Home')),
      langBtn));
  const view = h('main', { id: 'view' });
  app.append(header, view);
  return { root: app, view, langBtn };
}

export function refreshShell(s: Shell): void {
  s.langBtn.textContent = getLang() === 'tr' ? 'EN' : 'TR';
  const home = s.root.querySelector('.head a.pillbtn');
  if (home) home.textContent = '← ' + t('Ana sayfa', 'Home');
}
