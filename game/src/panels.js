// panels.js — close-up inspections: mural, shelf, note, keypad, clock, dials.
// Each panel registers its clickable buttons for main.js to route.

import { PALETTE, fillRR, line, circle, text, wrapText, drawSymbol, drawItemIcon, drawLockIcon } from "./art.js";
import { ITEM_INFO } from "./state.js";

export function drawButton(ctx, buttons, id, x, y, w, h, label, opts = {}) {
  const hover = opts.hoverId === id;
  fillRR(ctx, x, y, w, h, opts.radius ?? 10,
    opts.fill || (hover ? "#2c5a68" : "#17384a"),
    opts.stroke || (hover ? "#ffd98a" : PALETTE.brassDark), hover ? 2.6 : 1.8);
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 17,
    opts.color || PALETTE.parchment, "center", "bold");
  buttons.push({ id, x, y, w, h });
}

function panelFrame(ctx, buttons, title, subtitle, hoverId) {
  ctx.fillStyle = "rgba(2,10,16,0.66)";
  ctx.fillRect(0, 84, 1280, 556);
  fillRR(ctx, 290, 118, 700, 468, 18, "#0d2736", PALETTE.brassDark, 3);
  fillRR(ctx, 302, 130, 676, 444, 14, null, "rgba(217,164,65,0.35)", 1.6);
  text(ctx, title, 640, 162, 30, "#ffd98a", "center", "bold");
  if (subtitle) text(ctx, subtitle, 640, 192, 16, "rgba(232,220,192,0.8)");
  drawButton(ctx, buttons, "close", 918, 134, 48, 42, "✕", { hoverId, size: 20 });
  text(ctx, "Esc closes", 640, 562, 13, "rgba(232,220,192,0.55)");
}

export function drawPanel(ctx, state, t, buttons, hoverId) {
  if (!state.panel) return;
  const draw = {
    painting: drawPaintingPanel,
    shelf: drawShelfPanel,
    note: drawNotePanel,
    keypad: drawKeypadPanel,
    clock: drawClockPanel,
    dials: drawDialsPanel,
    item: drawItemPanel,
  }[state.panel];
  if (draw) draw(ctx, state, t, buttons, hoverId);
}

function drawPaintingPanel(ctx, state, t, buttons, hoverId) {
  const lit = state.flags.lanternLit;
  panelFrame(ctx, buttons, "THE DROWNED STARS",
    lit ? "Lantern light wakes the coloured rings." : "Too dim to read. The painting is keeping secrets.", hoverId);
  const x = 370, y = 216, w = 540, h = 252;
  fillRR(ctx, x - 10, y - 10, w + 20, h + 20, 8, "#4a3520", PALETTE.brassDark, 3);
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, lit ? "#123c5c" : "#0a2236");
  sky.addColorStop(1, "#0f3d52");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  const stars = [
    [0.15, 0.34, PALETTE.crimson, "IV", "red ring"],
    [0.4, 0.2, PALETTE.gold, "IX", "gold ring"],
    [0.64, 0.38, PALETTE.teal, "I", "teal ring"],
    [0.86, 0.22, PALETTE.violet, "VII", "violet ring"],
  ];
  ctx.strokeStyle = "rgba(232,220,192,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  stars.forEach(([fx, fy], i) => {
    const px = x + fx * w, py = y + fy * h;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.stroke();
  for (const [fx, fy, color, numeral, label] of stars) {
    const px = x + fx * w, py = y + fy * h;
    drawSymbol(ctx, "star", px, py, 40, "#f2e7c8");
    if (lit) {
      ctx.save();
      ctx.globalAlpha = 0.8 + Math.sin(t * 3 + fx * 8) * 0.2;
      circle(ctx, px, py, 42, null, color, 5);
      text(ctx, numeral, px, py + 66, 34, color, "center", "bold");
      text(ctx, label, px, py + 92, 14, "rgba(232,220,192,0.85)");
      ctx.restore();
    }
  }
  // Frieze along the painted sea.
  ctx.fillStyle = "rgba(13,74,96,0.92)";
  ctx.fillRect(x, y + h - 52, w, 52);
  ["moon", "star", "wave"].forEach((symbol, i) => {
    drawSymbol(ctx, symbol, x + w * (0.36 + i * 0.14), y + h - 26, 38,
      lit ? "#ffd98a" : "rgba(232,220,192,0.4)");
  });
  text(ctx, lit
    ? "Four numerals in coloured rings — and a frieze: moon, star, wave."
    : "Four bright stars. Something is written around them, in the dark.",
  640, 512, 18, PALETTE.parchment);
  if (lit) text(ctx, "What puts the colours in order?", 640, 538, 15, "rgba(255,217,138,0.9)");
}

function drawShelfPanel(ctx, state, t, buttons, hoverId) {
  panelFrame(ctx, buttons, "THE KEEPER'S SHELF",
    "Four bright spines stand apart from the drowned library.", hoverId);
  const spines = [
    [PALETTE.gold, "IX", "gold"], [PALETTE.teal, "I", "teal"],
    [PALETTE.violet, "VII", "violet"], [PALETTE.crimson, "IV", "red"],
  ];
  const dull = ["#44557a", "#3f6e4c", "#5d4a7a", "#6e4c2c", "#2c5f6e", "#7a3b3b"];
  let bx = 356;
  const baseY = 486;
  dull.slice(0, 3).forEach((color, i) => {
    fillRR(ctx, bx, baseY - 196 - i * 9, 34, 196 + i * 9, 4, color, "rgba(0,0,0,0.5)", 2);
    bx += 39;
  });
  spines.forEach(([color, numeral, name], i) => {
    const x = bx + i * 74;
    fillRR(ctx, x, baseY - 238, 62, 238, 5, color, "rgba(0,0,0,0.55)", 2.5);
    line(ctx, x + 7, baseY - 214, x + 55, baseY - 214, "rgba(10,28,38,0.6)", 3);
    line(ctx, x + 7, baseY - 52, x + 55, baseY - 52, "rgba(10,28,38,0.6)", 3);
    text(ctx, numeral, x + 31, baseY - 156, 30, "#0a1c26", "center", "bold");
    text(ctx, name, x + 31, baseY - 118, 15, "#0a1c26", "center", "bold");
    text(ctx, String(i + 1), x + 31, baseY - 264, 20, "#ffd98a", "center", "bold");
    if (i < 3) text(ctx, "›", x + 68, baseY - 238, 30, "#ffd98a", "center", "bold");
  });
  bx += 4 * 74 + 6;
  dull.slice(3).forEach((color, i) => {
    fillRR(ctx, bx, baseY - 188 - i * 11, 34, 188 + i * 11, 4, color, "rgba(0,0,0,0.5)", 2);
    bx += 39;
  });
  fillRR(ctx, 340, baseY, 600, 14, 5, "#3d2c1c", "#1d130c", 2);
  text(ctx, "Left to right: gold, teal, violet, red — an order waiting for numerals.",
    640, 532, 18, PALETTE.parchment);
}

function drawNotePanel(ctx, state, t, buttons, hoverId) {
  panelFrame(ctx, buttons, "THE TORN NOTE", "Water-stained, in the keeper's careful hand.", hoverId);
  ctx.save();
  ctx.translate(640, 376);
  ctx.rotate(-0.015);
  fillRR(ctx, -252, -142, 504, 284, 6, "#e8dcc0", "#b3a37e", 2.5);
  ctx.fillStyle = "rgba(29,95,110,0.18)";
  ctx.beginPath();
  ctx.ellipse(150, 96, 130, 52, 0.4, 0, Math.PI * 2);
  ctx.fill();
  const ink = "#3a2f22";
  wrapText(ctx, "“The mural remembers what the shelf orders.", -216, -104, 432, 30, 21, ink);
  wrapText(ctx, "Set the keeper's clock to when time drowned — the pocket watch stopped at", -216, -44, 432, 30, 21, ink);
  text(ctx, "11:47", 0, 34, 46, "#8a2f3a", "center", "bold");
  wrapText(ctx, "and its belly will give up the iron key.", -216, 78, 432, 30, 21, ink);
  wrapText(ctx, "Last, turn the tide as the frieze shows. — E.V.”", -216, 118, 432, 30, 21, ink);
  ctx.restore();
}

function drawKeypadPanel(ctx, state, t, buttons, hoverId) {
  const open = state.flags.keypadOpen;
  panelFrame(ctx, buttons, "LOCK ONE — THE KEYPAD",
    open ? "The bolt is drawn. One lock down." : "Four digits. The room knows them; so can you.", hoverId);
  drawLockIcon(ctx, 472, 330, 92, open);
  text(ctx, open ? "OPEN" : "LOCKED", 472, 404, 20, open ? "#7fc98e" : "#ffb0a0", "center", "bold");
  wrapText(ctx, "Mural numerals, in the shelf's colour order. Wrong codes cost 25 points — think, don't guess.",
    372, 448, 200, 24, 15, "rgba(232,220,192,0.85)");
  const x = 612, y = 222;
  fillRR(ctx, x, y, 216, 312, 16, "#16242e", open ? "#7fc98e" : PALETTE.brassDark, 3);
  fillRR(ctx, x + 18, y + 18, 180, 52, 8, open ? "#1d4a2e" : "#0a2e3a", "#2c5a68", 2);
  const shown = open ? "OPEN" : (state.keypadEntry.padEnd(4, "·").split("").join(" "));
  text(ctx, shown, x + 108, y + 45, 34, open ? "#7fc98e" : "#7fd8e8", "center", "bold", "ui-monospace, monospace");
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "↵"];
  keys.forEach((key, i) => {
    const kx = x + 18 + (i % 3) * 62, ky = y + 86 + Math.floor(i / 3) * 56;
    drawButton(ctx, buttons, `key:${key}`, kx, ky, 54, 48, key,
      { hoverId, size: 22, fill: key === "↵" ? "#2e6e46" : key === "C" ? "#6e2e2e" : "#22343e" });
  });
  text(ctx, "Keyboard digits work too.", 720, 552, 14, "rgba(232,220,192,0.6)");
}

function drawClockPanel(ctx, state, t, buttons, hoverId) {
  const open = state.flags.clockOpen;
  panelFrame(ctx, buttons, "THE KEEPER'S CLOCK",
    open ? "The belly compartment hangs open, empty." : "Its hands move when you turn the setting crown.", hoverId);
  const cx = 520, cy = 356;
  circle(ctx, cx, cy, 118, "#e8dcc0", PALETTE.brassDark, 7);
  circle(ctx, cx, cy, 104, null, "rgba(122,106,74,0.6)", 2);
  const numerals = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  numerals.forEach((n, i) => {
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    text(ctx, n, cx + Math.cos(a) * 86, cy + Math.sin(a) * 86, 17, "#4a3520", "center", "bold");
  });
  const hourA = ((state.clock.hour % 12) + state.clock.minute / 60) * (Math.PI / 6) - Math.PI / 2;
  const minA = state.clock.minute * (Math.PI / 30) - Math.PI / 2;
  line(ctx, cx, cy, cx + Math.cos(hourA) * 58, cy + Math.sin(hourA) * 58, "#241812", 9);
  line(ctx, cx, cy, cx + Math.cos(minA) * 88, cy + Math.sin(minA) * 88, "#241812", 6);
  circle(ctx, cx, cy, 9, PALETTE.brassDark);
  text(ctx, `${String(state.clock.hour).padStart(2, "0")}:${String(state.clock.minute).padStart(2, "0")}`,
    cx, cy + 148, 30, "#ffd98a", "center", "bold", "ui-monospace, monospace");
  const bx = 712;
  text(ctx, "HOUR", bx + 74, 258, 16, "rgba(232,220,192,0.85)", "center", "bold");
  drawButton(ctx, buttons, "hour:-1", bx, 276, 68, 52, "−", { hoverId, size: 28 });
  drawButton(ctx, buttons, "hour:1", bx + 80, 276, 68, 52, "+", { hoverId, size: 28 });
  text(ctx, "MINUTE", bx + 74, 356, 16, "rgba(232,220,192,0.85)", "center", "bold");
  drawButton(ctx, buttons, "minute:-1", bx, 374, 68, 52, "−", { hoverId, size: 28 });
  drawButton(ctx, buttons, "minute:1", bx + 80, 374, 68, 52, "+", { hoverId, size: 28 });
  drawButton(ctx, buttons, "minute:10", bx, 438, 68, 44, "+10", { hoverId, size: 17 });
  drawButton(ctx, buttons, "minute:-10", bx + 80, 438, 68, 44, "−10", { hoverId, size: 17 });
  text(ctx, "Arrow keys turn the crown too.", bx + 74, 510, 14, "rgba(232,220,192,0.65)");
  if (open) text(ctx, "The iron door key was inside.", cx, 540, 17, "#7fc98e");
}

function drawDialsPanel(ctx, state, t, buttons, hoverId) {
  const open = state.flags.dialsOpen;
  const ready = state.flags.keypadOpen && state.flags.padlockOpen;
  panelFrame(ctx, buttons, "LOCK THREE — THE TIDE DIALS",
    open ? "The chain falls slack. The door is yours."
      : ready ? "Click a dial to turn it. The mural's frieze remembers the order."
        : "The chain is bar-taut. Two locks still hold it.", hoverId);
  state.dials.forEach((symbol, i) => {
    const cx = 472 + i * 168, cy = 356;
    circle(ctx, cx, cy, 72, open ? "#1d4a2e" : "#16242e", open ? "#7fc98e" : PALETTE.brass, 5);
    circle(ctx, cx, cy, 58, null, "rgba(217,164,65,0.4)", 2);
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 - Math.PI / 2;
      circle(ctx, cx + Math.cos(a) * 64, cy + Math.sin(a) * 64, 3.4, "rgba(232,220,192,0.6)");
    }
    drawSymbol(ctx, symbol, cx, cy, 78, open ? "#c9f2d2" : "#ffd98a");
    text(ctx, symbol.toUpperCase(), cx, cy + 98, 17, PALETTE.parchment, "center", "bold");
    buttons.push({ id: `dial:${i}`, x: cx - 74, y: cy - 74, w: 148, h: 148 });
    drawButton(ctx, buttons, `dial:${i}`, cx - 52, cy + 116, 104, 42, "⟳ turn", { hoverId, size: 16 });
  });
  if (!ready && !open) {
    const missing = [];
    if (!state.flags.keypadOpen) missing.push("keypad");
    if (!state.flags.padlockOpen) missing.push("padlock");
    text(ctx, `Still locked: ${missing.join(" and ")}.`, 640, 240, 19, "#ffb0a0", "center", "bold");
  }
}

function drawItemPanel(ctx, state, t, buttons, hoverId) {
  const item = state.panelItem;
  const info = ITEM_INFO[item] || { name: "Object", blurb: "" };
  panelFrame(ctx, buttons, info.name.toUpperCase(), "In your hands.", hoverId);
  circle(ctx, 640, 340, 92, "rgba(23,56,74,0.85)", PALETTE.brassDark, 3);
  drawItemIcon(ctx, item, 640, 340, 118);
  wrapText(ctx, info.blurb, 440, 474, 400, 26, 18, PALETTE.parchment, "center");
  if (item === "note") {
    drawButton(ctx, buttons, "read-note", 540, 506, 200, 46, "Read the note", { hoverId });
  }
}
