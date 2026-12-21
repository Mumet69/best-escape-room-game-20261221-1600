// state.js — the puzzle chain of The Drowned Hour.
// One room, three locks, every clue earned from the room itself:
//   plant -> screwdriver -> vent -> drawer key -> matches + torn note
//   lantern lit -> mural numerals -> shelf order -> keypad code 9-1-7-4
//   note's drowned hour 11:47 -> keeper's clock -> compartment -> door key
//   padlock opened + keypad opened -> tide dials (moon, star, wave) -> escape

export const KEYPAD_CODE = "9174";
export const CLOCK_TARGET = { hour: 11, minute: 47 };
export const DIAL_SYMBOLS = ["moon", "star", "wave", "eye", "sun", "key"];
export const DIAL_ANSWER = ["moon", "star", "wave"];

export const ITEM_INFO = {
  screwdriver: { name: "Screwdriver", blurb: "Flat-head, brass handle. Something in here is screwed shut." },
  drawerKey: { name: "Drawer key", blurb: "Small, green with verdigris. It wants a desk drawer." },
  matches: { name: "Matches", blurb: "Dry, miraculously. The lantern is waiting." },
  note: { name: "Torn note", blurb: "“Set the keeper's clock to when time drowned…” Click to read." },
  doorKey: { name: "Door key", blurb: "Heavy iron, cut like a wave. The padlock's other half." },
};

export function freshState(minutes = 10) {
  return {
    mode: "menu", // menu | play | pause | help | win | lose
    minutes,
    timeLeft: minutes * 60,
    elapsed: 0,
    score: 1000,
    hintsUsed: 0,
    wrongTries: 0,
    sinceProgress: 0,
    panel: null, // painting | shelf | note | keypad | clock | dials | item
    panelItem: null,
    inventory: [],
    selected: null,
    flags: {
      screwdriverFound: false,
      ventOpen: false,
      drawerOpen: false,
      lanternLit: false,
      muralSeen: false,
      shelfSeen: false,
      noteRead: false,
      keypadOpen: false,
      clockOpen: false,
      padlockOpen: false,
      dialsOpen: false,
      escaped: false,
    },
    keypadEntry: "",
    clock: { hour: 6, minute: 5 },
    dials: ["eye", "sun", "key"],
    message: "",
    messageUntil: 0,
    focusIndex: -1,
    hoverId: null,
    soundOn: true,
    startedAt: 0,
    finishedIn: 0,
  };
}

export function has(state, item) {
  return state.inventory.includes(item);
}

export function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
}

export function take(state, item) {
  state.inventory = state.inventory.filter((id) => id !== item);
  if (state.selected === item) state.selected = null;
}

export function locksOpen(state) {
  const f = state.flags;
  return (f.keypadOpen ? 1 : 0) + (f.padlockOpen ? 1 : 0) + (f.dialsOpen ? 1 : 0);
}

export function objective(state) {
  const f = state.flags;
  if (f.escaped) return "You are out. The tide keeps the room.";
  if (locksOpen(state) === 3) return "All three locks are open — take the door.";
  if (!f.screwdriverFound) return "Search the room. Something small is hidden in plain sight.";
  if (!f.ventOpen) return "A flat-head screwdriver, and a vent screwed shut…";
  if (!f.drawerOpen) return "A drawer key. The desk drawer is still locked.";
  if (!f.lanternLit) return "Matches in hand. Light the lantern on the desk.";
  if (!f.muralSeen) return "Lantern light changes paintings. Look at the mural again.";
  if (!f.shelfSeen) return "The mural remembers numerals. What orders them?";
  if (!f.keypadOpen) return "Shelf order over mural numerals — feed the door keypad.";
  if (!f.noteRead) return "One lock down. Read the torn note properly.";
  if (!f.clockOpen) return "Set the keeper's clock to the hour time drowned.";
  if (!f.padlockOpen) return "The iron door key fits the padlock. Use it.";
  if (!f.dialsOpen) return "The chain is slack. Turn the tide dials: what did the mural show?";
  return "Escape.";
}

const HINTS = [
  ["screwdriverFound", "The plant by the window is thriving on neglect — and on whatever is buried in its pot."],
  ["ventOpen", "The vent low on the back wall has four flat-head screws. You are carrying exactly that."],
  ["drawerOpen", "The little verdigris key opens the desk drawer, under the lantern."],
  ["lanternLit", "Click the lantern with the matches in your inventory."],
  ["muralSeen", "With the lantern lit, inspect the mural. Coloured rings wake up around numerals."],
  ["shelfSeen", "Inspect the bookshelf: four bright spines stand in an order — gold, teal, violet, red."],
  ["keypadOpen", "Gold ring IX, teal I, violet VII, red IV — the shelf order reads 9-1-7-4 into the keypad."],
  ["noteRead", "Open the torn note from your inventory and read both sides."],
  ["clockOpen", "The pocket watch drowned at 11:47. Set the keeper's clock to 11:47 and its belly opens."],
  ["padlockOpen", "Select the iron door key, then click the padlock on the door."],
  ["dialsOpen", "The mural's frieze, left to right: moon, star, wave. Click each dial to turn it."],
];

export function nextHint(state) {
  for (const [flag, text] of HINTS) {
    if (!state.flags[flag]) return text;
  }
  return "All three locks are open. The door is yours.";
}

export function finalScore(state) {
  const timeBonus = state.flags.escaped ? Math.round(state.timeLeft) * 2 : 0;
  return Math.max(0, state.score + timeBonus - state.hintsUsed * 75 - state.wrongTries * 25);
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
