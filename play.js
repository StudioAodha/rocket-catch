// play.js: the button and the slider. A slow computer skips frames, so the film always takes 24 seconds.
const button = document.getElementById("play"), slider = document.getElementById("time"), clock = document.getElementById("now");
let t = 0, playing = !matchMedia("(prefers-reduced-motion: reduce)").matches, last = 0;
if (!playing) t = 10.5;
function draw() { render(t); slider.value = t; clock.textContent = t.toFixed(1) + " s"; }
function tick(ms) { if (!playing) return; t = (t + (ms - last) / 1000) % show.END; last = ms; draw(); requestAnimationFrame(tick); }
function play(on) { playing = on; button.textContent = on ? "Pause" : "Play"; if (on) requestAnimationFrame((ms) => { last = ms; tick(ms); }); }
button.onclick = () => play(!playing);
slider.oninput = () => { play(false); t = +slider.value % show.END; draw(); };
document.fonts.load("500 20px Code").then(() => { draw(); play(playing); });
