import { useEffect, useRef, type JSX } from 'react';
import { useInView, usePrefersReducedMotion } from './hooks.ts';

/*
 * LightField: the page's one material. A slow caustic light pattern, rendered at
 * half resolution and quantised with an ordered dither so it reads as a printed
 * plate rather than a glow. Every stage on the page sits on this surface.
 */

const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uFocus;
uniform float uGain;
uniform float uScale;
uniform float uSeed;

const float TAU = 6.28318530718;

float caustic(vec2 uv, float t) {
  vec2 p = mod(uv * TAU, TAU) - 250.0;
  vec2 i = p;
  float c = 1.0;
  float inten = 0.005;
  for (int n = 0; n < 5; n++) {
    float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 5.0;
  c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.0);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

float bayer2(vec2 a) {
  a = floor(a);
  return fract(a.x / 2.0 + a.y * a.y * 0.75);
}
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

void main() {
  vec2 frag = gl_FragCoord.xy;
  // Normalise by the short side so the pattern keeps its size on tall canvases.
  float side = min(uRes.x, uRes.y);
  vec2 p = frag / side;

  float t = uTime * 0.22 + uSeed * 11.0;
  vec2 q = p * uScale + vec2(uSeed * 3.1, uSeed * 1.7);
  float c = caustic(q, t);
  c += 0.45 * caustic(q * 0.53 + 4.0, t * 0.7 + 2.0);

  vec2 f = uFocus * uRes / side;
  float d = distance(p, f);
  float pool = smoothstep(1.25, 0.0, d);
  float haze = 0.085 * pool + 0.02;

  float lum = (c * 0.5 * pool * pool + haze) * uGain;
  lum += (hash(frag + floor(uTime * 12.0)) - 0.5) * 0.03;

  float levels = 6.0;
  float threshold = bayer8(frag);
  float v = floor(clamp(lum, 0.0, 1.0) * levels + threshold) / levels;

  vec3 ink = vec3(0.93, 0.94, 0.96);
  gl_FragColor = vec4(ink * v, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function linkProgram(
  gl: WebGLRenderingContext,
): { program: WebGLProgram; vs: WebGLShader; fs: WebGLShader } | null {
  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  return { program, vs, fs };
}

const DEFAULT_FOCUS: readonly [number, number] = [0.72, 0.7];

export interface LightFieldProps {
  /** Where the light pools, in 0..1 canvas space (origin bottom-left). */
  readonly focus?: readonly [number, number];
  readonly gain?: number;
  readonly scale?: number;
  readonly seed?: number;
  /** When true the pool drifts toward the pointer. */
  readonly follow?: boolean;
  readonly className?: string;
}

export function LightField({
  focus = DEFAULT_FOCUS,
  gain = 1,
  scale = 0.9,
  seed = 0,
  follow = false,
  className,
}: LightFieldProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inView = useInView(canvasRef, '120px');
  const reduced = usePrefersReducedMotion();
  const focusX = focus[0];
  const focusY = focus[1];
  const stateRef = useRef({ time: 0, fx: focusX, fy: focusY, tx: focusX, ty: focusY });

  useEffect(() => {
    if (!follow) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const onMove = (event: PointerEvent): void => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const x = (event.clientX - rect.left) / rect.width;
      const y = 1 - (event.clientY - rect.top) / rect.height;
      stateRef.current.tx = focusX + (x - focusX) * 0.35;
      stateRef.current.ty = focusY + (y - focusY) * 0.35;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [follow, focusX, focusY]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      powerPreference: 'low-power',
    });
    if (!gl) return undefined;
    const linked = linkProgram(gl);
    if (!linked) return undefined;
    const { program, vs, fs } = linked;

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'uRes');
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uFocus = gl.getUniformLocation(program, 'uFocus');
    const uGain = gl.getUniformLocation(program, 'uGain');
    const uScale = gl.getUniformLocation(program, 'uScale');
    const uSeed = gl.getUniformLocation(program, 'uSeed');

    // One canvas pixel per dither cell: 2 CSS px, upscaled with crisp edges.
    const resize = (): void => {
      const w = Math.max(2, Math.round(canvas.clientWidth / 2));
      const h = Math.max(2, Math.round(canvas.clientHeight / 2));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    const render = (): void => {
      resize();
      const s = stateRef.current;
      s.fx += (s.tx - s.fx) * 0.04;
      s.fy += (s.ty - s.fy) * 0.04;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, s.time);
      gl.uniform2f(uFocus, s.fx, s.fy);
      gl.uniform1f(uGain, gain);
      gl.uniform1f(uScale, scale);
      gl.uniform1f(uSeed, seed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    let frame = 0;
    let last = performance.now();
    let acc = 0;
    const tick = (now: number): void => {
      const dt = Math.min(now - last, 64);
      last = now;
      acc += dt;
      if (acc >= 33) {
        stateRef.current.time += acc / 1000;
        acc = 0;
        render();
      }
      frame = requestAnimationFrame(tick);
    };

    stateRef.current.time = Math.max(stateRef.current.time, 4);
    render();
    if (inView && !reduced) frame = requestAnimationFrame(tick);
    const observer = new ResizeObserver(render);
    observer.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buffer);
    };
  }, [inView, reduced, gain, scale, seed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className ? `cx-field ${className}` : 'cx-field'}
    />
  );
}
