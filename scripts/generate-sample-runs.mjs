// Writes scripted sample runs on a mock punch-list app, so the viewer has something to show
// before real agent runs exist. Run with: npm run sample-data
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const runsDir = join(root, "data/runs");
const screensDir = join(root, "public/sample-screens");

const viewport = { width: 1280, height: 800 };

const startingItems = [
  { id: 1, title: "Cracked tile", level: 2, trade: "Tiling", status: "open" },
  { id: 2, title: "Loose outlet cover", level: 1, trade: "Electrical", status: "open" },
  { id: 3, title: "Paint scuff in stairwell", level: 3, trade: "Painting", status: "open" },
  { id: 4, title: "Leaking valve", level: 3, trade: "Plumbing", status: "resolved" },
  { id: 5, title: "Door won't latch", level: 2, trade: "Carpentry", status: "open" },
  { id: 6, title: "Missing exit sign", level: 3, trade: "Electrical", status: "open" },
  { id: 7, title: "Ceiling stain", level: 1, trade: "Painting", status: "resolved" },
];

const trades = ["Carpentry", "Electrical", "Plumbing"];

// Layout shared by the renderer and the scripted clicks.
const layout = {
  filterButton: level => ({ x: 110, y: 112 + level * 44 }),
  newItemButton: { x: 110, y: 330 },
  rowY: rowIndex => 152 + rowIndex * 52,
  resolveButton: rowIndex => ({ x: 1180, y: 152 + rowIndex * 52 }),
  titleField: { x: 640, y: 330 },
  tradeChip: trade => ({ x: 520 + trades.indexOf(trade) * 120, y: 420 }),
  saveButton: { x: 760, y: 510 },
};

function escapeXml(text) {
  return String(text).replace(/[<>&"']/g, ch => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[ch]);
}

function visibleItems(state) {
  if (state.level === 0) {
    return state.items;
  }

  return state.items.filter(item => item.level === state.level);
}

function renderScreen(state) {
  const parts = [];
  const add = svg => parts.push(svg);

  add(`<rect width="1280" height="800" fill="#f6f7f9"/>`);
  add(`<rect width="1280" height="56" fill="#1f2937"/>`);
  add(`<text x="24" y="35" font-size="20" font-weight="700" fill="#fff">SitePunch</text>`);
  add(`<rect x="180" y="14" width="520" height="28" rx="6" fill="#374151"/>`);
  add(`<text x="194" y="33" font-size="14" fill="#d1d5db">sitepunch.local/projects/riverside${state.level ? `?level=${state.level}` : ""}</text>`);

  add(`<rect x="0" y="56" width="220" height="744" fill="#fff" stroke="#e5e7eb"/>`);
  add(`<text x="24" y="100" font-size="12" font-weight="700" fill="#6b7280">LEVEL</text>`);
  for (let level = 0; level <= 3; level++) {
    const { y } = layout.filterButton(level);
    const isActive = state.level === level;
    add(`<rect x="16" y="${y - 18}" width="188" height="36" rx="6" fill="${isActive ? "#e0e7ff" : "#fff"}"/>`);
    add(`<text x="32" y="${y + 5}" font-size="15" fill="${isActive ? "#3730a3" : "#374151"}">${level === 0 ? "All levels" : `Level ${level}`}</text>`);
  }
  add(`<rect x="16" y="${layout.newItemButton.y - 18}" width="188" height="36" rx="6" fill="#4f46e5"/>`);
  add(`<text x="110" y="${layout.newItemButton.y + 5}" font-size="15" fill="#fff" text-anchor="middle">+ New item</text>`);

  add(`<text x="248" y="98" font-size="22" font-weight="700" fill="#111827">Punch list · Riverside Tower</text>`);
  add(`<rect x="240" y="114" width="1020" height="${12 + visibleItems(state).length * 52}" rx="8" fill="#fff" stroke="#e5e7eb"/>`);

  visibleItems(state).forEach((item, rowIndex) => {
    const y = layout.rowY(rowIndex);
    const isResolved = item.status === "resolved";
    add(`<line x1="240" x2="1260" y1="${y + 26}" y2="${y + 26}" stroke="#f3f4f6"/>`);
    add(`<text x="264" y="${y + 5}" font-size="15" fill="#111827">${escapeXml(item.title)}</text>`);
    add(`<text x="700" y="${y + 5}" font-size="14" fill="#6b7280">Level ${item.level}</text>`);
    add(`<text x="820" y="${y + 5}" font-size="14" fill="#6b7280">${item.trade}</text>`);
    add(`<rect x="960" y="${y - 12}" width="86" height="24" rx="12" fill="${isResolved ? "#dcfce7" : "#fef3c7"}"/>`);
    add(`<text x="1003" y="${y + 5}" font-size="13" fill="${isResolved ? "#166534" : "#92400e"}" text-anchor="middle">${isResolved ? "Resolved" : "Open"}</text>`);
    if (!isResolved) {
      add(`<rect x="1130" y="${y - 15}" width="100" height="30" rx="6" fill="#fff" stroke="#c7d2fe"/>`);
      add(`<text x="1180" y="${y + 5}" font-size="14" fill="#4338ca" text-anchor="middle">Resolve</text>`);
    }
  });

  if (state.dialog) {
    const { title, trade, error } = state.dialog;
    add(`<rect width="1280" height="800" fill="#111827" opacity="0.35"/>`);
    add(`<rect x="420" y="240" width="440" height="320" rx="10" fill="#fff"/>`);
    add(`<text x="448" y="282" font-size="18" font-weight="700" fill="#111827">New punch list item</text>`);
    add(`<text x="448" y="308" font-size="12" fill="#6b7280">Title</text>`);
    add(`<rect x="448" y="314" width="384" height="34" rx="6" fill="#fff" stroke="${error ? "#ef4444" : "#d1d5db"}"/>`);
    add(`<text x="460" y="337" font-size="15" fill="#111827">${escapeXml(title)}</text>`);
    if (error) {
      add(`<text x="448" y="366" font-size="12" fill="#ef4444">${escapeXml(error)}</text>`);
    }
    add(`<text x="448" y="392" font-size="12" fill="#6b7280">Trade</text>`);
    for (const option of trades) {
      const { x, y } = layout.tradeChip(option);
      const isPicked = option === trade;
      add(`<rect x="${x - 54}" y="${y - 16}" width="108" height="32" rx="16" fill="${isPicked ? "#4f46e5" : "#f3f4f6"}"/>`);
      add(`<text x="${x}" y="${y + 5}" font-size="14" fill="${isPicked ? "#fff" : "#374151"}" text-anchor="middle">${option}</text>`);
    }
    add(`<rect x="700" y="492" width="120" height="36" rx="6" fill="#4f46e5"/>`);
    add(`<text x="760" y="515" font-size="15" fill="#fff" text-anchor="middle">Save</text>`);
  }

  if (state.toast) {
    add(`<rect x="980" y="728" width="280" height="48" rx="8" fill="#111827"/>`);
    add(`<text x="1000" y="758" font-size="14" fill="#fff">${escapeXml(state.toast)}</text>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800" width="1280" height="800" font-family="Helvetica, Arial, sans-serif">${parts.join("")}</svg>`;
}

function rowIndexOf(state, title) {
  return visibleItems(state).findIndex(item => item.title === title);
}

// Applies an action to the mock app and returns what the environment reports back.
function applyAction(state, action) {
  const next = structuredClone(state);
  next.toast = undefined;

  if (action.type === "click") {
    for (let level = 0; level <= 3; level++) {
      const button = layout.filterButton(level);
      if (Math.abs(action.x - button.x) < 94 && Math.abs(action.y - button.y) < 18 && !state.dialog) {
        next.level = level;
        return { next, result: `Showing ${level === 0 ? "all levels" : `Level ${level}`} (${visibleItems(next).length} items)` };
      }
    }

    if (action.x === layout.newItemButton.x && action.y === layout.newItemButton.y) {
      next.dialog = { title: "", trade: undefined };
      return { next, result: "Opened the New item dialog" };
    }

    if (state.dialog) {
      if (action.x === layout.titleField.x && action.y === layout.titleField.y) {
        return { next, result: "Focused the Title field" };
      }

      for (const trade of trades) {
        const chip = layout.tradeChip(trade);
        if (action.x === chip.x && action.y === chip.y) {
          next.dialog.trade = trade;
          return { next, result: `Picked trade ${trade}` };
        }
      }

      if (action.x === layout.saveButton.x && action.y === layout.saveButton.y) {
        if (!state.dialog.title) {
          next.dialog.error = "Title is required";
          return { next, error: "Save rejected: Title is required" };
        }

        next.items.push({ id: next.items.length + 1, title: state.dialog.title, level: 1, trade: state.dialog.trade ?? "Carpentry", status: "open" });
        next.dialog = undefined;
        next.toast = `Added “${state.dialog.title}”`;
        return { next, result: "Item saved" };
      }
    }

    const rowIndex = Math.round((action.y - 152) / 52);
    const clickedItem = visibleItems(state)[rowIndex];
    if (clickedItem && action.x > 1130) {
      next.items.find(item => item.id === clickedItem.id).status = "resolved";
      next.toast = `Resolved “${clickedItem.title}”`;
      return { next, result: `Marked “${clickedItem.title}” as resolved` };
    }

    return { next, result: "Nothing happened" };
  }

  if (action.type === "type" && state.dialog) {
    next.dialog.title += action.text;
    next.dialog.error = undefined;
    return { next, result: `Typed “${action.text}”` };
  }

  if (action.type === "answer") {
    return { next, result: `Agent answered: ${action.text}` };
  }

  return { next, result: "Nothing happened" };
}

const tasks = {
  resolveTile: { id: "resolve-tile", prompt: "Mark the “Cracked tile” item on Level 2 as resolved." },
  addHandrail: { id: "add-handrail", prompt: "Add a new punch list item “Missing handrail” for the Carpentry trade." },
  countLevel3: { id: "count-level-3", prompt: "How many open items are on Level 3? Answer with a number." },
};

const agents = {
  a: { name: "Agent A", model: "sample-model-a" },
  b: { name: "Agent B", model: "sample-model-b" },
};

const initialState = { items: startingItems, level: 0 };
const level2ResolveButton = name => layout.resolveButton(rowIndexOf({ ...initialState, level: 2 }, name));

const scripts = [
  {
    id: "a-resolve-tile", task: tasks.resolveTile, agent: agents.a, outcome: "success", reward: 1,
    graderNote: "“Cracked tile” is resolved and no other item changed.",
    steps: [
      { thought: "The item is on Level 2, so I'll filter to Level 2 first.", action: { type: "click", ...layout.filterButton(2), label: "Level 2" }, ms: 2100 },
      { thought: "“Cracked tile” is the first row. I'll press its Resolve button.", action: { type: "click", ...level2ResolveButton("Cracked tile"), label: "Resolve" }, ms: 1800 },
      { thought: "The status now shows Resolved.", action: { type: "answer", text: "Done" }, ms: 900 },
    ],
  },
  {
    id: "b-resolve-tile", task: tasks.resolveTile, agent: agents.b, outcome: "failure", reward: 0,
    graderNote: "Resolved “Door won't latch” instead of “Cracked tile”.",
    steps: [
      { thought: "Filter to Level 2.", action: { type: "click", ...layout.filterButton(2), label: "Level 2" }, ms: 1500 },
      { thought: "Resolving the open Level 2 item.", action: { type: "click", ...level2ResolveButton("Door won't latch"), label: "Resolve" }, ms: 1300 },
      { thought: "Item resolved.", action: { type: "answer", text: "Done" }, ms: 700 },
    ],
  },
  {
    id: "a-add-handrail", task: tasks.addHandrail, agent: agents.a, outcome: "success", reward: 1,
    graderNote: "New item with the right title and trade.",
    steps: [
      { thought: "I'll open the New item dialog.", action: { type: "click", ...layout.newItemButton, label: "+ New item" }, ms: 1600 },
      { thought: "Focus the title field.", action: { type: "click", ...layout.titleField, label: "Title" }, ms: 1200 },
      { thought: "Type the title.", action: { type: "type", text: "Missing handrail" }, ms: 1400 },
      { thought: "The trade is Carpentry.", action: { type: "click", ...layout.tradeChip("Carpentry"), label: "Carpentry" }, ms: 1100 },
      { thought: "Save the item.", action: { type: "click", ...layout.saveButton, label: "Save" }, ms: 900 },
      { thought: "The toast confirms it was added.", action: { type: "answer", text: "Added" }, ms: 800 },
    ],
  },
  {
    id: "b-add-handrail", task: tasks.addHandrail, agent: agents.b, outcome: "success", reward: 1,
    graderNote: "Correct item, after one rejected save.",
    steps: [
      { thought: "Open the dialog.", action: { type: "click", ...layout.newItemButton, label: "+ New item" }, ms: 1200 },
      { thought: "Pick Carpentry.", action: { type: "click", ...layout.tradeChip("Carpentry"), label: "Carpentry" }, ms: 1000 },
      { thought: "Save.", action: { type: "click", ...layout.saveButton, label: "Save" }, ms: 800 },
      { thought: "The title is required. I'll fill it in.", action: { type: "click", ...layout.titleField, label: "Title" }, ms: 1500 },
      { thought: "Type the title.", action: { type: "type", text: "Missing handrail" }, ms: 1300 },
      { thought: "Save again.", action: { type: "click", ...layout.saveButton, label: "Save" }, ms: 700 },
      { thought: "Saved.", action: { type: "answer", text: "Added" }, ms: 600 },
    ],
  },
  {
    id: "a-count-level-3", task: tasks.countLevel3, agent: agents.a, outcome: "failure", reward: 0,
    graderNote: "Answered 3; the right answer is 2. It counted the resolved item.",
    steps: [
      { thought: "Filter to Level 3.", action: { type: "click", ...layout.filterButton(3), label: "Level 3" }, ms: 1700 },
      { thought: "There are three rows on Level 3.", action: { type: "answer", text: "3" }, ms: 1200 },
    ],
  },
  {
    id: "b-count-level-3", task: tasks.countLevel3, agent: agents.b, outcome: "success", reward: 1,
    graderNote: "Correct: 2 open items on Level 3.",
    steps: [
      { thought: "Filter to Level 3.", action: { type: "click", ...layout.filterButton(3), label: "Level 3" }, ms: 1400 },
      { thought: "Three rows, but “Leaking valve” is already resolved. Two are open.", action: { type: "answer", text: "2" }, ms: 1600 },
    ],
  },
];

rmSync(runsDir, { recursive: true, force: true });
rmSync(screensDir, { recursive: true, force: true });
mkdirSync(runsDir, { recursive: true });

const startedAt = Date.parse("2026-12-08T09:00:00Z");

scripts.forEach((script, runIndex) => {
  mkdirSync(join(screensDir, script.id), { recursive: true });

  let state = structuredClone(initialState);
  let atMs = 0;
  const steps = [];

  script.steps.forEach((scripted, index) => {
    const screenshot = `/sample-screens/${script.id}/${index}.svg`;
    writeFileSync(join(root, "public", screenshot), renderScreen(state));

    const { next, result, error } = applyAction(state, scripted.action);
    atMs += scripted.ms;
    steps.push({ index, atMs, screenshot, thought: scripted.thought, action: scripted.action, result, error });
    state = next;
  });

  const run = {
    id: script.id,
    task: script.task,
    agent: script.agent,
    startedAt: new Date(startedAt + runIndex * 60_000).toISOString(),
    durationMs: atMs,
    outcome: script.outcome,
    reward: script.reward,
    graderNote: script.graderNote,
    viewport,
    steps,
    isSample: true,
  };
  writeFileSync(join(runsDir, `${script.id}.json`), `${JSON.stringify(run, null, 2)}\n`);
});

console.log(`Wrote ${scripts.length} sample runs to data/runs`);
