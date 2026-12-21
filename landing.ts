import { h, clear } from '../dom';
import { L, t } from '../i18n';
import { href } from '../router';
import { loadStories, findGoal, findLevel } from '../data';
import type { Catalog, Resource, Level } from '../types';
import type { Route } from '../router';

let selGoal: string | undefined;
let selLevel: string | undefined;

export function renderLanding(view: HTMLElement, cat: Catalog, r: Route): void {
  clear(view);
  view.className = 'v-landing';
  const goal = findGoal(cat, r.goal) || findGoal(cat, selGoal) || cat.goals[0];
  if (!goal) return;
  selGoal = goal.id;
  const level = findLevel(goal, r.level) || findLevel(goal, selLevel) || goal.levels[0];
  if (level) selLevel = level.id;

  const hero = h('section', { class: 'hero' },
    h('div', { class: 'hero-in' },
      h('img', { class: 'me', src: '/abdullah-library.jpg', width: 760, height: 885, alt: 'Abdullah Raafat' }),
      h('h1', null, 'Abdullah Free Library'),
      h('p', null, t('Hedefini seç, seviyeni belirle ve ücretsiz kaynaklarla çalışmaya başla.', 'Pick your goal, choose your level and start with free resources.')),
      h('a', { class: 'cta', href: '#goals', onclick: (e) => { e.preventDefault(); document.getElementById('goals')?.scrollIntoView({ behavior: 'smooth' }); } },
        t('Kütüphaneye göz at ↓', 'Browse the library ↓'))));

  const goalTabs = h('div', { class: 'tabs', role: 'tablist' },
    ...cat.goals.map((g) => h('button', {
      type: 'button', role: 'tab', 'aria-selected': String(g.id === goal.id),
      onclick: () => { selGoal = g.id; selLevel = undefined; renderLanding(view, cat, {}); },
    }, h('span', null, g.icon || ''), h('span', null, L(g.title)))));

  const levelTabs = h('div', { class: 'levels', role: 'tablist' },
    ...goal.levels.map((l) => h('button', {
      type: 'button', role: 'tab', 'aria-selected': String(level ? l.id === level.id : false),
      onclick: () => { selLevel = l.id; renderLanding(view, cat, {}); },
    }, L(l.title), l.cefr ? h('small', null, l.cefr) : null)));

  const res = h('div', { class: 'res' });
  if (level) level.resources.forEach((x) => res.append(resourceCard(goal.id, level, x)));
  if (!res.children.length) res.append(emptyBox());

  view.append(hero, h('section', { class: 'main', id: 'goals' },
    h('h2', null, t('Hedefini seç ve başla', 'Choose your goal and start')),
    h('p', { class: 'lead' }, t('Önce bir hedef, sonra seviyeni seç. Sana uygun ücretsiz kaynaklar aşağıda açılır.', 'First pick a goal, then your level. The free resources for you open below.')),
    goalTabs, levelTabs, res));
}

function resourceCard(goalId: string, level: Level, r: Resource): HTMLElement {
  const soon = !!r.soon;
  const meta = h('div', { class: 'meta' });
  const card = soon
    ? h('div', { class: 'rc soon' })
    : h('a', { class: 'rc', href: href(goalId, level.id, r.id) });
  if (soon) meta.append(h('span', { class: 'badge' }, t('Çok yakında', 'Coming soon')));
  else {
    const n = h('span', null, '');
    meta.append(n, h('span', { class: 'go' }, t('Aç', 'Open')));
    if (r.type === 'stories') {
      loadStories(r).then((s) => {
        n.textContent = s.length ? `${s.length} ${t('hikâye', 'stories')}` : t('Çok yakında', 'Coming soon');
      }).catch(() => { n.textContent = ''; });
    }
  }
  card.append(h('div', { class: 'ic' }, r.icon || '📚'), h('h3', null, L(r.title)), h('p', null, L(r.description)), meta);
  return card;
}

function emptyBox(): HTMLElement {
  return h('div', { class: 'empty' }, h('b', null, t('Çok yakında', 'Coming soon')),
    h('span', null, t('Yeni kaynaklar buraya ekleniyor.', 'New resources are being added here.')));
}
