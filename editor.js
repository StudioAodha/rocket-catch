// editor.js: a small code editor that scrolls through real code. Reusable, no libraries.
//   const ed = Editor(ctx, text, { top, height });   ed.draw(line)   `line` can be a fraction. The file repeats, so a loop has no seam.
window.Editor = function (x, source, { top, height, left = 24, code = 66, size = 20, step = 30, mark = 6 }) {
  const lines = source.replace(/\r/g, "").split("\n"), cw = size * .6;
  const C = { word: "#ff5d7e", call: "#6f9dff", number: "#ffa353", text: "#9fd487", note: "#626a80", name: "#cdd4e4", type: "#79cbe0", sign: "#aeb7ca" };
  const kind = (s, next) => /^\/\//.test(s) ? "note" : /^["'`]/.test(s) ? "text" : /^(const|let|for|of|if|else|return|function|continue|new)$/.test(s) ? "word" : /^\.?\d/.test(s) ? "number" : /^[A-Z][A-Z]+$/.test(s) ? "type" : /^[\w$]+$/.test(s) ? next === "(" ? "call" : "name" : "sign";
  const parsed = lines.map((l) => { const out = []; let at = 0; const all = [...l.matchAll(/\/\/.*|"[^"]*"|`[^`]*`|[A-Za-z_$][\w$]*|\.?\d[\d.a-fx]*|\s+|[^\w\s]/g)]; all.forEach(([s], i) => { if (s.trim()) out.push([at, s, C[kind(s, all[i + 1]?.[0])]]); at += s.length; }); return out; });
  function draw(line) {
    x.save(); x.beginPath(); x.rect(0, top, 1080, height); x.clip(); x.fillStyle = "#060b0f"; x.fillRect(0, top, 1080, height);
    const lit = Math.round(line); x.fillStyle = "#151b30"; x.fillRect(0, top + (lit - line + mark) * step - step / 2, 1080, step);
    x.textBaseline = "middle"; x.textAlign = "left"; x.font = `500 ${size}px Code`;
    for (let i = Math.floor(line) - mark - 1; i < line + height / step - mark + 1; i++) {
      const n = ((i % lines.length) + lines.length) % lines.length, y = top + (i - line + mark) * step, edge = Math.min(1, (y - top + 6) / 50, (top + height - y) / 110); if (edge <= 0) continue;
      x.globalAlpha = edge; x.fillStyle = i === lit ? "#a9b1c6" : "#434a5e"; x.fillText(String(n + 1).padStart(3), left, y);
      for (const [at, s, c] of parsed[n]) { x.fillStyle = c; x.fillText(s, code + left + at * cw - 6, y); }
    }
    x.restore();
  }
  return { draw, lines, find: (s) => { const i = lines.findIndex((l) => l.includes(s)); if (i < 0) throw Error("no line with " + s); return i; } };
};
