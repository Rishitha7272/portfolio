import { reelPose, sceneAt } from './reel-wall/src/reelPose.js';
import { PROJECTS } from './reel-wall/src/projects.js';

const COUNT = 10;
const CARD_W = 300;
const CARD_H = 533;
const HOVER_HEIGHT = 0.55;
const HOVER_EASE = 9;
const DEAL_SECONDS = 2.6;
const HOLD_SECONDS = 0.35;
const EXPAND_SECONDS = 2.4;
const DRIFT = 5;
const WHEEL_GAIN = 0.07;
const DRAG_GAIN = 0.12;
const FRICTION = 3.2;
const LAYOUT = 2.5;
const CLICK_SLOP = 6;
const GLIDE_SECONDS = 0.9;

const ICONS = {
  heart: 'M12 20.5s-7-4.5-9-9a5.2 5.2 0 0 1 9-4.7 5.2 5.2 0 0 1 9 4.7c-2 4.5-9 9-9 9Z',
  chart: 'M4 20V14M10 20V6M16 20v-9M22 20v-5',
  pin: 'M12 21s-6-5.7-6-10.5a6 6 0 1 1 12 0C18 15.3 12 21 12 21Zm0-8.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  pulse: 'M3 12h4l2.5-6 4 12 2.5-6h5',
  leaf: 'M11 20A7 7 0 0 1 4 13C4 7 11 4 20 4c0 9-3 16-9 16Zm0 0 6-6',
  layers: 'M12 3 3 8l9 5 9-5-9-5ZM3 13l9 5 9-5M3 18l9 5 9-5',
  trophy: 'M7 4h10v6a5 5 0 0 1-10 0V4Zm0 2H4v2a3 3 0 0 0 3 3m10-5h3v2a3 3 0 0 1-3 3m-5 4v5m-4 0h8',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2 20c0-3.3 3-6 7-6s7 2.7 7 6M16 4.2a3.5 3.5 0 0 1 0 6.6M19 14.3c2 .9 3 2.7 3 5.7',
  cap: 'M22 10 12 5 2 10l10 5 10-5ZM6 12v5c3 2.5 9 2.5 12 0v-5',
  spark: 'M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3Z'
};

const GITHUB_MARK =
  'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const shortest = (d) => ((((d + 180) % 360) + 360) % 360) - 180;
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function tween(from, to, { duration = 1, delay = 0, ease = (t) => t, onUpdate, onComplete }) {
  let rafId = 0;
  let stopped = false;
  const start = performance.now() + delay * 1000;

  const step = (now) => {
    if (stopped) return;
    if (now < start) {
      rafId = requestAnimationFrame(step);
      return;
    }
    const t = clamp((now - start) / (duration * 1000), 0, 1);
    onUpdate?.(from + (to - from) * ease(t));
    if (t < 1) {
      rafId = requestAnimationFrame(step);
    } else {
      onComplete?.();
    }
  };

  rafId = requestAnimationFrame(step);
  return {
    stop() {
      stopped = true;
      cancelAnimationFrame(rafId);
    }
  };
}

export function initReelWall(stage) {
  if (!stage) return null;

  const sceneEl = document.createElement('div');
  sceneEl.className = 'rw-scene';
  stage.appendChild(sceneEl);

  const slots = Array.from({ length: COUNT }, (_, i) => PROJECTS[i] ?? {
    id: `p${i + 1}`,
    icon: 'spark',
    category: 'PROJECT',
    stat: `${i + 1}`,
    statLabel: '',
    title: `Project ${i + 1}`,
    subtitle: '',
    description: '',
    tech: '',
    github: ''
  });

  const cardRefs = slots.map((project) => {
    const el = document.createElement('div');
    el.className = 'rw-card';
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
    el.setAttribute('aria-label', `${project.title}. ${project.description}`);

    const isWordStat = String(project.stat || '').length > 4 && /[a-z]/i.test(project.stat);
    const iconPath = ICONS[project.icon] || ICONS.spark;

    el.innerHTML = `
      <div class="rw-face">
        <div class="rw-top">
          <div class="rw-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${iconPath}"/></svg></div>
          <span class="rw-cat">${project.category || ''}</span>
        </div>
        <div class="rw-stat-block">
          <div class="rw-stat${isWordStat ? ' is-word' : ''}">${project.stat || ''}</div>
          <div class="rw-stat-label">${project.statLabel || ''}</div>
        </div>
        <div class="rw-divider"></div>
        <div class="rw-bot">
          <h3 class="rw-card-title">${project.title || ''}</h3>
          <span class="rw-card-sub">${project.subtitle || ''}</span>
          <p class="rw-card-desc">${project.description || ''}</p>
          <div class="rw-card-foot">
            <span class="rw-card-tech">${project.tech || ''}</span>
            ${project.github ? `<a class="rw-card-link" href="${project.github}" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-label="${project.title} on GitHub" title="View on GitHub"><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="${GITHUB_MARK}"/></svg></a>` : ''}
          </div>
        </div>
      </div>
    `;

    sceneEl.appendChild(el);
    return el;
  });

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const s = { formation: 0, expansion: 0, rotation: 0, velocity: 0, interactive: false, focused: -1 };
  let controls = [];
  let glide = null;
  let dragging = false;
  let lastX = 0;
  let downX = 0;
  let downCard = -1;
  let moved = 0;
  let hovered = -1;
  const hot = new Array(COUNT).fill(0);
  const isHot = new Array(COUNT).fill(false);
  let raf = 0;
  let last = performance.now();
  let unit = 1;
  let hasPlayed = false;
  let isVisible = false;

  const resize = () => {
    const w = stage.clientWidth || window.innerWidth;
    const h = stage.clientHeight || window.innerHeight;
    unit = clamp(Math.min(w / 2130, h / 1110), 0.25, 1.2);
    stage.style.setProperty('--card-w', `${CARD_W * unit * LAYOUT}px`);
    stage.style.setProperty('--card-h', `${CARD_H * unit * LAYOUT}px`);
  };

  const render = () => {
    const base = sceneAt(s.expansion);
    const scene = { ...base, radius: base.radius * unit, perspective: base.perspective * unit };

    stage.style.perspective = `${scene.perspective}px`;
    sceneEl.style.transform = `rotateX(${scene.tilt}deg) rotateZ(${scene.roll}deg)`;

    const stageH = stage.clientHeight || window.innerHeight;
    const stageW = stage.clientWidth || window.innerWidth;

    for (let i = 0; i < COUNT; i++) {
      const el = cardRefs[i];
      const pose = reelPose((i * 360) / COUNT + s.rotation, s.formation, {
        ...scene,
        order: i / COUNT
      });

      const nearFade = clamp((scene.perspective * 0.85 - pose.z) / (scene.perspective * 0.2), 0, 1);
      const h = hot[i];
      const natural = pose.behindCamera ? 0 : Math.min(pose.appear, nearFade);
      const opacity = pose.behindCamera ? 0 : Math.max(natural, Math.min(pose.appear, h));

      const P = scene.perspective;
      const proj0 = P / (P - pose.z);
      const cardPx = CARD_H * unit * pose.scale;
      const projT = (HOVER_HEIGHT * stageH) / cardPx;
      const proj = proj0 + (projT - proj0) * h;
      const zl = P - P / proj;
      const k = proj0 / proj;
      let x = pose.x * k;
      if (h > 0) {
        const half = (CARD_W * unit * pose.scale * proj) / 2;
        const maxX = Math.max(0, (stageW / 2 - half - 16) / proj);
        x = clamp(x, -maxX, maxX);
      }
      const yaw = shortest(pose.yaw) * (1 - 0.85 * h);

      el.style.opacity = opacity;
      el.style.visibility = opacity <= 0.001 ? 'hidden' : 'visible';
      el.style.transform =
        `translate3d(${x}px, ${pose.y * k}px, ${zl}px) rotateY(${yaw}deg) scale(${pose.scale / LAYOUT})`;
    }
  };

  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    for (let i = 0; i < COUNT; i++) {
      const want = s.interactive && (i === hovered || i === s.focused);
      hot[i] += ((want ? 1 : 0) - hot[i]) * Math.min(1, HOVER_EASE * dt);
      if (Math.abs(hot[i] - (want ? 1 : 0)) < 0.002) hot[i] = want ? 1 : 0;
      if (want !== isHot[i]) {
        isHot[i] = want;
        cardRefs[i].classList.toggle('is-hot', want);
      }
    }

    if (s.interactive && !dragging && s.focused < 0 && hovered < 0) {
      s.velocity += (DRIFT - s.velocity) * Math.min(1, FRICTION * dt);
      s.rotation += s.velocity * dt;
    }

    render();
    if (isVisible) {
      raf = requestAnimationFrame(tick);
    } else {
      raf = 0;
    }
  };

  const clearFocus = () => {
    glide?.stop();
    glide = null;
    s.focused = -1;
    cardRefs.forEach((el) => el.classList.remove('is-focused'));
  };

  const openProject = (i) => {
    const project = slots[i];
    if (project.github) window.open(project.github, '_blank', 'noopener');
  };

  const selectCard = (i) => {
    if (!s.interactive) return;
    if (s.focused === i && Math.abs(shortest(-(i * 360) / COUNT - s.rotation)) < 1) {
      openProject(i);
      return;
    }
    clearFocus();
    s.focused = i;
    s.velocity = 0;
    cardRefs[i].classList.add('is-focused');
    const target = s.rotation + shortest(-(i * 360) / COUNT - s.rotation);
    glide = tween(s.rotation, target, {
      duration: GLIDE_SECONDS,
      ease: easeInOutCubic,
      onUpdate: (v) => { s.rotation = v; }
    });
  };

  const play = () => {
    controls.forEach((c) => c.stop());
    clearFocus();
    Object.assign(s, { formation: 0, expansion: 0, rotation: 0, velocity: 0, interactive: false });

    if (reduced) {
      Object.assign(s, { formation: 1, expansion: 1, interactive: true });
      return;
    }

    const deal = tween(0, 1, {
      duration: DEAL_SECONDS,
      onUpdate: (v) => { s.formation = v; }
    });
    const open = tween(0, 1, {
      duration: EXPAND_SECONDS,
      delay: DEAL_SECONDS + HOLD_SECONDS,
      ease: easeInOutCubic,
      onUpdate: (v) => { s.expansion = v; },
      onComplete: () => { s.velocity = 0; s.interactive = true; }
    });
    controls = [deal, open];
  };

  const nudge = (deg) => {
    if (!s.interactive) return;
    clearFocus();
    hovered = -1;
    s.rotation += deg;
    s.velocity = clamp(deg * 6, -150, 150);
  };

  const onWheel = (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      e.preventDefault();
      nudge(e.deltaX * WHEEL_GAIN);
    }
  };

  const onDown = (e) => {
    if (!s.interactive) return;
    if (e.target.closest?.('a')) return;
    dragging = true;
    lastX = downX = e.clientX;
    moved = 0;
    const hit = e.target.closest?.('.rw-card');
    downCard = hit ? cardRefs.indexOf(hit) : -1;
    stage.classList.add('dragging');
    stage.setPointerCapture?.(e.pointerId);
  };

  const onMove = (e) => {
    if (!dragging) {
      if (e.pointerType === 'touch' || !s.interactive) return;
      const hit = e.target.closest?.('.rw-card');
      hovered = hit ? cardRefs.indexOf(hit) : -1;
      return;
    }
    hovered = -1;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    moved = Math.max(moved, Math.abs(e.clientX - downX));
    if (moved < CLICK_SLOP) return;
    if (s.focused >= 0) clearFocus();
    s.rotation += dx * DRAG_GAIN;
    s.velocity = clamp(dx * DRAG_GAIN * 60, -400, 400);
  };

  const onUp = () => {
    const wasClick = dragging && moved < CLICK_SLOP && downCard >= 0;
    dragging = false;
    stage.classList.remove('dragging');
    if (wasClick) selectCard(downCard);
    downCard = -1;
  };

  const onLeave = () => { if (!dragging) hovered = -1; };
  const onCancel = () => { dragging = false; downCard = -1; stage.classList.remove('dragging'); };

  const onCardKey = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const i = cardRefs.indexOf(e.currentTarget);
    if (i < 0) return;
    e.preventDefault();
    e.stopPropagation();
    selectCard(i);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries.some((entry) => entry.isIntersecting);
      if (isVisible) {
        if (!hasPlayed) {
          hasPlayed = true;
          play();
        }
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(tick);
        }
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    { threshold: 0.05 }
  );
  observer.observe(stage);

  resize();

  window.addEventListener('resize', resize);
  stage.addEventListener('wheel', onWheel, { passive: false });
  stage.addEventListener('pointerdown', onDown);
  stage.addEventListener('pointermove', onMove);
  stage.addEventListener('pointerup', onUp);
  stage.addEventListener('pointercancel', onCancel);
  stage.addEventListener('pointerleave', onLeave);
  cardRefs.forEach((el) => el.addEventListener('keydown', onCardKey));

  return () => {
    cancelAnimationFrame(raf);
    observer.disconnect();
    controls.forEach((c) => c.stop());
    window.removeEventListener('resize', resize);
    stage.removeEventListener('wheel', onWheel);
    stage.removeEventListener('pointerdown', onDown);
    stage.removeEventListener('pointermove', onMove);
    stage.removeEventListener('pointerup', onUp);
    stage.removeEventListener('pointercancel', onCancel);
    stage.removeEventListener('pointerleave', onLeave);
    cardRefs.forEach((el) => el.removeEventListener('keydown', onCardKey));
    glide?.stop();
  };
}
