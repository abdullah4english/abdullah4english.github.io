import { h, clear } from '../dom';
import { L, t, levelName } from '../i18n';
import { href } from '../router';
import { loadStories, media } from '../data';
import type { Goal, Level, Resource, Story } from '../types';

export async function renderStories(view: HTMLElement, goal: Goal, level: Level, res: Resource): Promise<void> {
  clear(view);
  view.className = 'v-sub';
  const stories = await loadStories(res);
  const grid = h('div', { class: 'stgrid' });
  if (!stories.length) {
    grid.append(h('div', { class: 'empty' }, h('b', null, t('Hikâyeler çok yakında', 'Stories are coming soon')),
      h('span', null, t('İlk hikâyeler hazırlanıyor.', 'The first stories are being prepared.'))));
  }
  stories.forEach((s, i) => grid.append(storyCard(goal, level, res, s, i)));
  view.append(h('section', { class: 'main' },
    crumbs([[t('Kütüphane', 'Library'), href()], [L(level.title), href(goal.id, level.id)], [L(res.title), null]]),
    h('h2', null, L(res.title)),
    h('p', { class: 'lead' }, `${L(level.title)} · ${L(goal.title)}`),
    grid));
}

export function crumbs(items: Array<[string, string | null]>): HTMLElement {
  const c = h('div', { class: 'crumbs' });
  items.forEach(([label, link], i) => {
    if (i) c.append(h('i', null, '›'));
    c.append(link ? h('a', { href: link }, label) : h('span', null, label));
  });
  return c;
}

function storyCard(goal: Goal, level: Level, res: Resource, s: Story, i: number): HTMLElement {
  const link = href(goal.id, level.id, res.id, s.id);
  const cover = h('div', { class: 'cv' });
  if (s.cover) cover.append(h('img', { src: media(s.cover), alt: '' }));
  if (s.level) cover.append(h('span', { class: 'lvb' }, levelName(s.level)));
  const share = h('a', {
    class: 'share', target: '_blank', rel: 'noopener', title: 'WhatsApp', 'aria-label': 'WhatsApp',
    href: 'https://wa.me/?text=' + encodeURIComponent(`${s.titleEn || L(s.title)} – ${location.origin}${location.pathname}${link}`),
  }, '↗');
  const card = h('a', { class: 'sc', href: link },
    cover,
    h('div', { class: 'scb' },
      h('span', { class: 'no' }, String(i + 1)),
      h('h3', null, L(s.title)),
      s.summary ? h('p', null, L(s.summary)) : null,
      h('div', { class: 'm' }, h('span', null, s.minutes ? `${s.minutes} ${t('dk', 'min')}` : ''), h('span', null, t('Oku →', 'Read →')))));
  return h('div', { class: 'scw' }, card, share);
}
