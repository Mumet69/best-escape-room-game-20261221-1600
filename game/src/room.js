// room.js — paints the sunken observatory: one room, one frame.
// Window, shelf, mural, keeper's clock, desk, vent, and the triple-locked door.

import { PALETTE, rr, fillRR, line, circle, text, seeded, drawSymbol, drawLockIcon } from "./art.js";

export const HOTSPOTS = [
  { id: "window", label: "Window — the tide is rising", x: 52, y: 118, w: 168, h: 268 },
  { id: "plant", label: "Plant pot", x: 78, y: 420, w: 132, h: 150 },
  { id: "shelf", label: "Bookshelf", x: 238, y: 158, w: 162, h: 368 },
  { id: "painting", label: "Mural of the drowned stars", x: 428, y: 128, w: 282, h: 208 },
  { id: "lantern", label: "Lantern", x: 492, y: 352, w: 84, h: 104 },
  { id: "drawer", label: "Desk drawer", x: 418, y: 470, w: 210, h: 62 },
  { id: "globe", label: "Celestial globe", x: 618, y: 368, w: 82, h: 92 },
  { id: "clock", label: "Keeper's clock", x: 728, y: 132, w: 104, h: 398 },
  { id: "vent", label: "Vent", x: 848, y: 436, w: 96, h: 82 },
  { id: "keypad", label: "Door keypad — lock one", x: 902, y: 292, w: 58, h: 96 },
  { id: "padlock", label: "Padlock — lock two", x: 1006, y: 330, w: 74, h: 84 },
  { id: "dials", label: "Tide dials — lock three", x: 966, y: 206, w: 156, h: 66 },
  { id: "door", label: "The iron door", x: 962, y: 128, w: 164, h: 404 },
];

const BOOK_COLORS = ["#5d4a7a", "#2c5f6e", "#7a3b3b", "#3f6e4c", "#8a6420", "#44557a", "#6e4c2c"];
const BRIGHT_SPINES = [
  { color: PALETTE.gold, numeral: "IX" },
  { color: PALETTE.teal, numeral: "I" },
  { color: PALETTE.violet, numeral: "VII" },
  { color: PALETTE.crimson, numeral: "IV" },
];

export function drawRoom(ctx, state, t, focusId) {
  drawShell(ctx, t);
  drawWindow(ctx, t);
  drawShelf(ctx);
  drawPainting(ctx, state, t);
  drawClock(ctx, state, t);
  drawVent(ctx, state);
  drawDoor(ctx, state, t);
  drawDesk(ctx, state, t);
  drawPlant(ctx, state, t);
  drawFloorDressing(ctx, state, t);
  drawHotspotHighlights(ctx, state, focusId);
  if (state.flags.lanternLit) drawLanternGlow(ctx, t);
  drawDust(ctx, t);
  drawVignette(ctx);
}

function drawShell(ctx, t) {
  // Back wall with drowned damask pattern.
  const wall = ctx.createLinearGradient(0, 84, 0, 540);
  wall.addColorStop(0, "#1d4258");
  wall.addColorStop(0.7, PALETTE.wall);
  wall.addColorStop(1, "#102e40");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 84, 1280, 456);
  const rand = seeded(47);
  ctx.fillStyle = "rgba(232,220,192,0.055)";
  for (let y = 110; y < 500; y += 44) {
    for (let x = 24 + ((y / 44) % 2) * 22; x < 1280; x += 44) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-4, -4, 8, 8);
      ctx.restore();
    }
  }
  // Tide stain creeping up the walls.
  const stain = ctx.createLinearGradient(0, 430, 0, 540);
  stain.addColorStop(0, "rgba(29,95,110,0)");
  stain.addColorStop(1, "rgba(29,95,110,0.55)");
  ctx.fillStyle = stain;
  ctx.fillRect(0, 430, 1280, 110);
  ctx.beginPath();
  for (let x = 0; x <= 1280; x += 32) {
    const y = 492 + Math.sin(x * 0.02 + 2) * 7 + rand() * 5;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = "rgba(127,201,142,0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();
  // Wainscot rail and skirting.
  ctx.fillStyle = "#0c2536";
  ctx.fillRect(0, 506, 1280, 34);
  ctx.fillStyle = "#2c5a68";
  ctx.fillRect(0, 504, 1280, 4);
  // Ceiling pipes with a slow drip.
  line(ctx, 0, 104, 1280, 96, "#274b5c", 14);
  line(ctx, 0, 104, 1280, 96, "#3a6a7d", 5);
  for (const x of [180, 520, 860, 1180]) {
    fillRR(ctx, x, 88, 16, 30, 4, "#1d4258", "#3a6a7d", 2);
  }
  const dripY = 112 + ((t * 90) % 300);
  if (dripY < 500) {
    circle(ctx, 868, dripY, 3, "rgba(160,220,235,0.8)");
    line(ctx, 868, dripY - 14, 868, dripY - 3, "rgba(160,220,235,0.35)", 2);
  }
  // Floor: wet planks in perspective.
  const floor = ctx.createLinearGradient(0, 540, 0, 640);
  floor.addColorStop(0, "#2a1f18");
  floor.addColorStop(1, "#17100c");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 540, 1280, 100);
  for (let i = 0; i <= 16; i++) {
    const xTop = i * 80;
    line(ctx, xTop, 540, xTop + (xTop - 640) * 0.22, 640, "rgba(0,0,0,0.55)", 2);
  }
  for (const y of [562, 590, 618]) line(ctx, 0, y, 1280, y, "rgba(0,0,0,0.4)", 2);
  // Puddle sheen.
  ctx.save();
  ctx.globalAlpha = 0.16 + Math.sin(t * 1.4) * 0.03;
  ctx.fillStyle = "#7fc4d8";
  ctx.beginPath();
  ctx.ellipse(330, 606, 190, 16, 0, 0, Math.PI * 2);
  ctx.ellipse(920, 618, 230, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWindow(ctx, t) {
  const x = 62, y = 126, w = 148, h = 252;
  // Arched frame.
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 62);
  ctx.quadraticCurveTo(x + w / 2, y - 34, x + w, y + 62);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#0a2e44");
  sky.addColorStop(0.55, "#14506b");
  sky.addColorStop(1, "#1d7a8c");
  ctx.fillStyle = sky;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Moon and its drowned reflection.
  circle(ctx, x + 104, y + 52, 21, "#f2e7c8");
  circle(ctx, x + 96, y + 46, 18, "#0e3a52");
  const rand = seeded(9);
  ctx.fillStyle = "rgba(242,231,200,0.85)";
  for (let i = 0; i < 26; i++) ctx.fillRect(x + rand() * w, y + rand() * 110, 2, 2);
  // Sea swallowing the horizon, waves animated.
  ctx.fillStyle = "rgba(13,74,96,0.9)";
  ctx.beginPath();
  ctx.moveTo(x, y + 168);
  for (let px = 0; px <= w; px += 8) {
    ctx.lineTo(x + px, y + 168 + Math.sin(px * 0.09 + t * 2.2) * 5);
  }
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(190,235,245,0.55)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const py = y + 186 + row * 20 + Math.sin(px * 0.11 + t * 2.6 + row) * 3.4;
      if (px === 0) ctx.moveTo(x + px, py); else ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  // Rain streaks on the glass.
  ctx.strokeStyle = "rgba(200,235,248,0.5)";
  ctx.lineWidth = 1.6;
  const rain = seeded(31);
  for (let i = 0; i < 34; i++) {
    const rx = x + rain() * w;
    const ry = y + ((rain() * h + t * (140 + rain() * 120)) % h);
    line(ctx, rx, ry, rx - 3, ry + 13, "rgba(200,235,248,0.45)", 1.6);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 62);
  ctx.quadraticCurveTo(x + w / 2, y - 34, x + w, y + 62);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.strokeStyle = "#3d2c1c";
  ctx.lineWidth = 10;
  ctx.stroke();
  line(ctx, x + w / 2, y + 14, x + w / 2, y + h, "#3d2c1c", 6);
  line(ctx, x, y + 150, x + w, y + 150, "#3d2c1c", 6);
  fillRR(ctx, x - 10, y + h, w + 20, 12, 4, "#4a3520", "#2c1e12", 2);
}

function drawShelf(ctx) {
  const x = 246, y = 166, w = 146, h = 356;
  fillRR(ctx, x - 8, y - 10, w + 16, h + 16, 6, "#241812", "#120c08", 2);
  const rand = seeded(123);
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + shelf * 88;
    ctx.fillStyle = "#120e0a";
    ctx.fillRect(x, sy, w, 76);
    let bx = x + 6;
    let brightIndex = 0;
    while (bx < x + w - 16) {
      const bw = 11 + rand() * 9;
      const bh = 52 + rand() * 18;
      let color = BOOK_COLORS[Math.floor(rand() * BOOK_COLORS.length)];
      // The four bright spines stand together on the second shelf, in order.
      if (shelf === 1 && bx > x + 44 && brightIndex < 4) {
        color = BRIGHT_SPINES[brightIndex].color;
        brightIndex++;
        fillRR(ctx, bx, sy + 76 - 66, 17, 66, 2, color, "rgba(0,0,0,0.45)", 1);
        text(ctx, BRIGHT_SPINES[brightIndex - 1].numeral, bx + 8.5, sy + 76 - 48, 10, "#0a1c26", "center", "bold");
        bx += 19;
        continue;
      }
      fillRR(ctx, bx, sy + 76 - bh, bw, bh, 2, color, "rgba(0,0,0,0.4)", 1);
      line(ctx, bx + 2, sy + 76 - bh + 8, bx + bw - 2, sy + 76 - bh + 8, "rgba(232,220,192,0.5)", 1.4);
      bx += bw + 2.5;
    }
    fillRR(ctx, x - 4, sy + 76, w + 8, 9, 3, "#3d2c1c", "#1d130c", 1.5);
  }
  // A brass telescope rests across the top.
  ctx.save();
  ctx.translate(x + 66, y - 22);
  ctx.rotate(-0.32);
  fillRR(ctx, -52, -7, 104, 14, 7, "#8a6420", PALETTE.brass, 2);
  fillRR(ctx, 40, -9, 18, 18, 4, PALETTE.brassDark, PALETTE.brass, 2);
  ctx.restore();
}

function drawPainting(ctx, state, t) {
  const x = 436, y = 136, w = 266, h = 192;
  fillRR(ctx, x - 12, y - 12, w + 24, h + 24, 6, "#4a3520", PALETTE.brassDark, 3);
  fillRR(ctx, x - 5, y - 5, w + 10, h + 10, 3, "#6e5226");
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#0d2c46");
  sky.addColorStop(0.62, "#17506b");
  sky.addColorStop(1, "#0f3d52");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const rand = seeded(77);
  ctx.fillStyle = "rgba(242,231,200,0.9)";
  for (let i = 0; i < 70; i++) ctx.fillRect(x + rand() * w, y + rand() * h * 0.72, 2, 2);
  // Constellation lines: the clue hidden in plain sight.
  const stars = [
    [0.16, 0.3, PALETTE.crimson, "IV"], [0.4, 0.18, PALETTE.gold, "IX"],
    [0.63, 0.34, PALETTE.teal, "I"], [0.84, 0.2, PALETTE.violet, "VII"],
  ];
  ctx.strokeStyle = "rgba(232,220,192,0.4)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  stars.forEach(([fx, fy], i) => {
    const px = x + fx * w, py = y + fy * h;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.stroke();
  for (const [fx, fy, color, numeral] of stars) {
    const px = x + fx * w, py = y + fy * h;
    drawSymbol(ctx, "star", px, py, 22, "#f2e7c8");
    if (state.flags.lanternLit) {
      const pulse = 0.75 + Math.sin(t * 3 + fx * 9) * 0.25;
      ctx.save();
      ctx.globalAlpha = pulse;
      circle(ctx, px, py, 24, null, color, 3.5);
      text(ctx, numeral, px, py + 40, 19, color, "center", "bold");
      ctx.restore();
    }
  }
  // Painted sea and the frieze of tide symbols along the bottom.
  ctx.fillStyle = "rgba(13,74,96,0.92)";
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.74);
  for (let px = 0; px <= w; px += 10) ctx.lineTo(x + px, y + h * 0.74 + Math.sin(px * 0.05) * 4);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  const frieze = ["moon", "star", "wave"];
  frieze.forEach((symbol, i) => {
    const px = x + w * (0.32 + i * 0.18), py = y + h * 0.88;
    drawSymbol(ctx, symbol, px, py, 30, state.flags.lanternLit ? "#ffd98a" : "rgba(232,220,192,0.55)");
  });
  ctx.restore();
  text(ctx, "THE DROWNED STARS", x + w / 2, y + h + 24, 13, "rgba(232,220,192,0.75)", "center", "bold");
}

function drawClock(ctx, state, t) {
  const x = 736, y = 140, w = 88, h = 386;
  fillRR(ctx, x, y, w, h, 10, "#2c1e12", "#160f08", 2);
  fillRR(ctx, x + 7, y + 7, w - 14, h - 14, 8, "#3d2c1c", "#241812", 1.5);
  // Face.
  const cx = x + w / 2, cy = y + 66;
  circle(ctx, cx, cy, 37, "#e8dcc0", PALETTE.brassDark, 4);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const r1 = i % 3 === 0 ? 27 : 31;
    line(ctx, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1,
      cx + Math.cos(a) * 34, cy + Math.sin(a) * 34, "#4a3520", i % 3 === 0 ? 3 : 1.6);
  }
  const hourA = ((state.clock.hour % 12) + state.clock.minute / 60) * (Math.PI / 6) - Math.PI / 2;
  const minA = state.clock.minute * (Math.PI / 30) - Math.PI / 2;
  line(ctx, cx, cy, cx + Math.cos(hourA) * 19, cy + Math.sin(hourA) * 19, "#241812", 5);
  line(ctx, cx, cy, cx + Math.cos(minA) * 29, cy + Math.sin(minA) * 29, "#241812", 3.4);
  circle(ctx, cx, cy, 4.5, PALETTE.brassDark);
  text(ctx, "KEEPER", cx, cy + 20, 9, "#7a6a4a", "center", "bold");
  // Glass belly with pendulum; the compartment that holds the door key.
  fillRR(ctx, x + 14, y + 122, w - 28, 196, 8, "rgba(20,60,80,0.75)", "#241812", 2);
  const swing = Math.sin(t * 2.1) * 0.22;
  const px = cx + Math.sin(swing) * 112, py = y + 132 + Math.cos(swing) * 112;
  line(ctx, cx, y + 132, px, py, PALETTE.brass, 3);
  circle(ctx, px, py, 15, PALETTE.brass, PALETTE.brassDark, 2);
  if (state.flags.clockOpen) {
    fillRR(ctx, x + 16, y + 330, w - 32, 40, 5, "#120c08", PALETTE.brass, 2);
    text(ctx, "OPEN", cx, y + 350, 12, "#7fc98e", "center", "bold");
  } else {
    fillRR(ctx, x + 16, y + 330, w - 32, 40, 5, "#241812", "#4a3520", 2);
    circle(ctx, cx, y + 350, 5, PALETTE.brassDark);
  }
}

function drawVent(ctx, state) {
  const x = 854, y = 442, w = 84, h = 70;
  fillRR(ctx, x, y, w, h, 6, "#1d2c34", "#3a5a68", 2.5);
  if (state.flags.ventOpen) {
    ctx.fillStyle = "#050d12";
    ctx.fillRect(x + 7, y + 7, w - 14, h - 14);
    text(ctx, "empty dark", x + w / 2, y + h / 2, 12, "rgba(160,220,235,0.5)");
    // The grille leans against the wall.
    ctx.save();
    ctx.translate(x + w + 14, y + h - 8);
    ctx.rotate(0.5);
    fillRR(ctx, -8, -52, 16, 58, 4, "#2c424e", "#4a6a78", 2);
    ctx.restore();
  } else {
    for (let i = 0; i < 5; i++) {
      fillRR(ctx, x + 9, y + 10 + i * 12, w - 18, 6, 3, "#0a161e", "#33505e", 1);
    }
    for (const [sx, sy] of [[x + 8, y + 8], [x + w - 8, y + 8], [x + 8, y + h - 8], [x + w - 8, y + h - 8]]) {
      circle(ctx, sx, sy, 3.6, "#9fb6be", "#4a5a62", 1);
      line(ctx, sx - 2.6, sy, sx + 2.6, sy, "#33424a", 1.6);
    }
  }
}

function drawDoor(ctx, state, t) {
  const x = 970, y = 136, w = 148, h = 392;
  const f = state.flags;
  // Stone arch.
  fillRR(ctx, x - 16, y - 18, w + 32, h + 18, 14, "#22343e", "#101e28", 3);
  for (let i = 0; i < 7; i++) {
    line(ctx, x - 16, y + 40 + i * 54, x + w + 16, y + 40 + i * 54, "rgba(0,0,0,0.35)", 2);
  }
  // Light beyond, once every lock is open.
  if (f.keypadOpen && f.padlockOpen && f.dialsOpen) {
    const glow = ctx.createLinearGradient(x, y, x + w, y);
    glow.addColorStop(0, "#ffe9b0");
    glow.addColorStop(1, "#ffb84d");
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);
    drawSymbol(ctx, "sun", x + w / 2, y + 120, 74, "#fff6da");
    text(ctx, "DAYLIGHT", x + w / 2, y + 196, 20, "#7a4a12", "center", "bold");
    text(ctx, "click the door", x + w / 2, y + 226, 15, "#7a4a12");
    return;
  }
  // Iron-bound oak.
  const wood = ctx.createLinearGradient(x, y, x + w, y);
  wood.addColorStop(0, "#3a2818");
  wood.addColorStop(0.5, "#4d3620");
  wood.addColorStop(1, "#33220f");
  ctx.fillStyle = wood;
  ctx.fillRect(x, y, w, h);
  for (let i = 1; i < 4; i++) line(ctx, x + (w / 4) * i, y, x + (w / 4) * i, y + h, "rgba(0,0,0,0.5)", 3);
  for (const by of [y + 34, y + 176, y + 318]) {
    ctx.fillStyle = "#1c262e";
    ctx.fillRect(x, by, w, 17);
    for (let i = 0; i < 6; i++) circle(ctx, x + 14 + i * 24, by + 8.5, 3.4, "#5a6e7a");
  }
  // Porthole with green sea pressing in.
  const pcx = x + w / 2, pcy = y + 92;
  circle(ctx, pcx, pcy, 34, "#0f4a5e", PALETTE.brassDark, 6);
  ctx.save();
  ctx.beginPath();
  ctx.arc(pcx, pcy, 30, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = "rgba(190,235,245,0.6)";
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    for (let px = -30; px <= 30; px += 6) {
      const py = pcy - 8 + row * 14 + Math.sin(px * 0.16 + t * 2.4 + row) * 3;
      if (px === -30) ctx.moveTo(pcx + px, py); else ctx.lineTo(pcx + px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
  // Lock three: the tide dials on their chain.
  const dialY = y + 104;
  if (!f.dialsOpen) {
    ctx.strokeStyle = "#39464f";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x - 4, dialY - 26);
    ctx.quadraticCurveTo(x + w / 2, dialY + 30, x + w + 4, dialY - 26);
    ctx.stroke();
    ctx.strokeStyle = "#5a6e7a";
    ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(x - 4, dialY - 26);
    ctx.quadraticCurveTo(x + w / 2, dialY + 30, x + w + 4, dialY - 26);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  state.dials.forEach((symbol, i) => {
    const dx = x + 30 + i * 44, dy = dialY + 8;
    circle(ctx, dx, dy, 21, f.dialsOpen ? "#2e6e46" : "#22343e", f.dialsOpen ? "#7fc98e" : PALETTE.brass, 3);
    drawSymbol(ctx, symbol, dx, dy, 30, f.dialsOpen ? "#c9f2d2" : "#ffd98a");
  });
  text(ctx, f.dialsOpen ? "TIDE DIALS OPEN" : "TIDE DIALS", x + w / 2, dialY + 44, 11,
    f.dialsOpen ? "#7fc98e" : "rgba(232,220,192,0.8)", "center", "bold");
  // Lock two: padlock on a hasp.
  const lx = x + w / 2, ly = y + 238;
  fillRR(ctx, lx - 26, ly - 34, 52, 20, 5, "#1c262e", "#39464f", 2);
  drawLockIcon(ctx, lx, ly, 58, f.padlockOpen);
  text(ctx, f.padlockOpen ? "PADLOCK OPEN" : "PADLOCK", lx, ly + 48, 11,
    f.padlockOpen ? "#7fc98e" : "rgba(232,220,192,0.8)", "center", "bold");
  // Handle.
  circle(ctx, x + w - 22, y + 238, 13, null, PALETTE.brass, 4.5);
  // Lock one: keypad on the wall beside the door.
  const kx = 906, ky = 300;
  fillRR(ctx, kx, ky, 50, 84, 7, "#16242e", f.keypadOpen ? "#7fc98e" : PALETTE.brassDark, 2.5);
  fillRR(ctx, kx + 7, ky + 8, 36, 17, 3, f.keypadOpen ? "#1d4a2e" : "#0a2e3a");
  text(ctx, f.keypadOpen ? "OPEN" : "····", kx + 25, ky + 17, 11, f.keypadOpen ? "#7fc98e" : "#7fd8e8", "center", "bold");
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      circle(ctx, kx + 13 + c * 12, ky + 38 + r * 13, 4.4, "#2c424e", "#4a6a78", 1);
    }
  }
  text(ctx, "KEYPAD", kx + 25, ky + 98, 10, f.keypadOpen ? "#7fc98e" : "rgba(232,220,192,0.8)", "center", "bold");
}

function drawDesk(ctx, state, t) {
  const x = 404, y = 452, w = 300;
  // Legs and top.
  fillRR(ctx, x + 14, y + 58, 16, 66, 4, "#241812");
  fillRR(ctx, x + w - 30, y + 58, 16, 66, 4, "#241812");
  const top = ctx.createLinearGradient(0, y, 0, y + 26);
  top.addColorStop(0, "#5d4026");
  top.addColorStop(1, "#3d2a16");
  fillRR(ctx, x, y, w, 26, 6, top, "#241812", 2);
  // Desk body behind the drawer, with a cupboard door on the right.
  fillRR(ctx, x + 10, y + 24, w - 20, 58, 5, "#2c1e12", "#160f08", 2);
  fillRR(ctx, x + 232, y + 32, 52, 42, 4, "#3d2a16", "#6e5226", 1.6);
  circle(ctx, x + 242, y + 53, 4, PALETTE.brassDark);
  // Drawer front.
  const dx = x + 22, dy = y + 30, dw = 196, dh = 44;
  if (state.flags.drawerOpen) {
    fillRR(ctx, dx, dy, dw, dh, 5, "#120c08", PALETTE.brass, 2);
    fillRR(ctx, dx + 8, dy + dh - 12, dw - 16, 20, 4, "#4d3620", "#241812", 2);
    text(ctx, "drawer open — empty now", dx + dw / 2, dy + 17, 12, "rgba(232,220,192,0.65)");
  } else {
    fillRR(ctx, dx, dy, dw, dh, 5, "#4d3620", "#241812", 2);
    fillRR(ctx, dx + 10, dy + 8, dw - 20, dh - 16, 4, null, "#6e5226", 2);
    circle(ctx, dx + dw / 2, dy + dh / 2, 8, null, PALETTE.brass, 3.5);
    circle(ctx, dx + dw / 2, dy + dh / 2 - 13, 4, "#120c08", PALETTE.brassDark, 1.5);
  }
  // Papers, an inkwell, a pocket watch sketch.
  ctx.save();
  ctx.translate(x + 62, y - 6);
  ctx.rotate(-0.07);
  fillRR(ctx, -42, -12, 84, 24, 3, "#e8dcc0", "#b3a37e", 1.5);
  for (let i = 0; i < 3; i++) line(ctx, -34, -5 + i * 7, 26 - i * 9, -5 + i * 7, "#7a6a4a", 1.8);
  ctx.restore();
  circle(ctx, x + 128, y - 8, 10, "#16242e", PALETTE.brassDark, 2);
  // Celestial globe.
  const gx = x + 256, gy = y - 52;
  circle(ctx, gx, gy, 34, "#14506b", PALETTE.brassDark, 3);
  ctx.save();
  ctx.beginPath();
  ctx.arc(gx, gy, 32, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = "rgba(232,220,192,0.55)";
  ctx.lineWidth = 1.6;
  for (const off of [-20, 0, 20]) {
    ctx.beginPath();
    ctx.ellipse(gx, gy, Math.max(4, 32 - Math.abs(off)), 32, 0, 0, Math.PI * 2);
    ctx.stroke();
    line(ctx, gx - 32, gy + off, gx + 32, gy + off, "rgba(232,220,192,0.4)", 1.4);
  }
  const rand = seeded(5);
  ctx.fillStyle = "#f2e7c8";
  for (let i = 0; i < 16; i++) ctx.fillRect(gx - 28 + rand() * 56, gy - 28 + rand() * 56, 2.2, 2.2);
  ctx.restore();
  line(ctx, gx, gy + 34, gx, y - 4, PALETTE.brassDark, 5);
  fillRR(ctx, gx - 24, y - 8, 48, 8, 4, "#3d2c1c");
  // Lantern.
  drawLantern(ctx, state, t, x + 132, y - 4);
}

export function drawLantern(ctx, state, t, baseX, baseY) {
  const flicker = state.flags.lanternLit ? Math.sin(t * 11) * 1.6 + Math.sin(t * 23) * 0.9 : 0;
  fillRR(ctx, baseX - 24, baseY - 8, 48, 10, 4, "#241812", PALETTE.brassDark, 2);
  fillRR(ctx, baseX - 19, baseY - 74, 38, 68, 9, state.flags.lanternLit ? "rgba(255,184,77,0.28)" : "rgba(90,140,160,0.18)",
    PALETTE.brassDark, 2.5);
  line(ctx, baseX - 19, baseY - 74, baseX + 19, baseY - 74, PALETTE.brassDark, 4);
  ctx.beginPath();
  ctx.arc(baseX, baseY - 78, 13, Math.PI, 0);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3.4;
  ctx.stroke();
  if (state.flags.lanternLit) {
    const flame = ctx.createRadialGradient(baseX, baseY - 38, 2, baseX, baseY - 38, 30);
    flame.addColorStop(0, "#fff6da");
    flame.addColorStop(0.45, PALETTE.amber);
    flame.addColorStop(1, "rgba(255,120,40,0)");
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.ellipse(baseX + flicker * 0.4, baseY - 40, 13, 24 + flicker, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    line(ctx, baseX, baseY - 16, baseX, baseY - 34, "#0a1c26", 4);
    text(ctx, "unlit", baseX, baseY - 88, 12, "rgba(232,220,192,0.65)");
  }
}

function drawLanternGlow(ctx, t) {
  const gx = 536, gy = 410;
  const glow = ctx.createRadialGradient(gx, gy, 20, gx, gy, 430);
  glow.addColorStop(0, `rgba(255,184,77,${0.3 + Math.sin(t * 9) * 0.025})`);
  glow.addColorStop(0.55, "rgba(255,150,60,0.11)");
  glow.addColorStop(1, "rgba(255,150,60,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 84, 1280, 556);
}

function drawPlant(ctx, state, t) {
  const x = 144, baseY = 566;
  // Terracotta pot, cracked.
  ctx.beginPath();
  ctx.moveTo(x - 44, baseY - 62);
  ctx.lineTo(x + 44, baseY - 62);
  ctx.lineTo(x + 32, baseY);
  ctx.lineTo(x - 32, baseY);
  ctx.closePath();
  ctx.fillStyle = "#8a4b2a";
  ctx.fill();
  ctx.strokeStyle = "#5d2f16";
  ctx.lineWidth = 2;
  ctx.stroke();
  fillRR(ctx, x - 50, baseY - 76, 100, 17, 5, "#a35a33", "#5d2f16", 2);
  ctx.fillStyle = "#241812";
  ctx.beginPath();
  ctx.ellipse(x, baseY - 74, 42, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Leaves swaying in the draught.
  const rand = seeded(21);
  for (let i = 0; i < 13; i++) {
    const a = -Math.PI / 2 + (rand() - 0.5) * 1.9 + Math.sin(t * 1.3 + i) * 0.03;
    const len = 62 + rand() * 74;
    const tipX = x + Math.cos(a) * len, tipY = baseY - 74 + Math.sin(a) * len;
    ctx.strokeStyle = i % 3 ? "#2e6e46" : "#3f8a58";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, baseY - 74);
    ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.5, baseY - 74 + Math.sin(a) * len * 0.72, tipX, tipY);
    ctx.stroke();
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(a + 0.6);
    ctx.fillStyle = i % 3 ? "#357a4e" : "#49a065";
    ctx.beginPath();
    ctx.ellipse(10, 0, 15, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (!state.flags.screwdriverFound) {
    // A brass glint buried in the soil — hidden in plain sight.
    const glint = 0.55 + Math.sin(t * 4) * 0.45;
    ctx.save();
    ctx.globalAlpha = glint;
    drawSymbol(ctx, "star", x + 26, baseY - 82, 20, "#ffd98a");
    ctx.restore();
    ctx.save();
    ctx.translate(x + 26, baseY - 76);
    ctx.rotate(0.9);
    fillRR(ctx, -5, -4, 10, 22, 4, "#8a4b2a", "#5d2f16", 1.5);
    ctx.restore();
  }
}

function drawFloorDressing(ctx, state, t) {
  // A sodden rug with a wave border.
  ctx.save();
  ctx.translate(600, 600);
  ctx.scale(1, 0.24);
  circle(ctx, 0, 0, 250, "#5d2430", "#8a4a3a", 10);
  circle(ctx, 0, 0, 205, null, "rgba(217,164,65,0.6)", 7);
  circle(ctx, 0, 0, 150, "#4a1e2c", "rgba(232,220,192,0.35)", 5);
  ctx.restore();
  drawSymbol(ctx, "wave", 600, 600, 64, "rgba(217,164,65,0.55)");
  // Scattered star charts.
  for (const [x, y, rot] of [[300, 584, 0.2], [760, 606, -0.14], [880, 578, 0.3]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    fillRR(ctx, -34, -20, 68, 40, 3, "rgba(232,220,192,0.88)", "#b3a37e", 1.5);
    circle(ctx, -10, -4, 9, null, "#7a6a4a", 1.6);
    drawSymbol(ctx, "star", 14, 4, 16, "#8a6420");
    ctx.restore();
  }
  // Waterline creeping in under the door.
  ctx.save();
  ctx.globalAlpha = 0.5 + Math.sin(t * 2) * 0.14;
  ctx.fillStyle = "#1d7a8c";
  ctx.beginPath();
  ctx.ellipse(1044, 544, 96, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHotspotHighlights(ctx, state, focusId) {
  if (state.mode !== "play" || state.panel) return;
  for (const spot of HOTSPOTS) {
    const active = state.hoverId === spot.id;
    const focused = focusId === spot.id;
    if (!active && !focused) continue;
    ctx.save();
    ctx.strokeStyle = focused ? "#ffd98a" : "rgba(217,164,65,0.85)";
    ctx.lineWidth = focused ? 3.4 : 2.4;
    ctx.setLineDash(focused ? [] : [8, 6]);
    rr(ctx, spot.x, spot.y, spot.w, spot.h, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = "bold 15px Georgia, serif";
    const labelW = ctx.measureText(spot.label).width + 26;
    const lx = Math.min(Math.max(spot.x + spot.w / 2 - labelW / 2, 8), 1280 - labelW - 8);
    const ly = Math.max(spot.y - 40, 92);
    fillRR(ctx, lx, ly, labelW, 30, 15, "rgba(6,24,34,0.92)", PALETTE.brass, 1.6);
    text(ctx, spot.label, lx + labelW / 2, ly + 16, 15, PALETTE.parchment, "center", "bold");
    ctx.restore();
  }
}

function drawDust(ctx, t) {
  const rand = seeded(99);
  ctx.fillStyle = "rgba(242,231,200,0.35)";
  for (let i = 0; i < 42; i++) {
    const x = (rand() * 1280 + t * (4 + rand() * 9)) % 1280;
    const y = 110 + rand() * 480 + Math.sin(t * 0.7 + i * 1.7) * 9;
    ctx.fillRect(x, y, 2, 2);
  }
}

function drawVignette(ctx) {
  const v = ctx.createRadialGradient(640, 360, 330, 640, 360, 820);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(2,10,16,0.52)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 84, 1280, 556);
}
