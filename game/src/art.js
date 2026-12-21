// art.js — small painting helpers and the hand-drawn icon set.
// Everything is vector paint on canvas: no image files anywhere.

export const PALETTE = {
  ink: "#0a1c26",
  wall: "#17384a",
  wallDark: "#0e2838",
  teal: "#2c7a7b",
  brass: "#d9a441",
  brassDark: "#9a6d24",
  amber: "#ffb84d",
  parchment: "#e8dcc0",
  crimson: "#b13a48",
  violet: "#7b5ea7",
  gold: "#e3b341",
  sea: "#1d5f6e",
};

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, fill, stroke = null, lineWidth = 1) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.stroke();
}

export function circle(ctx, x, y, r, fill, stroke = null, width = 2) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}

export function text(ctx, str, x, y, size, color, align = "center", weight = "", family = "Georgia, serif") {
  ctx.font = `${weight} ${size}px ${family}`.trim();
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function wrapText(ctx, str, x, y, maxWidth, lineHeight, size, color, align = "left") {
  ctx.font = `${size}px Georgia, serif`;
  const words = str.split(/\s+/);
  let row = "";
  let cy = y;
  for (const word of words) {
    const trial = row ? `${row} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && row) {
      text(ctx, row, x, cy, size, color, align);
      row = word;
      cy += lineHeight;
    } else row = trial;
  }
  if (row) text(ctx, row, x, cy, size, color, align);
  return cy;
}

// Deterministic pseudo-random so the room is identical on every load.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function drawSymbol(ctx, symbol, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, size * 0.09);
  ctx.lineCap = "round";
  if (symbol === "moon") {
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.42, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(size * 0.22, 0, size * 0.34, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath();
    ctx.fill();
  } else if (symbol === "star") {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? size * 0.2 : size * 0.46;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (symbol === "wave") {
    for (const dy of [-0.18, 0.14]) {
      ctx.beginPath();
      for (let px = -size * 0.46; px <= size * 0.46; px += 3) {
        const py = dy * size + Math.sin((px / size) * Math.PI * 2.2) * size * 0.11;
        if (px === -size * 0.46) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (symbol === "eye") {
    ctx.beginPath();
    ctx.moveTo(-size * 0.46, 0);
    ctx.quadraticCurveTo(0, -size * 0.52, size * 0.46, 0);
    ctx.quadraticCurveTo(0, size * 0.52, -size * 0.46, 0);
    ctx.stroke();
    circle(ctx, 0, 0, size * 0.16, color);
  } else if (symbol === "sun") {
    circle(ctx, 0, 0, size * 0.24, null, color, Math.max(2, size * 0.09));
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      line(ctx, Math.cos(a) * size * 0.32, Math.sin(a) * size * 0.32,
        Math.cos(a) * size * 0.48, Math.sin(a) * size * 0.48, color, Math.max(2, size * 0.08));
    }
  } else if (symbol === "key") {
    circle(ctx, -size * 0.2, 0, size * 0.2, null, color, Math.max(2, size * 0.1));
    line(ctx, 0, 0, size * 0.46, 0, color, Math.max(2, size * 0.1));
    line(ctx, size * 0.3, 0, size * 0.3, size * 0.22, color, Math.max(2, size * 0.09));
    line(ctx, size * 0.46, 0, size * 0.46, size * 0.28, color, Math.max(2, size * 0.09));
  }
  ctx.restore();
}

export function drawItemIcon(ctx, item, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size;
  if (item === "screwdriver") {
    ctx.rotate(-0.7);
    fillRR(ctx, -s * 0.11, -s * 0.05, s * 0.22, s * 0.42, s * 0.09, "#8a4b2a", "#5d2f16", 2);
    fillRR(ctx, -s * 0.045, -s * 0.46, s * 0.09, s * 0.42, 3, "#c9d4d8", "#7d8b91", 1.5);
    line(ctx, -s * 0.045, -s * 0.46, s * 0.045, -s * 0.46, "#5d6a70", 3);
  } else if (item === "drawerKey" || item === "doorKey") {
    const metal = item === "drawerKey" ? "#7fae8e" : "#b9c4c9";
    const dark = item === "drawerKey" ? "#4c7a5c" : "#6d7a80";
    circle(ctx, -s * 0.24, -s * 0.1, s * 0.17, null, metal, s * 0.09);
    line(ctx, -s * 0.1, 0, s * 0.4, s * 0.3, metal, s * 0.09);
    line(ctx, s * 0.24, s * 0.2, s * 0.34, s * 0.08, dark, s * 0.08);
    line(ctx, s * 0.4, s * 0.3, s * 0.5, s * 0.16, dark, s * 0.08);
  } else if (item === "matches") {
    fillRR(ctx, -s * 0.34, -s * 0.22, s * 0.68, s * 0.44, 5, "#a33b3b", "#6e2424", 2);
    fillRR(ctx, -s * 0.34, -s * 0.22, s * 0.68, s * 0.13, 5, "#e8dcc0");
    for (let i = -1; i <= 1; i++) {
      line(ctx, i * s * 0.16, s * 0.02, i * s * 0.16, s * 0.3, "#e3c98f", 3);
      circle(ctx, i * s * 0.16, -s * 0.01, 3.4, "#5d2f16");
    }
  } else if (item === "note") {
    ctx.rotate(-0.08);
    fillRR(ctx, -s * 0.3, -s * 0.4, s * 0.6, s * 0.8, 3, "#e8dcc0", "#b3a37e", 2);
    for (let i = 0; i < 4; i++) {
      line(ctx, -s * 0.2, -s * 0.22 + i * s * 0.16, s * 0.2 - (i % 2) * s * 0.1,
        -s * 0.22 + i * s * 0.16, "#7a6a4a", 2);
    }
    text(ctx, "11:47", 0, s * 0.3, s * 0.2, "#8a2f3a", "center", "bold");
  }
  ctx.restore();
}

export function drawLockIcon(ctx, x, y, size, open, color = PALETTE.brass) {
  ctx.save();
  ctx.translate(x, y);
  const s = size;
  ctx.strokeStyle = open ? "#7fc98e" : color;
  ctx.lineWidth = s * 0.11;
  ctx.beginPath();
  if (open) ctx.arc(-s * 0.16, -s * 0.12, s * 0.24, Math.PI * 0.95, Math.PI * 2.05);
  else ctx.arc(0, -s * 0.1, s * 0.24, Math.PI, 0);
  ctx.stroke();
  fillRR(ctx, -s * 0.34, -s * 0.12, s * 0.68, s * 0.52, s * 0.1,
    open ? "#2e6e46" : "#8a6420", open ? "#7fc98e" : color, 2);
  circle(ctx, 0, s * 0.08, s * 0.09, "#0a1c26");
  line(ctx, 0, s * 0.1, 0, s * 0.26, "#0a1c26", s * 0.07);
  ctx.restore();
}
