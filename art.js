// 睏寶農場繪圖引擎：12 種植物真實幼年生命週期模擬 + 成熟期真實遊戲精靈圖。
(function (root) {
  let uid = 0;
  const idp = p => `${p}${++uid}`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const OUT = '#3d2c1e';

  const CROP_STAGES = [
    { idx: 0, key: 'empty', name: '待播種', icon: '🪴' },
    { idx: 1, key: 'seed', name: '播種萌動', icon: '🌰' },
    { idx: 2, key: 'sprout', name: '破土嫩芽', icon: '🌱' },
    { idx: 3, key: 'leaf', name: '幼苗展葉', icon: '🌿' },
    { idx: 4, key: 'bud', name: '開花／結苞', icon: '🌼' },
    { idx: 5, key: 'ripen', name: '轉色飽滿', icon: '🍀' },
    { idx: 6, key: 'ripe', name: '成熟可收', icon: '✨' }
  ];
  const ANIMAL_STAGES = [
    { idx: 0, key: 'empty', name: '待放養', icon: '🏡' },
    { idx: 1, key: 'baby', name: '幼仔期', icon: '🐣' },
    { idx: 2, key: 'grow', name: '成長期', icon: '🐾' },
    { idx: 3, key: 'near', name: '即將產出', icon: '💛' },
    { idx: 4, key: 'ripe', name: '成熟可收', icon: '✨' }
  ];
  const BAIT_STAGES = [
    { idx: 1, key: 'wait', name: '下餌靜待', icon: '🎣' },
    { idx: 2, key: 'near', name: '魚群靠近', icon: '🐟' },
    { idx: 3, key: 'pull', name: '浮標拉動', icon: '💦' },
    { idx: 4, key: 'ripe', name: '大魚上鉤', icon: '✨' }
  ];

  function stageOf(kind, g, ph) {
    if (kind === 'bait') {
      if (ph === 'ripe' || g >= 1) return BAIT_STAGES[3];
      if (g >= 0.85) return BAIT_STAGES[2];
      if (g >= 0.4) return BAIT_STAGES[1];
      return BAIT_STAGES[0];
    }
    if (kind === 'animal') {
      if (ph === 'wait' || ph === 'plant' || g <= 0) return ANIMAL_STAGES[0];
      if (ph === 'ripe' || g >= 1) return ANIMAL_STAGES[4];
      if (g >= 0.78) return ANIMAL_STAGES[3];
      if (g >= 0.35) return ANIMAL_STAGES[2];
      return ANIMAL_STAGES[1];
    }
    if (ph === 'wait' || ph === 'plant' || g <= 0) return CROP_STAGES[0];
    if (ph === 'ripe' || g >= 1) return CROP_STAGES[6];
    if (g < 0.14) return CROP_STAGES[1];
    if (g < 0.34) return CROP_STAGES[2];
    if (g < 0.56) return CROP_STAGES[3];
    if (g < 0.74) return CROP_STAGES[4];
    return CROP_STAGES[5];
  }

  // ---------- 174 種作物植物學分類 ----------
  const HABITS = {
    palm: new Set(['椰子', '紅椰子', '香蕉', '紅香蕉', '火龍果', '青龍果', '黃龍果']),
    berry: new Set(['草莓', '奶油草莓', '藍莓', '樹莓', '覆盆子', '蔓越莓', '桑椹', '枸杞', '酸漿果', '燈籠果']),
    melon: new Set(['西瓜', '黃皮西瓜', '南瓜', '冬瓜', '絲瓜', '黃瓜', '苦瓜', '葫蘆', '佛手瓜', '瓠瓜']),
    vine: new Set(['葡萄', '麝香葡萄', '黑葡萄', '豌豆', '四季豆', '黃豆', '秋葵', '木通果']),
    nightshade: new Set(['番茄', '橙番茄', '辣椒', '青椒', '茄子', '綠矮茄', '人參果']),
    root: new Set(['馬鈴薯', '蘿蔔', '青蘿蔔', '大蒜', '洋蔥', '黃洋蔥', '芋頭', '山藥', '紅薯', '生薑', '馬蹄']),
    leafy: new Set(['生菜', '白菜', '菠菜', '青花菜', '羅馬花椰菜', '羽衣甘藍', '紫蘇', '香菜', '綠茶', '香椿', '薄荷', '芝麻菜', '茼蒿', '韭菜', '菜薊', '迷迭香', '魚背竹']),
    grain: new Set(['小麥', '水稻', '玉米', '芝麻']),
    mushroom: new Set(['蘑菇']),
    shoot: new Set(['春筍', '紅殼筍', '茭白筍']),
    cane: new Set(['甘蔗', '青果甘蔗', '紅甘蔗']),
    cactus: new Set(['仙人掌', '蓮花掌']),
    pineapple: new Set(['鳳梨', '紅鳳梨', '粉色鳳梨']),
    tree: new Set([
      '蘋果', '青蘋果', '柳丁', '水蜜桃', '甜桃', '黃金甜桃', '蟠桃', '梨',
      '芒果', '紅芒果', '青芒果', '櫻桃', '車厘子', '黃櫻桃', '荔枝',
      '楊桃', '柚子', '泰國青柚', '楊梅', '水晶楊梅', '醜橘', '榴槤', '紅殼榴槤',
      '龍眼', '柿子', '石榴', '黑珍珠', '紅棗', '木瓜', '山楂', '酪梨',
      '腰果', '釋迦', '無花果', '蛇皮果', '金桔', '檸檬', '紅毛丹', '蓮霧'
    ])
  };
  const FLOWER_COLORS = {
    '向日葵': '#ffd029', '鬱金香': '#f04b5e', '黃鬱金香': '#ffd038', '紅鬱金香': '#e3342f',
    '雪滴花': '#f5f8fc', '粉色風鈴草': '#ff8fb1', '玫瑰': '#e03142', '藍色薔薇': '#429ef5',
    '粉玫瑰': '#ff87ab', '白玫瑰': '#fcf9f5', '薔薇': '#f0567a', '牡丹': '#e84880',
    '紫牡丹': '#9b4dca', '豆綠牡丹': '#a6db88', '白牡丹': '#faf7f2', '月季': '#f24b6a',
    '黃月季': '#ffd23f', '紫月季': '#a654cc', '山茶花': '#e84a5f', '康乃馨': '#ff6b8b',
    '百合花': '#faf7f5', '粉百合': '#ff94b2', '黃百合': '#ffd447', '橙百合': '#ff8533',
    '木槿花': '#f272a1', '君子蘭': '#ff6a2b', '白玉蘭': '#fcfaf5', '玉簪': '#e8dff7',
    '紫藤': '#9d6be8', '風信子': '#6979eb', '一串紅': '#e8352e', '劍蘭': '#f56e8c',
    '連翹': '#ffd230', '九重葛': '#eb3d96', '菊花': '#ffd43b', '紅菊花': '#e33b3b',
    '粉菊花': '#ff8ab0', '雛菊': '#ffffff', '三色堇': '#7b4cd9', '紫羅蘭': '#8c54db',
    '杜鵑花': '#f05483', '白茉莉': '#fcfaf5', '紫茉莉': '#b84de0', '紅色虞美人': '#eb3d34',
    '櫻花': '#ffb3c9', '夏蠟梅': '#f5b8c8', '仙客來': '#eb4b88', '鳳仙花': '#f26179'
  };
  const EGG_ANIMALS = new Set(['雞', '大鵝', '小黃鴨', '保鏢雞', '鸚鵡', '企鵝']);

  function cropHabit(name) {
    if (FLOWER_COLORS[name]) return 'flower';
    for (const [k, set] of Object.entries(HABITS)) if (set.has(name)) return k;
    return 'flower';
  }

  // ---------- Sprite Sheet 設定與索引查找 ----------
  const SHEETS = {
    crop: { file: 'assets/crops.webp', cols: 16, cw: 128, ch: 128, sw: 2048, sh: 1408 },
    animal: { file: 'assets/animals.webp', cols: 10, cw: 128, ch: 128, sw: 1280, sh: 768 },
    pond: { file: 'assets/pond_fish.webp', cols: 3, cw: 128, ch: 96, sw: 384, sh: 288 },
    fish: { file: 'assets/fish.png', cols: 10, cw: 64, ch: 48, sw: 640, sh: 336 },
    dish: { file: 'assets/dishes.png', cols: 8, cw: 48, ch: 48, sw: 384, sh: 240 }
  };
  const POND_DEPTHS = [2, 5, 10, 20, 30, 40, 50, 100, 200];

  let maps = null;
  function getMaps() {
    if (maps) return maps;
    const D = root.FARM_DATA || {};
    const crop = {}, cropLv = {}, animal = {}, fish = {}, depthFish = {}, dish = {};
    (D.crops || []).forEach((r, i) => {
      if (crop[r[1]] == null) crop[r[1]] = i;
      cropLv[`${r[0]}|${r[1]}`] = i;
    });
    (D.animals || []).forEach((r, i) => { animal[r[2]] = i; });
    (D.fish || []).forEach((r, i) => { fish[r[2]] = i; depthFish[r[1]] = i; });
    (D.dishes || []).forEach((r, i) => { dish[r[0]] = i; });
    maps = { crop, cropLv, animal, fish, depthFish, dish };
    return maps;
  }

  function resolveIdx(item) {
    if (!item) return 0;
    if (typeof item.idx === 'number') return item.idx;
    const M = getMaps();
    if (item.kind === 'crop') {
      if (item.lv != null && M.cropLv[`${item.lv}|${item.name}`] != null) return M.cropLv[`${item.lv}|${item.name}`];
      return M.crop[item.name] ?? 0;
    }
    if (item.kind === 'animal') return M.animal[item.name] ?? 0;
    if (item.kind === 'fish') return M.fish[item.name] ?? 0;
    if (item.kind === 'dish') return M.dish[item.name] ?? 0;
    if (item.kind === 'bait') return M.depthFish[item.depth] ?? 0;
    return 0;
  }

  function svgSprite(sheetKey, idx, cx, cy, drawW, drawH, cls) {
    const s = SHEETS[sheetKey];
    const col = idx % s.cols, row = Math.floor(idx / s.cols);
    const x = +(cx - drawW / 2).toFixed(1), y = +(cy - drawH / 2).toFixed(1);
    const sx = drawW / s.cw, sy = drawH / s.ch;
    const imgX = +(x - col * s.cw * sx).toFixed(2);
    const imgY = +(y - row * s.ch * sy).toFixed(2);
    const imgW = +(s.sw * sx).toFixed(2);
    const imgH = +(s.sh * sy).toFixed(2);
    const cid = idp('cp');
    const pad = 0.6;
    return `<defs><clipPath id="${cid}"><rect x="${(x + pad).toFixed(1)}" y="${(y + pad).toFixed(1)}" width="${Math.max(1, drawW - pad * 2).toFixed(1)}" height="${Math.max(1, drawH - pad * 2).toFixed(1)}"/></clipPath></defs>` +
      `<g${cls ? ` class="${cls}"` : ''}><g clip-path="url(#${cid})"><image href="${s.file}" x="${imgX}" y="${imgY}" width="${imgW}" height="${imgH}"/></g></g>`;
  }

  const leaf = (x, y, s, flip, c1 = '#58ad3d', c2 = '#397a24') =>
    `<g transform="translate(${x} ${y}) scale(${s * (flip ? -1 : 1)} ${s})">` +
    `<path d="M0 0C4-14 19-18 30-13 26 0 13 6 0 0Z" fill="${c1}" stroke="${OUT}" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M2-1C11-5 19-9 27-12" stroke="${c2}" stroke-width="1.4" stroke-linecap="round" fill="none"/></g>`;

  // ---------- 12 種植物真實幼年形態繪製 (g <= 0.74 純植物幼態; g > 0.74 轉色成熟) ----------
  function drawPlantUnit(x, y, scale, g, idx, name) {
    if (g <= 0) return '';
    const habit = cropHabit(name);
    let body = '';

    if (habit === 'mushroom') {
      if (g < 0.14) {
        body = `<circle cx="${x - 6}" cy="${y - 1}" r="2.2" fill="#f7f0e6"/><circle cx="${x}" cy="${y - 2}" r="2.6" fill="#fff"/><circle cx="${x + 6}" cy="${y - 1}" r="2" fill="#f7f0e6"/>`;
      } else if (g < 0.34) {
        for (const [dx, h] of [[-7, 6], [6, 7], [0, 9]]) {
          body += `<rect x="${x + dx - 1.5}" y="${y - h}" width="3" height="${h}" rx="1.5" fill="#f5eadc" stroke="${OUT}" stroke-width="1"/>` +
            `<circle cx="${x + dx}" cy="${y - h}" r="3.2" fill="#fff6eb" stroke="${OUT}" stroke-width="1.1"/>`;
        }
      } else if (g < 0.56) {
        for (const [dx, h, r] of [[-8, 9, 5], [8, 10, 5.2], [0, 14, 7]]) {
          body += `<rect x="${x + dx - 2.2}" y="${y - h}" width="4.4" height="${h}" rx="2" fill="#f5eadc" stroke="${OUT}" stroke-width="1.2"/>` +
            `<path d="M${x + dx - r} ${y - h + 1}c0-${r * 1.1} ${r * 2}-${r * 1.1} ${r * 2} 0Z" fill="#d9c0a8" stroke="${OUT}" stroke-width="1.2"/>`;
        }
      } else if (g < 0.74) {
        for (const [dx, h, r] of [[-10, 12, 7.5], [10, 13, 7.8], [0, 18, 10]]) {
          body += `<rect x="${x + dx - 3}" y="${y - h}" width="6" height="${h}" rx="2.5" fill="#f5eadc" stroke="${OUT}" stroke-width="1.3"/>` +
            `<path d="M${x + dx - r} ${y - h + 1}c0-${r * 1.1} ${r * 2}-${r * 1.1} ${r * 2} 0Z" fill="#a86d4a" stroke="${OUT}" stroke-width="1.3"/>` +
            `<circle cx="${x + dx - r * 0.3}" cy="${y - h - r * 0.3}" r="1.5" fill="#f5e6d3"/>`;
        }
      } else {
        const sz = 28 + 20 * clamp((g - 0.74) / 0.26, 0, 1);
        body = svgSprite('crop', idx, x, y - sz * 0.45, sz, sz, 'crop-sprite');
      }
    } else if (habit === 'shoot' || habit === 'cane') {
      if (g < 0.14) {
        body = `<path d="M${x - 4} ${y}L${x} ${y - 7}L${x + 4} ${y}Z" fill="#b8d97c" stroke="${OUT}" stroke-width="1.2"/>`;
      } else if (g < 0.34) {
        const h = habit === 'cane' ? 18 : 13;
        body = habit === 'cane'
          ? `<path d="M${x} ${y}Q${x - 2} ${y - 10} ${x - 6} ${y - h}M${x} ${y}Q${x + 2} ${y - 10} ${x + 6} ${y - h + 2}" stroke="#5bb33e" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
          : `<path d="M${x - 6} ${y}L${x} ${y - h}L${x + 6} ${y}Z" fill="#a8cf63" stroke="${OUT}" stroke-width="1.3"/><path d="M${x - 3} ${y - 4}l6-3" stroke="#6d9433" stroke-width="1.2"/>`;
      } else if (g < 0.74) {
        const h = 24 + 20 * clamp((g - 0.34) / 0.40, 0, 1);
        if (habit === 'cane') {
          body = `<path d="M${x - 5} ${y}V${y - h}M${x + 5} ${y}V${y - h * 0.88}" stroke="#6cc24a" stroke-width="4.5" stroke-linecap="round"/>` +
            leaf(x, y - h + 4, 0.65, true) + leaf(x, y - h + 4, 0.65, false);
        } else {
          for (const [dx, sh] of [[-7, h * 0.7], [7, h * 0.78], [0, h]]) {
            body += `<path d="M${x + dx - 5.5} ${y}L${x + dx} ${y - sh}L${x + dx + 5.5} ${y}Z" fill="${g > 0.56 ? '#96bf52' : '#b2d672'}" stroke="${OUT}" stroke-width="1.3" stroke-linejoin="round"/>`;
          }
        }
      } else {
        const sz = 30 + 20 * clamp((g - 0.74) / 0.26, 0, 1);
        body = leaf(x - 3, y - 3, 0.55, true) + leaf(x + 3, y - 3, 0.55, false) + svgSprite('crop', idx, x, y - sz * 0.48, sz, sz, 'crop-sprite');
      }
    } else if (habit === 'cactus' || habit === 'pineapple') {
      if (g < 0.14) {
        body = `<ellipse cx="${x}" cy="${y - 2}" rx="4" ry="3" fill="#7dc45c" stroke="${OUT}" stroke-width="1.2"/>`;
      } else if (g < 0.34) {
        body = habit === 'cactus'
          ? `<circle cx="${x}" cy="${y - 6}" r="6.5" fill="#63b856" stroke="${OUT}" stroke-width="1.3"/>`
          : `<path d="M${x} ${y}l-8-12 6 5 2-9 2 9 6-5Z" fill="#52a83c" stroke="${OUT}" stroke-width="1.2" stroke-linejoin="round"/>`;
      } else if (g < 0.74) {
        const k = clamp((g - 0.34) / 0.40, 0, 1);
        if (habit === 'cactus') {
          const h = 16 + 16 * k;
          body = `<rect x="${x - 6}" y="${y - h}" width="12" height="${h}" rx="6" fill="#57ad4c" stroke="${OUT}" stroke-width="1.4"/>` +
            `<path d="M${x - 6} ${y - h * 0.5}h-4v-7M${x + 6} ${y - h * 0.65}h4v-7" stroke="#57ad4c" stroke-width="4.5" stroke-linecap="round" fill="none"/>` +
            (g >= 0.56 ? `<circle cx="${x}" cy="${y - h - 1}" r="3.5" fill="#ff7da3" stroke="${OUT}" stroke-width="1.1"/>` : '');
        } else {
          const s = 0.8 + 0.5 * k;
          body = `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0l-14-20 9 8 5-16 5 16 9-8Z" fill="#4da338" stroke="${OUT}" stroke-width="1.3" stroke-linejoin="round"/></g>` +
            (g >= 0.56 ? `<ellipse cx="${x}" cy="${y - 10}" rx="5" ry="6" fill="#82bd48" stroke="${OUT}" stroke-width="1.2"/>` : '');
        }
      } else {
        const sz = 32 + 18 * clamp((g - 0.74) / 0.26, 0, 1);
        body = svgSprite('crop', idx, x, y - sz * 0.48, sz, sz, 'crop-sprite');
      }
    } else if (habit === 'grain') {
      if (g < 0.14) {
        body = `<path d="M${x} ${y}Q${x + 1} ${y - 6} ${x + 3} ${y - 9}" stroke="#68bd44" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      } else if (g < 0.34) {
        for (const dx of [-4, 0, 4]) {
          body += `<path d="M${x + dx * 0.5} ${y}Q${x + dx} ${y - 10} ${x + dx * 1.6} ${y - 18}" stroke="#56ab3a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
        }
      } else if (g < 0.74) {
        const h = 24 + 20 * clamp((g - 0.34) / 0.40, 0, 1);
        if (name === '玉米') {
          body = `<path d="M${x} ${y}V${y - h}" stroke="#4f9932" stroke-width="4.2" stroke-linecap="round"/>` +
            leaf(x, y - h * 0.45, 0.7, false) + leaf(x, y - h * 0.65, 0.7, true) +
            (g >= 0.56 ? `<ellipse cx="${x + 4}" cy="${y - h * 0.6}" rx="4" ry="8" transform="rotate(15 ${x + 4} ${y - h * 0.6})" fill="#8ad154" stroke="${OUT}" stroke-width="1.2"/>` : '');
        } else {
          for (const dx of [-5, 0, 5]) {
            const tx = x + dx * 1.7 + 2, ty = y - h + Math.abs(dx);
            body += `<path d="M${x + dx * 0.4} ${y}Q${x + dx} ${y - h * 0.6} ${tx} ${ty}" stroke="#56ab3a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
            if (g >= 0.56) {
              body += `<ellipse cx="${tx}" cy="${ty + 4}" rx="2.6" ry="6" transform="rotate(${dx * 3} ${tx} ${ty + 4})" fill="#92cc52" stroke="${OUT}" stroke-width="1.1"/>`;
            }
          }
        }
      } else {
        const sz = 32 + 18 * clamp((g - 0.74) / 0.26, 0, 1);
        body = leaf(x - 3, y - 3, 0.5, true) + leaf(x + 3, y - 3, 0.5, false) + svgSprite('crop', idx, x, y - sz * 0.48, sz, sz, 'crop-sprite');
      }
    } else if (habit === 'root') {
      const isBulb = /蔥|蒜/.test(name);
      if (g < 0.14) {
        body = `<ellipse cx="${x}" cy="${y - 2}" rx="4.5" ry="3" fill="#e6c47a" stroke="${OUT}" stroke-width="1.2"/><path d="M${x} ${y - 4}v-4" stroke="#5cb844" stroke-width="2" stroke-linecap="round"/>`;
      } else if (g < 0.34) {
        body = isBulb
          ? `<path d="M${x - 2} ${y}L${x - 5} ${y - 16}M${x + 2} ${y}L${x + 5} ${y - 15}" stroke="#54ad3c" stroke-width="2.6" stroke-linecap="round"/>`
          : leaf(x, y - 4, 0.55, true) + leaf(x, y - 4, 0.55, false);
      } else if (g < 0.74) {
        const s = 0.65 + 0.3 * clamp((g - 0.34) / 0.40, 0, 1);
        body = isBulb
          ? `<path d="M${x - 3} ${y}L${x - 9} ${y - 28 * s}M${x} ${y}V${y - 32 * s}M${x + 3} ${y}L${x + 9} ${y - 27 * s}" stroke="#54ad3c" stroke-width="3" stroke-linecap="round"/>`
          : `<path d="M${x} ${y}V${y - 16 * s}" stroke="#3b7d26" stroke-width="2.5"/>` + leaf(x, y - 7 * s, 0.7 * s, true) + leaf(x, y - 7 * s, 0.7 * s, false) + leaf(x, y - 14 * s, 0.6 * s, true) + leaf(x, y - 14 * s, 0.6 * s, false);
        // 地下悄悄隆起的小土包（還沒露出成品）
        body += `<path d="M${x - 10} ${y + 1}q10 ${g >= 0.56 ? -7 : -4} 20 0Z" fill="#70492b" stroke="${OUT}" stroke-width="1.2"/>`;
      } else {
        const sz = 30 + 18 * clamp((g - 0.74) / 0.26, 0, 1);
        body = (isBulb ? `<path d="M${x - 4} ${y - sz * 0.4}L${x - 8} ${y - sz * 0.85}M${x + 4} ${y - sz * 0.4}L${x + 8} ${y - sz * 0.85}" stroke="#54ad3c" stroke-width="2.5" stroke-linecap="round"/>` : leaf(x - 3, y - 4, 0.5, true) + leaf(x + 3, y - 4, 0.5, false)) +
          svgSprite('crop', idx, x, y - sz * 0.44, sz, sz, 'crop-sprite');
      }
    } else if (habit === 'leafy') {
      if (g < 0.14) {
        body = `<ellipse cx="${x}" cy="${y - 2}" rx="3.8" ry="2.6" fill="#e6c47a" stroke="${OUT}" stroke-width="1.2"/><path d="M${x} ${y - 4}q1-4 3-5" stroke="#5cb844" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
      } else if (g < 0.34) {
        body = leaf(x, y - 3, 0.52, true, '#7ed156', '#4a942c') + leaf(x, y - 3, 0.52, false, '#7ed156', '#4a942c');
      } else if (g < 0.74) {
        const s = 0.65 + 0.35 * clamp((g - 0.34) / 0.40, 0, 1);
        const c1 = name === '紫蘇' ? '#8c4c8a' : '#6cc24a', c2 = name === '紫蘇' ? '#592857' : '#448c2c';
        body = leaf(x - 3, y - 3, 0.75 * s, true, c1, c2) + leaf(x + 3, y - 3, 0.75 * s, false, c1, c2) +
          leaf(x - 2, y - 8 * s, 0.65 * s, true, c1, c2) + leaf(x + 2, y - 8 * s, 0.65 * s, false, c1, c2);
        if (g >= 0.56) {
          body += `<circle cx="${x}" cy="${y - 9 * s}" r="${7 * s}" fill="${c1}" stroke="${OUT}" stroke-width="1.3"/>`;
        }
      } else {
        const sz = 32 + 18 * clamp((g - 0.74) / 0.26, 0, 1);
        body = svgSprite('crop', idx, x, y - sz * 0.46, sz, sz, 'crop-sprite');
      }
    } else if (habit === 'flower') {
      const budC = FLOWER_COLORS[name] || '#ff87ab';
      if (g < 0.14) {
        body = `<ellipse cx="${x}" cy="${y - 2}" rx="4" ry="2.8" fill="#e6c47a" stroke="${OUT}" stroke-width="1.2"/><path d="M${x} ${y - 4}q1-5 3-6" stroke="#5cb844" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
      } else if (g < 0.34) {
        body = `<path d="M${x} ${y}V${y - 13}" stroke="#3b7d26" stroke-width="2.5" stroke-linecap="round"/>` + leaf(x, y - 10, 0.5, true) + leaf(x, y - 10, 0.5, false);
      } else if (g < 0.74) {
        const h = 22 + 18 * clamp((g - 0.34) / 0.40, 0, 1);
        body = `<path d="M${x} ${y}Q${x - 2} ${y - h * 0.5} ${x} ${y - h}" stroke="#3b7d26" stroke-width="3" fill="none" stroke-linecap="round"/>` +
          leaf(x, y - h * 0.45, 0.6, true) + leaf(x, y - h * 0.68, 0.6, false);
        if (g < 0.56) {
          // 緊閉綠花萼蕾
          body += `<ellipse cx="${x}" cy="${y - h - 2}" rx="4.2" ry="6" fill="#63b546" stroke="${OUT}" stroke-width="1.3"/>`;
        } else {
          // 含苞待放露出花色
          body += `<ellipse cx="${x}" cy="${y - h - 3}" rx="5.5" ry="7.2" fill="${budC}" stroke="${OUT}" stroke-width="1.3"/>` +
            `<path d="M${x - 4.5} ${y - h + 1}q4.5-4 9 0" fill="#52a338" stroke="${OUT}" stroke-width="1.1"/>`;
        }
      } else {
        const sz = 32 + 18 * clamp((g - 0.74) / 0.26, 0, 1);
        body = leaf(x - 2, y - 4, 0.48, true) + leaf(x + 2, y - 4, 0.48, false) + svgSprite('crop', idx, x, y - sz * 0.48, sz, sz, 'crop-sprite');
      }
    } else if (habit === 'berry') {
      // 低矮匍匐葉叢（完全沒有木頭樹幹）
      if (g < 0.14) {
        body = `<ellipse cx="${x}" cy="${y - 2}" rx="4" ry="2.8" fill="#e6c47a" stroke="${OUT}" stroke-width="1.2"/><path d="M${x} ${y - 4}q1-4 3-5" stroke="#5cb844" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
      } else if (g < 0.34) {
        body = leaf(x - 2, y - 3, 0.5, true) + leaf(x + 2, y - 3, 0.5, false) + leaf(x, y - 6, 0.45, false);
      } else {
        const k = clamp((g - 0.34) / 0.66, 0, 1);
        const s = 0.72 + 0.35 * k;
        // 貼地低矮蓬鬆草莓／藍莓綠葉叢
        body = `<ellipse cx="${x - 10 * s}" cy="${y - 6 * s}" rx="${11 * s}" ry="${8 * s}" fill="#448c2e" stroke="${OUT}" stroke-width="1.3"/>` +
          `<ellipse cx="${x + 10 * s}" cy="${y - 6 * s}" rx="${11 * s}" ry="${8 * s}" fill="#448c2e" stroke="${OUT}" stroke-width="1.3"/>` +
          `<ellipse cx="${x}" cy="${y - 10 * s}" rx="${14 * s}" ry="${10 * s}" fill="#5bb340" stroke="${OUT}" stroke-width="1.3"/>` +
          leaf(x - 4, y - 3, 0.55 * s, true) + leaf(x + 4, y - 3, 0.55 * s, false);
        if (g >= 0.56 && g < 0.74) {
          // 白色五瓣小花＋青白色小青莓
          body += `<circle cx="${x - 7}" cy="${y - 11}" r="3.6" fill="#fff" stroke="${OUT}" stroke-width="1.1"/><circle cx="${x - 7}" cy="${y - 11}" r="1.4" fill="#ffd23f"/>` +
            `<circle cx="${x + 7}" cy="${y - 9}" r="3.5" fill="#d9f0b4" stroke="${OUT}" stroke-width="1.1"/>`;
        } else if (g >= 0.74) {
          const sz = 24 + 14 * clamp((g - 0.74) / 0.26, 0, 1);
          body += svgSprite('crop', idx, x, y - 12, sz, sz, 'crop-sprite');
        }
      }
    } else if (habit === 'melon') {
      // 貼地爬藤＋捲鬚＋黃花＋小青瓜
      if (g < 0.14) {
        body = `<ellipse cx="${x}" cy="${y - 2}" rx="4.5" ry="3" fill="#e6c47a" stroke="${OUT}" stroke-width="1.2"/><path d="M${x} ${y - 4}q1-5 4-6" stroke="#5cb844" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      } else if (g < 0.34) {
        body = `<path d="M${x} ${y}V${y - 10}" stroke="#3b7d26" stroke-width="2.6" stroke-linecap="round"/>` + leaf(x, y - 9, 0.62, true) + leaf(x, y - 9, 0.62, false);
      } else {
        const w = 16 + 14 * clamp((g - 0.34) / 0.66, 0, 1);
        body = `<path d="M${x - w} ${y - 2}Q${x} ${y - 10} ${x + w} ${y - 2}" stroke="#3b7d26" stroke-width="2.8" fill="none" stroke-linecap="round"/>` +
          `<path d="M${x - w * 0.7} ${y - 5}c-3-4 2-7 4-3" stroke="#58ad3d" stroke-width="1.4" fill="none"/>` +
          leaf(x - w * 0.45, y - 5, 0.62, true) + leaf(x + w * 0.45, y - 5, 0.62, false);
        if (g >= 0.56 && g < 0.74) {
          body += `<circle cx="${x - 5}" cy="${y - 11}" r="4.2" fill="#ffd23f" stroke="${OUT}" stroke-width="1.2"/>` +
            `<ellipse cx="${x + 6}" cy="${y - 7}" rx="5" ry="4" fill="#7acc52" stroke="${OUT}" stroke-width="1.2"/>`;
        } else if (g >= 0.74) {
          const sz = 28 + 16 * clamp((g - 0.74) / 0.26, 0, 1);
          body += svgSprite('crop', idx, x, y - sz * 0.42 - 2, sz, sz, 'crop-sprite');
        }
      }
    } else if (habit === 'vine') {
      // 小木架攀爬藤蔓
      if (g < 0.14) {
        body = `<ellipse cx="${x}" cy="${y - 2}" rx="4.2" ry="2.8" fill="#e6c47a" stroke="${OUT}" stroke-width="1.2"/><path d="M${x} ${y - 4}q1-5 3-6" stroke="#5cb844" stroke-width="2" fill="none"/>`;
      } else {
        const h = 22 + 24 * clamp((g - 0.14) / 0.86, 0, 1);
        body = `<path d="M${x - 10} ${y + 1}V${y - h}M${x + 10} ${y + 1}V${y - h}M${x - 12} ${y - h + 7}H${x + 12}" stroke="#9c6c42" stroke-width="2.8" stroke-linecap="round"/>`;
        if (g < 0.34) {
          body += `<path d="M${x - 8} ${y}Q${x - 12} ${y - 12} ${x - 4} ${y - 18}" stroke="#58ad3d" stroke-width="2.2" fill="none"/>` + leaf(x - 6, y - 14, 0.5, false);
        } else {
          body += `<path d="M${x - 8} ${y}C${x - 14} ${y - h * 0.4} ${x + 12} ${y - h * 0.7} ${x} ${y - h + 4}" stroke="#3b7d26" stroke-width="2.5" fill="none"/>` +
            leaf(x - 6, y - h * 0.55, 0.6, true) + leaf(x + 6, y - h * 0.75, 0.6, false);
          if (g >= 0.56 && g < 0.74) {
            body += `<circle cx="${x - 3}" cy="${y - h * 0.55}" r="3" fill="#a8de70" stroke="${OUT}" stroke-width="1"/><circle cx="${x + 3}" cy="${y - h * 0.52}" r="3" fill="#a8de70" stroke="${OUT}" stroke-width="1"/><circle cx="${x}" cy="${y - h * 0.46}" r="3" fill="#a8de70" stroke="${OUT}" stroke-width="1"/>`;
          } else if (g >= 0.74) {
            const sz = 26 + 14 * clamp((g - 0.74) / 0.26, 0, 1);
            body += svgSprite('crop', idx, x, y - h * 0.58, sz, sz, 'crop-sprite');
          }
        }
      }
    } else if (habit === 'palm') {
      if (g < 0.14) {
        body = `<ellipse cx="${x}" cy="${y - 2}" rx="5" ry="3.5" fill="#d9b370" stroke="${OUT}" stroke-width="1.3"/><path d="M${x} ${y - 4}q2-6 5-7" stroke="#5cb844" stroke-width="2.2" fill="none"/>`;
      } else if (g < 0.34) {
        body = leaf(x, y - 5, 0.7, true) + leaf(x, y - 5, 0.7, false);
      } else {
        const h = 24 + 22 * clamp((g - 0.34) / 0.66, 0, 1);
        body = `<path d="M${x} ${y}Q${x - 3} ${y - h * 0.5} ${x} ${y - h}" stroke="#8a5a35" stroke-width="5" stroke-linecap="round" fill="none"/>` +
          leaf(x, y - h, 0.8, true) + leaf(x, y - h, 0.8, false) + leaf(x, y - h - 2, 0.65, true) + leaf(x, y - h - 2, 0.65, false);
        if (g >= 0.56 && g < 0.74) {
          body += `<circle cx="${x - 5}" cy="${y - h + 5}" r="4.2" fill="#8ad154" stroke="${OUT}" stroke-width="1.2"/><circle cx="${x + 5}" cy="${y - h + 5}" r="4.2" fill="#8ad154" stroke="${OUT}" stroke-width="1.2"/>`;
        } else if (g >= 0.74) {
          const sz = 24 + 14 * clamp((g - 0.74) / 0.26, 0, 1);
          body += svgSprite('crop', idx, x, y - h + 8, sz, sz, 'crop-sprite');
        }
      }
    } else if (habit === 'nightshade') {
      if (g < 0.14) {
        body = `<ellipse cx="${x}" cy="${y - 2}" rx="4" ry="2.8" fill="#e6c47a" stroke="${OUT}" stroke-width="1.2"/><path d="M${x} ${y - 4}q1-5 3-6" stroke="#5cb844" stroke-width="2" fill="none"/>`;
      } else if (g < 0.34) {
        body = `<path d="M${x} ${y}V${y - 14}" stroke="#3b7d26" stroke-width="2.6" stroke-linecap="round"/>` + leaf(x, y - 11, 0.55, true) + leaf(x, y - 11, 0.55, false);
      } else {
        const h = 24 + 22 * clamp((g - 0.34) / 0.66, 0, 1);
        body = `<path d="M${x} ${y}Q${x - 2} ${y - h * 0.5} ${x} ${y - h}" stroke="#3b7d26" stroke-width="3.2" fill="none" stroke-linecap="round"/>` +
          leaf(x, y - h * 0.45, 0.65, true) + leaf(x, y - h * 0.75, 0.65, false) + leaf(x, y - h + 4, 0.55, true);
        if (g >= 0.56 && g < 0.74) {
          body += `<circle cx="${x - 6}" cy="${y - h * 0.65}" r="3.5" fill="#ffd84d" stroke="${OUT}" stroke-width="1.1"/>` +
            `<circle cx="${x + 6}" cy="${y - h * 0.5}" r="4.2" fill="#8fd158" stroke="${OUT}" stroke-width="1.1"/>`;
        } else if (g >= 0.74) {
          const sz = 24 + 14 * clamp((g - 0.74) / 0.26, 0, 1);
          body += svgSprite('crop', idx, x, y - h * 0.7, sz, sz, 'crop-sprite');
        }
      }
    } else {
      // tree 果樹類：種子 → 小樹苗 → 綠圓樹冠 → 開花＋青果 → 掛出真實果實
      if (g < 0.14) {
        body = `<ellipse cx="${x}" cy="${y - 2}" rx="4.8" ry="3.2" fill="#d9b370" stroke="${OUT}" stroke-width="1.2"/><path d="M${x} ${y - 4}q1-5 3-6" stroke="#5cb844" stroke-width="2" fill="none"/>`;
      } else if (g < 0.34) {
        body = `<path d="M${x} ${y}V${y - 16}" stroke="#8a5a35" stroke-width="3.2" stroke-linecap="round"/>` + leaf(x, y - 13, 0.6, true) + leaf(x, y - 15, 0.6, false);
      } else {
        const k = clamp((g - 0.34) / 0.66, 0, 1);
        const h = 24 + 22 * k;
        const bushR = 13 + 8 * k;
        body = `<path d="M${x} ${y}V${y - h * 0.62}" stroke="#8a5a35" stroke-width="4.5" stroke-linecap="round"/>` +
          `<circle cx="${x - bushR * 0.45}" cy="${y - h * 0.72}" r="${bushR * 0.72}" fill="#448c2e" stroke="${OUT}" stroke-width="1.4"/>` +
          `<circle cx="${x + bushR * 0.45}" cy="${y - h * 0.72}" r="${bushR * 0.72}" fill="#448c2e" stroke="${OUT}" stroke-width="1.4"/>` +
          `<circle cx="${x}" cy="${y - h * 0.92}" r="${bushR * 0.88}" fill="#5bb340" stroke="${OUT}" stroke-width="1.4"/>`;
        if (g >= 0.56 && g < 0.74) {
          body += `<circle cx="${x - 6}" cy="${y - h * 0.92}" r="3.2" fill="#fff7d6" stroke="${OUT}" stroke-width="1"/>` +
            `<circle cx="${x + 6}" cy="${y - h * 0.82}" r="3.8" fill="#8fd158" stroke="${OUT}" stroke-width="1.1"/>` +
            `<circle cx="${x}" cy="${y - h * 0.72}" r="3.8" fill="#8fd158" stroke="${OUT}" stroke-width="1.1"/>`;
        } else if (g >= 0.74) {
          const sz = 24 + 14 * clamp((g - 0.74) / 0.26, 0, 1);
          body += svgSprite('crop', idx, x, y - h * 0.85, sz, sz, 'crop-sprite');
        }
      }
    }

    return `<g transform="translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})"><g class="plant-sway" style="transform-origin:${x}px ${y}px">${body}</g></g>`;
  }

  // ---------- 場景繪製 ----------
  const UI_MAP = {
    timer: [0, 0], crops: [1, 0], animals: [2, 0], fish: [3, 0],
    house: [0, 1], restaurant: [1, 1], aquarium: [2, 1], tips: [3, 1],
    xp: [0, 2], coin: [1, 2], trophy: [2, 2], alarm: [3, 2],
    calendar: [0, 3], drop: [1, 3], feed: [2, 3], sparkle: [3, 3],
  };

  function uiIcon(name, cls) {
    const pos = UI_MAP[name] || [0, 0];
    return `<span class="ui-ico${cls ? ' ' + cls : ''}" style="--c:${pos[0]};--r:${pos[1]}" aria-hidden="true"></span>`;
  }

  function qSky(uid) {
    return `<defs>` +
      `<linearGradient id="${uid}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5cc4ff"/><stop offset="100%" stop-color="#bfeaff"/></linearGradient>` +
      `<linearGradient id="${uid}hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8de260"/><stop offset="100%" stop-color="#60b842"/></linearGradient>` +
      `<linearGradient id="${uid}grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7fd450"/><stop offset="100%" stop-color="#55a638"/></linearGradient>` +
      `</defs>` +
      `<rect y="10" width="260" height="132" fill="url(#${uid}sky)"/>` +
      `<g fill="#fff" opacity=".92">` +
      `<path d="M24 38c0-6 6-10 12-9 3-6 12-7 16-1 5-2 11 2 11 8 0 4-3 6-7 6H30c-4 0-6-2-6-4Z"/>` +
      `<path d="M182 32c0-5 5-8 10-7 2-5 10-6 13-1 4-2 9 2 9 7 0 3-2 5-6 5h-21c-3 0-5-2-5-4Z"/>` +
      `</g>` +
      `<path d="M0 78c62-20 122-20 174-7 38-11 66-7 86 0v71H0Z" fill="url(#${uid}hill)" stroke="${OUT}" stroke-width="1.1" stroke-opacity=".22"/>` +
      `<g class="night-stars" fill="#fff" opacity="0"><circle cx="34" cy="28" r="1.5"/><circle cx="96" cy="21" r="1.2"/><circle cx="218" cy="26" r="1.6"/><circle cx="176" cy="39" r="1.1"/></g>`;
  }

  function scene(item, g, wet, ph, opts) {
    const kind = (item && item.kind) || 'crop';
    const compact = opts && opts.compact;
    const isRipe = ph === 'ripe' || g >= 1;
    const isDry = ph === 'dry' || (kind !== 'bait' && g > 0 && !isRipe && wet <= 0.15);
    const idx = resolveIdx(item);
    const uidG = idp('sg');

    if (kind === 'bait') {
      const depth = (item && item.depth) || 30;
      const deep = clamp(depth / 200, 0, 1);
      const water1 = deep > 0.5 ? '#2673b8' : '#53b8f2';
      const water2 = deep > 0.5 ? '#164b80' : '#2b82c4';
      const fishX = 54 + 48 * clamp(g, 0, 1);
      const fishY = isRipe ? 84 : 114 - 10 * clamp(g, 0, 1);
      return `<svg viewBox="0 10 260 132" preserveAspectRatio="xMidYMax slice" aria-hidden="true">` +
        qSky(uidG) +
        `<rect y="88" width="260" height="54" fill="url(#${uidG}grass)"/>` +
        `<ellipse cx="130" cy="115" rx="115" ry="25" fill="#9d8d78" stroke="${OUT}" stroke-width="1.4"/>` +
        `<ellipse cx="130" cy="114" rx="110" ry="22" fill="${water2}"/>` +
        `<ellipse cx="130" cy="109" rx="99" ry="17" fill="${water1}"/>` +
        `<path d="M56 107c20-5 56-6 96-3" stroke="#bfe8ff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".55"/>` +
        `<g stroke="${OUT}" stroke-width="1.2">` +
        `<ellipse cx="26" cy="112" rx="7" ry="4" fill="#b4a796"/><ellipse cx="38" cy="122" rx="9" ry="5" fill="#9a8d7d"/>` +
        `<ellipse cx="232" cy="113" rx="8" ry="4.5" fill="#b4a796"/><ellipse cx="218" cy="124" rx="6" ry="3.5" fill="#c7baa8"/>` +
        `</g>` +
        `<g stroke="${OUT}" stroke-width="1.2">` +
        `<path d="M40 108c0-4 6-6 13-5 6 1 11 3 11 6s-5 5-12 5c-7 0-12-2-12-6Zm12-1 8-2" fill="#5ec446"/>` +
        `<circle cx="48" cy="103" r="3.2" fill="#ff9ebc"/>` +
        `<path d="M192 104c0-3.5 5-5 11-4.5 5 .5 9 2.5 9 5s-4 4.5-10 4.5-10-2-10-5Z" fill="#5ec446"/>` +
        `</g>` +
        `<path d="M132 42v54" stroke="#3b2c20" stroke-width="1.5"/>` +
        `<path d="M132 42 224 27" stroke="#8a5a35" stroke-width="4.5" stroke-linecap="round"/>` +
        `<path d="M132 42 224 27" stroke="#c48a58" stroke-width="1.6" stroke-linecap="round"/>` +
        `<g class="bobber"><circle cx="132" cy="96" r="8.5" fill="#fff" stroke="${OUT}" stroke-width="1.5"/><path d="M123.5 96a8.5 8.5 0 0 1 17 0Z" fill="#ef473a" stroke="${OUT}" stroke-width="1.2"/><circle cx="129.5" cy="92.5" r="2" fill="#fff" opacity=".8"/></g>` +
        `<ellipse cx="132" cy="109" rx="22" ry="5" fill="none" stroke="#d4f0ff" stroke-width="2" opacity=".75"/>` +
        (isRipe
          ? svgSprite('pond', Math.max(0, POND_DEPTHS.indexOf(depth)), 86, 84, 66, 50, 'crop-sprite') + `<text x="165" y="64" font-size="18" class="sparkle">✨</text>`
          : `<ellipse cx="${fishX}" cy="${fishY}" rx="12" ry="5" fill="#133d63" opacity="${0.25 + 0.35 * g}"/>`) +
        `<rect class="sky-tint" y="10" width="260" height="132" fill="#0d1736" opacity="0" pointer-events="none"/>` +
        `</svg>`;
    }

    if (kind === 'animal') {
      const feedH = clamp(wet, 0, 1);
      const isEgg = g > 0 && g < 0.20 && EGG_ANIMALS.has(item && item.name);
      const aSize = g <= 0 ? 0 : (36 + 28 * clamp(g, 0, 1));
      const aY = 114 - aSize * 0.45;
      const glow = isRipe
        ? `<radialGradient id="${uidG}gl"><stop offset="0%" stop-color="#ffe46b" stop-opacity=".6"/><stop offset="100%" stop-color="#ffe46b" stop-opacity="0"/></radialGradient>`
        : '';
      const animalBody = isEgg
        ? `<g class="plant-sway" style="transform-origin:88px 110px"><ellipse cx="88" cy="110" rx="22" ry="7" fill="#e0b85c" stroke="${OUT}" stroke-width="1.4"/><ellipse cx="88" cy="96" rx="14" ry="18" fill="#fff9eb" stroke="${OUT}" stroke-width="1.6"/><path d="M78 94l6 4 5-5 6 4" stroke="${OUT}" stroke-width="1.5" fill="none" stroke-linejoin="round"/></g>`
        : (aSize > 0 ? `<g class="plant-sway" style="transform-origin:88px 112px">${svgSprite('animal', idx * 2, 88, aY, aSize, aSize, 'crop-sprite')}</g>` : '');
      return `<svg viewBox="0 10 260 132" preserveAspectRatio="xMidYMax slice" aria-hidden="true">` +
        qSky(uidG).replace('</defs>', glow + '</defs>') +
        (isRipe ? `<circle cx="102" cy="84" r="48" fill="url(#${uidG}gl)"/>` : '') +
        `<rect y="88" width="260" height="54" fill="url(#${uidG}grass)"/>` +
        `<g fill="#fff" opacity=".8"><circle cx="24" cy="122" r="2.2"/><circle cx="34" cy="128" r="1.8"/><circle cx="136" cy="126" r="2"/></g>` +
        `<g stroke="${OUT}" stroke-width="1.3" stroke-linecap="round">` +
        `<rect x="6" y="74" width="56" height="5" rx="2" fill="#f7f1e3"/><rect x="14" y="68" width="7" height="23" rx="2" fill="#fff8eb"/><rect x="48" y="68" width="7" height="23" rx="2" fill="#fff8eb"/>` +
        `<rect x="198" y="74" width="56" height="5" rx="2" fill="#f7f1e3"/><rect x="205" y="68" width="7" height="23" rx="2" fill="#fff8eb"/><rect x="239" y="68" width="7" height="23" rx="2" fill="#fff8eb"/>` +
        `</g>` +
        `<path d="M158 104h78l-9 22h-60Z" fill="#9c673d" stroke="${OUT}" stroke-width="1.6" stroke-linejoin="round"/>` +
        `<path d="M155 103h84l-3 5h-78Z" fill="#c28756" stroke="${OUT}" stroke-width="1.4" stroke-linejoin="round"/>` +
        (feedH > 0.05 ? `<path d="M163 103c10 ${-16 * feedH} 56 ${-16 * feedH} 68 0Z" fill="#f7cc54" stroke="${OUT}" stroke-width="1.3"/>` : '') +
        `<ellipse cx="88" cy="113" rx="${14 + 14 * clamp(g, 0, 1)}" ry="6" fill="#0002"/>` +
        animalBody +
        (isRipe ? svgSprite('animal', idx * 2 + 1, 130, 98, 36, 36, 'crop-sprite') + (!compact ? `<text x="142" y="60" font-size="18" class="sparkle">✨</text>` : '') : '') +
        (isDry && !compact ? `<g class="thirst-bubble"><rect x="172" y="54" width="32" height="24" rx="12" fill="#fff" stroke="${OUT}" stroke-width="1.5"/><text x="188" y="71" text-anchor="middle" font-size="13">🌾</text></g>` : '') +
        `<rect class="sky-tint" y="10" width="260" height="132" fill="#0d1736" opacity="0" pointer-events="none"/>` +
        `</svg>`;
    }

    // 農作物場景（使用 Nano Banana 生成的 Q 版農田背景）
    const cName = (item && item.name) || '向日葵';
    const soilOverlay = wet > 0.5
      ? `<ellipse cx="130" cy="111" rx="88" ry="15" fill="#2b1708" opacity=".28"/>`
      : wet <= 0.15
        ? `<ellipse cx="130" cy="111" rx="88" ry="15" fill="#e8c391" opacity=".26"/>`
        : '';
    const cracks = isDry
      ? `<path d="M62 110l12 4 8-5M154 114l14-4 10 5M112 116l10-3" stroke="#6b4426" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
      : '';
    const glow = isRipe
      ? `<defs><radialGradient id="${uidG}"><stop offset="0%" stop-color="#ffe46b" stop-opacity=".62"/><stop offset="100%" stop-color="#ffe46b" stop-opacity="0"/></radialGradient></defs><circle cx="130" cy="74" r="56" fill="url(#${uidG})"/>`
      : '';
    const plants = g <= 0
      ? `<ellipse cx="80" cy="108" rx="9" ry="3.5" fill="#472914" opacity=".55"/><ellipse cx="130" cy="109" rx="11" ry="4" fill="#472914" opacity=".55"/><ellipse cx="180" cy="108" rx="9" ry="3.5" fill="#472914" opacity=".55"/>`
      : drawPlantUnit(74, 108, 0.84, g, idx, cName) + drawPlantUnit(186, 108, 0.84, g, idx, cName) + drawPlantUnit(130, 111, 1.0, g, idx, cName);

    return `<svg viewBox="0 10 260 132" preserveAspectRatio="xMidYMax slice" aria-hidden="true">` +
      `<image href="assets/bg_field.webp" x="0" y="10" width="260" height="132" preserveAspectRatio="xMidYMid slice"/>` +
      `<rect class="sky-tint" y="10" width="260" height="132" fill="#0d1736" opacity="0" pointer-events="none"/>` +
      glow + soilOverlay + cracks +
      `<g class="plant-body${isDry ? ' is-dry' : ''}">${plants}</g>` +
      (isDry && !compact ? `<g class="thirst-bubble"><rect x="192" y="42" width="32" height="24" rx="12" fill="#fff" stroke="${OUT}" stroke-width="1.5"/><text x="208" y="59" text-anchor="middle" font-size="13">💧</text></g>` : '') +
      (isRipe && !compact ? `<g class="sparkle"><text x="48" y="56" font-size="16">✨</text><text x="196" y="52" font-size="18">✨</text></g>` : '') +
      (!compact ? `<g class="splash" fill="#2ea8ff" opacity="0"><circle cx="106" cy="52" r="4"/><circle cx="130" cy="42" r="4.5"/><circle cx="154" cy="52" r="4"/></g>` : '') +
      `</svg>`;
  }

  function emptyScene() {
    const sf = resolveIdx({ kind: 'crop', name: '向日葵' });
    const st = resolveIdx({ kind: 'crop', name: '草莓' });
    return `<svg viewBox="0 0 640 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">` +
      `<image href="assets/bg_field.webp" x="0" y="0" width="640" height="180" preserveAspectRatio="xMidYMax slice"/>` +
      `<rect class="sky-tint" width="640" height="180" fill="#0d1736" opacity="0" pointer-events="none"/>` +
      drawPlantUnit(120, 148, 0.9, 0.22, sf, '向日葵') +
      drawPlantUnit(205, 150, 0.9, 0.45, st, '草莓') +
      drawPlantUnit(295, 151, 0.95, 0.65, sf, '向日葵') +
      drawPlantUnit(395, 150, 0.95, 0.92, st, '草莓') +
      drawPlantUnit(500, 149, 0.95, 1.0, sf, '向日葵') +
      `<text x="536" y="88" font-size="18" class="sparkle">✨</text>` +
      `</svg>`;
  }

  function icon(item) {
    if (!item) return '';
    if (item.kind === 'bait') return uiIcon('fish', 'sp-ico-bait');
    const k = item.kind === 'animal' ? 'animal' : item.kind === 'fish' ? 'fish' : item.kind === 'dish' ? 'dish' : 'crop';
    const s = SHEETS[k];
    const idx = k === 'animal' ? resolveIdx(item) * 2 : resolveIdx(item);
    const col = idx % s.cols, row = Math.floor(idx / s.cols);
    return `<span class="sp-ico sp-${k}" style="--c:${col};--r:${row}" aria-hidden="true"></span>`;
  }

  const api = { stageOf, scene, emptyScene, icon, uiIcon, CROP_STAGES, ANIMAL_STAGES, BAIT_STAGES };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FarmArt = api;
})(typeof self !== 'undefined' ? self : this);
