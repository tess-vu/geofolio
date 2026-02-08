import { DEFAULTS, PALETTE_IDS } from '../styles/palettes.ts';
import { FONT_DEFAULTS, FONT_OPTIONS } from '../data/fonts.ts';

export const PREFS_KEY = 'tv:prefs';

/**
 * Inline <head> script, runs before first paint:
 * reads prefs from localStorage, falls back to prefers-color-scheme (dark -> UV), sets
 * data-theme / data-palette / data-flip / --tint / font vars on <html>, wires every [data-theme-toggle].
 * Exposes window.__prefs { get, set, reset, defaults, ids } for /style dev panel. ~3.5 KB, ES5-safe
 */
export function bootstrapScript(): string {
  const fonts = Object.fromEntries(FONT_OPTIONS.map(({ id, stack }) => [id, stack]));
  const cfg = JSON.stringify({ key: PREFS_KEY, ids: PALETTE_IDS, d: DEFAULTS, fonts, fd: FONT_DEFAULTS });
  return `(function(){var C=${cfg},d=document.documentElement,p={};
try{p=JSON.parse(localStorage.getItem(C.key)||'{}')||{}}catch(e){}
var mq=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
function font(k){var id=p[k];return Object.prototype.hasOwnProperty.call(C.fonts,id)?C.fonts[id]:C.fonts[C.fd[k]]}
function apply(){var th=p.theme==='uv'||p.theme==='daylight'?p.theme:(mq&&mq.matches?'uv':'daylight');
d.setAttribute('data-theme',th);
d.setAttribute('data-palette',C.ids.indexOf(p.palette)>-1?p.palette:C.d.palette);
d.setAttribute('data-flip',p.flip===true?'true':'false');
var t=typeof p.tint==='number'&&p.tint>=0&&p.tint<=1?p.tint:C.d.tint;d.style.setProperty('--tint',String(t));
d.style.setProperty('--font-text',font('fontText'));
d.style.setProperty('--font-display',font('fontDisplay'));
d.style.setProperty('--font-mono',font('fontMono'));
var b=document.querySelectorAll('[data-theme-toggle]');for(var i=0;i<b.length;i++)b[i].setAttribute('aria-pressed',th==='uv'?'true':'false');
try{d.dispatchEvent(new CustomEvent('prefschange'))}catch(e){}}
function save(){try{localStorage.setItem(C.key,JSON.stringify(p))}catch(e){}}
d.setAttribute('data-js','');apply();
if(mq&&mq.addEventListener)mq.addEventListener('change',function(){if(!p.theme)apply()});
window.addEventListener('storage',function(e){if(e.key===C.key){try{p=JSON.parse(e.newValue||'{}')||{}}catch(x){p={}}apply()}});
document.addEventListener('DOMContentLoaded',apply);
document.addEventListener('click',function(e){var el=e.target&&e.target.closest?e.target.closest('[data-theme-toggle]'):null;
if(!el)return;p.theme=d.getAttribute('data-theme')==='uv'?'daylight':'uv';save();apply()});
window.__prefs={get:function(){return JSON.parse(JSON.stringify(p))},
set:function(n){for(var k in n)if(Object.prototype.hasOwnProperty.call(n,k)){if(n[k]===null)delete p[k];else p[k]=n[k]}save();apply()},
reset:function(){p={};try{localStorage.removeItem(C.key)}catch(e){}apply()},defaults:C.d,ids:C.ids};
})();`;
}
