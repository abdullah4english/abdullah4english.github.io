import { h, clear } from '../dom';
import { L, t } from '../i18n';
import { href } from '../router';
import { media } from '../data';
import { isDone, markDone } from '../store';
import type { Goal, Level, Resource, Story } from '../types';

type PageType = 'intro' | 'cover' | 'toc' | 'words' | 'read' | 'tr' | 'quiz' | 'ans';
interface Page { t: PageType; i?: number; review?: boolean }

const position = new Map<string, number>();
let keyHandler: ((k: string) => void) | null = null;
let keysBound = false;

function buildPages(s: Story): Page[] {
  const pages: Page[] = [{ t: 'intro' }, { t: 'cover' }, { t: 'toc' }, { t: 'words' }];
  s.chapters.forEach((_, i) => { pages.push({ t: 'read', i }, { t: 'tr', i }); });
  pages.push({ t: 'words', review: true }, { t: 'quiz' }, { t: 'ans' });
  return pages;
}

function wordsPage(s: Story, review: boolean): HTMLElement {
  const table = h('div', { class: 'words' },
    ...s.vocab.map((w) => h('div', { class: 'w' }, h('b', null, w.en), h('span', null, w.tr))));
  return h('div', { class: 'in' },
    h('h3', { class: 'ph' }, review ? t('Kelimeleri tekrar et', 'Review the words') : t('Önemli kelimeler', 'Important words')), table);
}

function introPage(): HTMLElement {
  const tips = [
    t('Önce bölümü Türkçe çeviri olmadan, İngilizce oku. Kendini kaybolmuş hissedersen çeviri sayfasına geç.', 'First read the chapter in English without the translation. If you feel lost, go to the translation page.'),
    t('Asıl amaç her kelimeyi ezberlemek değil; hikâyeyi anlamak ve akıcı okumak.', 'The main goal is not to memorize every word, but to understand the story and read fluently.'),
    t('Hikâye bitince kelimelere bir kez daha bak; böylece aklında kalırlar.', 'After the story, review the words once more so you remember them.'),
    t('Soruları cevapla, sonra bir sonraki sayfadan cevaplarını kontrol et.', 'Answer the questions, then check your answers on the next page.'),
  ];
  return h('div', { class: 'in' },
    h('img', { class: 'me-s', src: '/abdullah_circle.jpg', alt: '' }),
    h('h2', { class: 'brand' }, 'Abdullah Free Library'),
    h('h3', { class: 'ph' }, t('Hikâyenin ardındaki fikir', 'The idea behind the stories')),
    h('p', null, t(
      'Okumak, İngilizceni geliştirmenin en güçlü yollarından biridir. Hikâyeler kelimeleri bir olayla birlikte hatırlamana yardım eder; bu yüzden kelimeler aklında çok daha uzun kalır. Burada seviyene uygun hikâyeleri bulabilir, her bölümü sesli dinleyebilir ve sayfalar arasında oklarla geçebilirsin.',
      'Reading is one of the strongest ways to improve your English. Stories help you remember words together with an event, so the words stay in your mind much longer. Here you can find stories for your level, listen to every chapter, and move between pages with the arrows.')),
    h('h3', { class: 'ph' }, t('Okurken dikkat et', 'Important reading tips')),
    h('ul', { class: 'tips' }, ...tips.map((x) => h('li', null, x))),
    h('p', { class: 'wish' }, t('Bu hikâyenin İngilizcen için güçlü bir adım olmasını diliyorum!', 'I hope this story is a strong step for your English!')),
    h('div', { class: 'sign' }, 'Abdullah Raafat'));
}

export function renderReader(view: HTMLElement, goal: Goal, level: Level, res: Resource, s: Story): void {
  clear(view);
  view.className = 'v-reader';
  const pages = buildPages(s);
  let idx = position.get(s.id) ?? 0;
  if (idx >= pages.length) idx = 0;
  let audio: HTMLAudioElement | null = null;
  let audioBtn: HTMLButtonElement | null = null;
  const base = href(goal.id, level.id, res.id);
  const title = s.titleEn || L(s.title);

  const stopAudio = (): void => {
    if (audio) audio.pause();
    audio = null;
    audioBtn = null;
  };

  const top = h('div', { class: 'bk-top' },
    h('a', { class: 'bk-btn', href: base }, '← ' + t('Kütüphane', 'Library')),
    h('div', { class: 'bk-title' }, title),
    h('a', {
      class: 'bk-btn bk-share', target: '_blank', rel: 'noopener',
      href: 'https://wa.me/?text=' + encodeURIComponent(`${title} – ${location.origin}${location.pathname}${href(goal.id, level.id, res.id, s.id)}`),
    }, '↗ ' + t('Paylaş', 'Share')),
    h('img', { class: 'bk-me', src: '/abdullah_circle.jpg', alt: 'Abdullah Raafat', width: 44, height: 44 }));

  const prev = h('button', { class: 'bk-side', type: 'button', 'aria-label': 'Previous' }, '‹');
  const next = h('button', { class: 'bk-side', type: 'button', 'aria-label': 'Next' }, '›');
  const card = h('div', { class: 'bk-page' });
  const stage = h('div', { class: 'bk-stage' }, prev, card, next);
  const bp = h('button', { class: 'bk-btn bk-mob', type: 'button' }, '‹ ' + t('Geri', 'Back'));
  const bn = h('button', { class: 'bk-btn bk-mob', type: 'button' }, t('İleri', 'Next') + ' ›');
  const cnt = h('div', { class: 'bk-count' });
  const bar = h('div', { class: 'bk-bar' }, bp, cnt, bn);
  view.append(top, stage, bar);

  const go = (n: number): void => {
    if (n < 0 || n >= pages.length) return;
    idx = n;
    position.set(s.id, n);
    draw();
  };

  const pageOf = (type: PageType, i?: number): number => pages.findIndex((p) => p.t === type && (i === undefined || p.i === i) && !(type === 'words' && !p.review));

  function toc(): HTMLElement {
    const list = h('div', { class: 'toc' });
    const row = (label: string, n: number): void => {
      list.append(h('button', { class: 'tr-row', type: 'button', onclick: () => go(n) }, h('span', null, label), h('b', null, String(n + 1))));
    };
    s.chapters.forEach((c, i) => row(`${t('Bölüm ', 'Chapter ')}${i + 1}: ${c.title}`, pageOf('read', i)));
    row(t('Kelimeleri tekrar et', 'Review the words'), pageOf('words'));
    row(t('Okuduğunu anlama soruları', 'Reading Check'), pageOf('quiz'));
    row(t('Cevaplar', 'Answers'), pageOf('ans'));
    return h('div', { class: 'in' }, h('h3', { class: 'ph' }, t('HİKÂYE İÇERİĞİ', 'STORY CONTENT')), list);
  }

  function readPage(i: number): HTMLElement {
    const c = s.chapters[i];
    const d = h('div', { class: 'in' }, h('h3', { class: 'ch' }, `${t('Bölüm ', 'Chapter ')}${i + 1}: ${c.title}`));
    if (c.img) d.append(h('img', { class: 'chimg', src: media(c.img), alt: '' }));
    if (c.audio) {
      const src = media(c.audio);
      const btn = h('button', { class: 'aud', type: 'button', 'aria-label': t('Bölümü dinle', 'Listen to the chapter') }, '🔊');
      btn.onclick = () => {
        if (audio && audioBtn === btn) { stopAudio(); btn.textContent = '🔊'; return; }
        stopAudio();
        const a = new Audio(src);
        audio = a; audioBtn = btn; btn.textContent = '⏸';
        const reset = (): void => { btn.textContent = '🔊'; if (audio === a) { audio = null; audioBtn = null; } };
        a.onended = reset; a.onerror = reset;
        a.play().catch(reset);
      };
      d.append(h('div', { class: 'audw' }, btn, h('span', null, t('Bölümü dinle', 'Listen to the chapter'))));
    }
    c.paras.forEach((p) => d.append(h('p', { class: 'para' }, p.map((x) => x.en).join(' '))));
    return d;
  }

  function trPage(i: number): HTMLElement {
    const c = s.chapters[i];
    const rows = h('div', { class: 'rows' });
    c.paras.forEach((p) => p.forEach((x) => rows.append(h('div', { class: 'e' }, x.en), h('div', { class: 't' }, x.tr))));
    return h('div', { class: 'in trp' },
      h('div', { class: 'corner' }, t('Çeviri sayfası – ihtiyacın olduğunda kullan', 'Translation page – use it when you need it')),
      h('h3', { class: 'ch2' }, `${t('Bölüm ', 'Chapter ')}${i + 1}: ${c.title} · ${c.tr}`), rows);
  }

  function quizPage(): HTMLElement {
    const d = h('div', { class: 'in' }, h('h3', { class: 'ph' }, t('Okuduğunu anlama', 'Reading Check')),
      h('p', { class: 'note' }, t('Hikâyeye göre doğru cevabı seç. Cevaplar bir sonraki sayfada.', 'Choose the correct answer. The answers are on the next page.')));
    s.questions.forEach((q, qi) => d.append(h('div', { class: 'q' }, h('p', null, `${qi + 1}. ${q.q}`),
      ...q.options.map((o, k) => h('div', { class: 'o' }, `${'ABC'.charAt(k)}) ${o}`)))));
    return d;
  }

  function ansPage(): HTMLElement {
    const d = h('div', { class: 'in' }, h('h3', { class: 'ph' }, t('Cevaplar', 'Answers')));
    s.questions.forEach((q, qi) => d.append(h('div', { class: 'q' }, h('p', null, `${qi + 1}. ${q.q}`),
      h('div', { class: 'ok' }, `✓ ${'ABC'.charAt(q.answer)}) ${q.options[q.answer]}`))));
    const fin = h('button', { class: 'cta solid', type: 'button' }, isDone(s.id) ? t('Tamamlandı!', 'Done!') : t('✓ Tamamladım', '✓ Mark as done'));
    fin.onclick = () => { markDone(s.id); fin.textContent = t('Tamamlandı!', 'Done!'); };
    d.append(fin);
    return d;
  }

  function coverPage(): HTMLElement {
    const d = h('div', { class: 'in cvp' });
    if (s.cover) d.append(h('img', { src: media(s.cover), alt: title }));
    d.append(h('div', { class: 'cvm' }, `${s.chapters.length} ${t('bölüm', 'chapters')} · ${t('Temel seviye', 'Basic level')}`));
    return d;
  }

  function draw(): void {
    stopAudio();
    clear(card);
    const p = pages[idx];
    card.className = `bk-page bkp-${p.t}`;
    switch (p.t) {
      case 'intro': card.append(introPage()); break;
      case 'cover': card.append(coverPage()); break;
      case 'toc': card.append(toc()); break;
      case 'words': card.append(wordsPage(s, !!p.review)); break;
      case 'read': card.append(readPage(p.i as number)); break;
      case 'tr': card.append(trPage(p.i as number)); break;
      case 'quiz': card.append(quizPage()); break;
      case 'ans': card.append(ansPage()); break;
    }
    card.scrollTop = 0;
    cnt.textContent = `${idx + 1} / ${pages.length}`;
    prev.disabled = bp.disabled = idx === 0;
    next.disabled = bn.disabled = idx === pages.length - 1;
  }

  prev.onclick = bp.onclick = () => go(idx - 1);
  next.onclick = bn.onclick = () => go(idx + 1);

  let startX: number | null = null;
  card.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  card.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 70) go(idx + (dx < 0 ? 1 : -1));
  }, { passive: true });

  keyHandler = (k) => { if (k === 'ArrowRight') go(idx + 1); else if (k === 'ArrowLeft') go(idx - 1); };
  if (!keysBound) {
    keysBound = true;
    document.addEventListener('keydown', (e) => keyHandler?.(e.key));
  }
  draw();
}

/** Called when leaving the reader so arrow keys stop paging. */
export function leaveReader(): void { keyHandler = null; }
