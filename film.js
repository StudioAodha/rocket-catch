// film.js: which lines of giant.js the panel shows, and the small labels on the picture.
// giant.js is shown as it is written: the text on screen is the function that is running.
const SOURCE = giant.toString();
// OUT is the drawn width in pixels. Everything is laid out on a 1080 x 1920 page. Add ?out=1080 to the address for a sharper, slower picture.
const OUT = Math.min(2160, Math.max(270, +new URLSearchParams(location.search).get("out") || 720)), K = OUT / 1080;
for (const [id, h] of [["sky", 1296], ["panel", 624]]) { const c = document.getElementById(id); c.width = OUT; c.height = Math.round(h * K); }
const sky = document.getElementById("sky"), s = sky.getContext("2d"), x = document.getElementById("panel").getContext("2d");
x.scale(K, K);
const show = giant(sky), ed = Editor(x, SOURCE, { top: 44, height: 580 });
// [time, section, lines into it]: the code of the thing you are looking at holds nearly still, then the panel moves on
const N = ed.lines.length, at = (t, name, more = 6) => [t, ed.find("// " + name) + more];
const STOPS = [at(0, "rocket:", 5), at(1.1, "rocket:", 12), at(1.5, "smoke:", 6), at(2.9, "smoke:", 12), at(3.3, "stars:", 5), at(4.6, "stars:", 11), at(5.2, "coat:", 6), at(6.6, "coat:", 13), at(7.1, "smile", 5), at(8, "smile", 9), at(8.4, "hand:", 5), at(9.2, "hand:", 11), at(9.6, "mirror:", 4), at(11.2, "mirror:", 9), at(11.7, "the moves", 7), at(13.7, "the moves", 13), at(14.05, "burst:", 4), at(14.7, "burst:", 6), at(15, "river:", 5), at(16.2, "river:", 11), at(16.6, "planets:", 6), at(19.3, "planets:", 16), at(20.6, "typing:", 5), at(23.2, "typing:", 15)];
const loop = [...STOPS.map(([t, l]) => [t - 24, l - N]), ...STOPS, ...STOPS.map(([t, l]) => [t + 24, l + N])];
const slope = loop.map((_, i) => { if (!i || i === loop.length - 1) return 8; const a = (loop[i][1] - loop[i - 1][1]) / (loop[i][0] - loop[i - 1][0]), b = (loop[i + 1][1] - loop[i][1]) / (loop[i + 1][0] - loop[i][0]); return 2 * a * b / (a + b); });
function lineAt(t) { let i = 0; while (loop[i + 1][0] <= t) i++; const [t0, a] = loop[i], [t1, b] = loop[i + 1], w = t1 - t0, u = (t - t0) / w; return a * (1 + 2 * u) * (1 - u) ** 2 + slope[i] * w * u * (1 - u) ** 2 + b * u * u * (3 - 2 * u) + slope[i + 1] * w * u * u * (u - 1); }
function render(t) {
  t = ((t % 24) + 24) % 24; const now = show.frame(t), line = lineAt(t);
  const say = (text, c, r, color) => { s.font = "500 20px Code"; s.textBaseline = "middle"; s.fillStyle = "rgba(2,4,10,.82)"; s.fillRect(c * 12 - 12, r * 18, text.length * 12 + 24, 18); s.fillStyle = color; s.fillText(text, c * 12, r * 18 + 9); };
  const lamp = Math.floor(t * 2) % 2 ? " " : "●";
  say(`letters ${now.letters.toLocaleString("en-US")}`, 2, 1, "#8a90a6"); say(`${lamp} t ${t.toFixed(2).padStart(5, "0")}s`, 78, 1, "#ffc45a");
  x.fillStyle = "#0d121c"; x.fillRect(0, 0, 1080, 44); x.font = "500 20px Code"; x.textBaseline = "middle"; x.fillStyle = "#d5dbea"; x.fillText("giant.js", 24, 22); x.fillStyle = "#ffc45a"; x.fillText(`${lamp} running`, 948, 22);
  ed.draw(line); return now;
}
