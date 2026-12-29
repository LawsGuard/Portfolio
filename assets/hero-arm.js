'use strict';

(() => {
  const hero = document.querySelector('.hero-profile');
  const light = hero?.querySelector('.hero-arm-spotlight');
  const canvas = hero?.querySelector('.hero-arm-flex');
  if (!light || !canvas) return;

  const mask = new Image();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = canvas.getContext('2d');
  const buffer = document.createElement('canvas');
  const source = buffer.getContext('2d', {willReadFrequently: true});
  const litBuffer = document.createElement('canvas');
  const lit = litBuffer.getContext('2d');
  let pixels, width, height, point, frame = 0, lastTime = 0;
  let centerline, bend = 0, focus = .5;
  let strip = 4, slowFrames = 0, staticForHover = false;
  const frameBudget = 1000 / 24;
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));

  function offset(y) {
    // A single bend follows the pointer; the end zones keep their resting shape.
    const t = clamp((y / height - .12) / .76, 0, 1);
    const local = t < focus ? t / focus : (1 - t) / (1 - focus);
    return bend * Math.sin(local * Math.PI / 2) ** 2;
  }

  function measureCenterline() {
    // Average nearby alpha-weighted rows so the cursor doesn't catch on individual ribs.
    const mass = new Float64Array(height + 1);
    const moment = new Float64Array(height + 1);
    for (let y = 0; y < height; y++) {
      let a = 0, ax = 0;
      for (let x = 0; x < width; x++) {
        const alpha = pixels[(y * width + x) * 4 + 3];
        a += alpha;
        ax += alpha * x;
      }
      mass[y + 1] = mass[y] + a;
      moment[y + 1] = moment[y] + ax;
    }
    return Float64Array.from({length: height}, (_, y) => {
      const lo = Math.max(0, y - 10), hi = Math.min(height, y + 11);
      const weight = mass[hi] - mass[lo];
      return weight ? (moment[hi] - moment[lo]) / weight : NaN;
    });
  }

  function drawFlex(hit, u, v, radius) {
    let image = buffer;
    if (hit) {
      // Paint the spotlight in the arm's coordinates, then bend it with the arm.
      const ux = u - offset(v);
      lit.clearRect(0, 0, width, height);
      lit.drawImage(buffer, 0, 0);
      const glow = lit.createRadialGradient(ux, v, 0, ux, v, radius);
      glow.addColorStop(0, 'hsl(85 92% 92%)');
      glow.addColorStop(.20, 'hsl(85 91% 86% / .97)');
      glow.addColorStop(.44, 'hsl(85 88% 75% / .72)');
      glow.addColorStop(.70, 'hsl(85 88% 70% / .26)');
      glow.addColorStop(.90, 'hsl(85 88% 70% / .04)');
      glow.addColorStop(1, 'hsl(85 88% 70% / 0)');
      lit.globalCompositeOperation = 'source-atop';
      lit.fillStyle = glow;
      lit.fillRect(Math.max(0, ux - radius), Math.max(0, v - radius), radius * 2, radius * 2);
      lit.globalCompositeOperation = 'source-over';
      image = litBuffer;
    }
    ctx.clearRect(0, 0, width, height);
    for (let y = 0; y < height; y += strip) {
      const band = Math.min(strip, height - y);
      ctx.drawImage(image, 0, y, width, band, offset(y + band / 2), y, width, band);
    }
  }

  function resetPose() {
    bend = lastTime = 0;
    focus = .5;
    hero.classList.remove('is-arm-flexing');
  }

  function clear() {
    point = undefined;
    staticForHover = false;
    slowFrames = 0;
    hero.classList.remove('is-arm-hovered');
    schedule();
  }

  function draw(now) {
    frame = 0;
    if (!width) return;
    const elapsed = lastTime ? now - lastTime : 16;
    const dt = Math.min(elapsed, 40);
    lastTime = now;
    const rect = light.getBoundingClientRect();
    const artHeight = rect.height * parseFloat(getComputedStyle(light).getPropertyValue('--arm-art-height')) / 100;
    if (!artHeight) { resetPose(); return; }
    const scale = artHeight / height;
    const x = point ? point.x - rect.left : -1, y = point ? point.y - rect.top : -1;
    const u = Math.floor((x - (rect.width - width * scale) / 2) / scale);
    const v = Math.floor((y - (rect.height - artHeight) / 2) / scale);
    const overControl = point && document.elementFromPoint(point.x, point.y)?.closest('a, button');
    function hasPixel(col) {
      return col >= 0 && col < width && (!pixels || pixels[(v * width + col) * 4 + 3] >= 20);
    }
    const restingX = centerline?.[v];
    const active = hero.classList.contains('is-arm-hovered');
    // Track both silhouettes and bridge the small gaps between segments during a hover.
    const onArm = Boolean(point && !overControl && x >= 0 && y >= 0 && x < rect.width && y < rect.height &&
      v >= 0 && v < height && (hasPixel(u) || hasPixel(Math.round(u - offset(v))) ||
        (active && Math.abs(u - restingX) <= 46)));
    if (onArm) {
      light.style.setProperty('--arm-light-x', `${x}px`);
      light.style.setProperty('--arm-light-y', `${y}px`);
    }
    hero.classList.toggle('is-arm-hovered', onArm);
    if (!onArm) staticForHover = false;
    if (motion.matches || staticForHover || !pixels || !ctx || !lit) { resetPose(); return; }
    const along = (v / height - .12) / .76;
    const endWeight = clamp(Math.min(along, 1 - along) / .2, 0, 1);
    const goal = onArm && Number.isFinite(restingX) ? clamp(u - restingX, -40, 40) * endWeight : 0;
    const targetFocus = onArm ? clamp(along, .28, .72) : focus;
    const blend = 1 - Math.exp(-dt / 60);
    bend = Math.abs(goal - bend) <= .12 ? goal : bend + (goal - bend) * blend;
    focus = Math.abs(targetFocus - focus) <= .002 ? targetFocus : focus + (targetFocus - focus) * blend;
    if (!onArm && bend === 0) { resetPose(); return; }
    const start = performance.now();
    drawFlex(onArm, u, v, 70 / scale);
    if (Math.max(elapsed, performance.now() - start) > frameBudget) {
      if (++slowFrames >= 2) {
        if (strip < 8) { strip = 8; slowFrames = 0; }
        else { staticForHover = onArm; resetPose(); return; }
      }
    } else { slowFrames = 0; }
    hero.classList.add('is-arm-flexing');
    if (bend !== goal || focus !== targetFocus) schedule();
    else lastTime = 0;
  }

  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }

  mask.addEventListener('load', () => {
    width = mask.naturalWidth;
    height = mask.naturalHeight;
    canvas.width = buffer.width = litBuffer.width = width;
    canvas.height = buffer.height = litBuffer.height = height;
    if (source) {
      source.drawImage(mask, 0, 0);
      try {
        pixels = source.getImageData(0, 0, width, height).data;
        centerline = measureCenterline();
      }
      catch (error) { if (error.name !== 'SecurityError') throw error; } // Keep the CSS spotlight for file:// restrictions.
    }
    schedule();
  });
  mask.src = light.dataset.mask;
  hero.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    point = {x: event.clientX, y: event.clientY};
    schedule();
  }, {passive: true});
  hero.addEventListener('pointerleave', clear);
  window.addEventListener('blur', clear);
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', schedule);
  motion.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    clear();
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    resetPose();
  });
})();
