// Small line icons, drawn for this site on a 24×24 grid.
const PATHS: Record<string, string> = {
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  home: 'M4 11l8-7 8 7M6 10v10h12V10',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
  info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7.5v.5',
  share: 'M12 15V4M8 8l4-4 4 4M6 12H5v8h14v-8h-1',
  chat: 'M4 5h16v11H9l-5 4z',
  download: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  phone: 'M7 3h10v18H7zM11 18h2',
  sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  moon: 'M20 14A8 8 0 019.5 4 8 8 0 1020 14z',
  image: 'M4 5h16v14H4zM4 16l5-5 5 5 2-2 4 4M15.5 9v.5',
  merge: 'M5 4v5l7 5 7-5V4M12 14v7M9 18l3 3 3-3',
  pages: 'M8 3h11v14H8zM5 7v14h11',
  swap: 'M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4',
  export: 'M6 3h9l4 4v5M6 3v18h6M16 14v7M13 18l3 3 3-3',
  shield: 'M12 3l8 3v5c0 5-3.5 8.500-8 10-4.500-1.500-8-5-8-10V6zM8.500 12l2.500 2.500 4.500-5',
};

export const icon = (name: string, className = '') =>
  `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`;
