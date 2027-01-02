// 澆水／餵食計時核心：只做計算，不碰畫面。瀏覽器用 window.FarmTimer，node 測試用 require。
// 水分（飼料）用完也會照常生長，澆水（餵食）只是加速：
//   用掉的水分會累積成加速，補水時一次扣掉「已消耗水分 × k」；水分用完時累積到上限，再等也不會增加。
// 數字取自原作者的公開試算表（以收穫週期 C 計）：
//   水分最多維持 H = C/3；水壺每 H/5 出一次水；滿壺加速 C/12，所以 k = 1/4。
//   種下並澆第一次水後剩 11/12 C；之後都在水分用完前補水、最後一澆剛好成熟，最快就是 11/15 C 收成。
(function (root) {
  const SEC = 1000, MIN = 60 * SEC, HOUR = 60 * MIN, DAY = 24 * HOUR;

  // 20 分鐘以下的作物不照比例，用原表數字（秒）：水分維持, 滿壺加速, 水壺刷新, 極限週期, 滿壺上限週期
  const SHORT = { 1: [22, 18, 14, 20, 24], 2: [57, 30, 24, 54, 60], 5: [100, 70, 56, 146, 160], 10: [200, 75, 60, 435, 450] };

  function spec(cycMin) {
    const c = cycMin * MIN, s = SHORT[cycMin];
    if (s) return { cyc: c, hold: s[0] * SEC, full: s[1] * SEC, refresh: s[2] * SEC, limit: s[3] * SEC, fullCycle: s[4] * SEC, k: s[1] / s[0], short: true };
    return { cyc: c, hold: c / 3, full: c / 12, refresh: c / 15, limit: c * 11 / 15, fullCycle: c * 3 / 4, k: 1 / 4 };
  }

  // 計時狀態 t：{ at 基準時刻, r 當時還要多久成熟, w 當時水分還能維持多久, cyc 週期(分), plain 魚塘等純倒數 }
  function fresh(cycMin, at) {
    const s = spec(cycMin);
    return { at, cyc: cycMin, r: s.cyc - s.full, w: s.hold };
  }

  // 走到 now 時的剩餘量；成長不受水分影響。dry：水分用完，加速不再累積
  function live(t, now) {
    const el = Math.max(0, now - t.at), r = Math.max(0, t.r - el);
    return t.plain ? { r, w: null, dry: false } : { r, w: Math.max(0, t.w - el), dry: el >= t.w && r > 0 };
  }

  // 從 t.at 起的最快計畫。buffer：每次澆水想比水分用完提前多久。
  // waters[].at 建議時刻、.latest 水分用完的時刻；final 最後一澆（澆完立刻收成）；natural 不做最後一澆的成熟時刻
  function plan(t, buffer = 0) {
    if (t.plain) return { waters: [], final: null, fast: t.at + t.r, natural: t.at + t.r };
    const { hold: H, refresh: F, full, k, short } = spec(t.cyc);
    const ready = Math.max(0, F - (H - t.w)), b = Math.min(buffer, H * 0.2), waters = [];
    let prev = 0, r = t.r, w = t.w;
    const pour = (at, hi) => { waters.push({ at: t.at + at, latest: t.at + hi }); r -= at - prev; r -= k * (H - (w - (at - prev))); w = H; prev = at; };
    if (short) { // 短作物沒有最後一澆的數字，只排水分用完時的補水
      while (r - w > full) pour(Math.max(prev ? prev + F : ready, prev + w - b), prev + w);
      return { waters, final: null, fast: t.at + prev + r, natural: t.at + prev + r };
    }
    const X = Math.max(0, (t.r - k * (H - t.w)) / (1 + k)); // 一路不讓水分用完時，澆下去剛好成熟的時刻
    const n = X > t.w + 1 ? Math.ceil((X - t.w) / H - 1e-9) : 0;
    for (let i = 1; i <= n; i++) {
      const hi = prev + w, lo = Math.max(X - (n - i + 1) * H, i === 1 ? ready : prev + F);
      let at = Math.max(lo, hi - b);
      if (i === n) at = Math.max(lo, Math.min(at, X - F));
      pour(Math.min(at, hi), hi);
    }
    const natural = t.at + prev + r, f = t.at + Math.max(X, n ? prev + F : ready);
    const best = f >= natural ? { waters, final: null, fast: natural, natural } : { waters, final: { at: f }, fast: f, natural };
    if (!n || best.fast - t.at - X < SEC) return best;
    // 快成熟時水壺可能來不及再出水：改成每次都等到水分剛用完才澆、不做最後一澆，有時反而更快
    const late = []; let p = 0, q = t.r, v = t.w;
    for (let i = 0; i < n; i++) { p += v; late.push({ at: t.at + p, latest: t.at + p }); q -= v + k * H; v = H; }
    const g = t.at + p + Math.max(0, q);
    return g < best.fast - SEC ? { waters: late, final: null, fast: g, natural: g } : best;
  }

  // 現在澆水：回傳新的狀態；水壺還沒出水時回傳 null
  function water(t, now) {
    const s = spec(t.cyc), v = live(t, now), used = s.hold - v.w;
    if (used < s.refresh - 500) return null;
    const r = v.r - s.k * used;
    return Object.assign({}, t, { at: now, r: r < SEC ? 0 : r, w: s.hold });
  }
  const readyAt = t => t.at + Math.max(0, spec(t.cyc).refresh - (spec(t.cyc).hold - t.w));

  // wait 還沒到種植時間｜ok｜water 該澆水｜dry 水分已用完、該澆水｜final 現在澆水就能收成｜ripe 可收成
  function phase(t, p, now) {
    if (t.at > now) return 'wait';
    const v = live(t, now);
    if (v.r <= 0) return 'ripe';
    if (t.plain) return 'ok';
    const s = spec(t.cyc);
    if (!s.short && now >= readyAt(t) && v.r - s.k * (s.hold - v.w) < SEC) return 'final';
    if (v.dry && (!s.short || v.r > s.full)) return 'dry';
    return p.waters.length && now >= p.waters[0].at ? 'water' : 'ok';
  }

  function duration(ms) {
    let s = Math.max(0, Math.round(ms / SEC));
    if (s >= 3600) s = Math.round(s / 60) * 60;
    const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60, q = s % 60;
    return [d && `${d} 天`, h && `${h} 小時`, m && `${m} 分`, q && `${q} 秒`].filter(Boolean).join(' ') || '0 分';
  }
  function countdown(ms) {
    const s = Math.max(0, Math.ceil(ms / SEC)), p = n => String(n).padStart(2, '0');
    return `${Math.floor(s / 3600)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`;
  }

  const api = { SEC, MIN, HOUR, DAY, spec, fresh, live, plan, water, readyAt, phase, duration, countdown };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FarmTimer = api;
})(typeof self !== 'undefined' ? self : this);
