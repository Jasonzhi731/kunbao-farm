// 睏寶農場繪圖引擎：預渲染 Q 版手繪 15 科植物幼年階段 + 統一手繪場景背景 + 128×128 高清成熟精靈圖。
(function (root) {
  let uid = 0;
  const idp = p => `${p}${++uid}`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const OUT = '#462c1a';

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

  function stagesOf(kind) {
    if (kind === 'bait') return BAIT_STAGES;
    if (kind === 'animal') return ANIMAL_STAGES.slice(1);
    return CROP_STAGES.slice(1);
  }

  function stagePreviewG(kind, stageIdx) {
    if (kind === 'bait') return ([0, 0.2, 0.62, 0.92, 1])[clamp(stageIdx, 0, 4)];
    if (kind === 'animal') return ([0, 0.16, 0.55, 0.86, 1])[clamp(stageIdx, 0, 4)];
    return ([0, 0.08, 0.24, 0.45, 0.65, 0.86, 1])[clamp(stageIdx, 0, 6)];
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
  const FAMILY_ROW = {
    flower: 0, berry: 1, melon: 2, vine: 3, nightshade: 4,
    root: 5, leafy: 6, grain: 7, mushroom: 8, shoot: 9,
    cane: 10, cactus: 11, pineapple: 12, tree: 13, palm: 14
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
    dish: { file: 'assets/dishes.png', cols: 8, cw: 48, ch: 48, sw: 384, sh: 240 },
    stages: { file: 'assets/stages_crop.webp', cols: 8, cw: 128, ch: 128, sw: 1024, sh: 1024 },
    props: { file: 'assets/field_props.webp', cols: 4, cw: 128, ch: 128, sw: 512, sh: 256 }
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
      `<g${cls ? ` class="${cls}"` : ''}><g clip-path="url(#${cid})"><image href="${s.file}" x="${imgX}" y="${imgY}" width="${imgW}" height="${imgH}" preserveAspectRatio="none"/></g></g>`;
  }

  // ---------- 預渲染 15 科 Q 版手繪幼年階段 + 成熟基座合成 ----------
  const ANCHOR = 0.3516; // stages_crop.webp bottom-center soil anchor (109/128 - 0.5)

  function drawPlantUnit(x, y, scale, g, idx, name, opts) {
    if (g <= 0) return '';
    const habit = cropHabit(name);
    const fam = FAMILY_ROW[habit] ?? 0;
    const mirror = opts && opts.mirror;
    const delay = (opts && opts.delay) || 0;
    const shadowRx = (18 + 10 * clamp(g, 0, 1)) * scale;
    const shadow = `<ellipse cx="${x}" cy="${(y + 1.5).toFixed(1)}" rx="${shadowRx.toFixed(1)}" ry="${(shadowRx * 0.28).toFixed(1)}" fill="#2b1708" opacity=".30"/>`;

    let body = '';
    if (g < 0.74) {
      const stIdx = g < 0.14 ? 0 : g < 0.34 ? 1 : g < 0.56 ? 2 : 3;
      const sz = 62;
      const sp = svgSprite('stages', fam * 4 + stIdx, x, y - sz * ANCHOR, sz, sz, 'stage-sprite');
      body = mirror ? `<g transform="translate(${x} ${y}) scale(-1 1) translate(${-x} ${-y})">${sp}</g>` : sp;
      // 花卉結苞階段依真實花色疊加柔光花苞點綴
      if (habit === 'flower' && stIdx === 3 && FLOWER_COLORS[name]) {
        const fc = FLOWER_COLORS[name];
        body += `<g opacity=".82" stroke="${OUT}" stroke-width="1.0">` +
          `<circle cx="${x}" cy="${y - 38}" r="4.8" fill="${fc}"/>` +
          `<circle cx="${x - 8}" cy="${y - 32}" r="3.4" fill="${fc}"/>` +
          `<circle cx="${x + 8}" cy="${y - 30}" r="3.4" fill="${fc}"/>` +
          `</g>`;
      }
    } else {
      const k = clamp((g - 0.74) / 0.26, 0, 1);
      const isYoung = g < 0.88;
      const spCls = `crop-sprite${isYoung ? ' is-young' : ''}`;
      if (habit === 'tree') {
        const fSz = 14 + 6 * k;
        body = svgSprite('stages', 62, x, y - 66 * ANCHOR, 66, 66, 'stage-sprite') +
          svgSprite('crop', idx, x - 12, y - 39, fSz, fSz, spCls) +
          svgSprite('crop', idx, x + 11, y - 35, fSz * 0.94, fSz * 0.94, spCls) +
          svgSprite('crop', idx, x - 1, y - 28, fSz * 1.04, fSz * 1.04, spCls);
      } else if (habit === 'palm') {
        const fSz = 14 + 6 * k;
        body = svgSprite('stages', 63, x, y - 66 * ANCHOR, 66, 66, 'stage-sprite') +
          svgSprite('crop', idx, x - 6, y - 35, fSz, fSz, spCls) +
          svgSprite('crop', idx, x + 8, y - 34, fSz * 0.95, fSz * 0.95, spCls) +
          svgSprite('crop', idx, x + 1, y - 28, fSz * 0.9, fSz * 0.9, spCls);
      } else if (habit === 'vine') {
        body = svgSprite('stages', 3 * 4 + 2, x, y - 64 * ANCHOR, 64, 64, 'stage-sprite') +
          svgSprite('crop', idx, x, y - 27, 28 + 12 * k, 28 + 12 * k, spCls);
      } else if (habit === 'grain' || habit === 'cane' || habit === 'shoot' || habit === 'nightshade') {
        const sz = 40 + 13 * k;
        body = svgSprite('stages', 61, x, y - 58 * ANCHOR, 58, 58, 'stage-sprite') +
          svgSprite('crop', idx, x, y - sz * 0.44 - 3, sz, sz, spCls);
      } else if (habit === 'cactus' || habit === 'pineapple' || habit === 'mushroom') {
        const sz = 40 + 14 * k;
        body = svgSprite('crop', idx, x, y - sz * 0.45, sz, sz, spCls);
      } else {
        // flower, berry, melon, root, leafy
        const sz = 38 + 14 * k;
        body = svgSprite('stages', 60, x, y - 56 * ANCHOR, 56, 56, 'stage-sprite') +
          svgSprite('crop', idx, x, y - sz * 0.42 - 2, sz, sz, spCls);
      }
    }

    return shadow +
      `<g transform="translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})">` +
      `<g class="plant-sway" style="transform-origin:${x}px ${y}px;--d:${delay}s">${body}</g></g>`;
  }

  // ---------- 可愛動態小蝴蝶與閃光 ----------
  function butterfly(x, y, c = '#ff9ec2', delay = 0) {
    return `<g class="butterfly" style="transform-origin:${x}px ${y}px;--d:${delay}s">` +
      `<path d="M${x} ${y}c-5-6-11-3-8 2-3 4 3 7 8 1Z" fill="${c}" stroke="${OUT}" stroke-width="1"/>` +
      `<path d="M${x} ${y}c5-6 11-3 8 2 3 4-3 7-8 1Z" fill="#ffd9e8" stroke="${OUT}" stroke-width="1"/>` +
      `<circle cx="${x}" cy="${y + 1}" r="1.3" fill="${OUT}"/></g>`;
  }

  function sparkleStar(x, y, r, delay = 0) {
    return `<path class="sparkle" style="transform-origin:${x}px ${y}px;--d:${delay}s" ` +
      `d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" ` +
      `fill="#fff4a8" stroke="#e09a00" stroke-width=".9"/>`;
  }

  // ---------- UI 圖示精靈圖 ----------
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

  // ---------- 場景繪製（統一 Q 版手繪背景 + 預渲染道具） ----------
  function scene(item, g, wet, ph, opts) {
    const kind = (item && item.kind) || 'crop';
    const compact = opts && opts.compact;
    const isRipe = ph === 'ripe' || g >= 1;
    const isDry = ph === 'dry' || (kind !== 'bait' && g > 0 && !isRipe && wet <= 0.15);
    const idx = resolveIdx(item);
    const uidG = idp('sg');

    // === 魚塘場景（bg_pond.webp + 手繪釣竿浮標 + 4 階段生動動態）===
    if (kind === 'bait') {
      const depth = (item && item.depth) || 30;
      const isPull = !isRipe && g >= 0.85;
      const isNear = !isRipe && !isPull && g >= 0.4;
      const bobX = 126, bobY = isPull ? 105 : 101;
      const bobCls = isPull ? 'bob-pull' : 'bob-idle';
      const fishShadows = isRipe ? '' :
        (isPull
          ? `<ellipse class="fish-shadow" cx="${bobX - 18}" cy="116" rx="14" ry="5" fill="#0d3d66" opacity=".55"/>` +
            `<ellipse class="fish-shadow-b" cx="${bobX + 20}" cy="118" rx="12" ry="4.5" fill="#0d3d66" opacity=".48"/>`
          : isNear
            ? `<ellipse class="fish-shadow" cx="${96 + 18 * g}" cy="118" rx="12" ry="4.5" fill="#0d3d66" opacity=".42"/>` +
              `<ellipse class="fish-shadow-b" cx="${164 - 22 * g}" cy="115" rx="10" ry="4" fill="#0d3d66" opacity=".34"/>`
            : `<ellipse class="fish-shadow" cx="${82 + 24 * g}" cy="120" rx="11" ry="4" fill="#0d3d66" opacity=".28"/>`);

      const ripple = isPull
        ? `<ellipse class="ripple-ring" cx="${bobX}" cy="108" rx="20" ry="6" fill="none" stroke="#e8fbff" stroke-width="2.2"/>` +
          `<ellipse class="ripple-ring" style="--d:-.7s" cx="${bobX}" cy="108" rx="20" ry="6" fill="none" stroke="#b8f0ff" stroke-width="1.6"/>`
        : `<ellipse class="ripple-ring" cx="${bobX}" cy="106" rx="16" ry="5" fill="none" stroke="#d8f6ff" stroke-width="1.6" opacity=".75"/>`;

      const alert = isPull && !compact
        ? `<g class="bite-alert" style="transform-origin:${bobX}px 76px">` +
          `<circle cx="${bobX}" cy="76" r="10" fill="#ffd23f" stroke="${OUT}" stroke-width="1.6"/>` +
          `<text x="${bobX}" y="81" text-anchor="middle" font-size="13" font-weight="900" fill="#5c2805">!</text></g>`
        : '';

      const glow = isRipe
        ? `<defs><radialGradient id="${uidG}"><stop offset="0%" stop-color="#ffe97a" stop-opacity=".68"/><stop offset="100%" stop-color="#ffe97a" stop-opacity="0"/></radialGradient></defs><circle cx="128" cy="86" r="46" fill="url(#${uidG})"/>`
        : '';

      return `<svg viewBox="0 10 260 132" preserveAspectRatio="xMidYMax slice" aria-hidden="true">` +
        `<image href="assets/bg_pond.webp" x="0" y="10" width="260" height="132" preserveAspectRatio="xMidYMid slice"/>` +
        `<rect class="sky-tint" y="10" width="260" height="132" fill="#0d1736" opacity="0" pointer-events="none"/>` +
        glow + fishShadows + ripple +
        // 釣線由手繪釣竿尖端延伸至浮標頂端
        `<path d="M168 44Q147 72 ${bobX} ${bobY - 9}" stroke="#3b2c20" stroke-width="1.3" fill="none" opacity=".85"/>` +
        svgSprite('props', 4, 198, 74, 80, 80, 'pond-rod') +
        `<g class="${bobCls}" style="transform-origin:${bobX}px ${bobY}px">${svgSprite('props', 5, bobX, bobY, 24, 24, 'crop-sprite')}</g>` +
        alert +
        (isRipe
          ? `<g class="fish-leap" style="transform-origin:124px 92px">${svgSprite('pond', Math.max(0, POND_DEPTHS.indexOf(depth)), 124, 86, 68, 51, 'crop-sprite')}</g>` +
            sparkleStar(86, 64, 7, 0) + sparkleStar(162, 58, 8, -0.8) + sparkleStar(150, 96, 5.5, -1.5)
          : '') +
        `</svg>`;
    }

    // === 牧場動物場景（bg_pasture.webp + 預渲染草堆/蛋巢 + 5 階段動態）===
    if (kind === 'animal') {
      const feedH = clamp(wet, 0, 1);
      const isEggSpecies = EGG_ANIMALS.has(item && item.name);
      const isEgg = g > 0 && g < 0.24 && isEggSpecies;
      const isNear = !isRipe && g >= 0.78;
      const aSize = g <= 0 ? 0 : (40 + 28 * clamp(g, 0, 1));
      const aX = 94, aY = 114 - aSize * 0.42;
      const glow = isRipe
        ? `<defs><radialGradient id="${uidG}"><stop offset="0%" stop-color="#ffe97a" stop-opacity=".68"/><stop offset="100%" stop-color="#ffe97a" stop-opacity="0"/></radialGradient></defs><circle cx="${aX + 12}" cy="84" r="52" fill="url(#${uidG})"/>`
        : isNear
          ? `<defs><radialGradient id="${uidG}"><stop offset="0%" stop-color="#fff0a8" stop-opacity=".42"/><stop offset="100%" stop-color="#fff0a8" stop-opacity="0"/></radialGradient></defs><circle cx="${aX}" cy="88" r="42" fill="url(#${uidG})"/>`
          : '';

      // 飼料草堆精準對齊 bg_pasture.webp 木槽內緣 (cx=198, rim=100)
      const hayH = 48 * (0.38 + 0.62 * feedH);
      const hay = feedH > 0.05
        ? `<defs><clipPath id="${uidG}tr"><rect x="158" y="52" width="80" height="48"/></clipPath></defs>` +
          `<g clip-path="url(#${uidG}tr)">${svgSprite('props', 3, 198, 102 - hayH * 0.44, 72, hayH, '')}</g>`
        : '';

      const animalBody = isEgg
        ? `<g class="egg-wobble" style="transform-origin:${aX}px 112px">${svgSprite('props', g < 0.12 ? 1 : 2, aX, 96, 48, 48, 'crop-sprite')}</g>`
        : (aSize > 0
          ? `<ellipse cx="${aX}" cy="115" rx="${(14 + 14 * clamp(g, 0, 1)).toFixed(1)}" ry="5.5" fill="#223d14" opacity=".28"/>` +
            `<g class="animal-hop" style="transform-origin:${aX}px 114px">${svgSprite('animal', idx * 2, aX, aY, aSize, aSize, 'crop-sprite')}</g>`
          : '');

      const product = isRipe
        ? `<ellipse cx="140" cy="115" rx="14" ry="4.5" fill="#223d14" opacity=".24"/>` +
          `<g class="animal-hop" style="transform-origin:140px 114px;--d:-.8s">${svgSprite('animal', idx * 2 + 1, 140, 98, 38, 38, 'crop-sprite')}</g>` +
          (!compact ? sparkleStar(62, 62, 6.5, 0) + sparkleStar(146, 58, 8, -0.7) : '')
        : (isNear && !compact
          ? `<g opacity=".86">${svgSprite('animal', idx * 2 + 1, 134, 104, 22, 22, 'crop-sprite')}</g>`
          : '');

      return `<svg viewBox="0 10 260 132" preserveAspectRatio="xMidYMax slice" aria-hidden="true">` +
        `<image href="assets/bg_pasture.webp" x="0" y="10" width="260" height="132" preserveAspectRatio="xMidYMid slice"/>` +
        `<rect class="sky-tint" y="10" width="260" height="132" fill="#0d1736" opacity="0" pointer-events="none"/>` +
        glow + hay + animalBody + product +
        (isDry && !compact ? `<g class="thirst-bubble" style="transform-origin:194px 56px">${svgSprite('props', 7, 194, 56, 38, 38, '')}</g>` : '') +
        (g > 0 && g < 0.35 && !isEgg && !compact ? `<text x="${aX + 18}" y="78" font-size="12" class="sparkle">💛</text>` : '') +
        `</svg>`;
    }

    // === 農作物場景（bg_field.webp + 預渲染 15 科手繪階段 + 成熟基座合成）===
    const cName = (item && item.name) || '向日葵';
    const soilOverlay = wet > 0.5
      ? `<ellipse cx="130" cy="111" rx="88" ry="15" fill="#2b1708" opacity=".26"/>`
      : wet <= 0.15
        ? `<ellipse cx="130" cy="111" rx="88" ry="15" fill="#e8c391" opacity=".26"/>`
        : '';
    const cracks = isDry
      ? `<path d="M62 110l12 4 8-5M154 114l14-4 10 5M112 116l10-3" stroke="#6b4426" stroke-width="1.5" fill="none" stroke-linecap="round"/>`
      : '';
    const glow = isRipe
      ? `<defs><radialGradient id="${uidG}"><stop offset="0%" stop-color="#ffe97a" stop-opacity=".68"/><stop offset="100%" stop-color="#ffe97a" stop-opacity="0"/></radialGradient></defs><circle cx="130" cy="76" r="56" fill="url(#${uidG})"/>`
      : '';

    const plants = g <= 0
      ? `<ellipse cx="130" cy="109" rx="18" ry="5" fill="#2b1708" opacity=".28"/>` +
        svgSprite('props', 0, 130, 88, 46, 46, 'plant-sway')
      : drawPlantUnit(76, 103, 0.80, g, idx, cName, { mirror: true, delay: -0.9 }) +
        drawPlantUnit(184, 104, 0.82, g, idx, cName, { delay: -1.9 }) +
        drawPlantUnit(130, 114, 1.04, g, idx, cName, { delay: 0 });

    return `<svg viewBox="0 10 260 132" preserveAspectRatio="xMidYMax slice" aria-hidden="true">` +
      `<image href="assets/bg_field.webp" x="0" y="10" width="260" height="132" preserveAspectRatio="xMidYMid slice"/>` +
      `<rect class="sky-tint" y="10" width="260" height="132" fill="#0d1736" opacity="0" pointer-events="none"/>` +
      glow + soilOverlay + cracks +
      `<g class="plant-body${isDry ? ' is-dry' : ''}">${plants}</g>` +
      (isDry && !compact ? `<g class="thirst-bubble" style="transform-origin:206px 52px">${svgSprite('props', 6, 206, 52, 38, 38, '')}</g>` : '') +
      (isRipe && !compact ? sparkleStar(54, 54, 7, 0) + sparkleStar(202, 50, 8.5, -0.8) + sparkleStar(166, 38, 5.5, -1.6) + butterfly(92, 48, '#ff9ec2', -0.4) : '') +
      (!compact ? `<g class="splash" fill="#46c2ff" opacity="0"><circle cx="106" cy="52" r="4"/><circle cx="130" cy="40" r="4.8"/><circle cx="154" cy="52" r="4"/><circle cx="118" cy="64" r="3"/><circle cx="142" cy="62" r="3"/></g>` : '') +
      `</svg>`;
  }

  function emptyScene() {
    const sf = resolveIdx({ kind: 'crop', name: '向日葵' });
    const st = resolveIdx({ kind: 'crop', name: '草莓' });
    return `<svg viewBox="0 0 640 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">` +
      `<image href="assets/bg_field.webp" x="0" y="0" width="640" height="180" preserveAspectRatio="xMidYMax slice"/>` +
      `<rect class="sky-tint" width="640" height="180" fill="#0d1736" opacity="0" pointer-events="none"/>` +
      drawPlantUnit(158, 126, 0.88, 0.08, sf, '向日葵', { delay: -0.4 }) +
      drawPlantUnit(236, 130, 0.90, 0.26, st, '草莓', { delay: -1.1 }) +
      drawPlantUnit(320, 134, 0.96, 0.48, sf, '向日葵', { delay: -1.8 }) +
      drawPlantUnit(404, 131, 0.98, 0.68, st, '草莓', { delay: -2.4 }) +
      drawPlantUnit(488, 126, 1.04, 1.0, sf, '向日葵', { delay: 0 }) +
      sparkleStar(522, 62, 9, -0.5) + sparkleStar(456, 54, 6, -1.2) + butterfly(364, 58, '#ff9ec2', -0.2) +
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

  const api = { stageOf, stagesOf, stagePreviewG, scene, emptyScene, icon, uiIcon, CROP_STAGES, ANIMAL_STAGES, BAIT_STAGES };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FarmArt = api;
})(typeof self !== 'undefined' ? self : this);
