// main.js — boot, input routing, and the escape itself.
// The Drowned Hour: click the room, chain the clues, open three locks.

import { freshState, has, give, take, locksOpen, nextHint, KEYPAD_CODE, CLOCK_TARGET, DIAL_SYMBOLS, DIAL_ANSWER } from "./state.js";
import { HOTSPOTS, drawRoom } from "./room.js";
import { drawPanel } from "./panels.js";
import { drawHud, drawToast, drawMenu, drawHelp, drawPause, drawEnd } from "./hud.js";
import { sfx, wakeAudio, setRainLevel } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = 1280, H = 720;

let state = freshState(10);
let buttons = [];
let hoverId = null;
let returnMode = "menu";
let dialFocus = 0;
let lastFrame = performance.now();

function say(message, seconds = 4.2) {
  state.message = message;
  state.messageUntil = performance.now() + seconds * 1000;
}

function progress(message, sound = "pickup") {
  state.sinceProgress = 0;
  if (message) say(message, 5);
  if (sound && sfx[sound]) sfx[sound]();
}

function startGame(minutes) {
  const soundOn = state.soundOn;
  state = freshState(minutes);
  state.soundOn = soundOn;
  state.mode = "play";
  state.startedAt = performance.now();
  wakeAudio(state.soundOn);
  setRainLevel(0.045);
  say("You wake on wet floorboards. Three locks on the door. Look around.", 5.5);
}

function toMenu() {
  const soundOn = state.soundOn;
  state = freshState(state.minutes);
  state.soundOn = soundOn;
  state.mode = "menu";
}

function escape() {
  state.flags.escaped = true;
  state.finishedIn = state.elapsed;
  state.mode = "win";
  state.panel = null;
  sfx.win();
  setRainLevel(0.02);
}

function drown() {
  state.mode = "lose";
  state.panel = null;
  state.timeLeft = 0;
  sfx.lose();
  setRainLevel(0.09);
}

// ------------------------------------------------------------- room actions

function activateHotspot(id) {
  if (state.mode !== "play" || state.panel) return;
  const f = state.flags;
  switch (id) {
    case "window":
      say(`Rain, sea, and a moon drowning twice. The tide reaches the door in ${Math.ceil(state.timeLeft / 60)} minutes.`);
      sfx.click();
      break;
    case "plant":
      if (!f.screwdriverFound) {
        f.screwdriverFound = true;
        give(state, "screwdriver");
        progress("Buried in the plant pot: a flat-head screwdriver.");
      } else {
        say("The plant has given up its secret. It wishes you luck.");
        sfx.click();
      }
      break;
    case "shelf":
      if (!f.shelfSeen) { f.shelfSeen = true; state.sinceProgress = 0; }
      state.panel = "shelf";
      sfx.click();
      break;
    case "painting":
      if (f.lanternLit && !f.muralSeen) {
        f.muralSeen = true;
        state.sinceProgress = 0;
        say("The lantern wakes the mural: numerals in coloured rings!", 5);
      }
      state.panel = "painting";
      sfx.click();
      break;
    case "lantern":
      if (f.lanternLit) {
        say("The lantern burns steady and gold. The room looks different in its light.");
        sfx.click();
      } else if (has(state, "matches")) {
        f.lanternLit = true;
        take(state, "matches");
        progress("The lantern flares gold. Colours wake all over the room…", "match");
      } else {
        say("An oil lantern, dry wick, no flame. It wants a match.");
        sfx.denied();
      }
      break;
    case "drawer":
      if (f.drawerOpen) {
        say("The drawer is empty now — matches and note already yours.");
        sfx.click();
      } else if (has(state, "drawerKey")) {
        f.drawerOpen = true;
        take(state, "drawerKey");
        give(state, "matches");
        give(state, "note");
        progress("The drawer sighs open: dry matches and a torn note.", "drawer");
      } else {
        say("Locked. A small keyhole, green with verdigris.");
        sfx.denied();
      }
      break;
    case "globe":
      say("A celestial globe. Someone scratched a tiny moon, star and wave along its equator.");
      sfx.click();
      break;
    case "clock":
      state.panel = "clock";
      sfx.click();
      break;
    case "vent":
      if (f.ventOpen) {
        say("Empty dark behind the grille. The key is already yours.");
        sfx.click();
      } else if (has(state, "screwdriver")) {
        f.ventOpen = true;
        give(state, "drawerKey");
        progress("Four screws, one grille — and a little verdigris drawer key inside.", "screw");
      } else {
        say("A vent, screwed shut with flat-head screws. Something glints behind it.");
        sfx.denied();
      }
      break;
    case "keypad":
      state.panel = "keypad";
      sfx.click();
      break;
    case "padlock":
      if (f.padlockOpen) {
        say("The padlock hangs open, defeated.");
        sfx.click();
      } else if (has(state, "doorKey")) {
        f.padlockOpen = true;
        take(state, "doorKey");
        progress("The iron key turns like a wave. Padlock open — two locks down!", "unlock");
      } else {
        say("A heavy padlock. It wants a heavy iron key.");
        sfx.denied();
      }
      break;
    case "dials":
      state.panel = "dials";
      sfx.click();
      break;
    case "door": {
      const open = locksOpen(state);
      if (open === 3) escape();
      else {
        const left = [];
        if (!f.keypadOpen) left.push("the keypad");
        if (!f.padlockOpen) left.push("the padlock");
        if (!f.dialsOpen) left.push("the tide dials");
        say(`The door does not move. Still holding: ${left.join(", ")}.`);
        sfx.denied();
      }
      break;
    }
  }
}

// ------------------------------------------------------------- panel actions

function pressKeypad(key) {
  if (state.flags.keypadOpen) { say("The keypad already glows OPEN."); return; }
  if (key === "C") {
    state.keypadEntry = "";
    sfx.click();
    return;
  }
  if (key === "↵") {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.flags.keypadOpen = true;
      state.keypadEntry = "";
      progress("9-1-7-4. The bolt slides back — keypad open, one lock down!", "unlock");
    } else {
      state.wrongTries++;
      state.keypadEntry = "";
      say("A flat buzz. Wrong code (−25). Mural numerals, shelf order…");
      sfx.denied();
    }
    return;
  }
  if (state.keypadEntry.length < 4) {
    state.keypadEntry += key;
    sfx.keypad(key);
  }
}

function turnClock(part, delta) {
  if (part === "hour") {
    state.clock.hour = ((state.clock.hour - 1 + delta + 12) % 12) + 1;
  } else {
    state.clock.minute = (state.clock.minute + delta + 60) % 60;
  }
  sfx.clockTick();
  if (!state.flags.clockOpen
      && state.clock.hour === CLOCK_TARGET.hour
      && state.clock.minute === CLOCK_TARGET.minute) {
    state.flags.clockOpen = true;
    give(state, "doorKey");
    progress("11:47. Something clicks in the clock's belly — the iron door key!", "unlock");
  }
}

function turnDial(index) {
  const f = state.flags;
  if (f.dialsOpen) { say("The dials rest at moon, star, wave."); return; }
  if (!f.keypadOpen || !f.padlockOpen) {
    say("The chain is bar-taut — the dials will not turn until the other locks open.");
    sfx.denied();
    return;
  }
  const at = DIAL_SYMBOLS.indexOf(state.dials[index]);
  state.dials[index] = DIAL_SYMBOLS[(at + 1) % DIAL_SYMBOLS.length];
  dialFocus = index;
  sfx.dial();
  if (state.dials.join() === DIAL_ANSWER.join()) {
    f.dialsOpen = true;
    progress("Moon, star, wave — the chain crashes down. All three locks open!", "chain");
    setTimeout(() => sfx.unlock(), 450);
  }
}

function askHint() {
  if (state.mode !== "play") return;
  if (state.sinceProgress < 45) {
    say(`The room wants you to look first. Hint wakes in ${Math.ceil(45 - state.sinceProgress)}s.`);
    sfx.click();
    return;
  }
  state.hintsUsed++;
  state.sinceProgress = 0;
  say(`Hint: ${nextHint(state)}`, 8);
  sfx.pickup();
}

function pressButton(id) {
  wakeAudio(state.soundOn);
  if (id === "close") { state.panel = null; sfx.click(); return; }
  if (id.startsWith("key:")) { pressKeypad(id.slice(4)); return; }
  if (id.startsWith("hour:")) { turnClock("hour", Number(id.slice(5))); return; }
  if (id.startsWith("minute:")) { turnClock("minute", Number(id.slice(7))); return; }
  if (id.startsWith("dial:")) { turnDial(Number(id.slice(5))); return; }
  if (id.startsWith("inv:")) {
    const item = id.slice(4);
    if (state.selected === item) {
      state.panelItem = item;
      state.panel = "item";
    } else {
      state.selected = item;
      say(item === "note" ? "Torn note in hand — click it again to read." : "In hand. Click where it belongs.");
    }
    sfx.click();
    return;
  }
  switch (id) {
    case "read-note":
      state.flags.noteRead = true;
      state.sinceProgress = 0;
      state.panel = "note";
      sfx.click();
      break;
    case "hint": askHint(); break;
    case "pause":
      if (state.mode === "play") { state.mode = "pause"; sfx.click(); }
      break;
    case "resume": state.mode = "play"; sfx.click(); break;
    case "sound":
      state.soundOn = !state.soundOn;
      if (state.soundOn) wakeAudio(true);
      setRainLevel(state.soundOn ? 0.045 : 0);
      say(state.soundOn ? "Sound on — rain, ticks and clunks." : "Sound off. The tide is silent.");
      break;
    case "help":
      returnMode = state.mode === "menu" ? "menu" : "play";
      state.mode = "help";
      sfx.click();
      break;
    case "back":
      state.mode = returnMode;
      sfx.click();
      break;
    case "restart": startGame(state.minutes); break;
    case "menu": toMenu(); sfx.click(); break;
    default:
      if (id.startsWith("start:")) startGame(Number(id.slice(6)));
  }
}

// ------------------------------------------------------------------- input

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

function buttonAt(x, y) {
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  }
  return null;
}

function hotspotAt(x, y) {
  // Small locks sit inside the door's rectangle: test in listed order,
  // which puts keypad, padlock and dials before the door itself — until
  // every lock is open, when the whole door is the way out.
  if (locksOpen(state) === 3) {
    const door = HOTSPOTS.find((spot) => spot.id === "door");
    if (x >= door.x && x <= door.x + door.w && y >= door.y && y <= door.y + door.h) return "door";
  }
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot.id;
  }
  return null;
}

canvas.addEventListener("pointermove", (event) => {
  const { x, y } = toLogical(event);
  hoverId = buttonAt(x, y);
  state.hoverId = state.mode === "play" && !state.panel ? hotspotAt(x, y) : null;
  canvas.style.cursor = hoverId || state.hoverId ? "pointer" : "default";
});

canvas.addEventListener("pointerdown", (event) => {
  canvas.focus();
  wakeAudio(state.soundOn);
  const { x, y } = toLogical(event);
  const button = buttonAt(x, y);
  if (button) { pressButton(button); return; }
  if (state.mode === "play" && !state.panel) {
    const spot = hotspotAt(x, y);
    if (spot) activateHotspot(spot);
  }
});

canvas.addEventListener("dblclick", (event) => {
  const { x, y } = toLogical(event);
  const button = buttonAt(x, y);
  if (button && button.startsWith("inv:")) {
    state.panelItem = button.slice(4);
    state.panel = "item";
  }
});

window.addEventListener("keydown", (event) => {
  const key = event.key;
  if (key === "Tab") {
    event.preventDefault();
    if (state.mode === "play" && !state.panel) {
      const step = event.shiftKey ? -1 : 1;
      state.focusIndex = (state.focusIndex + step + HOTSPOTS.length) % HOTSPOTS.length;
      state.hoverId = HOTSPOTS[state.focusIndex].id;
    }
    return;
  }
  if (key === "Escape") {
    if (state.panel) state.panel = null;
    else if (state.mode === "play") state.mode = "pause";
    else if (state.mode === "pause") state.mode = "play";
    else if (state.mode === "help") state.mode = returnMode;
    return;
  }
  if (state.panel === "keypad" && /^[0-9]$/.test(key)) { pressKeypad(key); return; }
  if (state.panel === "keypad" && key === "Backspace") {
    state.keypadEntry = state.keypadEntry.slice(0, -1);
    return;
  }
  if (state.panel === "keypad" && key === "Enter") { pressKeypad("↵"); return; }
  if (state.panel === "clock") {
    if (key === "ArrowUp") { turnClock("hour", 1); return; }
    if (key === "ArrowDown") { turnClock("hour", -1); return; }
    if (key === "ArrowRight") { turnClock("minute", 1); return; }
    if (key === "ArrowLeft") { turnClock("minute", -1); return; }
  }
  if (state.panel === "dials") {
    if (key === "ArrowRight") { dialFocus = (dialFocus + 1) % 3; return; }
    if (key === "ArrowLeft") { dialFocus = (dialFocus + 2) % 3; return; }
    if (key === "ArrowUp" || key === "ArrowDown" || key === "Enter") { turnDial(dialFocus); return; }
  }
  if (key === "Enter" || key === " ") {
    event.preventDefault();
    wakeAudio(state.soundOn);
    if (state.mode === "menu") startGame(10);
    else if (state.mode === "play" && !state.panel && state.focusIndex >= 0) {
      activateHotspot(HOTSPOTS[state.focusIndex].id);
    }
    return;
  }
  const lower = key.toLowerCase();
  if (lower === "h") askHint();
  else if (lower === "p") {
    if (state.mode === "play") state.mode = "pause";
    else if (state.mode === "pause") state.mode = "play";
  } else if (lower === "m") pressButton("sound");
  else if (lower === "r" && (state.mode === "play" || state.mode === "pause" || state.mode === "win" || state.mode === "lose")) {
    startGame(state.minutes);
  }
});

// -------------------------------------------------------------------- loop

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = now / 1000;
  if (state.mode === "play") {
    state.elapsed += dt;
    state.timeLeft -= dt;
    state.sinceProgress += dt;
    if (state.timeLeft <= 0) drown();
  }
  buttons = [];
  drawRoom(ctx, state, t, state.focusIndex >= 0 ? HOTSPOTS[state.focusIndex].id : null);
  drawHud(ctx, state, t, buttons, hoverId);
  if (state.mode === "play" || state.mode === "pause") drawPanel(ctx, state, t, buttons, hoverId);
  if (state.mode === "menu") drawMenu(ctx, state, t, buttons, hoverId);
  else if (state.mode === "help") drawHelp(ctx, state, buttons, hoverId);
  else if (state.mode === "pause") drawPause(ctx, state, buttons, hoverId);
  else if (state.mode === "win" || state.mode === "lose") drawEnd(ctx, state, buttons, hoverId);
  drawToast(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Playtest hooks: the maker's own automation drives the real actions above.
window.__drownedHour = {
  get state() { return state; },
  start: startGame,
  hotspot: activateHotspot,
  button: pressButton,
  keypad: pressKeypad,
  clock: turnClock,
  dial: turnDial,
  hint: askHint,
  hotspots: HOTSPOTS.map((s) => s.id),
};
