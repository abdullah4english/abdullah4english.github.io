import './style.css';
import { clear, h } from './dom';
import { getLang, onLang, t } from './i18n';
import { loadCatalog, findGoal, findLevel, findResource, loadStories } from './data';
import { parseRoute } from './router';
import { buildShell, refreshShell } from './views/shell';
import { renderLanding } from './views/landing';
import { renderStories } from './views/stories';
import { renderReader, leaveReader } from './views/reader';

const app = document.getElementById('app') as HTMLElement;
document.documentElement.lang = getLang();
const shell = buildShell(app);

async function render(): Promise<void> {
  const view = shell.view;
  refreshShell(shell);
  leaveReader();
  try {
    const cat = await loadCatalog();
    const r = parseRoute();
    const goal = findGoal(cat, r.goal);
    const level = goal && findLevel(goal, r.level);
    const res = level && findResource(level, r.res);
    if (goal && level && res && res.type === 'stories' && !res.soon) {
      if (r.item) {
        const story = (await loadStories(res)).find((x) => x.id === r.item);
        if (story) { renderReader(view, goal, level, res, story); window.scrollTo(0, 0); return; }
        location.hash = `#/${goal.id}/${level.id}/${res.id}`;
        return;
      }
      await renderStories(view, goal, level, res);
      window.scrollTo(0, 0);
      return;
    }
    renderLanding(view, cat, r);
    if (location.hash.length > 2) window.scrollTo(0, 0);
  } catch {
    clear(view);
    view.append(h('div', { class: 'empty' }, h('b', null, t('Çok yakında', 'Coming soon')),
      h('span', null, t('Yeni kaynaklar buraya ekleniyor.', 'New resources are being added here.'))));
  }
  document.title = 'Abdullah Free Library';
}

window.addEventListener('hashchange', () => { void render(); });
onLang(() => { void render(); });
void render();
