// The shared frame of every page: head tags, top bar, menu, footer and bottom navigation.
// Each HTML file holds only its title, description and <main>.
import type { Plugin } from 'vite';
import { icon } from '../src/ui/icons.ts';
import { TOOLS } from '../src/tools-list.ts';

export const SITE = 'https://ashwithfrank.github.io/polo-web/';
export const PLAY = 'https://play.google.com/store/apps/details?id=com.aos.polo';
export const REPO = 'https://github.com/ashwithfrank/polo-web';
export const FEEDBACK = `${REPO}/issues/new?title=Feedback%3A%20`;

export function layout(base: string): Plugin {
  const home = base;
  const about = `${base}about.html`;
  const settings = `${base}settings.html`;

  return {
    name: 'polo-layout',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const path = ctx.path.replace(/^\//, '').replace(/^index\.html$/, '');
        const file = path.split('/').pop()!.replace('.html', '') || 'home';
        const title = /<title>(.*?)<\/title>/s.exec(html)![1];
        const description = /name="description" content="([^"]*)"/.exec(html)![1];
        const image = file === '404' || file === 'settings' ? 'home' : file;

        const current = (name: string) => (name === file ? ' aria-current="page"' : '');
        const link = (href: string, name: string, glyph: string, label: string) =>
          `<a href="${href}"${current(name)}>${icon(glyph)}<span>${label}</span></a>`;

        const head = `
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#FFF6E9">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Polo Web Tools">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${SITE}${path}">
  <meta property="og:image" content="${SITE}og/${image}.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${title}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/icons/favicon.png">
  <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
  <script src="/theme.js"></script>`;

        const header = `
  <a class="skip" href="#content">Skip to content</a>
  <header class="topbar">
    <div class="wrap">
      <a class="brand" href="${home}"><img src="/icons/mark.png" alt="" width="32" height="31"><span>Polo Web Tools</span></a>
      <nav class="toplinks" aria-label="Main">
        <a href="${home}"${current('home')}>Home</a>
        <a href="${settings}"${current('settings')}>Settings</a>
        <a href="${about}"${current('about')}>About</a>
      </nav>
      <button class="iconbtn" type="button" data-share aria-label="Share">${icon('share')}</button>
      <button class="iconbtn" type="button" id="theme" aria-label="Switch theme">${icon('moon', 'moon')}${icon('sun', 'sun')}</button>
      <button class="iconbtn" type="button" data-menu aria-label="Menu">${icon('menu')}</button>
    </div>
  </header>`;

        const after = `
  <footer class="wrap">
    <p>Your files are processed on this device and never uploaded.</p>
    <p><a href="${about}">About and privacy</a> &middot; <a href="${FEEDBACK}" rel="noopener">Feedback</a> &middot; <a href="${PLAY}" rel="noopener">Polo for Android</a> &middot; AlphaOmega Studio</p>
  </footer>

  <nav class="bottomnav" aria-label="Main">
    ${link(home, 'home', 'home', 'Home')}
    <button type="button" data-menu>${icon('grid')}<span>Tools</span></button>
    ${link(settings, 'settings', 'settings', 'Settings')}
    ${link(about, 'about', 'info', 'About')}
  </nav>

  <dialog class="drawer" id="menu" aria-label="Menu">
    <div class="drawer-head">
      <strong>Menu</strong>
      <button class="iconbtn" type="button" data-close aria-label="Close menu">${icon('close')}</button>
    </div>
    <nav>
      ${link(home, 'home', 'home', 'Home')}
      <p>Tools</p>
      ${TOOLS.map((t) => link(`${base}tools/${t.page}.html`, t.page, t.icon, t.name)).join('\n      ')}
      <p>More</p>
      ${link(settings, 'settings', 'settings', 'Settings')}
      ${link(about, 'about', 'info', 'About')}
      <button type="button" data-share>${icon('share')}<span>Share this site</span></button>
      <a href="${FEEDBACK}" rel="noopener">${icon('chat')}<span>Send feedback</span></a>
      <button type="button" data-install hidden>${icon('download')}<span>Install app</span></button>
      <a href="${PLAY}" rel="noopener">${icon('phone')}<span>Polo for Android</span></a>
    </nav>
  </dialog>

  <div class="toast" id="toast" role="status" hidden><span></span><button class="btn" type="button" hidden>Reload</button></div>`;

        return html
          .replace('<head>', `<head>${head}`)
          .replace('<main>', `${header}\n  <main class="wrap" id="content">`)
          .replace('</main>', `</main>${after}`);
      },
    },
  };
}
