import { useEffect, useRef } from 'react';
import { animate } from 'motion';
import { reelPose, sceneAt } from './reelPose.js';
import { PROJECTS } from './projects.js';

// ---- tweakables -----------------------------------------------------------
const COUNT = 10;          // cards around the ring (= number of projects)
const CARD_W = 300;        // base card size (9:16)
const CARD_H = 533;
const HOVER_HEIGHT = 0.55; // hovered/focused card grows to this share of the window height
const HOVER_EASE = 9;      // hover animation speed (1/s)
const DEAL_SECONDS = 2.6;  // cards swing out of the stack into the ring
const HOLD_SECONDS = 0.35; // short beat before the ring opens up
const EXPAND_SECONDS = 2.4;
const DRIFT = 5;           // deg/s idle rotation once expanded
const WHEEL_GAIN = 0.07;   // deg per wheel pixel
const DRAG_GAIN = 0.12;    // deg per dragged pixel
const FRICTION = 3.2;      // inertia decay (1/s)
// ---------------------------------------------------------------------------

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const SLOTS = Array.from({ length: COUNT }, (_, i) => PROJECTS[i] ?? {
  id: `p${i + 1}`, title: `Project ${i + 1}`, description: '', github: '',
});
// Cards are laid out LAYOUT× bigger than they look and scaled down by transform, so
// the text is always rasterised at full size and stays sharp when a card grows on hover.
const LAYOUT = 2.5;
// GitHub "mark" (Octicons, MIT)
const GITHUB_MARK =
  'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z';
const CLICK_SLOP = 6;     // px of movement that still counts as a click, not a drag
const GLIDE_SECONDS = 0.9; // click-to-centre travel time
// shortest signed distance between two angles, in (-180, 180]
const shortest = (d) => ((((d + 180) % 360) + 360) % 360) - 180;

export default function App() {
  const stageRef = useRef(null);
  const sceneRef = useRef(null);
  const cardRefs = useRef([]);

  useEffect(() => {
    const stage = stageRef.current;
    const sceneEl = sceneRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // mutable animation state (never goes through React)
    const s = { formation: 0, expansion: 0, rotation: 0, velocity: 0, interactive: false, focused: -1 };
    let controls = [];
    let glide = null;
    let dragging = false;
    let lastX = 0;
    let downX = 0;
    let downCard = -1;
    let moved = 0;
    let hovered = -1;
    const hot = new Array(COUNT).fill(0);        // 0..1 hover amount per card (eased)
    const isHot = new Array(COUNT).fill(false);  // mirrors the .is-hot class
    let raf = 0;
    let last = performance.now();
    let unit = 1;

    const resize = () => {
      // keep proportions on any screen size
      unit = clamp(Math.min(window.innerWidth / 2130, window.innerHeight / 1110), 0.25, 1.2);
      stage.style.setProperty('--card-w', `${CARD_W * unit * LAYOUT}px`);
      stage.style.setProperty('--card-h', `${CARD_H * unit * LAYOUT}px`);
    };

    const render = () => {
      const base = sceneAt(s.expansion);
      const scene = { ...base, radius: base.radius * unit, perspective: base.perspective * unit };

      stage.style.perspective = `${scene.perspective}px`;
      sceneEl.style.transform = `rotateX(${scene.tilt}deg) rotateZ(${scene.roll}deg)`;

      for (let i = 0; i < COUNT; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const pose = reelPose((i * 360) / COUNT + s.rotation, s.formation, {
          ...scene,
          order: i / COUNT, // fixed deal order, so rotating never re-deals cards
        });

        // fade cards that are about to pass the camera, then drop them
        const nearFade = clamp((scene.perspective * 0.85 - pose.z) / (scene.perspective * 0.2), 0, 1);
        const h = hot[i];
        const natural = pose.behindCamera ? 0 : Math.min(pose.appear, nearFade);
        const opacity = pose.behindCamera ? 0 : Math.max(natural, Math.min(pose.appear, h));

        // Hovered / focused card: grows toward the camera and turns to face it, but
        // stays where it is on screen (x/y are rescaled by the change in depth), so
        // it never runs away from the cursor.
        const P = scene.perspective;
        const proj0 = P / (P - pose.z);           // on-screen size factor at its resting depth
        const cardPx = CARD_H * unit * pose.scale; // card height before perspective
        const projT = (HOVER_HEIGHT * window.innerHeight) / cardPx; // size factor that reads well
        const proj = proj0 + (projT - proj0) * h; // glide from resting size to readable size
        const zl = P - P / proj;                  // depth that gives that size
        const k = proj0 / proj;                   // keeps the projected position fixed
        let x = pose.x * k;
        if (h > 0) {                              // keep the whole card inside the window
          const half = (CARD_W * unit * pose.scale * proj) / 2;
          const maxX = Math.max(0, (window.innerWidth / 2 - half - 16) / proj);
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

      // ease each card's hover amount toward 1 (hovered / focused) or 0
      for (let i = 0; i < COUNT; i++) {
        const want = s.interactive && (i === hovered || i === s.focused);
        hot[i] += ((want ? 1 : 0) - hot[i]) * Math.min(1, HOVER_EASE * dt);
        if (Math.abs(hot[i] - (want ? 1 : 0)) < 0.002) hot[i] = want ? 1 : 0;
        if (want !== isHot[i]) {
          isHot[i] = want;
          cardRefs.current[i]?.classList.toggle('is-hot', want);
        }
      }

      if (s.interactive) {
        if (!dragging && s.focused < 0 && hovered < 0) {   // drift pauses on hover / focus
          // inertia eases back to the gentle idle drift
          s.velocity += (DRIFT - s.velocity) * Math.min(1, FRICTION * dt);
          s.rotation += s.velocity * dt;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    };

    // ---- project cards: click to centre, click again (or Enter) to open ------
    const clearFocus = () => {
      glide?.stop();
      glide = null;
      s.focused = -1;
      cardRefs.current.forEach((el) => el?.classList.remove('is-focused'));
    };
    const openProject = (i) => {
      const project = SLOTS[i];
      window.dispatchEvent(new CustomEvent('project:open', { detail: project }));
      if (project.github) window.open(project.github, '_blank', 'noopener');
    };
    const selectCard = (i) => {
      if (!s.interactive) return;
      // already centred → open it
      if (s.focused === i && Math.abs(shortest(-(i * 360) / COUNT - s.rotation)) < 1) {
        openProject(i);
        return;
      }
      clearFocus();
      s.focused = i;
      s.velocity = 0;
      cardRefs.current[i]?.classList.add('is-focused');
      // card i sits at angle i·360/COUNT + rotation; angle 0 is dead centre
      const target = s.rotation + shortest(-(i * 360) / COUNT - s.rotation);
      glide = animate(s.rotation, target, {
        duration: GLIDE_SECONDS,
        ease: [0.65, 0, 0.35, 1],
        onUpdate: (v) => { s.rotation = v; },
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

      const deal = animate(0, 1, {
        duration: DEAL_SECONDS,
        ease: 'linear',
        onUpdate: (v) => { s.formation = v; },
      });
      const open = animate(0, 1, {
        duration: EXPAND_SECONDS,
        delay: DEAL_SECONDS + HOLD_SECONDS,
        ease: [0.65, 0, 0.35, 1],
        onUpdate: (v) => { s.expansion = v; },
        onComplete: () => { s.velocity = 0; s.interactive = true; },
      });
      controls = [deal, open];
    };

    // ---- input: wheel / drag / touch / arrow keys → endless scroll ----------
    const nudge = (deg) => {
      if (!s.interactive) return;
      clearFocus();
      hovered = -1;
      s.rotation += deg;
      s.velocity = clamp(deg * 6, -150, 150);
    };
    const onWheel = (e) => {
      e.preventDefault();
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      nudge(d * WHEEL_GAIN);
    };
    const onDown = (e) => {
      if (!s.interactive) return;
      if (e.target.closest?.('a')) return;   // let the GitHub link behave like a normal link
      dragging = true;
      lastX = downX = e.clientX;
      moved = 0;
      // remember which card the press started on (pointer capture re-targets later events)
      const hit = e.target.closest?.('.card');
      downCard = hit ? cardRefs.current.indexOf(hit) : -1;
      stage.classList.add('dragging');
      stage.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      if (!dragging) {
        // plain hover: find the card under the pointer (mouse / pen only)
        if (e.pointerType === 'touch' || !s.interactive) return;
        const hit = e.target.closest?.('.card');
        hovered = hit ? cardRefs.current.indexOf(hit) : -1;
        return;
      }
      hovered = -1;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      moved = Math.max(moved, Math.abs(e.clientX - downX));
      if (moved < CLICK_SLOP) return;          // still a click, not a drag yet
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
    const onKey = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nudge(-8);
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nudge(8);
      if (e.key === 'Escape') clearFocus();        // let the ring drift again
      if (e.key.toLowerCase() === 'r') play();   // replay the intro
    };
    const onCardKey = (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const i = cardRefs.current.indexOf(e.currentTarget);
      if (i < 0) return;
      e.preventDefault();
      e.stopPropagation();
      selectCard(i);
    };

    resize();
    play();
    raf = requestAnimationFrame(tick);

    window.addEventListener('resize', resize);
    window.addEventListener('keydown', onKey);
    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onCancel);
    stage.addEventListener('pointerleave', onLeave);
    cardRefs.current.forEach((el) => el?.addEventListener('keydown', onCardKey));

    // handy for testing / tweaking from the console
    window.__reel = { state: s, replay: play, select: selectCard };

    return () => {
      cancelAnimationFrame(raf);
      controls.forEach((c) => c.stop());
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKey);
      stage.removeEventListener('wheel', onWheel);
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onCancel);
      stage.removeEventListener('pointerleave', onLeave);
      cardRefs.current.forEach((el) => el?.removeEventListener('keydown', onCardKey));
      glide?.stop();
      delete window.__reel;
    };
  }, []);

  return (
    <div className="stage" ref={stageRef}>
      <div className="scene" ref={sceneRef}>
        {SLOTS.map((project, i) => (
          <div
            key={project.id}
            className="card"
            ref={(el) => (cardRefs.current[i] = el)}
            role="button"
            tabIndex={0}
            aria-label={`${project.title}. ${project.description}`}
          >
            <div className="card-info">
              <h2 className="card-title">{project.title}</h2>
              <p className="card-desc">{project.description}</p>
              {project.github && (
                <a
                  className="card-link"
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={-1}
                  aria-label={`${project.title} on GitHub`}
                  title="View on GitHub"
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                    <path d={GITHUB_MARK} />
                  </svg>
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
