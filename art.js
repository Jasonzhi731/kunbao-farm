// 睏寶農場 Q 版手繪感 SVG 繪圖引擎：174 種作物 6 階段成長、29 種動物、魚塘與迷你圖示。
(function (root) {
  let uid = 0;
  const idp = p => `${p}${++uid}`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const OUT = '#3d2c1e'; // 溫潤 Q 版深棕描邊

  const CROP_STAGES = [
    { idx: 0, key: 'empty', name: '待播種', icon: '🪴' },
    { idx: 1, key: 'seed', name: '播種萌動', icon: '🌰' },
    { idx: 2, key: 'sprout', name: '破土嫩芽', icon: '🌱' },
    { idx: 3, key: 'leaf', name: '抽莖展葉', icon: '🌿' },
    { idx: 4, key: 'bud', name: '含苞初果', icon: '🌼' },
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
    if (g < 0.32) return CROP_STAGES[2];
    if (g < 0.56) return CROP_STAGES[3];
    if (g < 0.80) return CROP_STAGES[4];
    return CROP_STAGES[5];
  }

  // ---------- 174 種作物原型與專屬配色 ----------
  const P = {
    // 穀物 grain
    '小麥': { type: 'grain', sub: 'wheat', main: '#f4c44e', hi: '#ffe48a', dark: '#c78c20', leaf: '#75b843', leaf2: '#55912b' },
    '玉米': { type: 'grain', sub: 'corn', main: '#ffd23f', hi: '#fff099', dark: '#d69718', leaf: '#5ca938', leaf2: '#3d7d22' },
    '水稻': { type: 'grain', sub: 'rice', main: '#e8d05a', hi: '#fff0a6', dark: '#b89d28', leaf: '#62b33d', leaf2: '#428724' },
    '芝麻': { type: 'grain', sub: 'sesame', main: '#4a433d', hi: '#786e65', dark: '#292420', leaf: '#63a845', leaf2: '#447d2d' },
    // 葉菜 leafy
    '生菜': { type: 'leafy', sub: 'head', main: '#82cf51', hi: '#b5eb86', dark: '#4f992c', leaf: '#82cf51', leaf2: '#5aa636' },
    '白菜': { type: 'leafy', sub: 'cabbage', main: '#7bc44c', hi: '#f2f7e1', dark: '#4b8f28', leaf: '#8ad459', leaf2: '#5ca135' },
    '菠菜': { type: 'leafy', sub: 'bunch', main: '#3d8f36', hi: '#68bd5e', dark: '#256121', leaf: '#42993a', leaf2: '#2a6e25' },
    '青花菜': { type: 'leafy', sub: 'broccoli', main: '#3b8c3d', hi: '#64ba66', dark: '#235e25', leaf: '#67b54a', leaf2: '#44872c' },
    '羅馬花椰菜': { type: 'leafy', sub: 'broccoli', main: '#88c94b', hi: '#b8eb81', dark: '#548f26', leaf: '#5fa63c', leaf2: '#3e7823' },
    '羽衣甘藍': { type: 'leafy', sub: 'curly', main: '#3d8a4b', hi: '#71bf7f', dark: '#245c2f', leaf: '#459954', leaf2: '#2b6b37' },
    '紫蘇': { type: 'leafy', sub: 'bunch', main: '#7d3a7a', hi: '#b063ad', dark: '#501e4e', leaf: '#8a4387', leaf2: '#592357' },
    '香菜': { type: 'leafy', sub: 'herb', main: '#57ad42', hi: '#88d674', dark: '#367826', leaf: '#5db847', leaf2: '#3c852b' },
    '綠茶': { type: 'leafy', sub: 'herb', main: '#59b342', hi: '#94e07e', dark: '#357a24', leaf: '#63bf4b', leaf2: '#3f8a2c' },
    '香椿': { type: 'leafy', sub: 'herb', main: '#a84a42', hi: '#d67870', dark: '#6b2a24', leaf: '#68ab46', leaf2: '#437a29' },
    '薄荷': { type: 'leafy', sub: 'herb', main: '#4ec48b', hi: '#8ae8bb', dark: '#2a8559', leaf: '#56cf95', leaf2: '#319665' },
    '芝麻菜': { type: 'leafy', sub: 'bunch', main: '#54a346', hi: '#84cc76', dark: '#35702b', leaf: '#5cb04d', leaf2: '#397d2d' },
    '茼蒿': { type: 'leafy', sub: 'bunch', main: '#65b548', hi: '#97de7c', dark: '#3e7d29', leaf: '#6ec251', leaf2: '#458a2d' },
    '韭菜': { type: 'leafy', sub: 'chive', main: '#4ea13b', hi: '#7ed16b', dark: '#2f6e21', leaf: '#54ad40', leaf2: '#357825' },
    '菜薊': { type: 'leafy', sub: 'artichoke', main: '#72a858', hi: '#a7d68f', dark: '#487534', leaf: '#669e4d', leaf2: '#447030' },
    '迷迭香': { type: 'leafy', sub: 'rosemary', main: '#539972', hi: '#84c9a3', dark: '#316648', leaf: '#5ca67d', leaf2: '#397553' },
    '魚背竹': { type: 'leafy', sub: 'monstera', main: '#3c9449', hi: '#6cc779', dark: '#23612c', leaf: '#42a150', leaf2: '#296e33' },
    // 根莖 root
    '馬鈴薯': { type: 'root', sub: 'round', main: '#d9a85f', hi: '#f2cf94', dark: '#a37433', leaf: '#5ca83b', leaf2: '#3e7a24' },
    '蘿蔔': { type: 'root', sub: 'radish', main: '#f5f2eb', hi: '#ffffff', dark: '#cfd1c5', leaf: '#5cb33c', leaf2: '#3d8224' },
    '青蘿蔔': { type: 'root', sub: 'radish', main: '#7fd15e', hi: '#bef0a3', dark: '#4d9632', leaf: '#56ab38', leaf2: '#397a22' },
    '大蒜': { type: 'root', sub: 'bulb', main: '#f5efe6', hi: '#ffffff', dark: '#cbbda8', leaf: '#59a642', leaf2: '#3c7a2a' },
    '洋蔥': { type: 'root', sub: 'bulb', main: '#b0487a', hi: '#de7aa9', dark: '#78284e', leaf: '#60ad45', leaf2: '#3e7d29' },
    '黃洋蔥': { type: 'root', sub: 'bulb', main: '#e3a542', hi: '#ffd080', dark: '#a6701c', leaf: '#60ad45', leaf2: '#3e7d29' },
    '芋頭': { type: 'root', sub: 'round', main: '#8c6978', hi: '#ba97a6', dark: '#5e424e', leaf: '#4ea148', leaf2: '#33732e' },
    '山藥': { type: 'root', sub: 'long', main: '#b88c5c', hi: '#dec097', dark: '#825d36', leaf: '#5aa840', leaf2: '#3b7826' },
    '紅薯': { type: 'root', sub: 'long', main: '#c94b5b', hi: '#f0828f', dark: '#8c2835', leaf: '#59a63f', leaf2: '#3a7525' },
    '生薑': { type: 'root', sub: 'ginger', main: '#e3bc68', hi: '#fae0a2', dark: '#ad8537', leaf: '#63b046', leaf2: '#417d2a' },
    '馬蹄': { type: 'root', sub: 'round', main: '#7a3f30', hi: '#ab6857', dark: '#4f2419', leaf: '#54a346', leaf2: '#36752b' },
    // 瓜藤 melon
    '西瓜': { type: 'melon', sub: 'stripe', main: '#459e3c', hi: '#7ed46c', dark: '#235920', leaf: '#56ab3a', leaf2: '#387a22', flower: '#ffd23f' },
    '黃皮西瓜': { type: 'melon', sub: 'stripe', main: '#f2c438', hi: '#ffe585', dark: '#bf8e15', leaf: '#56ab3a', leaf2: '#387a22', flower: '#ffd23f' },
    '南瓜': { type: 'melon', sub: 'pumpkin', main: '#f07c24', hi: '#ffb066', dark: '#b5510c', leaf: '#56a638', leaf2: '#397522', flower: '#ffd23f' },
    '冬瓜': { type: 'melon', sub: 'long', main: '#6ba86b', hi: '#a3d49e', dark: '#427342', leaf: '#56a638', leaf2: '#397522', flower: '#ffd23f' },
    '絲瓜': { type: 'melon', sub: 'long', main: '#5cb03c', hi: '#94db72', dark: '#387820', leaf: '#5eb340', leaf2: '#3c7d25', flower: '#ffd23f' },
    '黃瓜': { type: 'melon', sub: 'long', main: '#499e3b', hi: '#82cf6e', dark: '#296920', leaf: '#5eb340', leaf2: '#3c7d25', flower: '#ffd23f' },
    '苦瓜': { type: 'melon', sub: 'bumpy', main: '#66b842', hi: '#a2e381', dark: '#3e7d23', leaf: '#5eb340', leaf2: '#3c7d25', flower: '#ffd23f' },
    '葫蘆': { type: 'melon', sub: 'gourd', main: '#9ec44d', hi: '#cff084', dark: '#6b8c29', leaf: '#5eb340', leaf2: '#3c7d25', flower: '#fff4d4' },
    '佛手瓜': { type: 'melon', sub: 'pear', main: '#82c458', hi: '#b9eb94', dark: '#528a2f', leaf: '#5eb340', leaf2: '#3c7d25', flower: '#fff4d4' },
    '瓠瓜': { type: 'melon', sub: 'gourd', main: '#94cc66', hi: '#c7f2a0', dark: '#5d8f37', leaf: '#5eb340', leaf2: '#3c7d25', flower: '#fff4d4' },
    // 莓果 berry
    '草莓': { type: 'berry', sub: 'heart', main: '#e83c38', hi: '#ff7d7a', dark: '#a81e1b', leaf: '#55ab3c', leaf2: '#377823', flower: '#ffffff' },
    '奶油草莓': { type: 'berry', sub: 'heart', main: '#ff9ea8', hi: '#ffdbe0', dark: '#d46672', leaf: '#5cb342', leaf2: '#3c8028', flower: '#ffffff' },
    '藍莓': { type: 'berry', sub: 'cluster', main: '#3c5ec9', hi: '#7898f2', dark: '#21398a', leaf: '#4d9942', leaf2: '#326b29', flower: '#ffffff' },
    '樹莓': { type: 'berry', sub: 'cluster', main: '#d93860', hi: '#ff7396', dark: '#961a39', leaf: '#55ab3c', leaf2: '#377823', flower: '#ffffff' },
    '覆盆子': { type: 'berry', sub: 'cluster', main: '#e0416b', hi: '#ff7d9f', dark: '#9e1d40', leaf: '#55ab3c', leaf2: '#377823', flower: '#ffffff' },
    '蔓越莓': { type: 'berry', sub: 'cluster', main: '#c92a3c', hi: '#f26676', dark: '#871422', leaf: '#4d943c', leaf2: '#316624', flower: '#ffd4de' },
    '桑椹': { type: 'berry', sub: 'long', main: '#4a234d', hi: '#824c85', dark: '#280f29', leaf: '#55ab3c', leaf2: '#377823', flower: '#e8f0d8' },
    '枸杞': { type: 'berry', sub: 'long', main: '#e84125', hi: '#ff8066', dark: '#a6210c', leaf: '#59a642', leaf2: '#3a7528', flower: '#c98ae8' },
    '酸漿果': { type: 'berry', sub: 'lantern', main: '#f08c2b', hi: '#ffc078', dark: '#b35c0e', leaf: '#59a642', leaf2: '#3a7528', flower: '#fff0b8' },
    '燈籠果': { type: 'berry', sub: 'lantern', main: '#f5a12c', hi: '#ffd07d', dark: '#b86c0e', leaf: '#59a642', leaf2: '#3a7528', flower: '#fff0b8' },
    // 藤架 vinefruit
    '葡萄': { type: 'vinefruit', sub: 'grape', main: '#7a3eb8', hi: '#ad78e6', dark: '#4e2080', leaf: '#55a83c', leaf2: '#367523' },
    '麝香葡萄': { type: 'vinefruit', sub: 'grape', main: '#96d448', hi: '#c9f589', dark: '#629622', leaf: '#55a83c', leaf2: '#367523' },
    '黑葡萄': { type: 'vinefruit', sub: 'grape', main: '#382a4d', hi: '#6d588c', dark: '#1e142b', leaf: '#4d9936', leaf2: '#306920' },
    '豌豆': { type: 'vinefruit', sub: 'pod', main: '#69c242', hi: '#a3eb7f', dark: '#418723', leaf: '#55a83c', leaf2: '#367523' },
    '四季豆': { type: 'vinefruit', sub: 'pod', main: '#57ad39', hi: '#8ce06c', dark: '#367520', leaf: '#55a83c', leaf2: '#367523' },
    '黃豆': { type: 'vinefruit', sub: 'pod', main: '#d9b54a', hi: '#f7de88', dark: '#9e7d22', leaf: '#55a83c', leaf2: '#367523' },
    '秋葵': { type: 'vinefruit', sub: 'pod', main: '#62b545', hi: '#9be07e', dark: '#3b7d24', leaf: '#55a83c', leaf2: '#367523' },
    '木通果': { type: 'vinefruit', sub: 'akebia', main: '#a865b8', hi: '#d69ce6', dark: '#70387d', leaf: '#55a83c', leaf2: '#367523' },
    // 茄果 nightshade
    '番茄': { type: 'nightshade', sub: 'round', main: '#e63e2e', hi: '#ff7d6e', dark: '#a61f12', leaf: '#4f9e36', leaf2: '#337020' },
    '橙番茄': { type: 'nightshade', sub: 'round', main: '#f58427', hi: '#ffb770', dark: '#b8550c', leaf: '#4f9e36', leaf2: '#337020' },
    '辣椒': { type: 'nightshade', sub: 'chili', main: '#e03124', hi: '#ff7469', dark: '#9c160c', leaf: '#4f9e36', leaf2: '#337020' },
    '青椒': { type: 'nightshade', sub: 'bell', main: '#4ca838', hi: '#82db6c', dark: '#2d701e', leaf: '#4f9e36', leaf2: '#337020' },
    '茄子': { type: 'nightshade', sub: 'eggplant', main: '#6e3294', hi: '#a465cc', dark: '#44195e', leaf: '#4f9e36', leaf2: '#337020' },
    '綠矮茄': { type: 'nightshade', sub: 'eggplant', main: '#6bbd46', hi: '#a2e87d', dark: '#428524', leaf: '#4f9e36', leaf2: '#337020' },
    '人參果': { type: 'nightshade', sub: 'round', main: '#f5d478', hi: '#fff0bd', dark: '#b578c7', leaf: '#4f9e36', leaf2: '#337020' },
    // 鳳梨 pineapple
    '鳳梨': { type: 'pineapple', main: '#f0b229', hi: '#ffe073', dark: '#b87a0e', leaf: '#4ea339', leaf2: '#317321' },
    '紅鳳梨': { type: 'pineapple', main: '#e65045', hi: '#ff8e85', dark: '#a32820', leaf: '#4ea339', leaf2: '#317321' },
    '粉色鳳梨': { type: 'pineapple', main: '#f58ca3', hi: '#ffc7d4', dark: '#bd576e', leaf: '#57ad42', leaf2: '#387a27' },
    // 菇類 mushroom
    '蘑菇': { type: 'mushroom', main: '#e04e3d', hi: '#fff2e6', dark: '#a12a1d', leaf: '#6db548', leaf2: '#468229' },
    // 筍與甘蔗 stalk
    '春筍': { type: 'stalk', sub: 'shoot', main: '#a8cf63', hi: '#d9f59d', dark: '#6d9433', leaf: '#59a63c', leaf2: '#3b7824' },
    '紅殼筍': { type: 'stalk', sub: 'shoot', main: '#a6573f', hi: '#d68972', dark: '#6e301e', leaf: '#59a63c', leaf2: '#3b7824' },
    '茭白筍': { type: 'stalk', sub: 'shoot', main: '#b8d97c', hi: '#f2f7dc', dark: '#7aa143', leaf: '#59a63c', leaf2: '#3b7824' },
    '甘蔗': { type: 'stalk', sub: 'cane', main: '#7dc452', hi: '#b5eb8d', dark: '#4d8a2a', leaf: '#59a63c', leaf2: '#3b7824' },
    '青果甘蔗': { type: 'stalk', sub: 'cane', main: '#96d459', hi: '#c9f598', dark: '#5e962b', leaf: '#59a63c', leaf2: '#3b7824' },
    '紅甘蔗': { type: 'stalk', sub: 'cane', main: '#823b56', hi: '#b86c89', dark: '#521e32', leaf: '#59a63c', leaf2: '#3b7824' },
    // 多肉仙人掌 cactus
    '仙人掌': { type: 'cactus', sub: 'saguaro', main: '#57ad4c', hi: '#8be07e', dark: '#34752b', flower: '#ff6996', leaf: '#57ad4c', leaf2: '#34752b' },
    '蓮花掌': { type: 'cactus', sub: 'rosette', main: '#69ba68', hi: '#a6eb9f', dark: '#3d803c', flower: '#ff96b5', leaf: '#69ba68', leaf2: '#3d803c' },
    // 花卉 flower
    '向日葵': { type: 'flower', sub: 'sunflower', main: '#ffd029', hi: '#fff08a', dark: '#6b3e1b', leaf: '#4fa339', leaf2: '#337322' },
    '鬱金香': { type: 'flower', sub: 'tulip', main: '#f04b5e', hi: '#ff8a98', dark: '#ab2434', leaf: '#54a644', leaf2: '#36752a' },
    '黃鬱金香': { type: 'flower', sub: 'tulip', main: '#ffd038', hi: '#ffeb8f', dark: '#c79514', leaf: '#54a644', leaf2: '#36752a' },
    '紅鬱金香': { type: 'flower', sub: 'tulip', main: '#e3342f', hi: '#ff7873', dark: '#9c1915', leaf: '#54a644', leaf2: '#36752a' },
    '雪滴花': { type: 'flower', sub: 'tulip', main: '#f5f8fc', hi: '#ffffff', dark: '#b8d1c7', leaf: '#54a644', leaf2: '#36752a' },
    '粉色風鈴草': { type: 'flower', sub: 'tulip', main: '#ff8fb1', hi: '#ffc7d9', dark: '#c9577a', leaf: '#54a644', leaf2: '#36752a' },
    '玫瑰': { type: 'flower', sub: 'rose', main: '#e03142', hi: '#ff7885', dark: '#991522', leaf: '#479438', leaf2: '#2c6620' },
    '藍色薔薇': { type: 'flower', sub: 'rose', main: '#429ef5', hi: '#8fd0ff', dark: '#1f6bb8', leaf: '#479438', leaf2: '#2c6620' },
    '粉玫瑰': { type: 'flower', sub: 'rose', main: '#ff87ab', hi: '#ffc4d6', dark: '#cc5277', leaf: '#479438', leaf2: '#2c6620' },
    '白玫瑰': { type: 'flower', sub: 'rose', main: '#fcf9f5', hi: '#ffffff', dark: '#d6cec4', leaf: '#479438', leaf2: '#2c6620' },
    '薔薇': { type: 'flower', sub: 'rose', main: '#f0567a', hi: '#ff96ae', dark: '#b32b4c', leaf: '#479438', leaf2: '#2c6620' },
    '牡丹': { type: 'flower', sub: 'rose', main: '#e84880', hi: '#ff8cb5', dark: '#a82252', leaf: '#479438', leaf2: '#2c6620' },
    '紫牡丹': { type: 'flower', sub: 'rose', main: '#9b4dca', hi: '#cb8cf2', dark: '#65288f', leaf: '#479438', leaf2: '#2c6620' },
    '豆綠牡丹': { type: 'flower', sub: 'rose', main: '#a6db88', hi: '#d7f7c1', dark: '#6ba34d', leaf: '#479438', leaf2: '#2c6620' },
    '白牡丹': { type: 'flower', sub: 'rose', main: '#faf7f2', hi: '#ffffff', dark: '#d9cfc5', leaf: '#479438', leaf2: '#2c6620' },
    '月季': { type: 'flower', sub: 'rose', main: '#f24b6a', hi: '#ff8ca1', dark: '#b3223d', leaf: '#479438', leaf2: '#2c6620' },
    '黃月季': { type: 'flower', sub: 'rose', main: '#ffd23f', hi: '#ffed99', dark: '#c79616', leaf: '#479438', leaf2: '#2c6620' },
    '紫月季': { type: 'flower', sub: 'rose', main: '#a654cc', hi: '#d494f2', dark: '#6d2b8f', leaf: '#479438', leaf2: '#2c6620' },
    '山茶花': { type: 'flower', sub: 'rose', main: '#e84a5f', hi: '#ff8c9b', dark: '#a62335', leaf: '#3c8532', leaf2: '#24591d' },
    '康乃馨': { type: 'flower', sub: 'rose', main: '#ff6b8b', hi: '#ffb0c1', dark: '#c43b59', leaf: '#57a859', leaf2: '#377539' },
    '百合花': { type: 'flower', sub: 'lily', main: '#faf7f5', hi: '#ffffff', dark: '#e3c5c0', leaf: '#4fa33c', leaf2: '#337324' },
    '粉百合': { type: 'flower', sub: 'lily', main: '#ff94b2', hi: '#ffcad9', dark: '#cc5c7c', leaf: '#4fa33c', leaf2: '#337324' },
    '黃百合': { type: 'flower', sub: 'lily', main: '#ffd447', hi: '#ffef9e', dark: '#c99818', leaf: '#4fa33c', leaf2: '#337324' },
    '橙百合': { type: 'flower', sub: 'lily', main: '#ff8533', hi: '#ffbd85', dark: '#bf4e0d', leaf: '#4fa33c', leaf2: '#337324' },
    '木槿花': { type: 'flower', sub: 'lily', main: '#f272a1', hi: '#ffb3cf', dark: '#b83d6a', leaf: '#4fa33c', leaf2: '#337324' },
    '君子蘭': { type: 'flower', sub: 'lily', main: '#ff6a2b', hi: '#ffaa7d', dark: '#bf3908', leaf: '#3c8a36', leaf2: '#245c20' },
    '白玉蘭': { type: 'flower', sub: 'lily', main: '#fcfaf5', hi: '#ffffff', dark: '#d6cfc2', leaf: '#4fa33c', leaf2: '#337324' },
    '玉簪': { type: 'flower', sub: 'lily', main: '#e8dff7', hi: '#ffffff', dark: '#b49ed9', leaf: '#57ab4b', leaf2: '#37782e' },
    '紫藤': { type: 'flower', sub: 'spike', main: '#9d6be8', hi: '#cfaef7', dark: '#6638ad', leaf: '#52a642', leaf2: '#337326' },
    '風信子': { type: 'flower', sub: 'spike', main: '#6979eb', hi: '#a3b0ff', dark: '#3e4db3', leaf: '#52a642', leaf2: '#337326' },
    '一串紅': { type: 'flower', sub: 'spike', main: '#e8352e', hi: '#ff7a75', dark: '#a61812', leaf: '#52a642', leaf2: '#337326' },
    '劍蘭': { type: 'flower', sub: 'spike', main: '#f56e8c', hi: '#ffb0c2', dark: '#b83b57', leaf: '#52a642', leaf2: '#337326' },
    '連翹': { type: 'flower', sub: 'spike', main: '#ffd230', hi: '#ffeb85', dark: '#c7960e', leaf: '#52a642', leaf2: '#337326' },
    '九重葛': { type: 'flower', sub: 'spike', main: '#eb3d96', hi: '#ff85c4', dark: '#a61961', leaf: '#4d993e', leaf2: '#306924' },
    '菊花': { type: 'flower', sub: 'daisy', main: '#ffd43b', hi: '#ffed99', dark: '#c79814', leaf: '#4fa33c', leaf2: '#327323' },
    '紅菊花': { type: 'flower', sub: 'daisy', main: '#e33b3b', hi: '#ff8282', dark: '#9e1919', leaf: '#4fa33c', leaf2: '#327323' },
    '粉菊花': { type: 'flower', sub: 'daisy', main: '#ff8ab0', hi: '#ffc4d7', dark: '#c95379', leaf: '#4fa33c', leaf2: '#327323' },
    '雛菊': { type: 'flower', sub: 'daisy', main: '#ffffff', hi: '#ffffff', dark: '#ffd038', leaf: '#4fa33c', leaf2: '#327323' },
    '三色堇': { type: 'flower', sub: 'daisy', main: '#7b4cd9', hi: '#ffd23f', dark: '#462194', leaf: '#4fa33c', leaf2: '#327323' },
    '紫羅蘭': { type: 'flower', sub: 'daisy', main: '#8c54db', hi: '#c39cf7', dark: '#5929a1', leaf: '#4fa33c', leaf2: '#327323' },
    '杜鵑花': { type: 'flower', sub: 'daisy', main: '#f05483', hi: '#ff96b6', dark: '#b32752', leaf: '#479438', leaf2: '#2d6622' },
    '白茉莉': { type: 'flower', sub: 'daisy', main: '#fcfaf5', hi: '#ffffff', dark: '#f2d06b', leaf: '#479438', leaf2: '#2d6622' },
    '紫茉莉': { type: 'flower', sub: 'daisy', main: '#b84de0', hi: '#df94fa', dark: '#7c239e', leaf: '#479438', leaf2: '#2d6622' },
    '紅色虞美人': { type: 'flower', sub: 'daisy', main: '#eb3d34', hi: '#ff827a', dark: '#38221e', leaf: '#57a846', leaf2: '#37752a' },
    '櫻花': { type: 'flower', sub: 'daisy', main: '#ffb3c9', hi: '#ffe3ec', dark: '#e07294', leaf: '#52a642', leaf2: '#337326' },
    '夏蠟梅': { type: 'flower', sub: 'daisy', main: '#f5b8c8', hi: '#ffe3ea', dark: '#a8425e', leaf: '#52a642', leaf2: '#337326' },
    '仙客來': { type: 'flower', sub: 'daisy', main: '#eb4b88', hi: '#ff94bd', dark: '#a62154', leaf: '#479444', leaf2: '#2c6629' },
    '鳳仙花': { type: 'flower', sub: 'daisy', main: '#f26179', hi: '#ffa3b2', dark: '#b33046', leaf: '#52a642', leaf2: '#337326' },
    // 果樹 tree
    '蘋果': { type: 'tree', sub: 'round', main: '#e6392e', hi: '#ff7d75', dark: '#a31b12', leaf: '#52a63c', leaf2: '#367524' },
    '青蘋果': { type: 'tree', sub: 'round', main: '#82d149', hi: '#bef294', dark: '#4f9620', leaf: '#4ca136', leaf2: '#327022' },
    '香蕉': { type: 'tree', sub: 'banana', main: '#ffd438', hi: '#ffed94', dark: '#c79610', leaf: '#55ab3c', leaf2: '#367822' },
    '紅香蕉': { type: 'tree', sub: 'banana', main: '#c94338', hi: '#f27c72', dark: '#8c2219', leaf: '#55ab3c', leaf2: '#367822' },
    '柳丁': { type: 'tree', sub: 'round', main: '#f58c24', hi: '#ffc06b', dark: '#bd5c08', leaf: '#499c38', leaf2: '#2f6e22' },
    '水蜜桃': { type: 'tree', sub: 'peach', main: '#ff8ea1', hi: '#ffd4dc', dark: '#d4556a', leaf: '#52a63c', leaf2: '#367524' },
    '甜桃': { type: 'tree', sub: 'peach', main: '#ff756b', hi: '#ffbcb5', dark: '#cc3f35', leaf: '#52a63c', leaf2: '#367524' },
    '黃金甜桃': { type: 'tree', sub: 'peach', main: '#ffba33', hi: '#ffe394', dark: '#cc820e', leaf: '#52a63c', leaf2: '#367524' },
    '蟠桃': { type: 'tree', sub: 'peach', main: '#ffa199', hi: '#ffd6d2', dark: '#cf6157', leaf: '#52a63c', leaf2: '#367524' },
    '梨': { type: 'tree', sub: 'pear', main: '#d4d955', hi: '#f2f59d', dark: '#9aa127', leaf: '#52a63c', leaf2: '#367524' },
    '芒果': { type: 'tree', sub: 'mango', main: '#ffb72b', hi: '#ffe082', dark: '#c77c0c', leaf: '#499c38', leaf2: '#2f6e22' },
    '紅芒果': { type: 'tree', sub: 'mango', main: '#e8583c', hi: '#ff957d', dark: '#a62c16', leaf: '#499c38', leaf2: '#2f6e22' },
    '青芒果': { type: 'tree', sub: 'mango', main: '#7bc74a', hi: '#b5eb8d', dark: '#4c8f23', leaf: '#499c38', leaf2: '#2f6e22' },
    '櫻桃': { type: 'tree', sub: 'cherry', main: '#de2a38', hi: '#ff6e79', dark: '#94111b', leaf: '#52a63c', leaf2: '#367524' },
    '車厘子': { type: 'tree', sub: 'cherry', main: '#8c1428', hi: '#c93850', dark: '#540613', leaf: '#52a63c', leaf2: '#367524' },
    '黃櫻桃': { type: 'tree', sub: 'cherry', main: '#ffd23f', hi: '#ffeb94', dark: '#d48d15', leaf: '#52a63c', leaf2: '#367524' },
    '荔枝': { type: 'tree', sub: 'round', main: '#e04151', hi: '#ff8591', dark: '#9c1c29', leaf: '#499c38', leaf2: '#2f6e22' },
    '椰子': { type: 'tree', sub: 'coconut', main: '#7d5434', hi: '#ab7c57', dark: '#4f311a', leaf: '#57ad40', leaf2: '#387a24' },
    '紅椰子': { type: 'tree', sub: 'coconut', main: '#c44d3b', hi: '#eb8070', dark: '#85281a', leaf: '#57ad40', leaf2: '#387a24' },
    '火龍果': { type: 'tree', sub: 'dragon', main: '#e63578', hi: '#ff7aad', dark: '#a1164b', leaf: '#57ad40', leaf2: '#387a24' },
    '青龍果': { type: 'tree', sub: 'dragon', main: '#7acc4b', hi: '#b5f092', dark: '#4a8f24', leaf: '#57ad40', leaf2: '#387a24' },
    '黃龍果': { type: 'tree', sub: 'dragon', main: '#ffd038', hi: '#ffeb94', dark: '#c79310', leaf: '#57ad40', leaf2: '#387a24' },
    '楊桃': { type: 'tree', sub: 'star', main: '#f2cc38', hi: '#ffeb8f', dark: '#bd9213', leaf: '#52a63c', leaf2: '#367524' },
    '柚子': { type: 'tree', sub: 'round', main: '#e8d458', hi: '#faf09b', dark: '#b39d29', leaf: '#499c38', leaf2: '#2f6e22' },
    '泰國青柚': { type: 'tree', sub: 'round', main: '#7dc953', hi: '#b8f095', dark: '#4d8f29', leaf: '#499c38', leaf2: '#2f6e22' },
    '楊梅': { type: 'tree', sub: 'round', main: '#9e1c3a', hi: '#d94568', dark: '#63091e', leaf: '#499c38', leaf2: '#2f6e22' },
    '水晶楊梅': { type: 'tree', sub: 'round', main: '#f5b8c8', hi: '#ffe3ea', dark: '#c97b8f', leaf: '#499c38', leaf2: '#2f6e22' },
    '醜橘': { type: 'tree', sub: 'pear', main: '#f28c24', hi: '#ffbd6e', dark: '#b85c08', leaf: '#499c38', leaf2: '#2f6e22' },
    '榴槤': { type: 'tree', sub: 'durian', main: '#b8bd48', hi: '#e2e685', dark: '#808523', leaf: '#499c38', leaf2: '#2f6e22' },
    '紅殼榴槤': { type: 'tree', sub: 'durian', main: '#c44d3b', hi: '#eb8070', dark: '#85281a', leaf: '#499c38', leaf2: '#2f6e22' },
    '龍眼': { type: 'tree', sub: 'round', main: '#b88c52', hi: '#dec092', dark: '#805a2b', leaf: '#499c38', leaf2: '#2f6e22' },
    '柿子': { type: 'tree', sub: 'round', main: '#f26b24', hi: '#ffa66e', dark: '#b54108', leaf: '#52a63c', leaf2: '#367524' },
    '石榴': { type: 'tree', sub: 'round', main: '#d43542', hi: '#fa737e', dark: '#941722', leaf: '#52a63c', leaf2: '#367524' },
    '黑珍珠': { type: 'tree', sub: 'pear', main: '#a82234', hi: '#e05568', dark: '#6e0d1a', leaf: '#499c38', leaf2: '#2f6e22' },
    '紅棗': { type: 'tree', sub: 'round', main: '#bd332b', hi: '#eb6c65', dark: '#801711', leaf: '#52a63c', leaf2: '#367524' },
    '木瓜': { type: 'tree', sub: 'mango', main: '#f29b29', hi: '#ffca75', dark: '#b5670b', leaf: '#52a63c', leaf2: '#367524' },
    '山楂': { type: 'tree', sub: 'round', main: '#d9322b', hi: '#ff706b', dark: '#961712', leaf: '#52a63c', leaf2: '#367524' },
    '酪梨': { type: 'tree', sub: 'pear', main: '#4f8034', hi: '#82b565', dark: '#2d4f1a', leaf: '#499c38', leaf2: '#2f6e22' },
    '腰果': { type: 'tree', sub: 'pear', main: '#f0b83a', hi: '#ffe08a', dark: '#b57e14', leaf: '#499c38', leaf2: '#2f6e22' },
    '釋迦': { type: 'tree', sub: 'durian', main: '#82bd55', hi: '#b5e88e', dark: '#50822a', leaf: '#499c38', leaf2: '#2f6e22' },
    '無花果': { type: 'tree', sub: 'pear', main: '#7a4578', hi: '#b078ae', dark: '#4c234b', leaf: '#52a63c', leaf2: '#367524' },
    '蛇皮果': { type: 'tree', sub: 'pear', main: '#8c4e32', hi: '#bd7c5e', dark: '#592b16', leaf: '#499c38', leaf2: '#2f6e22' },
    '金桔': { type: 'tree', sub: 'round', main: '#ffa629', hi: '#ffd480', dark: '#c7730c', leaf: '#499c38', leaf2: '#2f6e22' },
    '檸檬': { type: 'tree', sub: 'mango', main: '#f7de38', hi: '#fff28f', dark: '#c4a612', leaf: '#499c38', leaf2: '#2f6e22' },
    '紅毛丹': { type: 'tree', sub: 'durian', main: '#e33b49', hi: '#ff808b', dark: '#9c1722', leaf: '#499c38', leaf2: '#2f6e22' },
    '蓮霧': { type: 'tree', sub: 'pear', main: '#e34252', hi: '#ff8591', dark: '#9e1c29', leaf: '#499c38', leaf2: '#2f6e22' }
  };

  function cropProfile(name) {
    return P[name] || { type: 'nightshade', sub: 'round', main: '#e63e2e', hi: '#ff7d6e', dark: '#a61f12', leaf: '#4f9e36', leaf2: '#337020' };
  }

  // ---------- 共通植物元素 ----------
  const leaf = (x, y, s, flip, c1, c2) =>
    `<g transform="translate(${x} ${y}) scale(${s * (flip ? -1 : 1)} ${s})">` +
    `<path d="M0 0C4-14 19-18 30-13 26 0 13 6 0 0Z" fill="${c1}" stroke="${OUT}" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M2-1C11-5 19-9 27-12" stroke="${c2}" stroke-width="1.4" stroke-linecap="round" fill="none"/></g>`;

  const sproutBase = (x, y, g, p) => {
    if (g <= 0) return '';
    if (g < 0.14) {
      return `<ellipse cx="${x}" cy="${y - 2}" rx="4.5" ry="3.2" fill="#e6c47a" stroke="${OUT}" stroke-width="1.3"/>` +
        `<path d="M${x} ${y - 4}q1-5 4-6" stroke="${p.leaf}" stroke-width="2" stroke-linecap="round" fill="none"/>`;
    }
    const h = clamp((g - 0.12) / 0.22, 0.2, 1);
    const sy = y - 14 * h;
    return `<path d="M${x} ${y}Q${x - 1} ${(y + sy) / 2} ${x} ${sy}" stroke="${p.leaf2}" stroke-width="2.8" stroke-linecap="round" fill="none"/>` +
      leaf(x, sy + 1, 0.48 * h + 0.12, false, p.leaf, p.leaf2) +
      leaf(x, sy + 1, 0.48 * h + 0.12, true, p.leaf, p.leaf2);
  };

  // ---------- 各作物原型 6 階段繪製 ----------
  function drawCropPlant(x, y, scale, g, p) {
    if (g < 0.32) return `<g transform="translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})">${sproutBase(x, y, g, p)}</g>`;

    const k = clamp((g - 0.32) / 0.68, 0, 1); // 0..1 對應第 3..6 階段
    const isBud = g >= 0.56 && g < 0.80;
    const isRipen = g >= 0.80 && g < 1.0;
    const isRipe = g >= 1.0;
    const fruitColor = (isBud ? '#8dc765' : isRipen ? p.hi : p.main);
    const fScale = isBud ? 0.52 : isRipen ? 0.82 : 1.0;
    let body = '';

    if (p.type === 'grain') {
      const h = 28 + 30 * k;
      if (p.sub === 'corn') {
        body += `<path d="M${x} ${y}V${y - h}" stroke="${p.leaf2}" stroke-width="4.5" stroke-linecap="round"/>` +
          leaf(x, y - h * 0.45, 0.65 + 0.25 * k, false, p.leaf, p.leaf2) +
          leaf(x, y - h * 0.65, 0.65 + 0.25 * k, true, p.leaf, p.leaf2);
        if (g >= 0.56) {
          body += `<g transform="translate(${x + 4} ${y - h * 0.62}) rotate(18) scale(${fScale})">` +
            `<ellipse cx="0" cy="0" rx="6.5" ry="13" fill="${fruitColor}" stroke="${OUT}" stroke-width="1.6"/>` +
            `<path d="M-3-8v16M0-10v20M3-8v16" stroke="${p.dark}" stroke-width="1" opacity=".5"/>` +
            `<path d="M-6 4c1 6 4 9 6 10 2-1 5-4 6-10-3 3-9 3-12 0Z" fill="${p.leaf}" stroke="${OUT}" stroke-width="1.3"/>` +
            (isRipe ? `<path d="M-2-13q2-4 5-3M1-13q2-4 4-2" stroke="#c96b2c" stroke-width="1.5" fill="none" stroke-linecap="round"/>` : '') +
            `</g>`;
        }
      } else {
        for (const dx of [-5, 0, 5]) {
          const tipX = x + dx * (1 + k * 0.5) + (dx === 0 ? 4 : dx * 1.4);
          const tipY = y - h + Math.abs(dx) * 1.2;
          body += `<path d="M${x + dx * 0.4} ${y}Q${x + dx} ${y - h * 0.6} ${tipX} ${tipY}" stroke="${p.leaf}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
          if (g >= 0.56) {
            const c = p.sub === 'sesame' ? p.leaf : fruitColor;
            for (let m = 0; m < 3; m++) {
              const my = tipY + 2 + m * 3.8 * fScale;
              const mx = tipX + (m - 1) * 1.2;
              body += `<ellipse cx="${mx}" cy="${my}" rx="${2.6 * fScale}" ry="${3.8 * fScale}" transform="rotate(${dx * 3} ${mx} ${my})" fill="${c}" stroke="${OUT}" stroke-width="1.1"/>`;
            }
          }
        }
      }
    } else if (p.type === 'leafy') {
      const s = 0.6 + 0.55 * k;
      if (p.sub === 'broccoli') {
        body += leaf(x - 4, y - 6, s * 0.85, true, p.leaf, p.leaf2) + leaf(x + 4, y - 6, s * 0.85, false, p.leaf, p.leaf2);
        const r = 10 * (0.45 + 0.55 * k);
        body += `<path d="M${x} ${y}V${y - 14 * s}" stroke="${p.leaf2}" stroke-width="5" stroke-linecap="round"/>`;
        if (g >= 0.45) {
          body += `<g transform="translate(${x} ${y - 18 * s})">` +
            `<circle cx="${-r * 0.55}" cy="2" r="${r * 0.65}" fill="${p.dark}" stroke="${OUT}" stroke-width="1.5"/>` +
            `<circle cx="${r * 0.55}" cy="2" r="${r * 0.65}" fill="${p.main}" stroke="${OUT}" stroke-width="1.5"/>` +
            `<circle cx="0" cy="${-r * 0.25}" r="${r * 0.78}" fill="${p.main}" stroke="${OUT}" stroke-width="1.5"/>` +
            `<circle cx="-2" cy="${-r * 0.4}" r="${r * 0.35}" fill="${p.hi}" opacity=".65"/></g>`;
        }
      } else if (p.sub === 'chive') {
        for (let i = -3; i <= 3; i++) {
          const h = (26 + 26 * k) - Math.abs(i) * 3;
          body += `<path d="M${x + i * 2.5} ${y}Q${x + i * 4.5} ${y - h * 0.6} ${x + i * 6} ${y - h}" stroke="${i % 2 ? p.main : p.hi}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
        }
      } else if (p.sub === 'monstera') {
        const h = 24 + 26 * k;
        body += `<path d="M${x} ${y}Q${x - 4} ${y - h * 0.6} ${x - 8} ${y - h}" stroke="${p.leaf2}" stroke-width="3" fill="none"/>` +
          `<path d="M${x} ${y}Q${x + 5} ${y - h * 0.6} ${x + 10} ${y - h + 4}" stroke="${p.leaf2}" stroke-width="3" fill="none"/>` +
          `<ellipse cx="${x - 9}" cy="${y - h - 2}" rx="${11 * s}" ry="${13 * s}" fill="${p.main}" stroke="${OUT}" stroke-width="1.6"/>` +
          `<ellipse cx="${x + 11}" cy="${y - h + 2}" rx="${10 * s}" ry="${12 * s}" fill="${p.hi}" stroke="${OUT}" stroke-width="1.6"/>`;
      } else {
        // 包心菜／散葉生菜／香草叢
        body += leaf(x - 3, y - 4, s * 0.9, true, p.leaf2, p.dark) +
          leaf(x + 3, y - 4, s * 0.9, false, p.leaf2, p.dark) +
          leaf(x - 2, y - 10 * s, s * 0.8, true, p.main, p.dark) +
          leaf(x + 2, y - 10 * s, s * 0.8, false, p.main, p.dark);
        if (p.sub === 'head' || p.sub === 'cabbage' || p.sub === 'artichoke') {
          const r = 13 * (0.4 + 0.6 * k);
          body += `<circle cx="${x}" cy="${y - r * 0.9}" r="${r}" fill="${p.main}" stroke="${OUT}" stroke-width="1.7"/>` +
            `<path d="M${x - r * 0.6} ${y - r * 1.1}q${r * 0.6} ${r * 0.5} ${r * 1.2} 0" stroke="${p.hi}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
        } else {
          body += `<ellipse cx="${x}" cy="${y - 16 * s}" rx="${9 * s}" ry="${11 * s}" fill="${p.hi}" stroke="${OUT}" stroke-width="1.5"/>`;
        }
      }
    } else if (p.type === 'root') {
      const s = 0.65 + 0.45 * k;
      // 地面上的羽葉／蔥管
      for (const a of [-18, 0, 18]) {
        body += `<path d="M${x} ${y - 2}Q${x + a * 0.6} ${y - 22 * s} ${x + a} ${y - 34 * s}" stroke="${p.leaf}" stroke-width="3.2" stroke-linecap="round" fill="none"/>`;
      }
      body += leaf(x, y - 12 * s, s * 0.75, true, p.leaf, p.leaf2) + leaf(x, y - 12 * s, s * 0.75, false, p.leaf, p.leaf2);
      if (g >= 0.56) {
        const rr = 11 * fScale;
        if (p.sub === 'radish' || p.sub === 'long') {
          body += `<path d="M${x - rr * 0.7} ${y - 6}c0-7 ${rr * 1.4}-7 ${rr * 1.4} 0 0 8-4 13-${rr * 0.7} 13s-${rr * 0.7}-5-${rr * 0.7}-13Z" fill="${fruitColor}" stroke="${OUT}" stroke-width="1.6"/>`;
        } else {
          body += `<ellipse cx="${x}" cy="${y + 1}" rx="${rr}" ry="${rr * 0.85}" fill="${fruitColor}" stroke="${OUT}" stroke-width="1.6"/>` +
            `<ellipse cx="${x - rr * 0.3}" cy="${y - rr * 0.25}" rx="${rr * 0.28}" ry="${rr * 0.16}" fill="${p.hi}" opacity=".7"/>`;
        }
      }
    } else if (p.type === 'melon') {
      const w = 18 + 20 * k;
      body += `<path d="M${x - w} ${y - 3}Q${x} ${y - 12} ${x + w} ${y - 2}" stroke="${p.leaf2}" stroke-width="3" fill="none" stroke-linecap="round"/>` +
        leaf(x - w * 0.55, y - 6, 0.55 + 0.25 * k, true, p.leaf, p.leaf2) +
        leaf(x + w * 0.55, y - 5, 0.55 + 0.25 * k, false, p.leaf, p.leaf2);
      if (isBud) {
        body += `<circle cx="${x + 4}" cy="${y - 11}" r="5" fill="${p.flower || '#ffd23f'}" stroke="${OUT}" stroke-width="1.4"/>`;
      } else if (g >= 0.80) {
        const r = 13 * fScale;
        if (p.sub === 'pumpkin') {
          body += `<ellipse cx="${x}" cy="${y - r * 0.7}" rx="${r * 1.15}" ry="${r * 0.9}" fill="${fruitColor}" stroke="${OUT}" stroke-width="1.7"/>` +
            `<ellipse cx="${x}" cy="${y - r * 0.7}" rx="${r * 0.52}" ry="${r * 0.9}" fill="${p.hi}" stroke="${OUT}" stroke-width="1.2" opacity=".75"/>` +
            `<path d="M${x} ${y - r * 1.6}q2-5 5-4" stroke="${p.leaf2}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
        } else if (p.sub === 'gourd') {
          body += `<circle cx="${x}" cy="${y - r * 0.5}" r="${r * 0.78}" fill="${fruitColor}" stroke="${OUT}" stroke-width="1.6"/>` +
            `<circle cx="${x}" cy="${y - r * 1.25}" r="${r * 0.52}" fill="${fruitColor}" stroke="${OUT}" stroke-width="1.6"/>`;
        } else if (p.sub === 'long' || p.sub === 'bumpy') {
          body += `<rect x="${x - r * 0.45}" y="${y - r * 1.7}" width="${r * 0.9}" height="${r * 1.7}" rx="${r * 0.45}" fill="${fruitColor}" stroke="${OUT}" stroke-width="1.6"/>`;
        } else {
          body += `<ellipse cx="${x}" cy="${y - r * 0.75}" rx="${r * 1.05}" ry="${r * 0.9}" fill="${fruitColor}" stroke="${OUT}" stroke-width="1.7"/>` +
            `<path d="M${x - r * 0.45} ${y - r * 1.5}q-3 7 0 15M${x} ${y - r * 1.6}v16M${x + r * 0.45} ${y - r * 1.5}q3 7 0 15" stroke="${p.dark}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
        }
      }
    } else if (p.type === 'berry') {
      const s = 0.65 + 0.4 * k;
      body += leaf(x - 4, y - 4, s * 0.8, true, p.leaf, p.leaf2) +
        leaf(x + 4, y - 4, s * 0.8, false, p.leaf, p.leaf2) +
        `<path d="M${x} ${y}Q${x - 7} ${y - 14 * s} ${x - 10} ${y - 19 * s}M${x} ${y}Q${x + 7} ${y - 14 * s} ${x + 10} ${y - 19 * s}" stroke="${p.leaf2}" stroke-width="2.2" fill="none"/>`;
      if (isBud) {
        body += `<circle cx="${x - 8}" cy="${y - 19 * s}" r="4" fill="#fff" stroke="${OUT}" stroke-width="1.2"/>` +
          `<circle cx="${x + 8}" cy="${y - 19 * s}" r="4" fill="#fff" stroke="${OUT}" stroke-width="1.2"/>`;
      } else if (g >= 0.80) {
        for (const [bx, by] of [[-9, -11], [9, -12], [0, -18]]) {
          const r = 6.2 * fScale;
          body += `<circle cx="${x + bx}" cy="${y + by}" r="${r}" fill="${fruitColor}" stroke="${OUT}" stroke-width="1.4"/>` +
            `<circle cx="${x + bx - 1.5}" cy="${y + by - 1.8}" r="${r * 0.28}" fill="${p.hi}" opacity=".8"/>`;
        }
      }
    } else if (p.type === 'vinefruit') {
      const h = 34 + 26 * k;
      body += `<path d="M${x - 11} ${y + 2}V${y - h}M${x + 11} ${y + 2}V${y - h}M${x - 13} ${y - h + 8}H${x + 13}" stroke="#9c6c42" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M${x - 8} ${y}C${x - 14} ${y - h * 0.4} ${x + 12} ${y - h * 0.7} ${x} ${y - h + 4}" stroke="${p.leaf2}" stroke-width="2.6" fill="none"/>` +
        leaf(x - 6, y - h * 0.55, 0.55 + 0.2 * k, true, p.leaf, p.leaf2) +
        leaf(x + 6, y - h * 0.75, 0.55 + 0.2 * k, false, p.leaf, p.leaf2);
      if (g >= 0.56) {
        if (p.sub === 'grape') {
          const r = 3.6 * fScale;
          for (const [gx, gy] of [[-4, 0], [4, 0], [-2, 5], [3, 5], [0, 10]]) {
            body += `<circle cx="${x + gx}" cy="${y - h * 0.58 + gy}" r="${r}" fill="${fruitColor}" stroke="${OUT}" stroke-width="1.2"/>`;
          }
        } else {
          body += `<path d="M${x - 5} ${y - h * 0.65}q-2 10 2 16M${x + 6} ${y - h * 0.55}q2 9-2 15" stroke="${fruitColor}" stroke-width="${4.5 * fScale}" stroke-linecap="round" fill="none"/>`;
        }
      }
    } else if (p.type === 'nightshade') {
      const h = 24 + 30 * k;
      body += `<path d="M${x} ${y}Q${x - 2} ${y - h * 0.5} ${x} ${y - h}" stroke="${p.leaf2}" stroke-width="3.6" stroke-linecap="round" fill="none"/>` +
        leaf(x, y - h * 0.45, 0.55 + 0.25 * k, true, p.leaf, p.leaf2) +
        leaf(x, y - h * 0.75, 0.55 + 0.25 * k, false, p.leaf, p.leaf2);
      if (isBud) {
        body += `<circle cx="${x - 8}" cy="${y - h * 0.6}" r="3.6" fill="#ffd859" stroke="${OUT}" stroke-width="1.1"/>`;
      } else if (g >= 0.80) {
        for (const [fx, fy] of [[-9, -h * 0.48], [9, -h * 0.66], [0, -h + 4]]) {
          if (p.sub === 'chili') {
            body += `<path d="M${x + fx} ${y + fy}q4 8-2 14" stroke="${fruitColor}" stroke-width="${5 * fScale}" stroke-linecap="round" fill="none"/>`;
          } else if (p.sub === 'eggplant') {
            body += `<ellipse cx="${x + fx}" cy="${y + fy + 3}" rx="${5.2 * fScale}" ry="${8.5 * fScale}" fill="${fruitColor}" stroke="${OUT}" stroke-width="1.4"/>`;
          } else {
            body += `<circle cx="${x + fx}" cy="${y + fy}" r="${6.8 * fScale}" fill="${fruitColor}" stroke="${OUT}" stroke-width="1.4"/>` +
              `<circle cx="${x + fx - 2}" cy="${y + fy - 2}" r="${2 * fScale}" fill="${p.hi}" opacity=".85"/>`;
          }
        }
      }
    } else if (p.type === 'pineapple') {
      const s = 0.65 + 0.45 * k;
      body += `<path d="M${x} ${y}l-15-24 11 10 4-16 4 16 11-10Z" fill="${p.leaf}" stroke="${OUT}" stroke-width="1.5" stroke-linejoin="round"/>`;
      if (g >= 0.56) {
        const rx = 10 * fScale, ry = 13 * fScale;
        body += `<ellipse cx="${x}" cy="${y - ry * 0.9}" rx="${rx}" ry="${ry}" fill="${fruitColor}" stroke="${OUT}" stroke-width="1.6"/>` +
          `<path d="M${x - rx * 0.5} ${y - ry * 1.4}l${rx} ${ry}M${x + rx * 0.5} ${y - ry * 1.4}l${-rx} ${ry}" stroke="${p.dark}" stroke-width="1.2" opacity=".5"/>` +
          `<path d="M${x} ${y - ry * 1.8}l-7-10 7 4 7-4Z" fill="${p.leaf2}" stroke="${OUT}" stroke-width="1.3"/>`;
      }
    } else if (p.type === 'mushroom') {
      const s = 0.45 + 0.6 * k;
      for (const [mx, mh, mr] of [[-11, 14, 9], [11, 16, 10], [0, 22, 13]]) {
        const sh = mh * s, sr = mr * s;
        body += `<rect x="${x + mx - sr * 0.35}" y="${y - sh}" width="${sr * 0.7}" height="${sh}" rx="3" fill="#f7ebd9" stroke="${OUT}" stroke-width="1.4"/>` +
          `<path d="M${x + mx - sr} ${y - sh + 2}c0-${sr * 1.1} ${sr * 2}-${sr * 1.1} ${sr * 2} 0Z" fill="${g >= 0.8 ? p.main : '#d9c4b0'}" stroke="${OUT}" stroke-width="1.5"/>`;
        if (g >= 0.8) {
          body += `<circle cx="${x + mx - sr * 0.35}" cy="${y - sh - sr * 0.35}" r="${sr * 0.2}" fill="${p.hi}"/>` +
            `<circle cx="${x + mx + sr * 0.3}" cy="${y - sh - sr * 0.2}" r="${sr * 0.16}" fill="${p.hi}"/>`;
        }
      }
    } else if (p.type === 'stalk') {
      const h = 24 + 34 * k;
      if (p.sub === 'shoot') {
        for (const [sx, sh] of [[-8, h * 0.75], [8, h * 0.82], [0, h]]) {
          body += `<path d="M${x + sx - 6} ${y}L${x + sx} ${y - sh}L${x + sx + 6} ${y}Z" fill="${g >= 0.8 ? p.main : p.leaf}" stroke="${OUT}" stroke-width="1.5" stroke-linejoin="round"/>`;
        }
      } else {
        for (const sx of [-6, 0, 6]) {
          body += `<path d="M${x + sx} ${y}V${y - h}" stroke="${g >= 0.8 ? p.main : p.leaf}" stroke-width="4.5" stroke-linecap="round"/>` +
            `<path d="M${x + sx - 2.5} ${y - h * 0.4}h5M${x + sx - 2.5} ${y - h * 0.72}h5" stroke="${p.dark}" stroke-width="1.4"/>`;
        }
        body += leaf(x, y - h + 4, 0.75, true, p.leaf, p.leaf2) + leaf(x, y - h + 4, 0.75, false, p.leaf, p.leaf2);
      }
    } else if (p.type === 'cactus') {
      const h = 24 + 26 * k;
      if (p.sub === 'rosette') {
        const r = 10 + 7 * k;
        for (let a = 0; a < 6; a++) {
          const ang = (a * Math.PI) / 3;
          body += `<ellipse cx="${x + Math.cos(ang) * r * 0.45}" cy="${y - 10 + Math.sin(ang) * r * 0.3}" rx="${r * 0.55}" ry="${r * 0.32}" transform="rotate(${a * 60} ${x + Math.cos(ang) * r * 0.45} ${y - 10 + Math.sin(ang) * r * 0.3})" fill="${p.main}" stroke="${OUT}" stroke-width="1.4"/>`;
        }
        body += `<circle cx="${x}" cy="${y - 10}" r="${r * 0.38}" fill="${p.hi}" stroke="${OUT}" stroke-width="1.3"/>`;
        if (g >= 0.8) body += `<circle cx="${x}" cy="${y - 16}" r="4.5" fill="${p.flower}" stroke="${OUT}" stroke-width="1.2"/>`;
      } else {
        body += `<rect x="${x - 7}" y="${y - h}" width="14" height="${h}" rx="7" fill="${p.main}" stroke="${OUT}" stroke-width="1.6"/>` +
          `<path d="M${x - 7} ${y - h * 0.45}h-6v-10M${x + 7} ${y - h * 0.65}h6v-10" stroke="${p.main}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
        if (g >= 0.56) {
          body += `<circle cx="${x}" cy="${y - h - 2}" r="${isBud ? 3.5 : 5.5}" fill="${p.flower}" stroke="${OUT}" stroke-width="1.3"/>`;
        }
      }
    } else if (p.type === 'flower') {
      const h = 24 + 32 * k;
      body += `<path d="M${x} ${y}Q${x - 2} ${y - h * 0.5} ${x} ${y - h}" stroke="${p.leaf2}" stroke-width="3.2" stroke-linecap="round" fill="none"/>` +
        leaf(x, y - h * 0.45, 0.55 + 0.25 * k, true, p.leaf, p.leaf2) +
        leaf(x, y - h * 0.65, 0.55 + 0.25 * k, false, p.leaf, p.leaf2);
      if (isBud) {
        body += `<ellipse cx="${x}" cy="${y - h - 3}" rx="5" ry="7" fill="${p.main}" stroke="${OUT}" stroke-width="1.4"/>` +
          `<path d="M${x - 4} ${y - h + 2}q4-5 8 0" fill="${p.leaf}" stroke="${OUT}" stroke-width="1.2"/>`;
      } else if (g >= 0.80) {
        const fs = isRipen ? 0.82 : 1.05;
        const fy = y - h - 2;
        if (p.sub === 'tulip') {
          body += `<g transform="translate(${x} ${fy}) scale(${fs})">` +
            `<path d="M-9-6c0 9 4 12 9 12s9-3 9-12l-4 4-5-6-5 6Z" fill="${p.main}" stroke="${OUT}" stroke-width="1.5" stroke-linejoin="round"/></g>`;
        } else if (p.sub === 'sunflower') {
          body += `<g transform="translate(${x} ${fy}) scale(${fs})">`;
          for (let i = 0; i < 10; i++) body += `<ellipse cx="0" cy="-9" rx="3.2" ry="6" transform="rotate(${i * 36})" fill="${p.main}" stroke="${OUT}" stroke-width="1"/>`;
          body += `<circle cx="0" cy="0" r="6.8" fill="${p.dark}" stroke="${OUT}" stroke-width="1.5"/></g>`;
        } else if (p.sub === 'spike') {
          body += `<g transform="translate(${x} ${fy + 8}) scale(${fs})">`;
          for (const [bx, by] of [[-4, 0], [4, -3], [-3, -7], [3, -10], [0, -14]]) {
            body += `<circle cx="${bx}" cy="${by}" r="4.5" fill="${p.main}" stroke="${OUT}" stroke-width="1.2"/>`;
          }
          body += `</g>`;
        } else {
          body += `<g transform="translate(${x} ${fy}) scale(${fs})">`;
          for (let i = 0; i < 5; i++) body += `<circle cx="0" cy="-6" r="5.5" transform="rotate(${i * 72})" fill="${p.main}" stroke="${OUT}" stroke-width="1.2"/>`;
          body += `<circle cx="0" cy="0" r="4.2" fill="${p.sub === 'rose' ? p.dark : '#ffd23f'}" stroke="${OUT}" stroke-width="1.2"/></g>`;
        }
      }
    } else {
      // tree 果樹
      const h = 24 + 30 * k;
      const r = 13 + 9 * k;
      if (p.sub === 'coconut') {
        body += `<path d="M${x} ${y}Q${x - 4} ${y - h * 0.5} ${x} ${y - h}" stroke="#8a5a35" stroke-width="5.5" stroke-linecap="round" fill="none"/>` +
          leaf(x, y - h, 0.8 + 0.25 * k, true, p.leaf, p.leaf2) +
          leaf(x, y - h, 0.8 + 0.25 * k, false, p.leaf, p.leaf2);
        if (g >= 0.8) {
          body += `<circle cx="${x - 5}" cy="${y - h + 5}" r="${4.8 * fScale}" fill="${fruitColor}" stroke="${OUT}" stroke-width="1.3"/>` +
            `<circle cx="${x + 5}" cy="${y - h + 5}" r="${4.8 * fScale}" fill="${fruitColor}" stroke="${OUT}" stroke-width="1.3"/>`;
        }
      } else {
        body += `<path d="M${x} ${y}V${y - h * 0.68}" stroke="#8a5a35" stroke-width="5.5" stroke-linecap="round"/>` +
          `<circle cx="${x - r * 0.45}" cy="${y - h * 0.8}" r="${r * 0.72}" fill="${p.leaf2}" stroke="${OUT}" stroke-width="1.5"/>` +
          `<circle cx="${x + r * 0.45}" cy="${y - h * 0.8}" r="${r * 0.72}" fill="${p.leaf2}" stroke="${OUT}" stroke-width="1.5"/>` +
          `<circle cx="${x}" cy="${y - h}" r="${r * 0.88}" fill="${p.leaf}" stroke="${OUT}" stroke-width="1.5"/>`;
        if (isBud) {
          body += `<circle cx="${x - 5}" cy="${y - h}" r="3" fill="#fff"/><circle cx="${x + 6}" cy="${y - h + 4}" r="3" fill="#fff"/>`;
        } else if (g >= 0.80) {
          for (const [fx, fy] of [[-7, -h + 2], [7, -h + 4], [0, -h - 5]]) {
            if (p.sub === 'banana') {
              body += `<path d="M${x + fx - 3} ${y + fy - 3}q6 3 4 9" stroke="${fruitColor}" stroke-width="${4 * fScale}" stroke-linecap="round" fill="none"/>`;
            } else {
              body += `<circle cx="${x + fx}" cy="${y + fy}" r="${4.6 * fScale}" fill="${fruitColor}" stroke="${OUT}" stroke-width="1.3"/>`;
            }
          }
        }
      }
    }

    return `<g transform="translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})"><g class="plant-sway" style="transform-origin:${x}px ${y}px">${body}</g></g>`;
  }

  // ---------- 29 種動物 Q 版繪圖 ----------
  const ANIMAL_CFG = {
    '雞': { body: '#fffcf2', shade: '#e8dfc8', ear: 'comb', acc: '' },
    '保鏢雞': { body: '#fffcf2', shade: '#e8dfc8', ear: 'comb', acc: 'shades' },
    '大鵝': { body: '#ffffff', shade: '#dce5eb', ear: 'goose', acc: '' },
    '小黃鴨': { body: '#ffd83d', shade: '#e6ae17', ear: 'duck', acc: '' },
    '鸚鵡': { body: '#45b858', shade: '#2c853b', ear: 'parrot', acc: '' },
    '豬': { body: '#ffb5c2', shade: '#e68396', ear: 'pig', acc: '' },
    '乳牛': { body: '#ffffff', shade: '#dcdce0', ear: 'cow', acc: 'spots' },
    '綿羊': { body: '#faf6eb', shade: '#ddd4be', ear: 'sheep', acc: 'fluff' },
    '羊駝': { body: '#f7ebd4', shade: '#d9c39c', ear: 'alpaca', acc: '' },
    '狐狸': { body: '#f07829', shade: '#bd4e11', ear: 'fox', acc: '' },
    '松鼠': { body: '#b86e3b', shade: '#85461e', ear: 'squirrel', acc: '' },
    '龍貓': { body: '#919aa6', shade: '#68717d', ear: 'round', acc: 'belly' },
    '小白兔': { body: '#ffffff', shade: '#e3e8f0', ear: 'rabbit', acc: '' },
    '小浣熊': { body: '#8c949e', shade: '#5e6670', ear: 'round', acc: 'mask' },
    '小花虎': { body: '#f59c2f', shade: '#c46c12', ear: 'round', acc: 'stripes' },
    '陸寄居蟹': { body: '#e66e45', shade: '#b54622', ear: 'crab', acc: 'shell' },
    '裝甲鼬鼠': { body: '#b38b59', shade: '#7d5b32', ear: 'round', acc: 'armor' },
    '青蛙': { body: '#63bf49', shade: '#3c8727', ear: 'frog', acc: '' },
    '貓': { body: '#f5b864', shade: '#cc8933', ear: 'cat', acc: 'bell' },
    '芭絲特黑貓': { body: '#2e2b38', shade: '#17151f', ear: 'cat', acc: 'bastet' },
    '海豹': { body: '#d6e3eb', shade: '#9eb4c2', ear: 'seal', acc: '' },
    '企鵝': { body: '#313a4a', shade: '#1b212b', ear: 'penguin', acc: '' },
    '小獅子': { body: '#f2b144', shade: '#c7831c', ear: 'lion', acc: 'mane' },
    '太陽獅子': { body: '#ffd038', shade: '#e09214', ear: 'lion', acc: 'sunmane' },
    '陸地章魚': { body: '#eb5e78', shade: '#b8354e', ear: 'octopus', acc: '' },
    '小狼仔': { body: '#7c8ba1', shade: '#4e5b70', ear: 'wolf', acc: '' },
    '鼴鼠': { body: '#6e584e', shade: '#47362e', ear: 'mole', acc: '' },
    '哈士奇': { body: '#616d80', shade: '#38414f', ear: 'wolf', acc: 'goggles' },
    '馬戲猴': { body: '#a8673e', shade: '#754120', ear: 'monkey', acc: 'hat' }
  };

  function drawAnimalChar(x, y, s, cfg, ripe) {
    let part = '';
    // 身體與頭（Q 版圓滾比例）
    if (cfg.ear === 'crab') {
      part += `<path d="M-24 2c0-18 14-26 26-24 12 2 18 14 14 24Z" fill="#d98b5f" stroke="${OUT}" stroke-width="2"/>` +
        `<path d="M-18-6c6-6 18-6 24 0" stroke="#9c5430" stroke-width="2" fill="none"/>` +
        `<circle cx="14" cy="-6" r="10" fill="${cfg.body}" stroke="${OUT}" stroke-width="2"/>`;
    } else if (cfg.ear === 'octopus') {
      part += `<circle cx="0" cy="-16" r="19" fill="${cfg.body}" stroke="${OUT}" stroke-width="2"/>` +
        `<path d="M-18 0q-6 10 0 12t8-8 8 8 8-8 8 8 0-12" fill="${cfg.body}" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>`;
    } else {
      // 腳
      part += `<path d="M-9 6v10M9 6v10" stroke="#e09a2b" stroke-width="3.5" stroke-linecap="round"/>`;
      // 尾巴
      if (cfg.ear === 'squirrel' || cfg.ear === 'fox') {
        part += `<path d="M-18 0c-16-6-18-26-4-26 8 0 10 12 4 22Z" fill="${cfg.body}" stroke="${OUT}" stroke-width="1.8"/>`;
      }
      // 圓胖身軀
      part += `<ellipse cx="0" cy="-6" rx="22" ry="18" fill="${cfg.body}" stroke="${OUT}" stroke-width="2"/>`;
      if (cfg.acc === 'spots') {
        part += `<circle cx="-10" cy="-8" r="6" fill="#2e2a28"/><circle cx="11" cy="-2" r="5" fill="#2e2a28"/>`;
      } else if (cfg.acc === 'stripes') {
        part += `<path d="M-14-14l6 4M-15-6l7 2M14-14l-6 4M15-6l-7 2" stroke="#4a2810" stroke-width="2.5" stroke-linecap="round"/>`;
      } else if (cfg.ear === 'penguin') {
        part += `<ellipse cx="0" cy="-4" rx="14" ry="13" fill="#ffffff"/>`;
      } else if (cfg.acc === 'belly') {
        part += `<ellipse cx="0" cy="-3" rx="14" ry="11" fill="#ebe6dc"/>`;
      }
      // 頭
      const hy = cfg.ear === 'alpaca' || cfg.ear === 'goose' ? -28 : -22;
      if (cfg.acc === 'mane' || cfg.acc === 'sunmane') {
        part += `<circle cx="0" cy="${hy}" r="20" fill="${cfg.acc === 'sunmane' ? '#ff9f1c' : '#b85c1b'}" stroke="${OUT}" stroke-width="2"/>`;
      }
      part += `<circle cx="0" cy="${hy}" r="15" fill="${cfg.body}" stroke="${OUT}" stroke-width="2"/>`;
      // 耳朵 / 頭冠
      if (cfg.ear === 'rabbit') {
        part += `<ellipse cx="-6" cy="${hy - 18}" rx="4.2" ry="12" fill="${cfg.body}" stroke="${OUT}" stroke-width="1.8"/>` +
          `<ellipse cx="6" cy="${hy - 18}" rx="4.2" ry="12" fill="${cfg.body}" stroke="${OUT}" stroke-width="1.8"/>`;
      } else if (/cat|fox|wolf/.test(cfg.ear)) {
        part += `<path d="M-13 ${hy - 7}l-3-12 11 6ZM13 ${hy - 7}l3-12-11 6Z" fill="${cfg.body}" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/>`;
      } else if (cfg.ear === 'comb') {
        part += `<path d="M-4 ${hy - 14}c0-7 6-7 7-2 3-4 8-2 7 4Z" fill="#e03c2f" stroke="${OUT}" stroke-width="1.5"/>`;
      } else if (cfg.ear === 'cow' || cfg.ear === 'sheep' || cfg.ear === 'round' || cfg.ear === 'monkey' || cfg.ear === 'pig') {
        part += `<circle cx="-13" cy="${hy - 10}" r="5" fill="${cfg.body}" stroke="${OUT}" stroke-width="1.8"/>` +
          `<circle cx="13" cy="${hy - 10}" r="5" fill="${cfg.body}" stroke="${OUT}" stroke-width="1.8"/>`;
      }
      // 眼罩／臉部細節
      if (cfg.acc === 'mask') {
        part += `<ellipse cx="-6" cy="${hy - 1}" rx="5" ry="3.5" fill="#2e3138"/><ellipse cx="6" cy="${hy - 1}" rx="5" ry="3.5" fill="#2e3138"/>`;
      }
      // 眼睛
      const eyeColor = cfg.acc === 'bastet' ? '#ffd23f' : OUT;
      part += `<circle cx="-5.5" cy="${hy - 1}" r="2.2" fill="${eyeColor}"/><circle cx="5.5" cy="${hy - 1}" r="2.2" fill="${eyeColor}"/>`;
      // 腮紅
      part += `<circle cx="-10" cy="${hy + 3}" r="2.8" fill="#ff94a8" opacity=".6"/><circle cx="10" cy="${hy + 3}" r="2.8" fill="#ff94a8" opacity=".6"/>`;
      // 嘴巴／鳥喙／豬鼻
      if (/comb|goose|duck|parrot|penguin/.test(cfg.ear)) {
        part += `<path d="M-3 ${hy + 3}h6l-3 5Z" fill="#f5a623" stroke="${OUT}" stroke-width="1.3"/>`;
      } else if (cfg.ear === 'pig') {
        part += `<ellipse cx="0" cy="${hy + 4}" rx="6" ry="4" fill="#ff8ea3" stroke="${OUT}" stroke-width="1.5"/>`;
      } else {
        part += `<path d="M-3 ${hy + 4}q3 3 6 0" stroke="${OUT}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
      }
      // 招牌配件
      if (cfg.acc === 'shades') {
        part += `<rect x="-12" y="${hy - 5}" width="10" height="6.5" rx="2" fill="#1e2229"/><rect x="2" y="${hy - 5}" width="10" height="6.5" rx="2" fill="#1e2229"/><path d="M-2 ${hy - 2}h4" stroke="#1e2229" stroke-width="2"/>`;
      } else if (cfg.acc === 'goggles') {
        part += `<rect x="-11" y="${hy - 13}" width="9" height="6" rx="2.5" fill="#4cb5ff" stroke="${OUT}" stroke-width="1.4"/><rect x="2" y="${hy - 13}" width="9" height="6" rx="2.5" fill="#4cb5ff" stroke="${OUT}" stroke-width="1.4"/>`;
      } else if (cfg.acc === 'bastet') {
        part += `<path d="M-9 ${hy + 12}q9 5 18 0" stroke="#ffd23f" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      } else if (cfg.acc === 'hat') {
        part += `<path d="M-7 ${hy - 13}l7-10 7 10Z" fill="#e03c2f" stroke="${OUT}" stroke-width="1.5"/>`;
      } else if (cfg.acc === 'bell') {
        part += `<circle cx="0" cy="${hy + 14}" r="3.8" fill="#ffd23f" stroke="${OUT}" stroke-width="1.3"/>`;
      }
    }

    const product = ripe
      ? `<g transform="translate(36 4)"><ellipse cx="0" cy="0" rx="8" ry="10" fill="#ffe9c9" stroke="${OUT}" stroke-width="1.5"/><circle cx="-2" cy="-3" r="2" fill="#fff"/></g>`
      : '';
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="plant-sway" style="transform-origin:0px 12px">${part}${product}</g></g>`;
  }

  // ---------- 完整場景 SVG ----------
  function backdrop() {
    return `<rect y="10" width="260" height="132" fill="var(--sky2)"/>` +
      `<path d="M0 78c62-22 122-22 174-8 38-12 66-8 86 0v72H0Z" fill="var(--hill)"/>` +
      `<g class="night-stars" fill="#fff" opacity="0"><circle cx="34" cy="30" r="1.5"/><circle cx="96" cy="22" r="1.2"/><circle cx="218" cy="28" r="1.6"/><circle cx="176" cy="40" r="1.1"/></g>`;
  }

  function scene(item, g, wet, ph, opts) {
    const kind = item.kind || 'crop';
    const compact = opts && opts.compact;
    const isRipe = ph === 'ripe' || g >= 1;
    const isDry = ph === 'dry' || (kind !== 'bait' && g > 0 && !isRipe && wet <= 0.15);
    const uidG = idp('sg');

    if (kind === 'bait') {
      const depth = item.depth || 30;
      const deep = clamp(depth / 200, 0, 1);
      const water1 = deep > 0.5 ? '#2673b8' : '#4faee8';
      const water2 = deep > 0.5 ? '#164b80' : '#2b82c4';
      const fishX = 52 + 52 * clamp(g, 0, 1);
      const fishY = isRipe ? 86 : 114 - 10 * clamp(g, 0, 1);
      return `<svg viewBox="0 10 260 132" preserveAspectRatio="xMidYMax slice" aria-hidden="true">` +
        backdrop() +
        `<rect y="90" width="260" height="52" fill="var(--grass2)"/>` +
        `<ellipse cx="130" cy="114" rx="114" ry="24" fill="${water2}"/>` +
        `<ellipse cx="130" cy="109" rx="102" ry="18" fill="${water1}"/>` +
        `<ellipse cx="52" cy="108" rx="14" ry="5" fill="#5cb846" stroke="${OUT}" stroke-width="1.3"/>` +
        `<path d="M132 42v54" stroke="#3b2c20" stroke-width="1.5"/>` +
        `<path d="M132 42 222 28" stroke="#8a5a35" stroke-width="4.5" stroke-linecap="round"/>` +
        `<g class="bobber"><circle cx="132" cy="96" r="8.5" fill="#fff" stroke="${OUT}" stroke-width="1.5"/><path d="M123.5 96a8.5 8.5 0 0 1 17 0Z" fill="#e03c2f" stroke="${OUT}" stroke-width="1.2"/></g>` +
        `<ellipse cx="132" cy="109" rx="22" ry="5" fill="none" stroke="#bfe6ff" stroke-width="2" opacity=".7"/>` +
        (isRipe
          ? `<g transform="translate(80 86) rotate(-18)"><path d="M-16 0c12-14 32-12 42 0-10 12-30 14-42 0Zm0 0-12-9v18Z" fill="#ffaa2b" stroke="${OUT}" stroke-width="1.6"/><circle cx="16" cy="-2" r="2.2" fill="${OUT}"/></g><text x="165" y="64" font-size="18" class="sparkle">✨</text>`
          : `<ellipse cx="${fishX}" cy="${fishY}" rx="12" ry="5" fill="#133d63" opacity="${0.25 + 0.35 * g}"/>`) +
        `</svg>`;
    }

    if (kind === 'animal') {
      const cfg = ANIMAL_CFG[item.name] || ANIMAL_CFG['雞'];
      const scale = g <= 0 ? 0 : (0.68 + 0.36 * clamp(g, 0, 1));
      const feedH = clamp(wet, 0, 1);
      return `<svg viewBox="0 10 260 132" preserveAspectRatio="xMidYMax slice" aria-hidden="true">` +
        backdrop() +
        `<rect y="90" width="260" height="52" fill="var(--grass2)"/>` +
        `<path d="M16 90V72M52 90V72M208 90V72M244 90V72M8 77H60M200 77H252" stroke="#a8754c" stroke-width="4.5" stroke-linecap="round"/>` +
        // 飼料槽
        `<path d="M158 104h78l-9 22h-60Z" fill="#8a5a35" stroke="${OUT}" stroke-width="1.6" stroke-linejoin="round"/>` +
        (feedH > 0.05 ? `<path d="M163 104c10 ${-16 * feedH} 56 ${-16 * feedH} 68 0Z" fill="#f2c44e" stroke="${OUT}" stroke-width="1.3"/>` : '') +
        (g > 0 ? drawAnimalChar(88, 108, scale, cfg, isRipe) : `<ellipse cx="88" cy="112" rx="28" ry="8" fill="#0001"/>`) +
        (isDry && !compact ? `<g class="thirst-bubble"><rect x="172" y="56" width="32" height="24" rx="12" fill="#fff" stroke="${OUT}" stroke-width="1.5"/><text x="188" y="73" text-anchor="middle" font-size="13">🌾</text></g>` : '') +
        (isRipe && !compact ? `<text x="132" y="58" font-size="18" class="sparkle">✨</text>` : '') +
        `</svg>`;
    }

    // 農作物場景
    const prof = cropProfile(item.name);
    const soilDark = wet > 0.5 ? '#5c3b22' : wet > 0.15 ? '#7e5232' : '#b88c60';
    const soilTop = wet > 0.5 ? '#70492b' : wet > 0.15 ? '#966540' : '#cfa67c';
    const cracks = isDry
      ? `<path d="M62 110l12 4 8-5M154 114l14-4 10 5M112 116l10-3" stroke="#7d5634" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
      : '';
    const glow = isRipe
      ? `<defs><radialGradient id="${uidG}"><stop offset="0%" stop-color="#ffe46b" stop-opacity=".55"/><stop offset="100%" stop-color="#ffe46b" stop-opacity="0"/></radialGradient></defs><circle cx="130" cy="74" r="56" fill="url(#${uidG})"/>`
      : '';
    const plants = g <= 0
      ? `<ellipse cx="130" cy="108" rx="14" ry="5" fill="${soilDark}" opacity=".5"/>`
      : drawCropPlant(74, 108, 0.82, g, prof) + drawCropPlant(186, 108, 0.82, g, prof) + drawCropPlant(130, 111, 1.0, g, prof);

    return `<svg viewBox="0 10 260 132" preserveAspectRatio="xMidYMax slice" aria-hidden="true">` +
      backdrop() + glow +
      `<rect y="92" width="260" height="50" fill="var(--grass2)"/>` +
      `<ellipse cx="130" cy="112" rx="106" ry="20" fill="${soilDark}" stroke="${OUT}" stroke-width="1.5"/>` +
      `<ellipse cx="130" cy="108" rx="94" ry="13" fill="${soilTop}"/>${cracks}` +
      `<g class="plant-body${isDry ? ' is-dry' : ''}">${plants}</g>` +
      (isDry && !compact ? `<g class="thirst-bubble"><rect x="192" y="42" width="32" height="24" rx="12" fill="#fff" stroke="${OUT}" stroke-width="1.5"/><text x="208" y="59" text-anchor="middle" font-size="13">💧</text></g>` : '') +
      (isRipe && !compact ? `<g class="sparkle"><text x="48" y="56" font-size="16">✨</text><text x="196" y="52" font-size="18">✨</text></g>` : '') +
      (!compact ? `<g class="splash" fill="#2ea8ff" opacity="0"><circle cx="106" cy="52" r="4"/><circle cx="130" cy="42" r="4.5"/><circle cx="154" cy="52" r="4"/></g>` : '') +
      `</svg>`;
  }

  function emptyScene() {
    const sf = cropProfile('向日葵'), st = cropProfile('草莓');
    return `<svg viewBox="0 0 640 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">` +
      `<rect width="640" height="180" fill="var(--sky2)"/>` +
      `<path d="M0 118c160-38 300-34 430-10 90-20 155-16 210 0v72H0Z" fill="var(--hill)"/>` +
      `<rect y="128" width="640" height="52" fill="var(--grass2)"/>` +
      `<ellipse cx="320" cy="150" rx="260" ry="22" fill="#5c3b22" stroke="${OUT}" stroke-width="1.6"/>` +
      `<ellipse cx="320" cy="146" rx="242" ry="15" fill="#70492b"/>` +
      drawCropPlant(120, 146, 0.9, 0.22, sf) +
      drawCropPlant(205, 148, 0.9, 0.45, st) +
      drawCropPlant(295, 149, 0.95, 0.68, sf) +
      drawCropPlant(395, 148, 0.95, 0.92, st) +
      drawCropPlant(500, 147, 0.95, 1.0, sf) +
      `<text x="532" y="88" font-size="18" class="sparkle">✨</text>` +
      `</svg>`;
  }

  // ---------- 32x32 迷你 Q 版圖示（依作物原型分辨） ----------
  function icon(item) {
    if (!item) return '';
    if (item.kind === 'fish' || item.kind === 'bait') {
      const c = item.rare === '皇冠' ? '#e83e2e' : item.rare === '奇珍' ? '#f5a623' : item.rare === '稀有' ? '#8c54db' : '#4a9ee8';
      return `<svg class="mini-ico" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#dff2ff" stroke="${OUT}" stroke-width="1.5"/><path d="M9 16c4-6 12-5 15 0-3 5-11 6-15 0Zm0 0-4-4v8Z" fill="${c}" stroke="${OUT}" stroke-width="1.4"/><circle cx="20" cy="15" r="1.3" fill="${OUT}"/></svg>`;
    }
    if (item.kind === 'animal') {
      const cfg = ANIMAL_CFG[item.name] || ANIMAL_CFG['雞'];
      return `<svg class="mini-ico" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#fff2d6" stroke="${OUT}" stroke-width="1.5"/><circle cx="16" cy="17" r="9" fill="${cfg.body}" stroke="${OUT}" stroke-width="1.5"/><circle cx="13" cy="16" r="1.4" fill="${OUT}"/><circle cx="19" cy="16" r="1.4" fill="${OUT}"/><circle cx="10.5" cy="18.5" r="1.6" fill="#ff94a8"/><circle cx="21.5" cy="18.5" r="1.6" fill="#ff94a8"/></svg>`;
    }
    const p = cropProfile(item.name);
    let inner = '';
    if (p.type === 'grain') {
      inner = p.sub === 'corn'
        ? `<ellipse cx="16" cy="15" rx="5" ry="9" fill="${p.main}" stroke="${OUT}" stroke-width="1.4"/><path d="M11 16c1 5 4 7 5 8 1-1 4-3 5-8-3 2-7 2-10 0Z" fill="${p.leaf}" stroke="${OUT}" stroke-width="1.2"/>`
        : `<path d="M16 25Q14 16 19 8" stroke="${p.leaf}" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="18" cy="11" rx="3" ry="5" transform="rotate(18 18 11)" fill="${p.main}" stroke="${OUT}" stroke-width="1.3"/><ellipse cx="15" cy="16" rx="2.6" ry="4" transform="rotate(15 15 16)" fill="${p.hi}" stroke="${OUT}" stroke-width="1.2"/>`;
    } else if (p.type === 'leafy') {
      inner = `<ellipse cx="16" cy="18" rx="8.5" ry="7" fill="${p.main}" stroke="${OUT}" stroke-width="1.4"/><path d="M11 16q5 4 10 0" stroke="${p.hi}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    } else if (p.type === 'root') {
      inner = `<path d="M16 12c-3-4-5-5-5-5M16 12c3-4 5-5 5-5" stroke="${p.leaf}" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="16" cy="19" rx="6.5" ry="6" fill="${p.main}" stroke="${OUT}" stroke-width="1.4"/>`;
    } else if (p.type === 'melon') {
      inner = `<ellipse cx="16" cy="17" rx="8" ry="6.8" fill="${p.main}" stroke="${OUT}" stroke-width="1.4"/><path d="M13 11q-2 6 0 12M19 11q2 6 0 12" stroke="${p.dark}" stroke-width="1.4" fill="none"/>`;
    } else if (p.type === 'berry') {
      inner = `<path d="M10 14c0-3 3-4 6-4s6 1 6 4c0 5-4 10-6 11-2-1-6-6-6-11Z" fill="${p.main}" stroke="${OUT}" stroke-width="1.4"/><path d="M13 10l3 2 3-2" stroke="${p.leaf}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    } else if (p.type === 'vinefruit') {
      inner = `<circle cx="13" cy="14" r="3" fill="${p.main}" stroke="${OUT}" stroke-width="1.1"/><circle cx="19" cy="14" r="3" fill="${p.main}" stroke="${OUT}" stroke-width="1.1"/><circle cx="16" cy="18" r="3" fill="${p.main}" stroke="${OUT}" stroke-width="1.1"/><circle cx="16" cy="22" r="2.7" fill="${p.main}" stroke="${OUT}" stroke-width="1.1"/>`;
    } else if (p.type === 'pineapple') {
      inner = `<path d="M16 6l-4 6h8Z" fill="${p.leaf}" stroke="${OUT}" stroke-width="1.2"/><ellipse cx="16" cy="18" rx="6" ry="7" fill="${p.main}" stroke="${OUT}" stroke-width="1.4"/>`;
    } else if (p.type === 'mushroom') {
      inner = `<rect x="13.5" y="16" width="5" height="8" rx="2" fill="#f7ebd9" stroke="${OUT}" stroke-width="1.3"/><path d="M8 17c0-7 16-7 16 0Z" fill="${p.main}" stroke="${OUT}" stroke-width="1.4"/><circle cx="13" cy="13.5" r="1.5" fill="#fff"/>`;
    } else if (p.type === 'stalk' || p.type === 'cactus') {
      inner = `<rect x="12.5" y="10" width="7" height="14" rx="3.5" fill="${p.main}" stroke="${OUT}" stroke-width="1.4"/>${p.flower ? `<circle cx="16" cy="9" r="3" fill="${p.flower}" stroke="${OUT}" stroke-width="1.1"/>` : ''}`;
    } else if (p.type === 'flower') {
      inner = `<path d="M16 25v-8" stroke="${p.leaf2}" stroke-width="2" stroke-linecap="round"/>` +
        (p.sub === 'tulip'
          ? `<path d="M11 10c0 6 2.5 8 5 8s5-2 5-8l-2.5 2.5L16 9l-2.5 3.5Z" fill="${p.main}" stroke="${OUT}" stroke-width="1.3"/>`
          : `<circle cx="16" cy="13" r="6" fill="${p.main}" stroke="${OUT}" stroke-width="1.4"/><circle cx="16" cy="13" r="2.5" fill="${p.sub === 'sunflower' ? p.dark : '#ffd23f'}"/>`);
    } else {
      inner = p.sub === 'banana'
        ? `<path d="M11 19c4 2 9-2 10-9 2 5-1 13-10 9Z" fill="${p.main}" stroke="${OUT}" stroke-width="1.4"/>`
        : `<circle cx="16" cy="17" r="6.5" fill="${p.main}" stroke="${OUT}" stroke-width="1.4"/><path d="M16 10c2-3 5-3 5-1-1 2-3 2-5 1Z" fill="${p.leaf}" stroke="${OUT}" stroke-width="1.1"/>`;
    }
    return `<svg class="mini-ico" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#eef7e1" stroke="${OUT}" stroke-width="1.5"/>${inner}</svg>`;
  }

  const api = { stageOf, cropProfile, scene, emptyScene, icon, CROP_STAGES, ANIMAL_STAGES, BAIT_STAGES };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FarmArt = api;
})(typeof self !== 'undefined' ? self : this);
