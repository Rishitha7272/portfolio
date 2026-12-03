import { Renderer, Program, Mesh, Geometry, Triangle, RenderTarget } from 'ogl';

const MAX_WAVES = 100;
const QUALITY_SCALE = { low: 0.4, medium: 0.7, high: 1 };
const START_SCALE = 1.5;
const LIFE_CONSTANT = Math.log(500);

const waveVertex = `
precision highp float;

attribute vec2 position;
attribute vec2 uv;
attribute vec2 iOffset;
attribute vec2 iScale;
attribute float iOpacity;
attribute vec3 iColor;

varying vec2 vUv;
varying float vOpacity;
varying vec3 vColor;

void main() {
  vUv = uv;
  vOpacity = iOpacity;
  vColor = iColor;
  gl_Position = vec4(iOffset + position * iScale, 0.0, 1.0);
}
`;

const waveFragment = `
precision highp float;

varying vec2 vUv;
varying float vOpacity;
varying vec3 vColor;

uniform float uRings;

const float PI = 3.141592653589793;
const float EDGE = 0.006737947;

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = dot(p, p);
  if (r > 1.0) discard;

  float brush = (exp(-r * 5.0) - EDGE) / (1.0 - EDGE);
  brush *= 0.55 + 0.45 * cos(sqrt(r) * PI * 2.0 * uRings);

  float energy = brush * vOpacity * vOpacity;
  gl_FragColor = vec4(vColor * energy, energy);
}
`;

const screenVertex = `
precision highp float;
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const compositeFragment = `
precision highp float;

varying vec2 vUv;

uniform sampler2D uDisplacement;
uniform vec2 uTexel;
uniform vec3 uHighlight;
uniform float uStrength;
uniform float uSwirl;
uniform float uDispersion;
uniform float uGlint;

const float TAU = 6.283185307179586;

void main() {
  vec4 disp = texture2D(uDisplacement, vUv);
  float amount = disp.a;
  if (amount <= 0.002) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec3 surfaceColor = disp.rgb / max(amount, 0.0001);

  float ex = texture2D(uDisplacement, vUv + vec2(uTexel.x, 0.0)).a - texture2D(uDisplacement, vUv - vec2(uTexel.x, 0.0)).a;
  float ey = texture2D(uDisplacement, vUv + vec2(0.0, uTexel.y)).a - texture2D(uDisplacement, vUv - vec2(0.0, uTexel.y)).a;

  float edge = length(vec2(ex, ey));
  float theta = amount * uSwirl * TAU;
  float swirlMod = 0.5 + 0.5 * sin(theta);

  vec3 normal = normalize(vec3(-ex * 28.0, -ey * 28.0, 1.0));
  vec3 light = normalize(vec3(-0.35, 0.55, 1.0));
  float diff = dot(normal, light);
  float raw = pow(max(diff, 0.0), 20.0);
  float flatSpec = pow(max(light.z, 0.0), 20.0);
  float spec = clamp((raw - flatSpec) / max(1.0 - flatSpec, 0.0001), 0.0, 1.0);

  // Shade the sampled surface color with liquid crest highlights and trough shadows
  float shade = clamp(0.76 + 0.24 * diff + swirlMod * 0.08, 0.68, 1.12);
  vec3 color = surfaceColor * shade;
  float glintFactor = uGlint > 0.001 ? spec * uGlint : spec * 0.45;
  color = mix(color, uHighlight, clamp(glintFactor, 0.0, 0.65));

  if (uDispersion > 0.001) {
    float split = uDispersion * 0.25;
    color.r *= 1.0 + split * edge * 4.0;
    color.b *= 1.0 - split * edge * 4.0;
  }

  float ringAlpha = clamp(edge * 2.8 + amount * (0.18 + uStrength * 0.65) + spec * 0.25, 0.0, 0.68);
  gl_FragColor = vec4(color, ringAlpha);
}
`;

const hexToRGB = (hex) => {
  const clean = String(hex || '#ffffff').replace('#', '');
  const full =
    clean.length === 3
      ? clean
        .split('')
        .map((c) => c + c)
        .join('')
      : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [1, 1, 1];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const parseCssColor = (str) => {
  if (!str || str === 'transparent' || str === 'rgba(0, 0, 0, 0)') return null;
  const m = str.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (!m) return null;
  const alpha = m[4] !== undefined ? parseFloat(m[4]) : 1;
  if (alpha <= 0.05) return null;
  return [parseFloat(m[1]) / 255, parseFloat(m[2]) / 255, parseFloat(m[3]) / 255];
};

const sampleColorAt = (clientX, clientY) => {
  const el = document.elementFromPoint(clientX, clientY);
  if (!el) return [0.99, 0.97, 0.95];

  const tag = el.tagName;
  const isTextOrLeaf =
    tag === 'I' ||
    tag === 'SPAN' ||
    tag === 'STRONG' ||
    tag === 'H1' ||
    tag === 'H2' ||
    tag === 'A' ||
    tag === 'LI' ||
    tag === 'P';

  let bg = null;
  let fg = null;
  let cur = el;

  while (cur && cur !== document.documentElement) {
    const cs = window.getComputedStyle(cur);
    if (!fg && isTextOrLeaf && cur === el) {
      fg = parseCssColor(cs.color);
    }
    const parsedBg = parseCssColor(cs.backgroundColor);
    if (parsedBg) {
      bg = parsedBg;
      break;
    }
    cur = cur.parentElement;
  }

  if (bg && fg) {
    return [
      bg[0] * 0.55 + fg[0] * 0.45,
      bg[1] * 0.55 + fg[1] * 0.45,
      bg[2] * 0.55 + fg[2] * 0.45
    ];
  }
  return bg || fg || [0.99, 0.97, 0.95];
};

export function initRippleDistortion(container, options = {}) {
  if (!container) return null;

  const config = {
    brushSize: 150,
    strength: 0.2,
    swirl: 1,
    rings: 4,
    spread: 5,
    fade: 3,
    spacing: 15,
    dispersion: 0,
    glint: 0,
    highlightColor: '#ffffff',
    trigger: 'hover',
    clickStrength: 2,
    quality: 'low',
    enabled: true,
    ...options
  };

  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion) return null;

  let renderer;
  try {
    renderer = new Renderer({
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
      dpr: Math.min(window.devicePixelRatio || 1, 2)
    });
  } catch (err) {
    console.warn('RippleDistortion: WebGL initialization failed.', err);
    return null;
  }

  const gl = renderer.gl;
  gl.clearColor(0, 0, 0, 0);
  const canvas = gl.canvas;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.style.pointerEvents = 'none';
  container.appendChild(canvas);

  const offsets = new Float32Array(MAX_WAVES * 2);
  const scales = new Float32Array(MAX_WAVES * 2);
  const opacities = new Float32Array(MAX_WAVES);
  const colors = new Float32Array(MAX_WAVES * 3);

  const waves = Array.from({ length: MAX_WAVES }, () => ({
    x: 0,
    y: 0,
    scale: START_SCALE,
    target: START_SCALE,
    size: 1,
    opacity: 0,
    r: 0.99,
    g: 0.97,
    b: 0.95
  }));
  let current = 0;

  const geometry = new Geometry(gl, {
    position: { size: 2, data: new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]) },
    uv: { size: 2, data: new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]) },
    iOffset: { instanced: 1, size: 2, data: offsets },
    iScale: { instanced: 1, size: 2, data: scales },
    iOpacity: { instanced: 1, size: 1, data: opacities },
    iColor: { instanced: 1, size: 3, data: colors }
  });

  const waveUniforms = { uRings: { value: config.rings } };
  const waveProgram = new Program(gl, {
    vertex: waveVertex,
    fragment: waveFragment,
    uniforms: waveUniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    cullFace: false
  });
  waveProgram.setBlendFunc(gl.ONE, gl.ONE);
  const waveMesh = new Mesh(gl, { geometry, program: waveProgram, frustumCulled: false });

  const displacementTarget = new RenderTarget(gl, {
    width: 2,
    height: 2,
    depth: false,
    minFilter: gl.LINEAR,
    magFilter: gl.LINEAR,
    wrapS: gl.CLAMP_TO_EDGE,
    wrapT: gl.CLAMP_TO_EDGE
  });

  const compositeUniforms = {
    uDisplacement: { value: displacementTarget.texture },
    uTexel: { value: [1, 1] },
    uHighlight: { value: hexToRGB(config.highlightColor) },
    uStrength: { value: config.strength },
    uSwirl: { value: config.swirl },
    uDispersion: { value: config.dispersion },
    uGlint: { value: config.glint }
  };

  const compositeMesh = new Mesh(gl, {
    geometry: new Triangle(gl),
    program: new Program(gl, {
      vertex: screenVertex,
      fragment: compositeFragment,
      uniforms: compositeUniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false
    })
  });

  let width = 1;
  let height = 1;
  let resizePending = false;

  const resize = () => {
    width = Math.max(1, container.clientWidth || window.innerWidth);
    height = Math.max(1, container.clientHeight || window.innerHeight);
    renderer.setSize(width, height);

    const scale = QUALITY_SCALE[config.quality] || QUALITY_SCALE.high;
    const fieldW = Math.max(2, Math.round(width * scale));
    const fieldH = Math.max(2, Math.round(height * scale));
    displacementTarget.setSize(fieldW, fieldH);
    compositeUniforms.uTexel.value = [1 / fieldW, 1 / fieldH];
  };

  const ro = new ResizeObserver(() => {
    resizePending = true;
  });
  ro.observe(container);
  resize();

  const setNewWave = (x, y, power, rgb) => {
    const wave = waves[current];
    current = (current + 1) % MAX_WAVES;
    wave.x = x;
    wave.y = y;
    wave.scale = START_SCALE * power;
    wave.target = START_SCALE * Math.max(1, config.spread) * power;
    wave.size = Math.max(1, config.brushSize);
    wave.opacity = 1;
    wave.r = rgb[0];
    wave.g = rgb[1];
    wave.b = rgb[2];
  };

  const localPoint = (clientX, clientY) => {
    const rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) {
      return null;
    }
    return [clientX - rect.left, rect.height - (clientY - rect.top)];
  };

  let previousX = 0;
  let previousY = 0;

  let raf = 0;
  let previousTime = 0;
  let needsClear = false;

  const kick = () => {
    if (!raf) {
      previousTime = 0;
      raf = requestAnimationFrame(loop);
    }
  };

  const onMove = (event) => {
    if (!config.enabled || config.trigger === 'click') return;
    const point = localPoint(event.clientX, event.clientY);
    if (!point) return;
    const step = Math.max(1, config.spacing);
    if (Math.abs(point[0] - previousX) > step || Math.abs(point[1] - previousY) > step) {
      const rgb = sampleColorAt(event.clientX, event.clientY);
      setNewWave(point[0], point[1], 1, rgb);
      previousX = point[0];
      previousY = point[1];
      needsClear = true;
      kick();
    }
  };

  const onDown = (event) => {
    if (!config.enabled || config.trigger === 'hover') return;
    const point = localPoint(event.clientX, event.clientY);
    if (!point) return;
    const rgb = sampleColorAt(event.clientX, event.clientY);
    setNewWave(point[0], point[1], Math.max(1, config.clickStrength), rgb);
    needsClear = true;
    kick();
  };

  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });

  const loop = (now) => {
    if (resizePending) {
      resizePending = false;
      resize();
    }

    const delta = previousTime ? Math.min(0.05, (now - previousTime) / 1000) : 0;
    previousTime = now;

    const growth = 1 - Math.exp(-delta * 1.09);
    const decay = Math.exp((-delta * LIFE_CONSTANT) / Math.max(0.15, config.fade));

    let hasActiveWave = false;
    for (let i = 0; i < MAX_WAVES; i += 1) {
      const wave = waves[i];
      if (wave.opacity <= 0) {
        opacities[i] = 0;
        continue;
      }

      wave.opacity *= decay;
      wave.scale += (wave.target - wave.scale) * growth;

      if (wave.opacity < 0.002) {
        wave.opacity = 0;
        opacities[i] = 0;
        continue;
      }

      hasActiveWave = true;
      const half = (wave.scale * wave.size) / 2;
      offsets[i * 2] = (wave.x / width) * 2 - 1;
      offsets[i * 2 + 1] = (wave.y / height) * 2 - 1;
      scales[i * 2] = (half / width) * 2;
      scales[i * 2 + 1] = (half / height) * 2;
      opacities[i] = wave.opacity;
      colors[i * 3] = wave.r;
      colors[i * 3 + 1] = wave.g;
      colors[i * 3 + 2] = wave.b;
    }

    if (!hasActiveWave) {
      if (needsClear) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        needsClear = false;
      }
      raf = 0;
      previousTime = 0;
      return;
    }

    geometry.attributes.iOffset.needsUpdate = true;
    geometry.attributes.iScale.needsUpdate = true;
    geometry.attributes.iOpacity.needsUpdate = true;
    geometry.attributes.iColor.needsUpdate = true;

    renderer.render({ scene: waveMesh, target: displacementTarget, clear: true });
    renderer.render({ scene: compositeMesh, clear: true });
    raf = requestAnimationFrame(loop);
  };

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerdown', onDown);
    if (canvas.parentNode === container) container.removeChild(canvas);
    const ext = gl.getExtension('WEBGL_lose_context');
    if (ext) ext.loseContext();
  };
}

