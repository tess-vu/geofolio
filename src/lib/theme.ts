export const PREFS_KEY = 'tv:prefs';

/**
 * Inline <head> Script: Applies a persisted daylight/UV choice before paint (UV when unset), sets data-js, wires every [data-theme-toggle]. ES5-safe.
 */
export function themeScript(): string {
  return `(function(){var d=document.documentElement,p={};
try{p=JSON.parse(localStorage.getItem('${PREFS_KEY}')||'{}')||{}}catch(e){}
function apply(){var th=p.theme==='daylight'?'daylight':'uv';
d.setAttribute('data-theme',th);
var b=document.querySelectorAll('[data-theme-toggle]');for(var i=0;i<b.length;i++)b[i].setAttribute('aria-pressed',th==='uv'?'true':'false');}
function save(){try{localStorage.setItem('${PREFS_KEY}',JSON.stringify(p))}catch(e){}}
d.setAttribute('data-js','');apply();
document.addEventListener('DOMContentLoaded',apply);
window.addEventListener('storage',function(e){if(e.key==='${PREFS_KEY}'){try{p=JSON.parse(e.newValue||'{}')||{}}catch(x){p={}}apply();}});
document.addEventListener('click',function(e){var el=e.target&&e.target.closest?e.target.closest('[data-theme-toggle]'):null;
if(!el)return;p.theme=d.getAttribute('data-theme')==='uv'?'daylight':'uv';save();apply();});
})();`;
}
