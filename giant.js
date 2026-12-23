function giant(canvas) {
  // a giant made of stars catches a rocket. One typed letter per cell.

  // the song: change these three numbers and every move follows
  const TEMPO = 137, SONG = 60.3, THROW = 14;

  const COLS = 135, ROWS = 108, FINE = 2, RAMP = " .:^*xvo%&W#";
  const CW = 1080 / COLS, CH = 1296 / ROWS, DX = CW / 100, DY = CH / 100;
  const OUT = canvas.width / 1080; // 1.333 draws a real 1440 x 2560
  const { sin, cos, exp, sqrt, abs, floor, min, max, atan2, PI } = Math;
  const END = 24, LOOP = END * TEMPO / 60, hypot = (a, b, c = 0) => {
    return sqrt(a * a + b * b + c * c);
  };
  const RED = [1, .1, .06], GOLD = [1, .7, .2], BLUE = [.13, .32, 1];
  const NAVY = [.07, .13, .55], CYAN = [.34, .87, .95], WHITE = [1, .97, .92];
  const SKIN = [1, .7, .5], HAIR = [.8, .2, .06], WINE = [.4, .03, .06];
  const CREAM = [1, .9, .78], ICE = [.62, .86, 1];
  const SMOKE = [.5, .5, .62], ROSE = [.75, .16, .42];

  // small helpers: chance, limits and blends
  const rnd = (n) => {
    n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d);
    n = Math.imul(n ^ (n >>> 12), 0x297a2d39);
    return ((n ^ (n >>> 15)) >>> 0) / 2 ** 32;
  };
  const clamp = (v) => min(1, max(0, v)), mix = (a, b, k) => a + (b - a) * k;
  const soft = (a, b, v) => (v = clamp((v - a) / (b - a))) * v * (3 - 2 * v);
  const tint = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

  // path: a smooth curve through stops of [beat, value, value...]
  const path = (...k) => {
    const rise = (i, j) => (k[i + 1][j] - k[i][j]) / (k[i + 1][0] - k[i][0]);
    const slope = k.map((stop, i) => stop.map((_, j) => {
      const a = i ? rise(i - 1, j) : 0, b = k[i + 1] ? rise(i, j) : 0;
      return a * b > 0 ? 2 * a * b / (a + b) : 0;
    }));
    return (b) => {
      b = min(k.at(-1)[0], max(k[0][0], b));
      let i = 0; while (i < k.length - 2 && b > k[i + 1][0]) i++;
      const p = k[i], q = k[i + 1], w = q[0] - p[0];
      const u = (b - p[0]) / w, v = 1 - u;
      return p.map((n, j) => n * (1 + 2 * u) * v * v + q[j] * u * u * (3 - 2 * u)
        + w * u * v * (slope[i][j] * v - slope[i + 1][j] * u)).slice(1);
    };
  };

  // shapes: each one says how far a point is from its surface
  const ball = (x, y, z, a, b, c, rx, ry = rx, rz = rx) => {
    const X = (x - a) / rx, Y = (y - b) / ry, Z = (z - c) / rz;
    const k = sqrt(X * X + Y * Y + Z * Z);
    const s = sqrt((X / rx) ** 2 + (Y / ry) ** 2 + (Z / rz) ** 2);
    return k * (k - 1) / (s + 1e-6);
  };
  const rod = (a, b, r, r2 = r) => {
    const [X, Y, Z] = a.map((v, i) => b[i] - v);
    return { a: a[0], b: a[1], c: a[2], X, Y, Z, L: X * X + Y * Y + Z * Z, r, r2 };
  };
  const tube = (x, y, z, { a, b, c, X, Y, Z, L, r, r2 }) => {
    x -= a; y -= b; z -= c;
    const k = clamp((x * X + y * Y + z * Z) / L);
    x -= X * k; y -= Y * k; z -= Z * k;
    return sqrt(x * x + y * y + z * z) - r - (r2 - r) * k;
  };
  const melt = (k, a, b) => {
    const h = max(0, k - abs(a - b)) / k;
    return min(a, b) - h * h * k / 4;
  };

  // rocket: the same curve as in the first film. It is typed from the ground up
  let built = 9, power = 1, long = 1, zoom = 1;
  const NEEDLE = rod([0, 2.6, 0], [0, 3.15, 0], .08, .04);
  const curve = (y) => {
    const u = clamp((y + 2.4) / 5.2);
    return y > 2.8 ? 0 : 1.1 * (1 - u ** 2.5) * (.62 + u);
  };
  const hull = (x, y, z) => {
    const r = hypot(x, z), low = max(0, -2.4 - y);
    let d = max((r - curve(y)) * .7, low, y - 2.9);
    d = min(d, tube(x, y, z, NEEDLE));
    d = min(d, max(r - .55, abs(y + 2.6) - .3));
    const top = -.95 - (r - .7) * 1.15, end = -2.45 - (r - .7) * .75;
    const fin = max(min(abs(x), abs(z)) - .09, y - top, end - y, r - 1.85);
    d = min(d, fin * .55);
    return built > 4 ? d : max(d, y - built - .1 * sin(atan2(x, z) * 9));
  };
  const paint = (x, y, z) => {
    const r = hypot(x, z), a = atan2(x, z);
    if (y > built - .18) return [tint(GOLD, WHITE, .6), 1.1, 0];
    if (y < -2.4 && r < .62) return [CYAN, .5, 20];
    if (r > curve(y) + .06) return [r > 1.55 ? WHITE : GOLD, .12, 30];
    const port = hypot((a + .7) * curve(y), y - 1.22);
    if (port < .47) return port < .29 ? [CYAN, .75, 60] : [GOLD, .6, 40];
    if (y > 1.95 || abs(y + 1.95) < .13) return [GOLD, .42, 40];
    return [RED, .42, 26];
  };

  // flame: white in the middle, gold, then red at the edge
  const flame = (x, y, z, t) => {
    const s = (-2.85 - y) / (2.1 * long), wave = .08 * sin(y * 7 + t * 20);
    if (s < -.05 || s > 1) return 9;
    return (hypot(x + wave * s, z) - .52 * (1 - s) ** .7 * (.8 + s)) * .6;
  };

  // smoke: rolls out over the pad, lit from inside by the fire
  function smoke(b, floorAt) {
    for (let i = 0; i < 90; i++) {
      const age = (b + 28.9 - i * .055) * .44, q = rnd(i + 5), a = i * 2.4;
      if (age < 0 || age > 3) continue;
      const out = 1 - exp(-age * 1.5), d = .7 + (1.7 + 3.2 * q) * out;
      const x = cos(a) * d, up = floorAt + .3 + out * (.3 + rnd(i + 77));
      const y = up + sin(a) * d * .22;
      const r = .25 + .75 * out, thin = soft(1.2, 3, age);
      const n = floor(r / DX) + 1;
      const heat = clamp(1.3 - d * .33) * soft(5, 0, -floorAt - 4.6);
      for (let u = -n; u <= n; u++) for (let v = -n; v <= n; v++) {
        const X = u * DX, Y = v * DY, e = hypot(X, Y) / r;
        if (e > 1 || rnd(i * 97 + u * 31 + v) < thin + e * .25) continue;
        const day = clamp(.45 + Y / r * .4 - X / r * .3);
        type(x + X, y + Y, 1.6 - sin(a) * d * .8, "", tint(SMOKE, GOLD, heat),
          (.12 + day * .55 + heat * .5) * (1 - thin * .6));
      }
    }
  }

  // scroll: how far the stars have moved. A whole number of screens at the end
  const WIDE = 10.8, TALL = 12.96;
  const SCROLL = path([-27, 0, 0], [-24, 0, -1.5], [-19, 0, -14], [-12, 0, -21],
    [-1, 0, -23], [2, -3, -28], [13, -36, -68], [18, -4 * WIDE, -6 * TALL]);
  const HAZE = path([-22, 0, 0], [-12, .13, 0], [0, .13, 0], [4, .1, 0],
    [7, .22, .5], [10, .42, 1], [13, .3, 1], [16, 0, 1]);

  // stars: near ones move faster, and draw a short streak when we are fast
  function stars(t, b) {
    const [x, y] = SCROLL(b), [u, v] = SCROLL(b - TEMPO / 60 / 30);
    const n = min(6, hypot(x - u, y - v) / DX), way = atan2(y - v, x - u);
    const tilt = abs(cos(way)) > .35 ? "/" : "|";
    const count = mix(520, 300, soft(1.5, 5, n) * soft(-3, 0, b));
    for (let i = 0; i < count; i++) {
      const near = 1 + (i % 4 === 0), big = rnd(i + 5e4), hot = .25 + .75 * big;
      const X = (((rnd(i) * WIDE + x * near) % WIDE) + WIDE) % WIDE - 5.4;
      const Y = (((rnd(i + 9e3) * TALL + y * near) % TALL) + TALL) % TALL - 6.48;
      const wink = .8 + .2 * sin(2 * PI * (t * (1 + i % 5) / 4 + big));
      const long = floor(min(6, n * near * .8)), dot = big > .5 ? "+" : ".";
      const mark = long > 1 ? tilt : big > .8 ? "*" : dot;
      for (let k = 0; k <= long; k++) {
        const col = i % 9 ? WHITE : i % 2 ? GOLD : CYAN, fade = 1 - k / (long + 1);
        type(X - cos(way) * k * DX, Y - sin(way) * k * DX, -85, mark, col,
          hot * wink * fade);
      }
    }
  }

  // haze: a thin cloud behind the giant, then a nebula we fly through
  const wave = (x, y) => {
    return sin(x * 1.3 + sin(y * 1.7)) + sin(y * 2.1 + sin(x * 2.3) * 1.2);
  };
  function mist(b) {
    const [thick, all] = HAZE(b), [u, v] = SCROLL(b);
    if (thick < .01) return;
    for (let i = 0; i < N; i++) {
      const x = i % COLS * DX - 5.4, y = 6.48 - floor(i / COLS) * DY;
      const X = x - u * .3, Y = y - (v + 22) * .3, s = rnd(i + 9e4);
      const band = abs(y - x * .9 - 3.1 + wave(X, Y) * .4) / mix(1.7, 6, all);
      const puffs = .6 + .3 * wave(X * mix(2, .7, all), Y * mix(2, .7, all));
      const light = max(0, 1 - band) * puffs * thick * (.6 + s * .7);
      const pink = all * soft(-.9, .9, wave(X * .4, Y * .5));
      const col = tint(tint(BLUE, CYAN, .35), ROSE, pink);
      if (light > .045) set(i % COLS, floor(i / COLS), -90, "", col, light);
    }
  }

  // the grid: the nearest thing wins its cell
  const N = COLS * ROWS, sign = Array(N), deep = new Float32Array(N);
  const ink = new Float32Array(N * 3);
  function set(c, r, z, letter, col, light) {
    const i = r * COLS + c;
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS || z < deep[i]) return;
    deep[i] = z; sign[i] = letter;
    for (let j = 0; j < 3; j++) ink[i * 3 + j] = col[j] * light;
  }

  // camera: four looks into every cell, blended into one letter
  function look() {
    for (let i = 0; i < N; i++) {
      const sum = [0, 0, 0]; let hits = 0, front = -99;
      for (let k = 0; k < FINE * FINE; k++) {
        const x = (i % COLS + (k % FINE + .5) / FINE) * DX - 5.4;
        const y = 6.48 - (floor(i / COLS) + (floor(k / FINE) + .5) / FINE) * DY;
        let z = -99, end = 99, d = 1;
        const close = stage.filter((p) => { // only the parts behind this cell
          const e = p.far ** 2 - (x - p.hub[0]) ** 2 - (y - p.hub[1]) ** 2;
          if (e < 0) return false;
          z = max(z, p.hub[2] + sqrt(e)); end = min(end, p.hub[2] - sqrt(e));
          return true;
        });
        for (let n = 0; n < 80 && z > end; n++) {
          d = nearest(close, x, y, z); if (d < .008) break; z -= d * .85;
        }
        if (d > .03) continue;
        const p = who, c = shade(p, x, y, z, ...inside(p, x, y, z));
        if (!c) continue;
        for (let j = 0; j < 3; j++) sum[j] += min(1.5, c[j]);
        hits++; front = max(front, z);
      }
      const dim = max(...sum) < .06 * hits + .001;
      if (dim && hits > 2) deep[i] = -80;
      if (dim) continue;
      set(i % COLS, floor(i / COLS), front, "", sum, 1 / FINE ** 2);
    }
  }
  const type = (x, y, z, letter, col, light) => {
    set(floor((x + 5.4) / DX), floor((6.48 - y) / DY), z, letter, col, light);
  };

  // coat: a night sky. Its sequins are stars, and it fades into the real ones
  let veil = 0, hem = 0, beat = 0;
  const LEFT = rod([-3.1, .2, 0], [-3.6, -5, .2], 1.05, .95);
  const coat = (x, y, z) => {
    let d = ball(x, y, z, 0, -2.4, 0, 2.9, 4.4, 1.6);
    d = melt(.6, d, ball(x, y, z, -2.55, .55, 0, 1.5, 1.15, 1.25));
    d = melt(.6, d, ball(x, y, z, 2.2, .5, -.1, 1.3, 1.05, 1.1));
    return melt(.5, d, tube(x, y, z, LEFT));
  };
  const sequins = (x, y, fade) => {
    const X = x * 6.5, Y = y * 5.5, id = floor(X) * 131 + floor(Y) * 7177;
    const s = rnd(id), wink = .72 + .28 * sin(now * 5 + s * 999);
    const star = X - floor(X) < .62 && Y - floor(Y) < .7;
    if (s > .94 && star && (fade < .6 || veil > 0)) {
      return [s > .97 ? GOLD : WHITE, 1.1 * wink, 0];
    }
    const solid = rnd(id + 3) > fade ? 1 - fade * .5 : 0;
    const wave = exp(-((hypot(x - 4, y - 3) - (beat + 12.2) * 3) ** 2));
    if (beat < -5 && wave > .1 && s > .4) return [CYAN, wave * s, 9, id, solid];
    return [tint(BLUE, NAVY, s), .05, 9, id, solid];
  };
  const cloth = (x, y, z) => {
    const low = soft(-.8 - hem, -4.6 - hem, y + .25 * sin(x * 2));
    const fade = max(veil, low), v = abs(x) - .1 - (y + 2.6) * .3;
    if (z > 0 && v < .2 && y < 2 && y > -3.5 && rnd(floor(y * 9)) > veil) {
      if (v < 0) return [NAVY, 0, 8, 0, .5 - fade * .5];
      return [GOLD, .1, 24, floor(y * 5), 1 - fade];
    }
    const ray = abs(atan2(abs(x), y + 3.4) * 4.2 % 1 - .5) < .1 && abs(x) < 3.2;
    if (ray && z > 0 && fade < .9) {
      return [GOLD, .06, 14, floor(y * 6 + x * 31), 1 - fade];
    }
    return sequins(x, y, fade);
  };

  // sleeve: one arm. It leaves the shoulder, bends, and ends in a gold cuff
  let upper, lower, cuff = [0, 1, 0, 0];
  function bend(shoulder, elbow, wrist) {
    const way = elbow.map((v, i) => wrist[i] - v), n = hypot(...way);
    const end = tint(elbow, wrist, .97);
    cuff = [...way.map((v) => v / n), 0];
    cuff[3] = cuff[0] * end[0] + cuff[1] * end[1] + cuff[2] * end[2];
    upper = rod(shoulder, elbow, 1.05, .74); lower = rod(elbow, end, .74, .94);
  }
  const past = (x, y, z) => x * cuff[0] + y * cuff[1] + z * cuff[2] - cuff[3];
  const sleeve = (x, y, z) => {
    const fore = max(tube(x, y, z, lower), past(x, y, z));
    return melt(.3, tube(x, y, z, upper), fore);
  };
  const cloth2 = (x, y, z) => {
    const end = past(x, y, z), up = tube(x, y, z, upper) < tube(x, y, z, lower);
    if (!up && (end > -.14 || end < -.5 && end > -.62)) return [WHITE, .2, 30];
    const thread = floor((x * cuff[1] - y * cuff[0]) * 6);
    if (!up && end > -.5) return [GOLD, .16, 24, thread];
    const { a, b, X, Y, L } = up ? upper : lower, n = sqrt(L);
    const u = ((x - a) * X + (y - b) * Y) / n, v = ((x - a) * Y - (y - b) * X) / n;
    return sequins(u + (up ? 0 : 40), v + 30, veil);
  };

  // collar: two flat, pointed wings that lie on the coat, with a gold edge
  const WING = [[.98, 2.6], [.2, .72], [1.62, -.62], [2.3, 1.35]];
  const outline = (x, y) => {
    let d = -9;
    for (let i = 0; i < 4; i++) {
      const [a, b] = WING[i], [c, e] = WING[(i + 1) % 4], n = hypot(c - a, e - b);
      d = max(d, ((y - b) * (c - a) - (x - a) * (e - b)) / -n);
    }
    return d;
  };
  const collar = (x, y, z) => {
    const over = coat(x, y, z) - .13 - .1 * soft(.2, 2, y);
    const flat = max(outline(abs(x), y), abs(over) - .07, -z);
    const band = abs(hypot(x, z * .9 + .05) - 1.12 - .1 * (y - 1.8)) - .08;
    return min(flat, max(band, abs(y - 1.95 + z * .35) - .42)) * .7;
  };
  const wing = (x, y, z) => {
    const edge = outline(abs(x), y);
    const on = rnd(floor(x * 9) * 31 + floor(y * 9)) > veil ? 1 : 0;
    return edge > -.2 && edge < .1 ? [GOLD, .3, 24, 0, on] : [ICE, .12, 14, 0, on];
  };

  // feathers: a bright spine and soft barbs that thin out at the edge
  function feather(x, y, z, angle, long, wide, bend, col, seed) {
    const step = .05 * min(1, .3 / wide), by = .03 / long;
    for (let s = 0; s < 1; s += by) for (let v = -1; v <= 1; v += step) {
      const a = angle + bend * s, half = sin(PI * (.08 + .9 * s) ** .9) * wide;
      const id = floor(s * 18) * 97 + (v < 0 ? 5 : 1) + seed * 31;
      if (abs(v) > .55 + .45 * rnd(id)) continue;
      const S = s * long + abs(v) * half * .5, m = angle + bend * s / 2;
      const X = x + S * cos(m) - sin(a) * half * v;
      const Y = y + S * sin(m) + cos(a) * half * v;
      const near = hypot(X - LAMP[0], Y - LAMP[1], 2.5);
      const warm = 1.5 / (1 + near * near * .1) * (.55 - v * .45 * sin(a));
      const cool = (.12 + .5 * s * s) * (.6 + v * .4 * sin(a));
      const body = (1 - abs(v) * .55) * (.35 + .65 * s) + (abs(v) < .12 ? .25 : 0);
      const lamp = (i) => warm * FIRE[i] + cool * (.5 + STARS[i]);
      type(X, Y, z - abs(v) * .25, "", col.map((k, i) => k * body * lamp(i)), 1);
    }
  }

  // plumes: feathers behind each shoulder. They trail when he moves
  function plumes(t, b, k) {
    const drag = COATS(b)[0] - COATS(b - .5)[0];
    for (let i = 0; i < 9; i++) {
      const odd = i % 2, col = odd ? CYAN : WHITE;
      const long = 1.95 + odd * .35 - i * .04;
      const sway = .035 * sin(2 * PI * t / 3 + i * .5) + drag * 1.2;
      const [x, y, z] = spot(COAT, -2.05 + i * .11, .5, .9 - odd * .4);
      const [u, v, w] = spot(COAT, 2.1 - i * .07, .7, -.5 - odd * .4);
      feather(x, y, z, 2.5 - i * .17 + sway, long * k, .3 * k, .55, col, i);
      feather(u, v, w, .5 + i * .17 + sway, long * k, .3 * k, -.5, col, i + 20);
    }
  }

  // hem: where the coat ends, its sequins drift off and become stars
  function hems([k, x, y]) {
    for (let i = 0; i < 420; i++) {
      const X = rnd(i + 70) * 6.6 - 5, Y = -3.2 - rnd(i + 700) ** 1.4 * 3.4;
      const big = rnd(i + 7e3), mark = big > .8 ? "*" : big > .5 ? "+" : ".";
      const wink = .8 + .2 * sin(now * 6 + i), col = i % 3 ? WHITE : GOLD;
      if (veil < .1) type(X * k + x, Y * k + y, -70, mark, col, big * wink);
    }
  }

  // head: one big egg, melted into cheeks, chin, nose, ears and neck
  const NOSE = rod([0, .3, 1.5], [0, -.52, 2.05], .2, .37);
  const NECK = rod([0, -1.6, -.5], [.05, -3.7, -1], .85, .92);
  const face = (x, y, z) => {
    const X = abs(x);
    let d = ball(x, y, z, 0, .75, -.1, 1.72, 2.25, 1.6);
    d = melt(.6, d, ball(x, y, z, 0, -1.4, .3, 1.5, 1.2, 1.15));
    d = melt(.25, d, ball(x, y, z, 0, -2.4, 1.05, .52, .36, .45));
    d = melt(.3, d, ball(X, y, z, 1.12, -.98, 1.02, .52, .42, .45));
    d = melt(.2, d, tube(x, y, z, NOSE));
    d = melt(.12, d, ball(X, y, z, .32, -.6, 1.75, .2, .17, .2));
    d = melt(.2, d, ball(X, y, z, 1.78, 0, -.3, .24, .5, .3));
    d = max(d, -ball(x, y, z, .05, -1.52, 1.75, 1.0, .36, .55));
    return melt(.3, d, tube(x, y, z, NECK));
  };

  // smile: a wide open grin, teeth on top
  const skin = (x, y, z) => {
    if (y < -2.2 && z < .5) return [tint(SKIN, HAIR, .3), .03, 8];
    const u = (x - .05) / 1.08, top = -1.27 + .36 * u * u;
    const low = top - .78 * (1 - u * u);
    if (y > -2.2 && z > 0 && abs(u) < 1.06 && y < top + .08 && y > low - .1) {
      if (abs(u) > .95 || y > top || y < low) return [RED, -.04, 10];
      return y > mix(top, low, .62) ? [WHITE, .6, 30] : [WINE, .1, 5];
    }
    const blush = hypot(abs(x) - 1.2, y + 1.02);
    return [blush < .4 ? tint(SKIN, RED, .3) : SKIN, .13, 14];
  };
  let lift = 0;
  const BROW = rod([-.55, 2.5, 1.45], [.65, 2.3, 1.05], .18, .11);
  const brows = (x, y, z) => {
    const X = abs(x) - 1.2;
    return tube(X, y - lift + X * X * .45, z, BROW);
  };

  // hair: tufts swept back
  const TUFTS = [...Array(13).keys()].map((i) => {
    const a = (i - 6) * .3;
    return rod([sin(a) * 1.3, 1.95 + cos(a) * .95, .1 - abs(a) * .35],
      [sin(a + .12) * 2.15, 1.75 + cos(a) * (1.75 + i % 2 * .25), -.7], .42, .16);
  });
  const hair = (x, y, z) => {
    let d = ball(x, y, z, 0, 1.6, -.85, 1.95, 1.75, 1.35);
    for (const tuft of TUFTS) d = melt(.1, d, tube(x, y, z, tuft));
    return d;
  };

  const mane = (x, y, z) => {
    const lock = sin(atan2(x, y - 1.2) * 24 + hypot(x, y) * 2);
    return [lock > .3 ? tint(HAIR, GOLD, .25) : HAIR, .16 + .12 * lock, 10];
  };

  // hand: the palm waits behind, then a thumb and four fingers close in front
  const finger = (i, g) => {
    const h = .8 - i * .6, far = 1.95 - abs(i - 1.2) * .14, up = .3 - i * .2;
    const wide = [[.8, h * .75 - .2, -1.1], [far, h + up, -.7],
      [far + .75, h + up * 1.6 + .1, -.4], [far + 1.35, h + up * 2.1 + .3, .1]];
    const shut = [[.8, h * .75 - .2, -1.1], [far, h + up, -.2],
      [far - .28, h + up * .8, .8], [.7 + abs(i - 1) * .1, h, 1.22]];
    return wide.map((p, j) => tint(p, shut[j], g));
  };
  const OPEN = [-.8, -1.7, -1.1, -1.7, -1, -.7, -2.2, -.1, -.4, -2.4, .8, -.1];
  const SHUT = [-.8, -1.7, -1.1, -1.5, -1, -.4, -1.55, -.1, .55, -.9, .5, 1.1];
  const thumb = (g) => tint(OPEN, SHUT, g);
  let digits = [], tips = [];
  const WRIST = rod([-.4, -1.4, -1.35], [-.6, -2.6, -1.4], .72, .62);
  function grip(g) {
    const all = [0, 1, 2, 3].map((i) => finger(i, g)), t = thumb(g);
    all.push([0, 3, 6, 9].map((i) => t.slice(i, i + 3)));
    tips = all.map((p) => p[3]);
    digits = all.map(([a, b, c, d], i) => {
      const r = i > 3 ? .3 : .27;
      return [rod(a, b, r * 1.12, r), rod(b, c, r), rod(c, d, r, r * .84)];
    });
  }
  const digit = (x, y, z, [a, b, c]) => {
    const low = melt(.25, tube(x, y, z, a), tube(x, y, z, b));
    return melt(.25, low, tube(x, y, z, c));
  };
  const hand = (x, y, z) => {
    let d = ball(x, y, z, .1, -.5, -1.2, 1.6, 1.45, .45);
    d = melt(.4, d, tube(x, y, z, WRIST));
    for (let i = 0; i < 4; i++) d = melt(.1, d, digit(x, y, z, digits[i]));
    return melt(.2, d, digit(x, y, z, digits[4]));
  };
  const palm = (x, y, z) => {
    for (const [a, b, c] of tips) {
      const nail = hypot((x - a - (a > 0 ? .04 : -.04)) * .8, y - b) < .17;
      if (z > c + .08 && nail) return [WHITE, .5, 40];
    }
    return [SKIN, .05, 12];
  };

  // glasses: two giant lenses in thick rings, with rays like a rising star
  const LENS = .98, EYE = 1.18, UP = .62, RAYS = [-.35, .1, .55, 1, 1.45];
  const along = (a, r) => [cos(a) * r, sin(a) * r, 0];
  const SPIKES = RAYS.map((a) => {
    return rod(along(a, 1.2), along(a, 1.72), .15, .04);
  });
  const BRIDGE = rod([-.2, .25, 0], [.2, .25, 0], .12);
  const frames = (x, y, z) => {
    const X = abs(x) - EYE, Y = y - UP, Z = z - 1.75 + abs(x) * .15;
    let d = hypot(hypot(X, Y) - LENS - .11, Z) - .15;
    for (const ray of SPIKES) d = min(d, tube(X, Y, Z, ray));
    return min(d, tube(x, Y, Z, BRIDGE));
  };
  const jewels = (x, y, z, t) => {
    const a = atan2(y - UP, abs(x) - EYE), k = cos(a * 11);
    if (hypot(abs(x) - EYE, y - UP) > LENS + .24) return [GOLD, .22, 24];
    return k > -.3 ? [WHITE, .5, 50, floor(a * 1.75) + 90] : [CYAN, .16, 24];
  };
  const lens = (x, y, z) => {
    const Z = z - 1.67 + abs(x) * .15;
    return max(hypot(abs(x) - EYE, y - UP) - LENS, abs(Z) - .06);
  };

  // mirror: each lens holds a small, whole picture of the rocket
  let seen = [0, 0];
  const mirror = (x, y, z, t) => {
    const X = x - (x > 0 ? EYE : -EYE), Y = y - UP, r = hypot(X, Y);
    const k = 3.6 * (1 + .1 * r * r);
    const v = Y * k * 1.2 - X * .3 - .85 - seen[1];
    const u = (X - .08) * k * .86 + Y * .3 - seen[0];
    for (let w = 2; w > -1 && abs(u) < 2 && v < 3.3; w -= .06) {
      const a = (u - w) * .7, c = (u + w) * .7;
      if (hull(a, v, c) < .05) return [paint(a, v, c)[0], .75 - u * .3, 0];
      if (flame(u, v, w, t) < .05) return [GOLD, 1.5, 0];
    }
    const edge = soft(.5, .98, r) * (X - Y > 0 ? .3 : .12);
    const shine = abs(X + Y * .5 + .72) < .07 && r < .86 ? .7 : 0;
    return [shine ? CYAN : tint(NAVY, BLUE, edge), .1 + shine + edge, 0];
  };

  // glints: thin points of light, set on whole cells
  function glint(x, y, z, long, t) {
    const c = floor((x + 5.4) / DX), r = floor((6.48 - y) / DY);
    const n = long / DX * (.85 + .15 * sin(t * 7 + c));
    for (let k = 1; k < n; k++) for (const side of [-k, k]) {
      set(c + side, r, 90, "-", WHITE, (1 - k / n) * .9);
      if (k < n * .6) set(c, r + side, 90, "|", WHITE, (1 - k / n) * .9);
    }
    set(c, r, 91, "#", WHITE, 1.4);
  }

  // the moves, in beats. The throw is beat 0. First the rocket:
  // beat, x, y, depth, lean, size
  const FLY = path([-27, 0, -.7, 1.5, 0, 1.2], [-23, 0, .2, 1.5, 0, 1.25],
    [-19, -.5, -.1, 1.5, -.07, 1.25], [-15, 1.7, .3, 1.5, .04, 1.1],
    [-12.3, 2.95, 2.55, 1.5, .2, .98], [-11.4, 3, 2.85, 1.5, .23, .98],
    [-10, 2.98, 2.55, 1.5, .19, .98], [-8, 3.03, 2.66, 1.5, .22, .98],
    [-6.4, 3, 2.6, 1.5, .2, .98],
    [-5, 3.2, 1.8, 1.6, .3, .98], [-2.8, 3.42, .3, 1.5, .5, .98],
    [-1.3, 3.45, -.1, 1.5, .56, .98], [-.6, 3.55, .5, 1.8, .4, 1],
    [0, 3.9, 2.5, 2, -.3, 1.05], [.5, 3.7, 4.2, 2, -.35, 1.1],
    [2, 1.9, 2.6, 2, -.6, 1.25], [4, .3, .5, 2, -.78, 1.42],
    [6.5, -.8, -.4, 2, -.95, 1.5], [9.5, .7, .4, 2, -.6, 1.42],
    [12, -.3, .1, 2, -.8, 1.4], [13, -.9, -.6, 2, -.85, 1.4],
    [15.4, 9, 9, 2, -.75, 1.2]);
  const FIRES = path([-29.5, 0], [-28.4, .75], [-27, 1.1], [-20, 1.1], [-13, .95],
    [-11, .8], [-10, 1], [-6, 1], [-2, .75], [-.4, 1], [.4, 1.7], [4, 1.35],
    [12, 1.3], [13, 1.1], [14.3, 1.8], [15.5, 0]);
  const PADS = path([-27, 0], [-25.4, .6], [-23, 3.6], [-20, 9], [13, 9],
    [16, 0]);
  const TURN = path([-27, .7], [-12.5, .1], [-8, .7], [-5, 1.1], [-2, .9],
    [0, 1.1], [13, 7.6]);

  // then the giant: hand, elbow, head, coat, and how close we are to him
  const REACH = path([-17, 4.2, -8, .6, -.3], [-14.2, 3.9, -2.4, .8, -.25],
    [-12.3, 2.95, 2.4, 1.5, -.12], [0, 3.9, 2.5, 2, -.35], [.8, 3.3, 4.7, 2, .05],
    [2.4, 2.8, 4.1, 1.6, .12], [5, 3, 4.3, 1.6, -.05]);
  const ELBOW = path([-17, 3.2, -8, -.6], [-12.3, 2.95, -4.5, .1],
    [-6.4, 2.95, -4.5, .1], [-2.8, 2.9, -5, .1], [-1.3, 2.85, -5.3, .1],
    [-.5, 2.8, -4.2, .3], [0, 2.7, -1.6, .3], [1, 2.7, .1, 0], [5, 2.8, 0, 0]);
  const HEADS = path([-17, -1.95, 2.35, 0, .02, .12, .1],
    [-12.5, -2.3, 2.45, 0, .09, .2, -.02], [-8.4, -1.7, 2.24, .1, -.12, .35, .04],
    [-6.4, -1.8, 2.25, 0, -.08, .32, .03], [-2.6, -1.95, 2, 0, -.12, .38, .2],
    [-1.2, -2.05, 1.95, 0, -.1, .38, .22], [.3, -1.65, 2.4, 0, -.16, .4, -.03],
    [3, -1.75, 2.3, 0, -.1, .4, -.02]);
  const COATS = path([-12, -1.7, -2.2, -1, 0], [-6.4, -1.7, -2.2, -1, 0],
    [-2, -1.85, -2.4, -1, -.05], [-1.2, -1.9, -2.42, -1, -.05],
    [.2, -1.5, -2, -1, .07], [2.5, -1.7, -2.2, -1, 0]);
  const VIEW = path([-21.5, 2.7, 4.4, 13], [-18.6, 2.5, 3.8, 4.4],
    [-16, 1.9, 1.5, -2.2], [-12.6, 1, 0, 0], [-.2, 1, 0, 0], [1.2, .8, -.7, -1.8],
    [2.6, .52, -1.9, -4], [4.6, .3, -5, -10]);
  const VEIL = path([-21.5, 1, 5], [-17.2, 0, 3], [-13, 0, 0]);
  const HOLD = path([-12.6, 0], [-12, 1], [0, 1], [.4, 0]);
  const COCK = path([-6.4, .32], [-2.8, .5], [-1.3, .52], [0, .32]);
  const GRIP = path([-13.4, 0], [-11.6, 1], [-.15, 1], [.45, 0]);
  const LIFT = path([-15, .1], [-12, .3], [-10, 0], [-2, -.05], [.2, .32],
    [3, .2]);
  const HUSH = [0, 0, 0];

  // burst: a ring of sparks when he lets go
  function burst(b) {
    for (let i = 0; i < 260 && b > 0 && b < 2.4; i++) {
      const a = i * 2.4, r = (1 - exp(-b * 1.9)) * (2 + 3.4 * rnd(i));
      const x = 3.9 + cos(a) * r, y = 2.2 + sin(a) * r * .8 - b * b * .3;
      type(x, y, 3, i % 3 ? "*" : "+", i % 2 ? GOLD : WHITE,
        soft(2.4, .4, b) * (.4 + rnd(i + 8)));
    }
  }

  // river: letters swirl in five ribbons round the rocket
  function river(t, b) {
    const on = soft(1, 3, b) * soft(16, 14.4, b), [x, y, z, lean, size] = FLY(b);
    const a = -sin(lean), c = cos(lean);
    for (let i = 0; i < 2600 && on > 0; i++) {
      const lane = i % 5, q = (rnd(i) + t * (.55 + lane % 2 * .1)) % 1;
      const u = mix(3.6, -9.5, q), turn = lane * 1.257 + u * .62 + t * 2.2;
      const wide = 1.35 + .24 * (3.6 - u) + .3 * sin(u * 1.1 + t * 5);
      const w = turn + (rnd(i + 50) - .5) * .85, hot = rnd(i + 99);
      const col = [GOLD, CYAN, WHITE, RED, BLUE][lane];
      const side = cos(w) * wide * size;
      const deep = b < 4.6 ? -50 : z + sin(w) * wide;
      const light = on * soft(0, .12, q) * soft(1, .6, q) * (.5 + .8 * hot);
      if (sin(w) > 0 && abs(side) < size * 1.15 && u > -5.6) continue;
      for (let k = 0; k < 3; k++) {
        const U = (u + k * .13) * size, dash = lane % 2 ? "/" : "";
        const mark = hot > .8 ? "*" : dash;
        type(x + a * U + c * side, y + c * U - a * side, deep, mark,
          tint(col, WHITE, hot * .4), light * (1 - k * .3) * (.75 + .3 * sin(w)));
      }
    }
  }

  // planets: a lit ball with soft bands. One has rings, and we cut across them
  function planet([x, y], size, col, dark, ring) {
    if (hypot(x, y) > 9 + size * 2) return;
    for (let i = 0; i < N; i++) {
      const X = (i % COLS + .5) * DX - 5.4 - x, Y = 6.48 - (i / COLS | 0) * DY - y;
      const u = (X * .94 + Y * .34) / size, v = (Y * .94 - X * .34) / size;
      const d = hypot(u, v), c = i % COLS, r = floor(i / COLS), s = rnd(i + 40);
      if (d < 1) {
        const z = sqrt(1 - d * d), sun = clamp(v * .55 - u * .5 + z * .55 + .08);
        const band = .5 + .5 * sin(v * 11 + sin(u * 3 + z) * .9);
        const rim = d ** 9 * (.25 + sun) * .7;
        const paint = tint(dark, col, band * .7 + rim);
        set(c, r, -60, "", paint, sun * 1.05 + rim + .05);
      }
      const e = hypot(u, v * 3.4), gap = abs(e - 1.72) > .06;
      if (ring && e > 1.32 && e < 2.15 && gap && (d > 1 || v < 0)) {
        const shine = (.5 + .35 * sin(e * 31)) * (.75 + s * .35);
        set(c, r, -59, "", tint(GOLD, CREAM, soft(1.4, 2, e)), shine);
      }
    }
  }
  const FIRST = path([1.6, 2, 10], [3.8, -2.6, 3.6], [7, -9, -7]);
  const RINGS = path([4.6, 14, 4], [7.6, 3.9, -2.9], [9, 2.9, -3.9],
    [12, -5, -14]);
  const LAST = path([9.6, 9, 5], [12, 3, -2.6], [15, -5, -10]);

  // the cast: shape, colors, and a ball that holds all of it
  const part = (shape, color, mid, reach, lit) => {
    return { shape, color, mid, reach, lit, at: HUSH, size: 1, m: [], on: false };
  };
  const ROCKET = part(hull, paint, [0, 0, 0], 3.4);
  const FLAME = part(flame, () => [GOLD, 0, 0], [0, -4.6, 0], 2.2, true);
  const HAND = part(hand, palm, [.1, -.6, -.2], 3.2);
  const SLEEVE = part(sleeve, cloth2, [0, 0, 0], 4.6);
  const FACE = part(face, skin, [0, -.6, 0], 4);
  const FRAMES = part(frames, jewels, [0, .7, 1.6], 3.1);
  const LENSES = part(lens, mirror, [0, .5, 1.6], 2.4);
  const HAIRS = part(hair, mane, [0, 1.7, -.4], 2.9);
  const BROWS = part(brows, () => [HAIR, .3, 8], [0, 2.3, 1.2], 2);
  const COLLAR = part(collar, wing, [0, 1, .4], 2.7);
  const COAT = part(coat, cloth, [0, -2.2, 0], 5.8);
  const disc = (x, y, z) => max(hypot(x, z) - 3.3, abs(y) - .28);
  const PAD = part(disc, (x, y, z) => {
    const r = hypot(x, z), a = atan2(x, z);
    if (r > 3.2) return floor(a * 3.82) % 2 ? [GOLD, .25, 9] : [NAVY, .2, 9];
    return abs(r - 2.9) < .13 ? [GOLD, .2, 9] : [NAVY, .12, 9];
  }, [0, 0, 0], 3.4);
  const CAST = [ROCKET, HAND, SLEEVE, FACE, FRAMES, LENSES, HAIRS, BROWS, COLLAR,
    COAT, PAD, FLAME];
  const HEAD = [FACE, FRAMES, LENSES, HAIRS, BROWS];

  // stand: put a part in its place, with a lean, a turn and a nod
  function stand(p, at, size, lean = 0, turn = 0, nod = 0) {
    const a = cos(lean), b = sin(lean), c = cos(turn), s = sin(turn);
    const e = cos(nod), q = sin(nod);
    p.m = [a * c - b * q * s, b * c + a * q * s, -e * s, -b * e, a * e, q,
      a * s + b * q * c, b * s - a * q * c, e * c];
    p.at = at; p.size = size; p.on = true; p.far = p.reach * size;
    p.hub = spot(p, ...p.mid);
  }
  const spot = ({ at, size, m }, x, y, z) => at.map((v, i) => {
    return v + size * (m[i] * x + m[i + 3] * y + m[i + 6] * z);
  });

  let now = 0, who = null, stage = [], solids = [];
  const inside = ({ at, size, m }, x, y, z) => {
    const X = (x - at[0]) / size, Y = (y - at[1]) / size, Z = (z - at[2]) / size;
    return [m[0] * X + m[1] * Y + m[2] * Z, m[3] * X + m[4] * Y + m[5] * Z,
      m[6] * X + m[7] * Y + m[8] * Z];
  };
  const nearest = (cast, x, y, z) => {
    let best = 20;
    for (let i = 0; i < cast.length; i++) {
      const p = cast[i], { at, hub, m, size } = p;
      const far = hypot(x - hub[0], y - hub[1], z - hub[2]) - p.far;
      if (far > .3) { if (far < best) best = far; continue; }
      const X = (x - at[0]) / size, Y = (y - at[1]) / size, Z = (z - at[2]) / size;
      const d = size * p.shape(m[0] * X + m[1] * Y + m[2] * Z,
        m[3] * X + m[4] * Y + m[5] * Z, m[6] * X + m[7] * Y + m[8] * Z, now);
      if (d < best) { best = d; who = p; }
    }
    return best;
  };

  // shadow: walk to the lamp. A near miss gives a soft edge.
  const shadow = (x, y, z, [a, b, c], far) => {
    let s = 1;
    for (let k = .12, i = 0; i < 26 && k < far; i++) {
      const d = nearest(solids, x + a * k, y + b * k, z + c * k);
      s = min(s, 9 * d / k); if (s < .02) return 0; k += max(.07, d);
    }
    return s;
  };

  // light: the warm flame in front, cool starlight behind, a little from the sky
  let LAMP = HUSH, FIRE = HUSH;
  const BACK = [-.6, .52, -.6], STARS = [.35, .66, 1];
  function shade(p, x, y, z, a, b, c) {
    const [col, glow, gloss, seed = 0, solid = 1] = p.color(a, b, c, now);
    if (solid <= 0) return null;
    const cooler = soft(-3, -2.9 - 1.2 * long, b) + .15;
    if (p.lit) return WHITE.map((v, i) => 1.9 * mix(v, GOLD[i], cooler));
    if (gloss === 0) return col.map((v) => v * glow);
    const e = .004, m = p.m, d = p.shape(a, b, c, now);
    const u = p.shape(a + e, b, c) - d, v = p.shape(a, b + e, c) - d;
    const w = p.shape(a, b, c + e) - d;
    let nx = m[0] * u + m[3] * v + m[6] * w, ny = m[1] * u + m[4] * v + m[7] * w;
    let nz = m[2] * u + m[5] * v + m[8] * w, n = hypot(nx, ny, nz) || 1;
    nx /= n; ny /= n; nz /= n;
    const open = clamp(.3
      + nearest(stage, x + nx * .35, y + ny * .35, z + nz * .35) * 2);
    const behind = nx * BACK[0] + ny * BACK[1] + nz * BACK[2];
    const rim = max(0, behind + .28) ** 1.5 * 1.5;
    if (seed) {
      nx += rnd(seed) * .9 - .45; ny += rnd(seed + 7) * .9 - .45;
      n = hypot(nx, ny, nz); nx /= n; ny /= n; nz /= n;
    }
    const form = .3 + 1.1 * max(0, nz * .75 - nx * .6 + ny * .15);
    const X = LAMP[0] - x, Y = LAMP[1] - y, Z = LAMP[2] - z, far = hypot(X, Y, Z);
    const l = [X / far, Y / far, Z / far];
    const face = nx * l[0] + ny * l[1] + nz * l[2];
    const off = [x + nx * .04, y + ny * .04, z + nz * .04];
    const lit = face > -.17 ? shadow(...off, l, far) : 0;
    const heat = lit * min(1.15, 2.2 / (1 + (far / zoom) ** 2 * .032));
    const warm = clamp(face * .9 + .1) ** 1.25 * heat;
    const H = hypot(l[0], l[1], l[2] + 1);
    const hot = max(0, (nx * l[0] + ny * l[1] + nz * (l[2] + 1)) / H) ** gloss;
    const fill = max(0, nx * .7 + nz * .45) * .13;
    const sky = (.07 + .1 * max(0, nz * .8 - nx * .4 + ny * .3) + fill) * open;
    return col.map((v, i) => solid * (v * (warm * FIRE[i] + glow * form
      + sky * (.6 + STARS[i])) + hot * heat * .3 * gloss ** .3 * FIRE[i]
      + rim * open * STARS[i] * mix(.26, v, .6) * .85));
  }

  // typing: the streaks slow down, fall, and land as the next rows of the rocket
  const FROM = 15.8, TILL = 25.6, LOW = -3.5, HIGH = 3.4;
  function typing(b) {
    for (let i = 0; i < 3000; i++) {
      const k = (i + rnd(i)) / 3000, land = mix(FROM, TILL, k);
      const go = land - 3 - rnd(i + 4) * 4, u = (b - go) / (land - go);
      if (u < 0 || u > 1) continue;
      const Y = mix(LOW, HIGH, k), side = rnd(i + 6) * 2 - 1;
      const wide = max(curve(Y), Y < -1.2 ? 1.3 * soft(-1, -2.4, Y) : .06);
      const x = side * wide * 1.2 + (1 - u) ** 2 * (3 + 6 * rnd(i + 7))
        + sin(u * 5 + i % 5) * .5 * u * (1 - u);
      const y = -.7 + Y * 1.2 + (1 - u ** 1.7) * (6 + 5 * rnd(i + 8));
      const gold = Y > 1.9 || Y < -1.2 && abs(side) > .5 || i % 4 < 1;
      const col = gold ? GOLD : i % 7 ? RED : CYAN;
      const mark = "{}#&%=+*<>W#"[i % 12], hot = soft(.6, 1, u);
      const front = b < 15.6 ? -50 : 4, light = soft(0, .12, u) * (1 + hot * .5);
      for (let j = 0; j < 3; j++) {
        const lag = (1 - u) * j * .1, ink = tint(col, WHITE, .15 + hot * .6);
        type(x + lag, y + j * DY, front, j ? ":" : mark, ink, light / (1 + j));
      }
    }
  }

  // type every letter, then lay a soft glow over them
  const g = canvas.getContext("2d"), haze = document.createElement("canvas");
  const blur = haze.getContext("2d");
  haze.width = 540 * OUT; haze.height = 648 * OUT;
  g.scale(OUT, OUT); blur.scale(OUT, OUT);
  function print() {
    g.fillStyle = "#010306"; g.fillRect(0, 0, 1080, 1296);
    g.font = `500 ${CW / .6}px Code`; g.textBaseline = "middle"; let count = 0;
    for (let i = 0; i < N; i++) {
      if (sign[i] === null) continue;
      const c = [ink[i * 3], ink[i * 3 + 1], ink[i * 3 + 2]], top = max(...c);
      const v = 1 - exp(-2.1 * top);
      const letter = sign[i] || RAMP[floor(mix(.6, 11.99, clamp(v * 1.12)))];
      if (letter === " ") continue;
      const heat = clamp((top - 1.15) * .5);
      const k = 255 * (.22 + .78 * v) / (top + 1e-6);
      const [r, a, b] = c.map((n) => floor(mix(n * k, 255, heat)));
      g.fillStyle = `rgb(${r},${a},${b})`; count++;
      g.fillText(letter, i % COLS * CW, floor(i / COLS) * CH + CH / 2);
    }
    blur.clearRect(0, 0, 540, 648); blur.filter = `blur(${5 * OUT}px)`;
    blur.drawImage(canvas, 0, 0, 540, 648); g.globalCompositeOperation = "lighter";
    g.globalAlpha = .7; g.drawImage(haze, 0, 0, 1080, 1296);
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    return count;
  }

  // person: put the giant together. The hand has its own way until it holds
  function person(t, b) {
    const view = VIEW(b), [k, ox, oy] = view;
    const place = ([x, y, z]) => [x * k + ox, y * k + oy, z * k - (k - 1) * 3];
    const air = sin(2 * PI * t / 4) * .03;
    const [x, y, z, lean] = COATS(b), [hx, hy, hz, tip, turn, nod] = HEADS(b);
    [veil, hem] = VEIL(b); [lift] = LIFT(b); grip(GRIP(b)[0]); zoom = k;
    const [hold] = HOLD(b), fly = FLY(b), own = REACH(b);
    fly[3] -= COCK(b)[0]; // the wrist cocks back before the throw
    const [X, Y, Z, twist] = tint(own, fly.slice(0, 4), hold), palmAt = [X, Y, Z];
    seen = [(fly[0] - 3) * .55, (fly[1] - 2.6) * .55];
    const chest = [COAT, [x, y + air, z], .82, lean, .1];
    const grab = [HAND, palmAt, .98, twist]; stand(...chest); stand(...grab);
    bend(spot(COAT, 2.35, .62, -.05), ELBOW(b), spot(HAND, -.5, -2, -1.38));
    SLEEVE.mid = [(upper.a + lower.a) / 2 + .5, lower.b * .6 + upper.b * .4, 0];
    const parts = [chest, grab, [COLLAR, ...chest.slice(1)], [SLEEVE, HUSH, 1]];
    const eyes = [hx, hy + air * 1.6, hz];
    for (const p of HEAD) parts.push([p, eyes, .94, tip, turn, nod]);
    for (const [p, at, size, ...how] of parts) {
      stand(p, place(at), size * k, ...how);
    }
    return view;
  }

  // one frame. It needs only the time.
  function frame(t) {
    const b = (t - THROW) * TEMPO / 60, late = b < -20 ? b + LOOP : b;
    now = t; beat = b; sign.fill(null); deep.fill(-99); ink.fill(0);
    const [drop] = PADS(b), ground = -4.95 - drop, home = b > 15.6;
    const [x, y, z, lean, size] = FLY(home ? -30 : b);
    for (const p of CAST) p.on = false;
    built = late > FROM - 1 ? mix(LOW, HIGH, (late - FROM) / (TILL - FROM)) : 9;
    [power] = FIRES(b); power *= 1 + .05 * sin(t * 43);
    long = min(power, (drop + .8) / 2.4); zoom = 1;
    const [spin] = TURN(home ? -30 : b), tilt = b < -12 || home ? .1 : 0;
    stand(ROCKET, [x, y, z], size, lean, spin, tilt);
    if (power > .02) stand(FLAME, [x, y, z], size, lean, spin, tilt);
    if (drop < 5) stand(PAD, [0, ground, 1.5], 1, 0, 0, .2);
    const view = b > -21.5 && b < 4.6 ? person(t, b) : null;
    // the lamp sits in the flame. On the pad, a floodlight helps
    const [u, v, w] = spot(ROCKET, 0, -2.85, 0);
    const lit = clamp(power * 1.4) * (1 - .4 * soft(1, 4, b));
    LAMP = tint([-4, 1.5, 7], [u, v, w + 2.7], lit);
    const hot = [1.2, .82, .5].map((n) => n * mix(1, power, .5));
    FIRE = tint([.95, .95, 1.05], hot, lit);
    stage = CAST.filter((p) => p.on); solids = stage.filter((p) => !p.lit);
    look(); stars(t, b); mist(b);
    planet(FIRST(b), 1.9, CYAN, BLUE); planet(LAST(b), 1.3, RED, WINE);
    planet(RINGS(b), 2.1, GOLD, ROSE, true);
    if (view) { hems(view); plumes(t, b, view[0]); }
    river(t, b); burst(b); typing(late);
    if (b < -20) smoke(b, ground);
    const row = floor((6.48 - ground) / DY) + 6;
    if (drop < 4) for (let i = 0; i < 42; i++) { // a small name plate on the pad
      const c = i % 14, name = c && i > 13 && i < 28 && "@studioaodha"[c - 1];
      set(60 + c, row + floor(i / 14), 95, name || " ", CREAM, 1.1);
    }
    if (view) glint(...spot(FRAMES, -2.05, 1.85, 1.6), .7, t);
    if (built > 3.2) glint(...spot(ROCKET, 0, 3.2, 0), .6, t);
    return { t, beat: b, song: SONG + t, letters: print() };
  }

  return { frame, THROW, TEMPO, SONG, END };
}
