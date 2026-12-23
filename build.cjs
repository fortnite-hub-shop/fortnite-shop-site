/*
 * בונה עמוד סטטי מעודכן מתוך ה-API של פורטנייט.
 * רץ גם ב-GitHub Actions (כל 3 שעות) וגם ידנית:  node build.cjs
 * אין תלויות חיצוניות. אם אין אינטרנט — נשאר הדף הקיים.
 */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const API = 'https://fortnite-api.com/v2/shop?language=en';
const TEMPLATE = path.join(ROOT, 'site', 'template.html');
const OUT_DIR = path.join(ROOT, 'docs');
const OUT = path.join(OUT_DIR, 'index.html');

const RARITY = {
  common: '#8b97a3', uncommon: '#4fae3e', rare: '#2f9be0', epic: '#b45bea',
  legendary: '#f08a2c', mythic: '#f5d13b', exotic: '#ff6a8e', icon: '#4fe3e4',
  starwars: '#3d7bff', marvel: '#e23b3b', dc: '#7b8a9e', gaming: '#8a5cf5',
  creator: '#f26bd8', dark: '#b02cff', frozen: '#7fdcff', lava: '#ff7a3d',
  slurp: '#39e0c4', shadow: '#8b5cf6'
};

function seriesColor(item) {
  const s = (item && item.series && (item.series.value || '')) || '';
  if (/star wars/i.test(s)) return '#3d7bff';
  if (/marvel/i.test(s)) return '#e23b3b';
  if (/dc/i.test(s)) return '#7b8a9e';
  if (/icon/i.test(s)) return '#4fe3e4';
  if (/gaming/i.test(s)) return '#8a5cf5';
  if (/creator/i.test(s)) return '#f26bd8';
  if (/mercedes/i.test(s)) return '#c8c8c8';
  return null;
}
function colorOf(e) {
  const p = (e.brItems && e.brItems[0]) || (e.cars && e.cars[0]) || null;
  if (!p) return e.tracks ? '#8b5cf6' : '#4fe3e4';
  return seriesColor(p) || RARITY[(p.rarity && p.rarity.value) || ''] || '#8b97a3';
}
function imageOf(e) {
  if (e.bundle && e.bundle.image) return e.bundle.image;
  const it = e.brItems && e.brItems[0];
  if (it && it.images) {
    if (it.images.featured) return it.images.featured;
    if (it.images.icon) return it.images.icon;
    if (it.images.smallIcon) return it.images.smallIcon;
  }
  if (e.newDisplayAsset && e.newDisplayAsset.renderImages && e.newDisplayAsset.renderImages[0]) {
    return e.newDisplayAsset.renderImages[0].image;
  }
  if (e.tracks && e.tracks[0]) return e.tracks[0].albumArt;
  const car = e.cars && e.cars[0];
  if (car && car.images) return car.images.large || car.images.small;
  const ins = e.instruments && e.instruments[0];
  if (ins && ins.images) return ins.images.large || ins.images.small;
  return null;
}
function nameOf(e) {
  if (e.bundle && e.bundle.name) return e.bundle.name;
  if (e.tracks && e.tracks[0]) return e.tracks[0].title;
  if (e.brItems && e.brItems.length) {
    const f = e.brItems[0].name;
    return e.brItems.length > 1 ? f + ' +' + (e.brItems.length - 1) : f;
  }
  if (e.cars && e.cars.length) {
    const c = e.cars[0].name;
    return e.cars.length > 1 ? c + ' +' + (e.cars.length - 1) : c;
  }
  if (e.instruments && e.instruments.length) return e.instruments[0].name;
  const m = /1 x (.*?) for/.exec(e.devName || '');
  return m ? m[1] : (e.devName || 'Unknown');
}
function subOf(e) {
  if (e.bundle) return 'באנדל';
  if (e.tracks && e.tracks[0]) return 'ג׳אם טראק · ' + (e.tracks[0].artist || '');
  if (e.instruments && e.instruments[0]) return 'כלי נגינה';
  if (e.cars && e.cars[0]) return 'רכב';
  const it = e.brItems && e.brItems[0];
  if (it && it.type) {
    const map = {
      outfit: 'סקין', backpack: 'גב', pickaxe: 'קוטף', emote: 'אמוט',
      emoji: 'אימוטי', wrap: 'ריפוד', glider: 'גלידר', shoe: 'נעליים',
      sidekick: 'לוויין', loadingscreen: 'מסך טעינה'
    };
    return map[it.type.value] || it.type.displayValue || '';
  }
  return '';
}
function sectionOf(e) {
  if (e.tracks) return 'tracks';
  if (e.instruments) return 'instruments';
  if (e.cars) return 'cars';
  if (e.bundle) return 'bundles';
  const t = e.brItems && e.brItems[0] && e.brItems[0].type && e.brItems[0].type.value;
  if (t === 'outfit') return 'outfits';
  if (t === 'backpack') return 'backblings';
  if (t === 'pickaxe') return 'pickaxes';
  if (t === 'emote' || t === 'emoji') return 'emotes';
  if (t === 'wrap') return 'wraps';
  if (t === 'glider') return 'gliders';
  if (t === 'shoe') return 'shoes';
  if (t === 'sidekick') return 'sidekicks';
  return 'other';
}

function galleryOf(e) {
  const out = [], seen = {};
  function add(u, l) {
    if (!u || seen[u] || out.length >= 14) return;
    seen[u] = 1;
    out.push({ u, l: l || 'תמונה' });
  }
  const it = e.brItems && e.brItems[0];
  if (it && it.images) {
    add(it.images.featured, 'פוזה');
    add(it.images.icon, 'אייקון');
  }
  if (e.newDisplayAsset && e.newDisplayAsset.renderImages) {
    e.newDisplayAsset.renderImages.forEach(r => { if (r && r.image) add(r.image, 'רנדר'); });
  }
  if (it && it.variants) {
    it.variants.forEach(v => (v.options || []).forEach(o => add(o.image, 'סטייל · ' + (o.name || v.channel || ''))));
  }
  if (it && it.images) {
    if (it.images.lego) add(it.images.lego.large || it.images.lego.small, 'LEGO');
    if (it.images.bean) add(it.images.bean.large || it.images.bean.small, 'בין');
  }
  if (e.bundle && e.bundle.image) add(e.bundle.image, 'באנדל');
  const car = e.cars && e.cars[0];
  if (car && car.images) { add(car.images.large, 'גדול'); add(car.images.small, 'קטן'); }
  const ins = e.instruments && e.instruments[0];
  if (ins && ins.images) { add(ins.images.large, 'גדול'); add(ins.images.small, 'קטן'); }
  if (e.tracks && e.tracks[0]) add(e.tracks[0].albumArt, 'עטיפה');
  return out;
}

function buildModel(data) {
  const items = [];
  let deals = 0;
  data.entries.forEach(e => {
    const img = imageOf(e);
    if (!img) return;
    const it = e.brItems && e.brItems[0];
    const item = {
      n: nameOf(e), s: subOf(e), i: img, c: colorOf(e),
      p: e.finalPrice || 0, r: e.regularPrice || 0,
      ne: !!(e.banner && /new/i.test(e.banner.value || '')),
      bu: !!e.bundle, sec: sectionOf(e),
      d: (it && it.description) || '',
      ra: (it && it.rarity && it.rarity.displayValue) || '',
      se: (it && it.series && it.series.displayValue) || '',
      st: (it && it.set && it.set.name) || '',
      y: (it && it.showcaseVideo) || '',
      em: (function(){ const t=((it&&it.type&&it.type.value)||'').toLowerCase(); return t.includes('emote') || t.includes('dance'); })(),
      g: galleryOf(e),
      _i: items.length
    };
    if (item.r > item.p) deals++;
    items.push(item);
  });
  return {
    hash: data.hash || '',
    date: data.date || '',
    savedAt: Date.parse(data.date || '') || Date.now(),
    total: items.length,
    deals,
    items
  };
}

async function getShop() {
  if (process.env.SHOP_JSON) {
    console.log('using SHOP_JSON =', process.env.SHOP_JSON);
    return JSON.parse(fs.readFileSync(process.env.SHOP_JSON, 'utf8'));
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 45000);
  try {
    const res = await fetch(API + '&t=' + Date.now(), {
      signal: ctrl.signal,
      headers: { 'User-Agent': 'fortnite-shop-site/1.0' }
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

(async function main() {
  let raw;
  try {
    raw = await getShop();
  } catch (err) {
    console.error('fetch failed:', err && err.message ? err.message : err);
    if (fs.existsSync(OUT)) {
      console.log('keeping existing docs/index.html as-is');
      process.exit(0);
    }
    process.exit(1);
  }

  if (!raw || raw.status !== 200 || !raw.data || !raw.data.entries) {
    console.error('bad payload');
    process.exit(1);
  }

  const model = buildModel(raw.data);
  const json = JSON.stringify(model).replace(/</g, '\\u003c');

  let html = fs.readFileSync(TEMPLATE, 'utf8');
  const dateHe = model.date ? model.date.slice(0, 10).split('-').reverse().join('/') : '';
  html = html
    .replace('<title>Fortnite Item Shop · חי</title>',
             '<title>Fortnite Item Shop · ' + dateHe + '</title>')
    .replace('<!--SHOP_MODEL-->', '<script>window.__SHOP_MODEL__=' + json + ';</script>');

  if (html.indexOf('window.__SHOP_MODEL__=') === -1) {
    console.error('template marker <!--SHOP_MODEL--> missing');
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const previous = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (previous === html) {
    console.log('no changes (hash ' + model.hash + ')');
    process.exit(0);
  }
  fs.writeFileSync(OUT, html, 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, '.nojekyll'), '');
  console.log('wrote docs/index.html — hash ' + model.hash + ', items ' + model.total + ', deals ' + model.deals + ', bytes ' + Buffer.byteLength(html));
})();
