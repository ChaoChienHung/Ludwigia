import { useEffect, useState } from 'react';

// Portals follows the main site's language preference (localStorage `site_lang_v1`,
// same normalisation as core/script.js). It is a separate page, so it reads the value on load
// and re-reads it when another tab changes it (`storage` event).
export type Lang = 'zh-Hant' | 'zh-Hans' | 'en';
export type LocalizedText = Record<Lang, string>;

export const LANG_KEY = 'site_lang_v1';

export function normalizeLang(value: string | null | undefined): Lang {
  const raw = String(value || '').trim().toLowerCase();
  if (raw === 'zh-hans' || raw === 'zh-cn' || raw === 'zh-sg') return 'zh-Hans';
  if (raw.startsWith('zh')) return 'zh-Hant';
  if (raw.startsWith('en')) return 'en';
  return 'zh-Hant';
}

export function readLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved) return normalizeLang(saved);
  } catch {
    /* storage unavailable */
  }
  return normalizeLang(typeof navigator !== 'undefined' ? navigator.language : 'zh-Hant');
}

export function useLang(): Lang {
  const [lang, setLang] = useState<Lang>(readLang);
  useEffect(() => {
    const sync = () => setLang(readLang());
    window.addEventListener('storage', sync);
    window.addEventListener('ludwig-language-changed', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('ludwig-language-changed', sync);
    };
  }, []);
  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
    document.title = UI.pageTitle[lang];
  }, [lang]);
  return lang;
}

/** Interpolate `{name}` placeholders */
export function fmt(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}

const L = (zhHant: string, zhHans: string, en: string): LocalizedText => ({
  'zh-Hant': zhHant,
  'zh-Hans': zhHans,
  en,
});

// All UI copy in one place. One concrete sentence per item; no adjective stacks.
export const UI = {
  pageTitle: L('傳送門 · Ludwigia', '传送门 · Ludwigia', 'Portals · Ludwigia'),
  brand: L('Portals', 'Portals', 'Portals'),
  home: L('Ludwigia', 'Ludwigia', 'Ludwigia'),
  goHome: L('回到 Ludwigia 首頁', '回到 Ludwigia 首页', 'Back to the Ludwigia home page'),
  resetView: L('回到起點', '回到起点', 'Back to start'),
  soundOn: L('開啟音效', '开启音效', 'Sound on'),
  soundOff: L('關閉音效', '关闭音效', 'Sound off'),


  loadError: L('傳送門資料載入失敗，請重新整理頁面。', '传送门数据加载失败，请重新整理页面。', 'Could not load the portals. Please reload the page.'),
  enter: L('進入', '进入', 'Enter'),
  sealed: L('尚未開放', '尚未开放', 'Not open yet'),
  sealedNotice: L('{name} 尚未開放', '{name} 尚未开放', '{name} is not open yet'),
  clickToEnter: L('點擊進入', '点击进入', 'Click to enter'),
  warping: L('前往', '前往', 'Going to'),
  cancelWarp: L('取消（Esc）', '取消（Esc）', 'Cancel (Esc)'),
  portalAria: L('傳送門：{name}，進入 {dest}', '传送门：{name}，进入 {dest}', 'Portal: {name}, enters {dest}'),
  portalSealedAria: L('傳送門：{name}，尚未開放', '传送门：{name}，尚未开放', 'Portal: {name}, not open yet'),

  panLeft: L('往左', '往左', 'Pan left'),
  panRight: L('往右', '往右', 'Pan right'),
  minimapHint: L('拖曳或滾輪平移 · 點圓點跳轉', '拖动或滚轮平移 · 点圆点跳转', 'Drag or scroll to pan · click a dot to jump'),
  swipeHint: L('左右滑動切換', '左右滑动切换', 'Swipe to switch'),
  jumpTo: L('跳到 {name}', '跳到 {name}', 'Jump to {name}'),

  timeOfDay: L('時段', '时段', 'Time of day'),
  autoCycle: L('自動輪替', '自动轮替', 'Auto cycle'),
  pauseCycle: L('暫停自動輪替', '暂停自动轮替', 'Pause auto cycle'),
  resumeCycle: L('恢復自動輪替', '恢复自动轮替', 'Resume auto cycle'),
  openHud: L('調整時段', '调整时段', 'Change time of day'),
  closeHud: L('收合', '收合', 'Collapse'),
  phase: {
    dawn: L('清晨', '清晨', 'Dawn'),
    day: L('正午', '正午', 'Noon'),
    dusk: L('黃昏', '黄昏', 'Dusk'),
    night: L('夜晚', '夜晚', 'Night'),
  },
} as const;
