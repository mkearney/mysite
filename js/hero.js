// The hero: a WebGL2 "silk" field you can press with your cursor,
// plus a name whose letters get heavier as the cursor gets close.
import { state, onFrame, on, damp, clamp, oklch, $, $$ } from "./core.js";

const VERT = `#version 300 es
in vec2 p;
void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uPress;
uniform float uScroll;
uniform float uLight;
uniform vec3 uBg, uDeep, uAccent, uAccent2, uHi;
out vec4 outColor;

vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+10.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 105.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}

float fbm(vec3 p){
  float a=0.5, s=0.0;
  for(int i=0;i<3;i++){ s+=a*snoise(p); p=p*2.03+vec3(1.7,9.2,3.1); a*=0.5; }
  return s;
}

// Height of the cloth at p. Long diagonal folds, warped by slow noise.
float cloth(vec2 p, float t){
  vec2 q = vec2(fbm(vec3(p*0.55, t*0.06)), fbm(vec3(p*0.55+vec2(5.2,1.3), t*0.07)));
  float w = fbm(vec3(p*0.75 + 1.3*q, t*0.05));
  float folds = sin(dot(p, vec2(0.9, 0.42))*2.2 + 2.8*w + t*0.12);
  return folds*0.7 + w*0.6;
}

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = (uv - 0.5) * vec2(asp, 1.0) * 1.3;
  vec2 m = (uMouse - 0.5) * vec2(asp, 1.0) * 1.3;
  float t = uTime;

  // The cursor presses into the fabric and drags it a little.
  vec2 d = p - m;
  float r2 = dot(d, d);
  float press = exp(-r2 * 5.0) * (0.3 + uPress);
  p -= d * press * 0.5;
  p.y += uScroll * 0.9;

  float e = 0.012;
  float h  = cloth(p, t) - press*0.9;
  float hx = cloth(p + vec2(e, 0.0), t) - exp(-dot(d+vec2(e,0.0), d+vec2(e,0.0))*5.0)*(0.3+uPress)*0.9;
  float hy = cloth(p + vec2(0.0, e), t) - exp(-dot(d+vec2(0.0,e), d+vec2(0.0,e))*5.0)*(0.3+uPress)*0.9;
  vec3 n = normalize(vec3((h - hx)/e, (h - hy)/e, 2.4));

  vec3 L = normalize(vec3(-0.55, 0.7, 0.6));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);
  float diff = clamp(dot(n, L), 0.0, 1.0);
  float spec = pow(max(dot(n, H), 0.0), 60.0);
  float fres = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.0);

  float k = smoothstep(-0.9, 1.2, h);
  vec3 base = mix(uDeep, uAccent, pow(k, 2.0));
  vec3 sheen = mix(uAccent2, uHi, 0.5 + 0.5*sin(h*1.5 + n.x*2.0 + t*0.15));

  vec3 col = base * (mix(0.12, 0.55, uLight) + mix(1.05, 0.5, uLight)*diff);
  col += sheen * fres * mix(0.7, 0.35, uLight);
  col += uHi * spec * mix(0.4, 0.3, uLight);

  // Fade to the page color at the edges and the bottom.
  float vig = smoothstep(0.3, 1.2, length((uv - vec2(0.6, 0.6)) * vec2(0.9, 1.2)));
  col = mix(col, uBg, vig * 0.8);
  col = mix(col, uBg, smoothstep(0.45, 0.0, uv.y) * 0.85);
  col = mix(col, uBg, uScroll * 0.6);

  col += (hash(gl_FragCoord.xy + t) - 0.5) / 255.0 * 2.0;
  outColor = vec4(col, 1.0);
}`;

export function initHero() {
  const hero = $(".hero");
  const canvas = $(".hero__gl", hero);
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  const inner = $(".hero__inner", hero);
  const letters = $$(".hero__name .char", hero);

  // ---- type that leans toward the cursor -------------------------------
  const weights = letters.map(() => 400);
  let idleWave = 0;
  const MIN = 250, MAX = 860;

  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(hero);

  // ---- webgl ------------------------------------------------------------
  let prog, U = {}, ok = false;
  if (gl) {
    try {
      const sh = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
      };
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      for (const n of ["uRes", "uTime", "uMouse", "uPress", "uScroll", "uLight", "uBg", "uDeep", "uAccent", "uAccent2", "uHi"])
        U[n] = gl.getUniformLocation(prog, n);
      ok = true;
    } catch (err) {
      console.warn("Hero shader fell back to CSS:", err);
    }
  }
  if (!ok) hero.classList.add("no-gl");

  let W = 0, H = 0;
  const resize = () => {
    if (!ok) return;
    // Render below native resolution; the noise is soft, nobody can tell.
    const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.6;
    W = Math.max(1, Math.round(hero.clientWidth * scale));
    H = Math.max(1, Math.round(hero.clientHeight * scale));
    canvas.width = W;
    canvas.height = H;
    gl.viewport(0, 0, W, H);
    dirty = true;
  };
  new ResizeObserver(resize).observe(hero);

  const setColors = () => {
    if (!ok) return;
    const h = state.hue;
    const light = state.theme === "light";
    const c = light
      ? { bg: oklch(0.972, 0.006, 85), deep: oklch(0.955, 0.01, h), a: oklch(0.85, 0.075, h), a2: oklch(0.86, 0.07, h - 50), hi: oklch(1, 0, 0) }
      : { bg: oklch(0.155, 0.006, h), deep: oklch(0.13, 0.02, h), a: oklch(0.58, 0.16, h), a2: oklch(0.6, 0.15, h - 40), hi: oklch(0.96, 0.05, h + 10) };
    gl.uniform3fv(U.uBg, c.bg);
    gl.uniform3fv(U.uDeep, c.deep);
    gl.uniform3fv(U.uAccent, c.a);
    gl.uniform3fv(U.uAccent2, c.a2);
    gl.uniform3fv(U.uHi, c.hi);
    gl.uniform1f(U.uLight, light ? 1 : 0);
    dirty = true;
  };
  on("theme", setColors);
  on("hue", setColors);

  let mx = 0.62, my = 0.45, press = 0, time = 7, dirty = true;
  let lastX = state.mx, lastY = state.my;
  setColors();

  onFrame((dt) => {
    const rect = hero.getBoundingClientRect();
    const sp = clamp(-rect.top / rect.height);

    // Parallax on the copy as you scroll away.
    if (!state.reduced) {
      inner.style.transform = `translate3d(0, ${sp * rect.height * 0.35}px, 0)`;
      inner.style.opacity = 1 - sp * 1.2;
    }

    if (!visible) return;

    // Letter weights.
    const now = performance.now();
    const idle = !state.mouseMoved || now - (state.lastMove || 0) > 2500 || !state.fine;
    idleWave += dt;
    letters.forEach((el, i) => {
      let target;
      if (state.reduced) target = 500;
      else if (idle) target = MIN + (MAX - MIN) * (0.5 + 0.5 * Math.sin(idleWave * 1.6 - i * 0.55)) * 0.75;
      else {
        const r = el.getBoundingClientRect();
        const dx = state.mx - (r.left + r.width / 2);
        const dy = state.my - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy);
        const reach = Math.max(260, r.height * 1.6);
        target = MIN + (MAX - MIN) * Math.exp(-(d * d) / (reach * reach));
      }
      const w = damp(weights[i], target, 7, dt);
      if (Math.abs(w - weights[i]) > 0.5 || !el.style.fontVariationSettings) {
        weights[i] = w;
        el.style.fontVariationSettings = `"wght" ${w.toFixed(0)}`;
      }
    });

    if (!ok) return;
    // Shader uniforms.
    const tx = (state.mx - rect.left) / rect.width;
    const ty = 1 - (state.my - rect.top) / rect.height;
    const speed = Math.hypot(state.mx - lastX, state.my - lastY) / Math.max(dt, 1e-3);
    lastX = state.mx; lastY = state.my;
    if (state.mouseMoved && state.fine) {
      mx = damp(mx, tx, 4, dt);
      my = damp(my, ty, 4, dt);
    } else {
      // No mouse? Drift on a lazy loop.
      mx = 0.55 + Math.sin(time * 0.21) * 0.22;
      my = 0.5 + Math.cos(time * 0.17) * 0.18;
    }
    press = damp(press, clamp(speed / 2500, 0, 0.8), 3, dt);
    if (!state.reduced) time += dt;
    else if (!dirty) return;

    gl.uniform2f(U.uRes, W, H);
    gl.uniform1f(U.uTime, time);
    gl.uniform2f(U.uMouse, mx, my);
    gl.uniform1f(U.uPress, press);
    gl.uniform1f(U.uScroll, sp);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    dirty = false;
  });

  return { setColors, resize };
}

// Live clock(s) for the configured time zone.
export function initClock(site) {
  const tz = site.location.timeZone;
  const fmt = (o) => new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour12: false, ...o });
  const full = fmt({ hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const hm = fmt({ hour: "2-digit", minute: "2-digit" });
  const parts = fmt({ hour: "numeric", minute: "numeric", second: "numeric" });
  const offset = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset" });

  const els = {
    full: $$("[data-clock]"),
    hm: $$("[data-clock-hm]"),
    s: $$("[data-clock-s]"),
    short: $$("[data-clock-short]"),
    note: $("[data-clock-note]"),
    sun: $(".clock__sun"),
    fill: $(".clock__fill"),
    tile: $(".tile--clock"),
  };

  const tick = () => {
    const now = new Date();
    const p = Object.fromEntries(parts.formatToParts(now).map((x) => [x.type, +x.value]));
    const gmt = offset.formatToParts(now).find((x) => x.type === "timeZoneName")?.value || "";
    els.full.forEach((e) => (e.textContent = `${full.format(now)} ${gmt}`));
    els.hm.forEach((e) => (e.textContent = hm.format(now)));
    els.s.forEach((e) => (e.textContent = String(p.second).padStart(2, "0")));
    els.short.forEach((e) => (e.textContent = hm.format(now)));

    // Sun along an arc from 6am to 8pm (close enough for a portfolio).
    const hours = p.hour + p.minute / 60;
    const dayT = (hours - 6) / 14;
    const isDay = dayT >= 0 && dayT <= 1;
    const tt = isDay ? dayT : ((hours + 24 - 20) % 24) / 10;
    const ang = Math.PI * (1 - clamp(tt));
    if (els.sun) {
      els.sun.setAttribute("cx", 100 + 90 * Math.cos(ang));
      els.sun.setAttribute("cy", 100 - 90 * Math.sin(ang));
      els.fill.style.strokeDashoffset = 1 - clamp(tt);
      els.tile.classList.toggle("is-night", !isDay);
    }
    if (els.note) {
      const msg =
        p.hour < 6 ? "Asleep. Probably." :
        p.hour < 9 ? "Coffee first, then email" :
        p.hour < 12 ? "Deep work hours" :
        p.hour < 14 ? "Out for lunch, back soon" :
        p.hour < 18 ? "In the studio, replying fast" :
        p.hour < 22 ? "Evening. Replies tomorrow" :
        "Asleep. Probably.";
      els.note.textContent = msg;
    }
  };
  tick();
  setInterval(tick, 1000);
}
