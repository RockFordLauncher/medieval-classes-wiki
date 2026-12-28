/* Показ настоящих моделей ресурс-пака на WebGL без библиотек. Модель: t - текстуры, e - бруски, f - плоский рисунок */
import { V, calm, esc, src } from './lib.js';
/* Углы граней: лево-верх, право-верх, право-низ, лево-низ текстуры. Порядок: север, юг, восток, запад, верх, низ */
const F = [[[1, 1, 0], [0, 1, 0], [0, 0, 0], [1, 0, 0]], [[0, 1, 1], [1, 1, 1], [1, 0, 1], [0, 0, 1]], [[1, 1, 1], [1, 1, 0], [1, 0, 0], [1, 0, 1]], [[0, 1, 0], [0, 1, 1], [0, 0, 1], [0, 0, 0]], [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], [[0, 0, 1], [1, 0, 1], [1, 0, 0], [0, 0, 0]]];
const N = [[0, 0, -1], [0, 0, 1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
const VS = `attribute vec3 p,n,d;attribute vec2 u;uniform mat4 m;uniform mat3 r;uniform float x;varying vec2 v;varying float l;
void main(){vec3 k=r*n;l=.6+.4*max(0.,dot(k,vec3(-.35,.75,.56)))+.05*n.y;v=u;gl_Position=m*vec4(p+d*x,1.);}`;
const FS = `precision mediump float;varying vec2 v;varying float l;uniform sampler2D s;uniform float a;void main(){vec4 c=texture2D(s,v);if(a>.5?c.a<.9:(c.a>=.9||c.a<.04))discard;gl_FragColor=vec4(c.rgb*l*c.a,c.a);}`;
const turn = (v, ax, an, o) => { const c = Math.cos(an), s = Math.sin(an), [x, y, z] = v.map((q, i) => q - o[i]); const w = ax === 0 ? [x, y * c - z * s, y * s + z * c] : ax === 1 ? [x * c + z * s, y, -x * s + z * c] : [x * c - y * s, x * s + y * c, z]; return w.map((q, i) => q + o[i]) };
const img = t => new Promise((ok, no) => { const i = new Image; i.onload = () => ok(i); i.onerror = no; i.src = `tex/${t}.png?v=${V}` });

function mesh(M) { // бруски → треугольники, сгруппированные по текстурам
  const G = M.t.map(() => []), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], P = [];
  for (const [b, fs, r] of M.e) {
    const mid = [0, 1, 2].map(i => (b[i] + b[i + 3]) / 2), rot = v => r ? turn(v, r[0], r[1] * Math.PI / 180, r.slice(2)) : v, c = rot(mid);
    for (const [f, t, u0, v0, u1, v1, ur = 0] of fs) {
      const q = F[f].map(k => rot(k.map((w, i) => w ? b[i + 3] : b[i]))), n = r ? turn(N[f], r[0], r[1] * Math.PI / 180, [0, 0, 0]) : N[f];
      let uv = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; for (let i = 0; i < ur / 90; i++) uv = [uv[3], uv[0], uv[1], uv[2]];
      q.forEach(p => p.forEach((w, i) => { lo[i] = Math.min(lo[i], w); hi[i] = Math.max(hi[i], w) })); P.push([t, q, n, uv, c]);
    }
  }
  const o = lo.map((w, i) => (w + hi[i]) / 2);
  for (const [t, q, n, uv, c] of P) for (const k of [0, 1, 2, 0, 2, 3]) G[t].push(...q[k].map((w, i) => w - o[i]), ...n, ...c.map((w, i) => w - o[i]), uv[k][0] / 16, uv[k][1] / 16);
  return { G, size: Math.hypot(...hi.map((w, i) => w - lo[i])) };
}
function sprite(im) { // плоский рисунок: пиксели получают толщину
  const n = im.width, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, n, n).data, on = (i, j) => i >= 0 && j >= 0 && i < n && j < n && d[(j * n + i) * 4 + 3] > 20, e = [], k = 16 / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (on(i, j)) { const u = [i * k + .01, j * k + .01, (i + 1) * k - .01, (j + 1) * k - .01], f = [[0, 0, u[2], u[1], u[0], u[3]], [1, 0, ...u]]; if (!on(i + 1, j)) f.push([2, 0, ...u]); if (!on(i - 1, j)) f.push([3, 0, ...u]); if (!on(i, j - 1)) f.push([4, 0, ...u]); if (!on(i, j + 1)) f.push([5, 0, ...u]); e.push([[i * k, 16 - (j + 1) * k, 7.4, (i + 1) * k, 16 - j * k, 8.6], f]) }
  return e;
}
export async function view(box, id, name = '') {
  let dead = false, raf = 0, gl;
  box.innerHTML = `<canvas tabindex="0" role="img" aria-label="Объёмная модель: ${esc(name)}. Стрелки вращают, плюс и минус меняют размер"></canvas><div class="v-ctl"><label>Разобрать<input type="range" min="0" max="100" value="0" aria-label="Раздвинуть детали модели"></label><button type="button" data-v="in" aria-label="Ближе">+</button><button type="button" data-v="out" aria-label="Дальше">−</button><button type="button" data-v="home">Сброс</button></div>`;
  const cv = box.firstChild, sl = box.querySelector('input'), off = () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); gl?.getExtension('WEBGL_lose_context')?.loseContext() };
  let vis = true; const ro = new ResizeObserver(() => draw()), io = new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) tick() });
  const fail = () => { box.innerHTML = `<img class="v-flat" src="${src(id)}" alt="${esc(name)}">`; box.classList.add('flat') };
  let draw = () => { }, tick = () => { };
  (async () => {
    gl = cv.getContext('webgl', { antialias: true, premultipliedAlpha: true }); if (!gl) return fail();
    const M = await fetch(`model/${id}.json?v=${V}`).then(r => { if (!r.ok) throw 0; return r.json() }); if (M.f) M.t = [M.f];
    const ims = await Promise.all(M.t.map(img)); if (dead) return; if (M.f) { M.e = sprite(ims[0]); M.r = [12, 205, 0] }
    const { G, size } = mesh(M), sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return fail(); gl.useProgram(pr);
    const U = k => gl.getUniformLocation(pr, k), um = U('m'), ur = U('r'), ux = U('x'), ua = U('a'), at = ['p', 'n', 'd', 'u'].map(k => gl.getAttribLocation(pr, k)); at.forEach(a => gl.enableVertexAttribArray(a));
    const parts = G.map((g, i) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g), gl.STATIC_DRAW); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ims[i]); for (const [k, w] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, w); return [b, t, g.length / 11] });
    const r0 = [Math.max(-35, Math.min(35, M.r[0])) * Math.PI / 180, M.r[1] * Math.PI / 180]; let [ax, ay] = r0, z = 1, auto = !calm(), last = 0;
    gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    draw = () => {
      if (dead) return; const k = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * k), h = Math.round(cv.clientHeight * k); if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h }
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay), R = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy], ex = sl.value / 100 * 1.1, f = 3.6, D = size * f * .5 / z * (1 + ex * .55), s = Math.min(1, w / h), nr = Math.max(.1, D - size * 2.2), fr = D + size * 2.2;
      const X = f * s / (w / h), Yy = f * s, A = -(fr + nr) / (fr - nr), B = -2 * fr * nr / (fr - nr);
      gl.uniformMatrix4fv(um, false, [X * R[0], Yy * R[1], A * R[2], -R[2], X * R[3], Yy * R[4], A * R[5], -R[5], X * R[6], Yy * R[7], A * R[8], -R[8], 0, 0, -A * D + B, D]); gl.uniformMatrix3fv(ur, false, R); gl.uniform1f(ux, ex);
      for (const a of [1, 0]) { gl.uniform1f(ua, a); a ? gl.disable(gl.BLEND) : gl.enable(gl.BLEND); gl.depthMask(!!a); for (const [b, t, n] of parts) { gl.bindBuffer(gl.ARRAY_BUFFER, b);[[3, 0], [3, 12], [3, 24], [2, 36]].forEach(([c, o], i) => at[i] >= 0 && gl.vertexAttribPointer(at[i], c, gl.FLOAT, false, 44, o)); gl.bindTexture(gl.TEXTURE_2D, t); gl.drawArrays(gl.TRIANGLES, 0, n) } } gl.depthMask(true);
    };
    tick = t => { cancelAnimationFrame(raf); if (dead || !auto || !vis) return; if (t && last) ay += Math.min(50, t - last) * .00045; last = t || 0; draw(); raf = requestAnimationFrame(tick) };
    const stop = () => { auto = false; last = 0 }, zoom = k => { z = Math.max(.45, Math.min(4, z * k)); stop(); draw() }, pt = new Map; let gap = 0;
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]); stop(); gap = 0 };
    cv.onpointermove = e => { const o = pt.get(e.pointerId); if (!o) return; if (pt.size === 1) { ay += (e.clientX - o[0]) * .01; ax = Math.max(-1.5, Math.min(1.5, ax + (e.clientY - o[1]) * .01)) } pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 2) { const [a, b] = [...pt.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) z = Math.max(.45, Math.min(4, z * g / gap)); gap = g } draw() };
    cv.onpointerup = cv.onpointercancel = e => { pt.delete(e.pointerId); gap = 0 };
    cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0012)) }, { passive: false });
    cv.onkeydown = e => { const k = { ArrowLeft: [0, -.15], ArrowRight: [0, .15], ArrowUp: [-.15, 0], ArrowDown: [.15, 0] }[e.key]; if (k) { ax = Math.max(-1.5, Math.min(1.5, ax + k[0])); ay += k[1]; stop(); draw() } else if (e.key === '+' || e.key === '=') zoom(1.15); else if (e.key === '-') zoom(.87); else return; e.preventDefault() };
    sl.oninput = () => { stop(); draw() }; box.querySelectorAll('button').forEach(b => b.onclick = () => { if (b.dataset.v === 'home') { [ax, ay] = r0; z = 1; sl.value = 0; stop(); draw() } else zoom(b.dataset.v === 'in' ? 1.25 : .8) });
    if (M.e.length < 2 || M.f) sl.parentNode.hidden = true;
    box.classList.add('ok'); ro.observe(cv); io.observe(cv); draw(); tick();
  })().catch(e => { console.warn('Модель', id, e); fail() });
  return off;
}
