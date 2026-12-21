// hud.js — timer, score, locks, objective, inventory, and the menu screens.

import { PALETTE, fillRR, line, circle, text, wrapText, drawItemIcon, drawLockIcon, drawSymbol } from "./art.js";
import { drawButton } from "./panels.js";
import { ITEM_INFO, objective, locksOpen, formatClock, finalScore } from "./state.js";

export function drawHud(ctx, state, t, buttons, hoverId) {
  // Top bar.
  ctx.fillStyle = "#081e2c";
  ctx.fillRect(0, 0, 1280, 54);
  line(ctx, 0, 54, 1280, 54, PALETTE.brassDark, 2);
  drawSymbol(ctx, "moon", 34, 27, 34, "#ffd98a");
  text(ctx, "THE DROWNED HOUR", 58, 28, 21, PALETTE.parchment, "left", "bold");
  // Timer — the tide does not wait.
  const urgent = state.mode === "play" && state.timeLeft < 60;
  const pulse = urgent ? 0.65 + Math.sin(t * 6) * 0.35 : 1;
  ctx.save();
  ctx.globalAlpha = pulse;
  text(ctx, formatClock(state.timeLeft), 640, 28, 32, urgent ? "#ff8a7a" : "#ffd98a",
    "center", "bold", "ui-monospace, monospace");
  ctx.restore();
  text(ctx, "until the tide takes the room", 640, 48, 11, "rgba(232,220,192,0.6)");
  // Score and the three locks.
  text(ctx, `SCORE ${finalScore(state)}`, 806, 28, 18, PALETTE.parchment, "center", "bold");
  const f = state.flags;
  const locks = [
    [f.keypadOpen, "keypad"], [f.padlockOpen, "padlock"], [f.dialsOpen, "dials"],
  ];
  locks.forEach(([open, name], i) => {
    drawLockIcon(ctx, 896 + i * 44, 24, 30, open);
    text(ctx, name, 896 + i * 44, 46, 10, open ? "#7fc98e" : "rgba(232,220,192,0.65)");
  });
  const hintReady = state.sinceProgress >= 45;
  drawButton(ctx, buttons, "hint", 1032, 9, 104, 37,
    hintReady ? "💡 Hint" : `Hint ${Math.ceil(45 - state.sinceProgress)}s`,
    { hoverId, size: 15, fill: hintReady ? "#6e5226" : "#122a3a" });
  drawButton(ctx, buttons, "pause", 1144, 9, 56, 37, "❚❚", { hoverId, size: 15 });
  drawButton(ctx, buttons, "sound", 1206, 9, 56, 37, state.soundOn ? "♪ on" : "♪ off",
    { hoverId, size: 14 });
  // Objective ribbon.
  ctx.fillStyle = "rgba(8,30,44,0.88)";
  ctx.fillRect(0, 55, 1280, 29);
  text(ctx, `›  ${objective(state)}`, 640, 70, 16, "#cfe3d8", "center", "bold");
  drawInventory(ctx, state, buttons, hoverId);
}

function drawInventory(ctx, state, buttons, hoverId) {
  ctx.fillStyle = "#081e2c";
  ctx.fillRect(0, 640, 1280, 80);
  line(ctx, 0, 640, 1280, 640, PALETTE.brassDark, 2);
  text(ctx, "INVENTORY", 26, 680, 15, "rgba(232,220,192,0.75)", "left", "bold");
  text(ctx, state.selected
    ? `${ITEM_INFO[state.selected].name} in hand`
    : "click to hold · again to inspect",
  26, 704, 12.5, "rgba(255,217,138,0.85)", "left");
  const slotW = 118, startX = 268;
  for (let i = 0; i < 6; i++) {
    const x = startX + i * (slotW + 10), y = 650;
    const item = state.inventory[i];
    const selected = item && state.selected === item;
    fillRR(ctx, x, y, slotW, 60, 10,
      selected ? "#3d3418" : item ? "#17384a" : "rgba(23,56,74,0.4)",
      selected ? "#ffd98a" : hoverId === `inv:${item}` && item ? PALETTE.brass : "rgba(154,109,36,0.55)",
      selected ? 3 : 1.8);
    if (item) {
      drawItemIcon(ctx, item, x + 28, y + 30, 42);
      wrapText(ctx, ITEM_INFO[item].name, x + 52, y + 22, 62, 15, 11.5, PALETTE.parchment);
      buttons.push({ id: `inv:${item}`, x, y, w: slotW, h: 60 });
    } else {
      text(ctx, "·", x + slotW / 2, y + 30, 22, "rgba(232,220,192,0.3)");
    }
  }
  text(ctx, `${locksOpen(state)}/3 locks`, 1216, 668, 16, "#ffd98a", "center", "bold");
  text(ctx, "H hint · P pause", 1216, 694, 12, "rgba(232,220,192,0.65)");
}

export function drawToast(ctx, state) {
  if (!state.message || performance.now() > state.messageUntil) return;
  const size = state.message.length > 92 ? 14.5 : 17;
  ctx.font = `bold ${size}px Georgia, serif`;
  const w = Math.min(1080, ctx.measureText(state.message).width + 48);
  const x = 640 - w / 2, y = 594;
  fillRR(ctx, x, y, w, 38, 19, "rgba(6,24,34,0.95)", PALETTE.brass, 1.8);
  text(ctx, state.message, 640, y + 20, size, PALETTE.parchment, "center", "bold");
}

function overlay(ctx) {
  ctx.fillStyle = "rgba(2,10,16,0.72)";
  ctx.fillRect(0, 0, 1280, 720);
}

export function drawMenu(ctx, state, t, buttons, hoverId) {
  overlay(ctx);
  drawSymbol(ctx, "moon", 640, 118, 72, "#ffd98a");
  text(ctx, "THE DROWNED HOUR", 640, 196, 58, PALETTE.parchment, "center", "bold");
  text(ctx, "Escape the sunken observatory", 640, 238, 24, "#9fd4de");
  wrapText(ctx,
    "The tide sealed keeper E.V.'s observatory at 11:47 and never gave it back. " +
    "You wake on its wet floor. One room, three locks — a keypad, a padlock, and the tide dials — " +
    "and every clue hidden in plain sight: a mural, a shelf, a clock, a torn note.",
    340, 292, 600, 27, 18, "rgba(232,220,192,0.92)", "center");
  text(ctx, "How long before the tide takes the room?", 640, 404, 17, "#ffd98a", "center", "bold");
  drawButton(ctx, buttons, "start:8", 392, 428, 148, 54, "8 min · storm", { hoverId, size: 17 });
  drawButton(ctx, buttons, "start:10", 566, 428, 148, 54, "10 min · tide", { hoverId, size: 17, fill: "#2e6e46" });
  drawButton(ctx, buttons, "start:14", 740, 428, 148, 54, "14 min · calm", { hoverId, size: 17 });
  drawButton(ctx, buttons, "help", 566, 498, 148, 46, "How to play", { hoverId, size: 16 });
  text(ctx, "Mouse or touch to inspect · Tab + Enter for keyboard · H hint · P pause · M sound",
    640, 586, 15, "rgba(232,220,192,0.7)");
  text(ctx, "Hints wake only after 45 seconds without progress — the room wants you to look first.",
    640, 614, 14, "rgba(232,220,192,0.55)");
}

export function drawHelp(ctx, state, buttons, hoverId) {
  overlay(ctx);
  fillRR(ctx, 300, 96, 680, 528, 18, "#0d2736", PALETTE.brassDark, 3);
  text(ctx, "HOW TO ESCAPE", 640, 146, 32, "#ffd98a", "center", "bold");
  const rows = [
    ["Look", "Click anything that catches your eye. Hovering names it; Tab cycles hotspots, Enter uses one."],
    ["Take", "Found objects go to your inventory. Click one to hold it, then click where it belongs."],
    ["Chain", "Each lock's clue is earned from the room: light changes the mural, the shelf orders it, the note sets the clock."],
    ["Locks", "Keypad (four digits) → padlock (iron key) → tide dials (three symbols). All three, then the door."],
    ["Hint", "The hint button wakes after 45s without progress and costs 75 points. Wrong codes cost 25."],
    ["Keys", "Digits type on the keypad · arrows turn clock and dials · H hint · P pause · R restart · Esc closes."],
  ];
  rows.forEach(([head, body], i) => {
    const y = 204 + i * 62;
    text(ctx, head, 356, y, 19, "#ffd98a", "left", "bold");
    wrapText(ctx, body, 448, y - 8, 492, 23, 16, "rgba(232,220,192,0.92)");
  });
  drawButton(ctx, buttons, "back", 560, 556, 160, 48, "Back", { hoverId });
}

export function drawPause(ctx, state, buttons, hoverId) {
  overlay(ctx);
  text(ctx, "PAUSED", 640, 240, 46, PALETTE.parchment, "center", "bold");
  text(ctx, "The tide holds its breath.", 640, 286, 19, "#9fd4de");
  drawButton(ctx, buttons, "resume", 540, 330, 200, 54, "Resume", { hoverId, fill: "#2e6e46" });
  drawButton(ctx, buttons, "restart", 540, 398, 200, 50, "Restart room", { hoverId });
  drawButton(ctx, buttons, "menu", 540, 462, 200, 50, "Abandon to menu", { hoverId });
}

export function drawEnd(ctx, state, buttons, hoverId) {
  overlay(ctx);
  const won = state.mode === "win";
  drawSymbol(ctx, won ? "sun" : "wave", 640, 150, 84, won ? "#ffd98a" : "#7fd8e8");
  text(ctx, won ? "YOU ESCAPED THE DROWNED HOUR" : "THE TIDE TOOK THE ROOM",
    640, 232, 40, PALETTE.parchment, "center", "bold");
  wrapText(ctx, won
    ? "Daylight, gulls, and a keeper's secret left ticking behind you. The mural keeps its numerals; you keep the hour."
    : "Water over the desk, over the shelf, over the mural's bright rings. Somewhere below, a clock still says 11:47.",
  360, 286, 560, 27, 18, "rgba(232,220,192,0.92)", "center");
  const lines = [
    ["Locks opened", `${locksOpen(state)} / 3`],
    ["Time", won ? `${formatClock(state.finishedIn)} to escape · ${formatClock(state.timeLeft)} to spare` : "the full tide"],
    ["Hints used", `${state.hintsUsed}  (−${state.hintsUsed * 75})`],
    ["Wrong tries", `${state.wrongTries}  (−${state.wrongTries * 25})`],
    ["Final score", `${finalScore(state)}`],
  ];
  lines.forEach(([label, value], i) => {
    const y = 356 + i * 36;
    text(ctx, label, 470, y, 18, "rgba(232,220,192,0.75)", "right");
    text(ctx, value, 492, y, 18, i === lines.length - 1 ? "#ffd98a" : PALETTE.parchment, "left", "bold");
  });
  drawButton(ctx, buttons, "restart", 452, 556, 176, 54, won ? "Play again" : "Try again",
    { hoverId, fill: "#2e6e46" });
  drawButton(ctx, buttons, "menu", 652, 556, 176, 54, "Menu", { hoverId });
}
