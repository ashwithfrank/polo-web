import './ui/shell';
import { TOOLS } from './tools-list';
import { icon } from './ui/icons';

const grid = document.getElementById('tools');
if (grid) {
  grid.innerHTML = TOOLS.map(
    (t) => `<li><a class="card tool" href="tools/${t.page}.html">
      <span class="badge">${icon(t.icon)}</span>
      <span><strong>${t.name}</strong><span>${t.text}</span></span></a></li>`,
  ).join('');
}
