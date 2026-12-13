
const STORAGE_KEY = "tdbg_tasks_v1";
const SETTINGS_KEY = "tdbg_settings_v1";
const NOTES_KEY = "tdbg_notes_v1";
const PIN_KEY = "tdbg_pinboard_v1";
const SNAPSHOT_KEY = "tdbg_daily_snapshots_v1";

const jotInput = document.getElementById("jotInput");
const addJotBtn = document.getElementById("addJotBtn");
const clearJotBtn = document.getElementById("clearJotBtn");
const addManualTaskBtn = document.getElementById("addManualTaskBtn");
const listEl = document.getElementById("list");
const itemTpl = document.getElementById("itemTpl");
const sortSelect = document.getElementById("sortSelect");
const dueDisplaySelect = document.getElementById("dueDisplaySelect");
const statsEl = document.getElementById("stats");
const toastEl = document.getElementById("toast");
const notifyBtn = document.getElementById("notifyBtn");
const exportBtn = document.getElementById("exportBtn");
const importInput = document.getElementById("importInput");
const filterBox = document.getElementById("filterBox");
const categoryManage = document.getElementById("categoryManage");
const newCategoryName = document.getElementById("newCategoryName");
const addCategoryBtn = document.getElementById("addCategoryBtn");
const filterRecurring = document.getElementById("filterRecurring");
const undoBar = document.getElementById("undoBar");
const undoText = document.getElementById("undoText");
const undoBtn = document.getElementById("undoBtn");
const restoreYesterdayBtn = document.getElementById("restoreYesterdayBtn");

const batchCategorySelect = document.getElementById("batchCategorySelect");
const batchCategoryNew = document.getElementById("batchCategoryNew");
const batchPriority = document.getElementById("batchPriority");
const batchDifficulty = document.getElementById("batchDifficulty");
const batchDue = document.getElementById("batchDue");
const batchNotify = document.getElementById("batchNotify");
const batchReminders = document.getElementById("batchReminders");
const batchPresets = Array.from(document.querySelectorAll(".batchPreset"));
const batchDuePresets = Array.from(document.querySelectorAll(".batchDuePreset"));
const batchRecurEvery = document.getElementById("batchRecurEvery");
const batchRecurUnit = document.getElementById("batchRecurUnit");
const batchWeekdays = document.getElementById("batchWeekdays");

const tabs = Array.from(document.querySelectorAll(".tab"));
const tasksPage = document.getElementById("tasksPage");
const notesPage = document.getElementById("notesPage");
const eventsPage = document.getElementById("eventsPage");

const notesList = document.getElementById("notesList");
const noteTitle = document.getElementById("noteTitle");
const noteBody = document.getElementById("noteBody");
const newNoteBtn = document.getElementById("newNoteBtn");
const saveNoteBtn = document.getElementById("saveNoteBtn");
const deleteNoteBtn = document.getElementById("deleteNoteBtn");
const noteStatus = document.getElementById("noteStatus");
const eventJotInput = document.getElementById("eventJotInput");
const addEventJotBtn = document.getElementById("addEventJotBtn");
const clearEventJotBtn = document.getElementById("clearEventJotBtn");
const eventList = document.getElementById("eventList");
const addManualEventBtn = document.getElementById("addManualEventBtn");
const pastEventList = document.getElementById("pastEventList");
const pastEventsTitle = document.getElementById("pastEventsTitle");
const eventOrderSelect = document.getElementById("eventOrderSelect");

const pinboardInput = document.getElementById("pinboardInput");
const pinMinBtn = document.getElementById("pinMinBtn");
const calendarList = document.getElementById("calendarList");
const calendarGrid = document.getElementById("calendarGrid");
const calPrev = document.getElementById("calPrev");
const calToday = document.getElementById("calToday");
const calNext = document.getElementById("calNext");
const calLabel = document.getElementById("calLabel");

const CATEGORY_COLORS = [
  { id: "ember", label: "Ember", bg: "#3b1c16", text: "#f0b0a2", border: "#7a3a2f" },
  { id: "sun", label: "Sun", bg: "#3a2b14", text: "#f2c27b", border: "#8a5c25" },
  { id: "lime", label: "Lime", bg: "#20331b", text: "#b9e28c", border: "#4e7a3b" },
  { id: "sea", label: "Sea", bg: "#163033", text: "#8fdad2", border: "#2c7a6f" },
  { id: "sky", label: "Sky", bg: "#162736", text: "#9cc7ff", border: "#2b5a8e" },
  { id: "violet", label: "Violet", bg: "#2a1f33", text: "#c9a5ff", border: "#6b3ea8" },
  { id: "stone", label: "Stone", bg: "#262525", text: "#d9c8b6", border: "#6e6154" },
];


let tasks = normalizeTasks(load());
let notes = loadNotes();
let pinboard = loadPinboard();
let activeNoteId = notes.length ? notes[0].id : null;
let timers = new Map();
let selectedCategories = new Set();
let lastDeleted = null;
let undoTimer = null;
let undoStack = [];
let redoStack = [];
let settings = loadSettings();
let saveNoteTimer = null;
let lastEditedId = null;
let lastEditedEventId = null;
let pinSaveTimer = null;
let calendarMonth = new Date();

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadNotes() {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveNotes() {
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
}

function loadPinboard() {
  try {
    const raw = localStorage.getItem(PIN_KEY);
    return raw || "";
  } catch {
    return "";
  }
}

function savePinboard() {
  localStorage.setItem(PIN_KEY, pinboard || "");
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { dueDisplay: "absolute_date", categoryColors: {}, categories: [], eventOrder: "closest" };
    return { dueDisplay: "absolute_date", categoryColors: {}, categories: [], eventOrder: "closest", ...JSON.parse(raw) };
  } catch {
    return { dueDisplay: "absolute_date", categoryColors: {}, categories: [], eventOrder: "closest" };
  }
}

function saveSettings() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function loadSnapshots() {
  try {
    const raw = localStorage.getItem(SNAPSHOT_KEY);
    if (!raw) return { lastDate: null, items: [] };
    const parsed = JSON.parse(raw);
    return {
      lastDate: parsed.lastDate || null,
      items: Array.isArray(parsed.items) ? parsed.items : [],
    };
  } catch {
    return { lastDate: null, items: [] };
  }
}

function saveSnapshots(data) {
  localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(data));
}

function getDateKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function maybeDailySnapshot() {
  const now = new Date();
  const dateKey = getDateKey(now);
  if (now.getHours() < 23 || (now.getHours() === 23 && now.getMinutes() < 59)) return;

  const data = loadSnapshots();
  if (data.lastDate === dateKey) return;
  data.lastDate = dateKey;
  data.items.push({
    date: dateKey,
    createdAt: now.toISOString(),
    tasks: JSON.parse(JSON.stringify(tasks)),
  });
  if (data.items.length > 1) data.items = data.items.slice(-1);
  saveSnapshots(data);
}

function restoreYesterdaySnapshot() {
  const data = loadSnapshots();
  if (!data.items || data.items.length === 0) {
    showToast("No snapshot found.");
    return;
  }
  if (!confirm("Restore yesterday's snapshot? This will overwrite current tasks.")) return;
  const snap = data.items[data.items.length - 1];
  if (!snap || !Array.isArray(snap.tasks)) {
    showToast("Snapshot is invalid.");
    return;
  }
  pushUndo();
  tasks = normalizeTasks(snap.tasks);
  save();
  scheduleAll();
  render();
  showToast("Snapshot restored.");
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.add("hidden"), 2400);
}

function clampNumber(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeCategory(value) {
  return (value || "").trim().toLowerCase();
}

function normalizeTasks(list) {
  return list.map(t => ({
    ...t,
    category: normalizeCategory(t.category),
    recurrence: (t.recurrence && typeof t.recurrence === "object") ? {
      ...t.recurrence,
      except: Array.isArray(t.recurrence.except) ? t.recurrence.except.filter(Boolean) : [],
    } : null,
    marked: !!t.marked,
    notes: t.notes || "",
    description: t.description || "",
    subtasks: Array.isArray(t.subtasks) ? t.subtasks : [],
    originalDueAt: t.originalDueAt || null,
    reopenAt: t.reopenAt || null,
    kind: t.kind || "task",
    eventStart: t.eventStart || null,
    eventEnd: t.eventEnd || null,
    location: typeof t.location === "string" ? t.location.trim() : "",
  }));
}

function pushUndo() {
  const snapshot = JSON.parse(JSON.stringify(tasks));
  undoStack.push(snapshot);
  if (undoStack.length > 50) undoStack.shift();
  redoStack = [];
}

function undoLastChange() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.parse(JSON.stringify(tasks)));
  if (redoStack.length > 50) redoStack.shift();
  tasks = undoStack.pop();
  save();
  scheduleAll();
  render();
}

function redoLastChange() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.parse(JSON.stringify(tasks)));
  if (undoStack.length > 50) undoStack.shift();
  tasks = redoStack.pop();
  save();
  scheduleAll();
  render();
}

function parseReminders(text) {
  if (!text) return [];
  const nums = text
    .split(",")
    .map(v => v.trim())
    .filter(Boolean)
    .map(v => Number(v))
    .filter(n => Number.isFinite(n) && n >= 0);
  return Array.from(new Set(nums)).sort((a, b) => a - b);
}

function wireReminderPresets(inputEl, buttons) {
  for (const btn of buttons) {
    btn.addEventListener("click", () => {
      const minutes = Number(btn.dataset.min);
      const list = parseReminders(inputEl.value);
      if (!list.includes(minutes)) list.push(minutes);
      inputEl.value = list.sort((a, b) => a - b).join(", ");
    });
  }
}

function parseRecurrence(everyValue, unitValue, days, baseDate) {
  const every = Number(everyValue);
  const unit = String(unitValue || "").trim();
  if (!unit || !Number.isFinite(every) || every <= 0) return null;
  if (unit === "week") {
    let list = Array.isArray(days) ? days : [];
    if (list.length === 0) {
      const base = baseDate ? new Date(baseDate) : new Date();
      list = [base.getDay()];
    }
    list = Array.from(new Set(list)).sort((a, b) => a - b);
    return { every: Math.floor(every), unit, days: list };
  }
  return { every: Math.floor(every), unit };
}

function nextDueDate(dueAt, recurrence) {
  const base = dueAt ? new Date(dueAt) : new Date();
  const d = new Date(base);
  const every = recurrence.every;
  switch (recurrence.unit) {
    case "day":
      d.setDate(d.getDate() + every);
      break;
    case "week":
      return nextWeeklyDate(base, every, recurrence.days || []);
    case "month_end":
      d.setDate(1);
      d.setMonth(d.getMonth() + every + 1);
      d.setDate(0);
      break;
    case "month_day": {
      const day = d.getDate();
      d.setDate(1);
      d.setMonth(d.getMonth() + every);
      d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
      break;
    }
    case "year": {
      const day = d.getDate();
      d.setDate(1);
      d.setFullYear(d.getFullYear() + every);
      d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
      break;
    }
    default:
      d.setDate(d.getDate() + every);
  }
  return d.toISOString();
}

function nextDailyDueFrom(baseDate, every) {
  const d = baseDate ? new Date(baseDate) : new Date();
  d.setDate(d.getDate() + every);
  return d.toISOString();
}

function nextWeeklyDate(base, every, days) {
  const baseDate = new Date(base);
  const baseStart = new Date(baseDate);
  baseStart.setHours(0, 0, 0, 0);
  baseStart.setDate(baseStart.getDate() - baseStart.getDay());
  const daysSet = new Set(days && days.length ? days : [baseDate.getDay()]);
  for (let i = 1; i <= 366; i += 1) {
    const candidate = new Date(baseDate);
    candidate.setDate(candidate.getDate() + i);
    const weekStart = new Date(candidate);
    weekStart.setHours(0, 0, 0, 0);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weeksSince = Math.round((weekStart - baseStart) / (7 * 24 * 60 * 60 * 1000));
    if (weeksSince % every !== 0) continue;
    if (daysSet.has(candidate.getDay())) return candidate.toISOString();
  }
  const fallback = new Date(baseDate);
  fallback.setDate(fallback.getDate() + every * 7);
  return fallback.toISOString();
}
function getCategories() {
  const set = new Set((Array.isArray(settings.categories) ? settings.categories : [])
    .map(normalizeCategory)
    .filter(Boolean));
  let hasUncategorized = false;
  for (const t of tasks) {
    if (t.kind !== "task") continue;
    if (t.category) set.add(t.category);
    if (!t.category) hasUncategorized = true;
  }
  return {
    list: Array.from(set).sort((a, b) => a.localeCompare(b)),
    hasUncategorized,
  };
}

function fillCategorySelect(selectEl, inputEl, currentValue) {
  const categories = getCategories().list;
  const normalized = normalizeCategory(currentValue);
  const hasCurrent = normalized && !categories.includes(normalized);
  const options = ["", ...categories];
  if (hasCurrent) options.push(normalized);
  options.push("__new");

  selectEl.innerHTML = "";
  for (const val of options) {
    const opt = document.createElement("option");
    if (val === "") {
      opt.value = "";
      opt.textContent = "Uncategorized";
    } else if (val === "__new") {
      opt.value = "__new";
      opt.textContent = "New...";
    } else {
      opt.value = val;
      opt.textContent = val;
    }
    selectEl.appendChild(opt);
  }

  if (normalized) {
    selectEl.value = normalized;
  } else {
    selectEl.value = "";
  }

  if (selectEl.value === "__new") {
    inputEl.classList.remove("hidden");
  } else {
    inputEl.classList.add("hidden");
  }
}

function wireCategorySelect(selectEl, inputEl) {
  selectEl.addEventListener("change", () => {
    if (selectEl.value === "__new") {
      inputEl.classList.remove("hidden");
      inputEl.focus();
    } else {
      inputEl.classList.add("hidden");
      inputEl.value = "";
    }
  });
}

function getCategoryValue(selectEl, inputEl) {
  if (selectEl.value === "__new") return normalizeCategory(inputEl.value);
  return normalizeCategory(selectEl.value);
}

function toggleWeekdays(selectEl, container) {
  if (!container || !selectEl) return;
  container.classList.toggle("hidden", selectEl.value !== "week");
}

function getWeekdaySelection(container) {
  if (!container) return [];
  const checks = Array.from(container.querySelectorAll("input[type='checkbox']"));
  return checks.filter(c => c.checked).map(c => Number(c.dataset.day));
}

function setWeekdaySelection(container, days) {
  if (!container) return;
  const set = new Set(days || []);
  const checks = Array.from(container.querySelectorAll("input[type='checkbox']"));
  for (const c of checks) {
    c.checked = set.has(Number(c.dataset.day));
  }
}

function renderFilters() {
  const { list: categories, hasUncategorized } = getCategories();
  filterBox.innerHTML = "";

  const allRow = document.createElement("label");
  allRow.className = "tag";
  const allCheck = document.createElement("input");
  allCheck.type = "checkbox";
  allCheck.checked = selectedCategories.size === 0;
  allCheck.addEventListener("change", () => {
    if (allCheck.checked) selectedCategories.clear();
    render();
  });
  allRow.appendChild(allCheck);
  allRow.appendChild(document.createTextNode("All categories"));
  filterBox.appendChild(allRow);

  if (hasUncategorized) {
    const row = document.createElement("label");
    row.className = "tag";
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = selectedCategories.has("");
    check.addEventListener("change", () => {
      if (check.checked) {
        selectedCategories.add("");
      } else {
        selectedCategories.delete("");
      }
      render();
    });
    row.appendChild(check);
    row.appendChild(document.createTextNode("Uncategorized"));
    filterBox.appendChild(row);
  }

  for (const cat of categories) {
    const row = document.createElement("label");
    row.className = "tag";
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = selectedCategories.has(cat);
    check.addEventListener("change", () => {
      if (check.checked) {
        selectedCategories.add(cat);
      } else {
        selectedCategories.delete(cat);
      }
      render();
    });
    row.appendChild(check);
    row.appendChild(document.createTextNode(cat));
    filterBox.appendChild(row);
  }
}

function renderCategoryManager() {
  const { list: categories } = getCategories();
  categoryManage.innerHTML = "";

  if (categories.length > 1) {
    const mergeRow = document.createElement("div");
    mergeRow.className = "manageItem";
    const from = document.createElement("select");
    const to = document.createElement("select");
    for (const cat of categories) {
      const optA = document.createElement("option");
      optA.value = cat;
      optA.textContent = cat;
      from.appendChild(optA);
      const optB = document.createElement("option");
      optB.value = cat;
      optB.textContent = cat;
      to.appendChild(optB);
    }
    to.selectedIndex = 1;
    const mergeBtn = document.createElement("button");
    mergeBtn.className = "ghost";
    mergeBtn.textContent = "Merge";
    mergeBtn.addEventListener("click", () => mergeCategories(from.value, to.value));
    mergeRow.appendChild(document.createTextNode("Merge "));
    mergeRow.appendChild(from);
    mergeRow.appendChild(document.createTextNode(" into "));
    mergeRow.appendChild(to);
    mergeRow.appendChild(mergeBtn);
    categoryManage.appendChild(mergeRow);
  }

  if (categories.length === 0) {
    categoryManage.innerHTML = "<div class='hint'>No categories yet.</div>";
    return;
  }

  for (const cat of categories) {
    const row = document.createElement("div");
    row.className = "manageItem";

    const label = document.createElement("span");
    label.textContent = cat;

    const colorSelect = document.createElement("select");
    const noneOpt = document.createElement("option");
    noneOpt.value = "";
    noneOpt.textContent = "No color";
    colorSelect.appendChild(noneOpt);
    for (const c of CATEGORY_COLORS) {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.label;
      opt.style.background = c.bg;
      opt.style.color = c.text;
      opt.style.border = `1px solid ${c.border}`;
      colorSelect.appendChild(opt);
    }
    colorSelect.value = settings.categoryColors[cat] || "";
    colorSelect.addEventListener("change", () => {
      if (colorSelect.value) settings.categoryColors[cat] = colorSelect.value;
      else delete settings.categoryColors[cat];
      saveSettings();
      render();
    });

    const del = document.createElement("button");
    del.className = "ghost";
    del.textContent = "Delete";
    del.addEventListener("click", () => deleteCategory(cat));

    const right = document.createElement("div");
    right.className = "row";
    right.appendChild(colorSelect);
    right.appendChild(del);

    row.appendChild(label);
    row.appendChild(right);
    categoryManage.appendChild(row);
  }
}

function addCategory() {
  const category = normalizeCategory(newCategoryName.value);
  if (!category) {
    showToast("Enter a category name first.");
    newCategoryName.focus();
    return;
  }
  if (!saveAnyOpenEditor()) return;
  if (getCategories().list.includes(category)) {
    showToast("That category already exists.");
    newCategoryName.focus();
    return;
  }
  settings.categories = [...(Array.isArray(settings.categories) ? settings.categories : []), category];
  saveSettings();
  newCategoryName.value = "";
  render();
  showToast(`Added category "${category}".`);
}

function getCategoryColor(category) {
  const id = settings.categoryColors[category];
  if (!id) return null;
  return CATEGORY_COLORS.find(c => c.id === id) || null;
}

function deleteCategory(cat) {
  const normalized = normalizeCategory(cat);
  if (!normalized) return;
  pushUndo();
  for (const task of tasks) {
    if (normalizeCategory(task.category) === normalized) task.category = "";
  }
  settings.categories = (Array.isArray(settings.categories) ? settings.categories : [])
    .filter(category => normalizeCategory(category) !== normalized);
  selectedCategories.delete(normalized);
  delete settings.categoryColors[normalized];
  save();
  saveSettings();
  render();
}

function mergeCategories(from, to) {
  const src = normalizeCategory(from);
  const dest = normalizeCategory(to);
  if (!src || !dest || src === dest) return;
  pushUndo();
  for (const task of tasks) {
    if (normalizeCategory(task.category) === src) task.category = dest;
  }
  settings.categories = Array.from(new Set([
    ...(Array.isArray(settings.categories) ? settings.categories : []).filter(category => normalizeCategory(category) !== src),
    dest,
  ]));
  if (settings.categoryColors[src] && !settings.categoryColors[dest]) {
    settings.categoryColors[dest] = settings.categoryColors[src];
  }
  delete settings.categoryColors[src];
  selectedCategories.delete(src);
  save();
  saveSettings();
  render();
}

function parseBatchDefaults() {
  const dueAt = batchDue.value ? getDateTimeInputValue(batchDue, true) : null;
  return {
    category: getCategoryValue(batchCategorySelect, batchCategoryNew),
    priority: clampNumber(batchPriority.value, 1, 10, 3),
    difficulty: clampNumber(batchDifficulty.value, 0, 10, 3),
    dueAt,
    invalidDue: !!batchDue.value && !dueAt,
    notify: batchNotify.checked,
    reminders: parseReminders(batchReminders.value),
    recurrence: parseRecurrence(batchRecurEvery.value, batchRecurUnit.value, getWeekdaySelection(batchWeekdays), dueAt),
  };
}
function addTasksFromJot() {
  const lines = jotInput.value
    .split("\n")
    .map(l => l.trim())
    .filter(l => l.length > 0);

  if (lines.length === 0) {
    showToast("Nothing to add.");
    return;
  }

  const defaults = parseBatchDefaults();
  if (defaults.invalidDue) {
    showToast("Use DD/MM, DD/MM/YY, or YYYY-MM-DD for the due date.");
    batchDue.focus();
    return;
  }
  let currentCategory = defaults.category || "";
  let currentIsEvent = false;
  let currentIsHeading = false;
  let currentHeaderDue = null;
  let lastTask = null;
  const now = new Date().toISOString();

  pushUndo();
  for (let line of lines) {
    if (line.endsWith(":")) {
      let header = line.slice(0, -1).trim();
      currentHeaderDue = null;
      if (header.toLowerCase() !== "event" && header.toLowerCase() !== "events" && header.toLowerCase() !== "heading" && header.toLowerCase() !== "headings") {
        const parsedHeader = parseDueFromText(header);
        if (parsedHeader.dueAt && parsedHeader.text) {
          header = parsedHeader.text;
          currentHeaderDue = parsedHeader.dueAt;
        }
      }
      if (header.toLowerCase() === "event" || header.toLowerCase() === "events") {
        currentIsEvent = true;
        currentIsHeading = false;
      } else if (header.toLowerCase() === "heading" || header.toLowerCase() === "headings") {
        currentIsEvent = false;
        currentIsHeading = true;
      } else {
        currentIsEvent = false;
        currentIsHeading = false;
        currentCategory = normalizeCategory(header);
      }
      continue;
    }

    if (line.startsWith("* ")) line = line.slice(2).trim();

    if (line.startsWith("- ") && lastTask) {
      lastTask.subtasks = lastTask.subtasks || [];
      lastTask.subtasks.push({ text: line.slice(2).trim(), done: false });
      continue;
    }

    if (currentIsEvent) {
      const parsedEvent = parseEventLine(line);
      if (!parsedEvent || !parsedEvent.text) continue;
      const task = {
        id: uid(),
        text: parsedEvent.text,
        category: currentCategory,
        priority: defaults.priority,
        difficulty: defaults.difficulty,
        dueAt: null,
        originalDueAt: null,
        notify: false,
        reminders: [],
        recurrence: null,
        notes: "",
        description: "",
        subtasks: [],
        progress: 0,
        completed: false,
        createdAt: now,
        kind: "event",
        eventStart: parsedEvent.start,
        eventEnd: parsedEvent.end,
        location: parsedEvent.location,
      };
      tasks.push(task);
      lastTask = task;
      continue;
    }

    if (currentIsHeading) {
      createCalendarHeading(line, new Date());
      continue;
    }

    const parsed = parseDueFromText(line);
    const task = {
      id: uid(),
      text: parsed.text || (line.startsWith("- ") ? line.slice(2).trim() : line),
      category: currentCategory,
      priority: defaults.priority,
      difficulty: defaults.difficulty,
      dueAt: parsed.dueAt || currentHeaderDue || defaults.dueAt,
      originalDueAt: parsed.dueAt || currentHeaderDue || defaults.dueAt,
      notify: defaults.notify,
      reminders: defaults.reminders,
      recurrence: defaults.recurrence,
      notes: "",
      subtasks: [],
      progress: 0,
      completed: false,
      createdAt: now,
      kind: "task",
      eventStart: null,
      eventEnd: null,
    };
    tasks.push(task);
    lastTask = task;
  }

  jotInput.value = "";
  save();
  scheduleAll();
  render();
}

function toggleComplete(id, done) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  pushUndo();
  if (done && task.recurrence) {
    const completedAt = new Date().toISOString();
    const scheduledDueAt = task.dueAt;
    const completedTask = {
      ...task,
      id: uid(),
      dueAt: scheduledDueAt || completedAt,
      originalDueAt: scheduledDueAt || completedAt,
      recurrence: null,
      recurrenceGhost: true,
      completed: true,
      reopenAt: null,
      notify: false,
      reminders: [],
      subtasks: Array.isArray(task.subtasks) ? task.subtasks.map(st => ({ ...st, done: true })) : [],
      progress: 100,
      createdAt: completedAt,
    };
    tasks.push(completedTask);

    const nextDueAt = task.recurrence.unit === "day"
      ? nextDailyDueFrom(scheduledDueAt || completedAt, task.recurrence.every)
      : nextDueDate(scheduledDueAt || completedAt, task.recurrence);
    task.dueAt = nextDueAt;
    task.originalDueAt = nextDueAt;
    task.completed = false;
    task.reopenAt = null;
    task.recurrenceGhost = false;
    if (Array.isArray(task.subtasks)) {
      for (const st of task.subtasks) st.done = false;
    }
    task.progress = 0;
    showToast("Recurring task completed. Its next occurrence is scheduled.");
  } else {
    task.completed = done;
    if (!done && task.recurrence && task.originalDueAt) {
      task.dueAt = task.originalDueAt;
    }
    if (!done) task.reopenAt = null;
    if (done && Array.isArray(task.subtasks) && task.subtasks.length > 0) {
      for (const st of task.subtasks) st.done = true;
      task.progress = 100;
    }
  }
  save();
  scheduleAll();
  render();
}

function addManualTask() {
  if (!saveAnyOpenEditor()) return;
  const now = new Date().toISOString();
  const task = {
    id: uid(),
    text: "New task",
    category: "",
    priority: 3,
    difficulty: 3,
    dueAt: null,
    originalDueAt: null,
    notify: false,
    reminders: [],
    recurrence: null,
    recurrenceGhost: false,
    manualDraft: true,
    notes: "",
    description: "",
    subtasks: [],
    progress: 0,
    completed: false,
    createdAt: now,
    kind: "task",
    eventStart: null,
    eventEnd: null,
  };
  pushUndo();
  tasks.push(task);
  selectedCategories.clear();
  if (filterRecurring) filterRecurring.checked = false;
  save();
  scheduleAll();
  render();

  const row = Array.from(listEl.children).find(item => item.dataset.id === task.id);
  if (!row) return;
  row.querySelector(".editor").classList.remove("hidden");
  row.classList.add("editing");
  const title = row.querySelector(".editTitle");
  title.focus();
  title.select();
}

function deleteTask(id) {
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return;
  pushUndo();
  const [removed] = tasks.splice(idx, 1);
  lastDeleted = { task: removed, index: idx };
  showUndo(removed.text);
  save();
  scheduleAll();
  render();
}

function updateTask(id, update, recordUndo = true) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  if (recordUndo) pushUndo();
  Object.assign(task, update);
  if (Object.prototype.hasOwnProperty.call(update, "dueAt")) {
    task.originalDueAt = update.dueAt;
  }
  save();
  scheduleAll();
  render();
}

function sortTasks(list) {
  const mode = sortSelect.value;
  const safe = v => v ?? "";
  const num = v => (v == null ? Number.NEGATIVE_INFINITY : Number(v));
  const time = v => (v ? new Date(v).getTime() : Number.POSITIVE_INFINITY);

  const sorted = [...list];
  sorted.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (mode === "difficulty_desc" || mode === "difficulty_asc") {
      const aZero = Number(a.difficulty) === 0;
      const bZero = Number(b.difficulty) === 0;
      if (aZero !== bZero) return aZero ? 1 : -1;
    }
    switch (mode) {
      case "due_asc": return time(a.dueAt) - time(b.dueAt);
      case "due_desc": return time(b.dueAt) - time(a.dueAt);
      case "priority_desc": return num(b.priority) - num(a.priority);
      case "priority_asc": return num(a.priority) - num(b.priority);
      case "difficulty_desc": return num(b.difficulty) - num(a.difficulty);
      case "difficulty_asc": return num(a.difficulty) - num(b.difficulty);
      case "category_desc": return safe(b.category).localeCompare(safe(a.category));
      case "category_asc": return safe(a.category).localeCompare(safe(b.category));
      case "created_asc": return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case "created_desc":
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });
  return sorted;
}

function applyCategoryFilter(list) {
  if (selectedCategories.size === 0) return list;
  return list.filter(t => selectedCategories.has(t.category));
}

function applyRecurringFilter(list) {
  if (!filterRecurring || !filterRecurring.checked) return list;
  return list.filter(t => t.recurrence || (t.completed && t.originalDueAt));
}

function getProgressValue(task) {
  if (Array.isArray(task.subtasks) && task.subtasks.length > 0) {
    const done = task.subtasks.filter(s => s.done).length;
    return Math.round((done / task.subtasks.length) * 100);
  }
  return clampNumber(task.progress ?? 0, 0, 100, 0);
}

function wireInlineNumberPill(pill, task, field, label, min, max) {
  pill.classList.add("inlineNumberPill");
  pill.title = `Click to change ${label.toLowerCase()}`;
  pill.addEventListener("click", e => {
    e.preventDefault();
    e.stopPropagation();
    if (pill.querySelector("input")) return;
    const current = clampNumber(task[field], min, max, min);
    const input = document.createElement("input");
    input.type = "number";
    input.min = min;
    input.max = max;
    input.value = current;
    input.setAttribute("aria-label", label);
    pill.textContent = "";
    pill.appendChild(input);
    input.focus();
    input.select();

    let committed = false;
    const commit = () => {
      if (committed) return;
      committed = true;
      const value = clampNumber(input.value, min, max, current);
      if (value !== current) updateTask(task.id, { [field]: value });
      else pill.textContent = `${label} ${current}`;
    };
    input.addEventListener("keydown", event => {
      if (event.key === "Enter") {
        event.preventDefault();
        commit();
      } else if (event.key === "Escape") {
        committed = true;
        pill.textContent = `${label} ${current}`;
      }
    });
    input.addEventListener("blur", commit);
  });
}

function renderSubtasks(container, task, onChange) {
  if (!container) return;
  container.innerHTML = "";
  if (!Array.isArray(task.subtasks) || task.subtasks.length === 0) {
    container.innerHTML = "<div class='hint'>No subtasks yet.</div>";
    return;
  }
  task.subtasks.forEach((st, idx) => {
    const row = document.createElement("div");
    row.className = "subtaskItem" + (st.done ? " done" : "");
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = !!st.done;
    check.addEventListener("change", () => {
      pushUndo();
      st.done = check.checked;
      if (onChange) onChange();
      renderSubtasks(container, task, onChange);
    });
    const text = document.createElement("span");
    text.textContent = st.text;
    const del = document.createElement("button");
    del.type = "button";
    del.className = "ghost";
    del.textContent = "Remove";
    del.addEventListener("click", e => {
      e.preventDefault();
      e.stopPropagation();
      pushUndo();
      task.subtasks.splice(idx, 1);
      if (onChange) onChange();
      renderSubtasks(container, task, onChange);
    });
    row.appendChild(text);
    row.appendChild(check);
    row.appendChild(del);
    container.appendChild(row);
  });
}

function formatTaskDetails(task) {
  const lines = [];
  if (task.dueAt) {
    if (task.completed && task.recurrence) {
      const reopenDate = task.reopenAt ? new Date(task.reopenAt) : new Date(task.dueAt);
      lines.push(`Reopens: ${reopenDate.toLocaleString()}`);
    } else {
      lines.push(`Due: ${new Date(task.dueAt).toLocaleString()}`);
    }
  } else {
    lines.push("Due: none");
  }
  if (task.reminders && task.reminders.length > 0) {
    lines.push(`Reminders: ${task.reminders.join(", ")} min before`);
  }
  if (task.recurrence) {
    if (task.recurrence.unit === "week" && task.recurrence.days && task.recurrence.days.length) {
      const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const days = task.recurrence.days.map(d => names[d]).join(", ");
      lines.push(`Recurs: every ${task.recurrence.every} week(s) on ${days}`);
    } else if (task.recurrence.unit === "month_end") {
      lines.push(`Recurs: every ${task.recurrence.every} month(s) at end`);
    } else if (task.recurrence.unit === "month_day") {
      lines.push(`Recurs: every ${task.recurrence.every} month(s) same day`);
    } else {
      lines.push(`Recurs: every ${task.recurrence.every} ${task.recurrence.unit}(s)`);
    }
  }
  if (Array.isArray(task.subtasks) && task.subtasks.length > 0) {
    const done = task.subtasks.filter(s => s.done).length;
    lines.push(`Subtasks: ${done}/${task.subtasks.length} done`);
  }
  if (task.notes && task.notes.trim()) {
    const trimmed = task.notes.trim().replace(/\s+/g, " ");
    lines.push(`Notes: ${trimmed.slice(0, 120)}${trimmed.length > 120 ? "..." : ""}`);
  }
  return lines.map(l => `<div>${l}</div>`).join("");
}

function render() {
  fillCategorySelect(batchCategorySelect, batchCategoryNew, getCategoryValue(batchCategorySelect, batchCategoryNew));
  renderFilters();
  renderCategoryManager();
  toggleWeekdays(batchRecurUnit, batchWeekdays);

  const taskItems = tasks.filter(t => t.kind === "task");
  const filtered = applyRecurringFilter(applyCategoryFilter(taskItems));
  const sorted = sortTasks(filtered);
  listEl.innerHTML = "";
  const active = taskItems.filter(t => !t.completed).length;
  const completed = taskItems.filter(t => t.completed).length;
  statsEl.textContent = `Active: ${active} | Done: ${completed} | Total: ${taskItems.length}`;

  if (sorted.length === 0) {
    listEl.innerHTML = "<p class='hint'>No tasks for this filter yet.</p>";
    return;
  }

  for (const task of sorted) {
    const node = itemTpl.content.firstElementChild.cloneNode(true);
    node.dataset.id = task.id;
    const toggle = node.querySelector(".toggle");
    const title = node.querySelector(".title");
    const category = node.querySelector(".category");
    const priority = node.querySelector(".priority");
    const difficulty = node.querySelector(".difficulty");
    const due = node.querySelector(".due");
    const progress = node.querySelector(".progress");
    const warn = node.querySelector(".warn");
    const cornerMark = node.querySelector(".cornerMark");
    const cornerDot = node.querySelector(".cornerDot");

    const editBtn = node.querySelector(".edit");
    const deleteBtn = node.querySelector(".delete");
    const detailsBtn = node.querySelector(".detailsBtn");
    const detailsPane = node.querySelector(".detailsPane");
    const editor = node.querySelector(".editor");

    const editTitle = node.querySelector(".editTitle");
    const editNotes = node.querySelector(".editNotes");
    const editCategorySelect = node.querySelector(".editCategorySelect");
    const editCategoryNew = node.querySelector(".editCategoryNew");
    const editPriority = node.querySelector(".editPriority");
    const editDifficulty = node.querySelector(".editDifficulty");
    const editDue = node.querySelector(".editDue");
    const editNotify = node.querySelector(".editNotify");
    const editReminders = node.querySelector(".editReminders");
    const editRecurEvery = node.querySelector(".editRecurEvery");
    const editRecurUnit = node.querySelector(".editRecurUnit");
    const editWeekdays = node.querySelector(".weekDays");
    const remindPresets = Array.from(node.querySelectorAll(".remindPreset"));
    const duePresets = Array.from(node.querySelectorAll(".duePreset"));
    const duePresetWeekdays = Array.from(node.querySelectorAll(".duePresetWeekday"));
    const editProgress = node.querySelector(".editProgress");
    const subtaskList = node.querySelector(".subtaskList");
    const subtaskInput = node.querySelector(".subtaskInput");
    const addSubtaskBtn = node.querySelector(".addSubtask");
    const saveBtn = node.querySelector(".save");
    const cancelBtn = node.querySelector(".cancel");

    toggle.checked = !!task.completed;
    if (task.completed) node.classList.add("completed");
    if (task.recurrenceGhost) node.classList.add("recurrenceGhost");
    title.textContent = task.text;
    category.textContent = task.category ? `#${task.category}` : "#uncategorized";
    priority.textContent = `Priority ${task.priority ?? 3}`;
    difficulty.textContent = `Difficulty ${task.difficulty ?? 3}`;
    wireInlineNumberPill(priority, task, "priority", "Priority", 1, 10);
    wireInlineNumberPill(difficulty, task, "difficulty", "Difficulty", 0, 10);

    const isHigh = (task.priority ?? 0) >= 10;
    let isOverdue = false;
    let isDueSoon = false;
    if (task.dueAt) {
      const dueDate = new Date(task.dueAt);
      const now = new Date();
      const diffMs = dueDate.getTime() - now.getTime();
      if (diffMs < 0 && !task.completed) isOverdue = true;
      if (diffMs >= 0 && diffMs <= 24 * 60 * 60 * 1000 && !task.completed) isDueSoon = true;
    }
    if (isOverdue) node.classList.add("overdue");
    if (isDueSoon) node.classList.add("due-soon");
    warn.textContent = `${isHigh || isOverdue ? "⚠️" : ""}${task.recurrence ? "☆" : ""}`;

    const color = getCategoryColor(task.category);
    if (color) {
      category.style.background = color.bg;
      category.style.color = color.text;
      category.style.borderColor = color.border;
      node.style.borderLeft = `4px solid ${color.border}`;
    }

    const progressValue = getProgressValue(task);
    progress.textContent = `Progress ${progressValue}%`;
    cornerDot.classList.toggle("hidden", !task.marked);
    cornerMark.addEventListener("click", e => {
      e.preventDefault();
      e.stopPropagation();
      pushUndo();
      task.marked = !task.marked;
      cornerDot.classList.toggle("hidden", !task.marked);
      save();
      renderCalendar();
    });

    if (task.dueAt) {
      const dueDate = new Date(task.dueAt);
      const reopenDate = task.reopenAt ? new Date(task.reopenAt) : dueDate;
      const now = new Date();
      const label = formatDue(dueDate, settings.dueDisplay);
      if (task.completed && task.recurrence) {
        due.textContent = `Reopens ${reopenDate.toLocaleString()}`;
      } else {
        due.textContent = task.recurrence ? formatRecurringDue(task) || label : label;
      }
      due.classList.add("due");
      if (dueDate < now && !task.completed) due.classList.add("overdue");
    } else {
      due.textContent = "No deadline";
    }

    toggle.addEventListener("change", e => toggleComplete(task.id, e.target.checked));
    deleteBtn.addEventListener("click", () => deleteTask(task.id));
    editBtn.addEventListener("click", () => {
      const open = document.querySelector(".item.editing");
      if (open && open !== node) {
        const save = open.querySelector(".save");
        if (save) save.click();
      }
      const willOpen = editor.classList.contains("hidden");
      editor.classList.toggle("hidden");
      node.classList.toggle("editing", willOpen);
    });

    editTitle.value = task.text;
    editNotes.value = task.notes || "";
    fillCategorySelect(editCategorySelect, editCategoryNew, task.category || "");
    editPriority.value = task.priority ?? 3;
    editDifficulty.value = task.difficulty ?? 3;
    setDateTimeInputDisplay(editDue, task.dueAt);
    wireDateTimeInput(editDue);
    editNotify.checked = !!task.notify;
    editReminders.value = (task.reminders || []).join(", ");
    editRecurEvery.value = task.recurrence ? task.recurrence.every : "";
    editRecurUnit.value = task.recurrence ? task.recurrence.unit : "";
    setWeekdaySelection(editWeekdays, task.recurrence && task.recurrence.days ? task.recurrence.days : []);
    toggleWeekdays(editRecurUnit, editWeekdays);
    editProgress.value = progressValue;
    editProgress.disabled = Array.isArray(task.subtasks) && task.subtasks.length > 0;

    const updateSubtaskUI = () => {
      task.progress = getProgressValue(task);
      progress.textContent = `Progress ${task.progress}%`;
      detailsPane.innerHTML = formatTaskDetails(task);
      save();
    };

    const addPendingSubtask = (recordUndo = true) => {
      const text = subtaskInput.value.trim();
      if (!text) return false;
      if (recordUndo) pushUndo();
      task.subtasks = task.subtasks || [];
      task.subtasks.push({ text, done: false });
      updateSubtaskUI();
      subtaskInput.value = "";
      renderSubtasks(subtaskList, task, updateSubtaskUI);
      return true;
    };

    renderSubtasks(subtaskList, task, updateSubtaskUI);
    addSubtaskBtn.addEventListener("click", () => addPendingSubtask());
    subtaskInput.addEventListener("keydown", e => {
      if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        addPendingSubtask();
      }
    });

    wireCategorySelect(editCategorySelect, editCategoryNew);
    wireReminderPresets(editReminders, remindPresets);

    editRecurUnit.addEventListener("change", () => toggleWeekdays(editRecurUnit, editWeekdays));
    detailsPane.innerHTML = formatTaskDetails(task);
    detailsBtn.addEventListener("click", e => {
      e.preventDefault();
      detailsPane.classList.toggle("hidden");
    });
    editDue.addEventListener("change", () => normalizeDueTimeOnChange(editDue));
    for (const btn of duePresets) {
      btn.addEventListener("click", () => setDueTo(editDue, btn.dataset.days));
    }
    for (const btn of duePresetWeekdays) {
      btn.addEventListener("click", () => setDueToNextWeekday(editDue, btn.dataset.weekday));
    }

    saveBtn.addEventListener("click", () => {
      const dueAt = editDue.value ? getDateTimeInputValue(editDue, true) : null;
      if (editDue.value && !dueAt) {
        showToast("Use DD/MM, DD/MM/YY, or YYYY-MM-DD for the due date.");
        editDue.focus();
        return;
      }
      lastEditedId = task.id;
      pushUndo();
      addPendingSubtask(false);
      updateTask(task.id, {
        text: editTitle.value.trim() || task.text,
        notes: editNotes.value,
        category: getCategoryValue(editCategorySelect, editCategoryNew),
        priority: clampNumber(editPriority.value, 1, 10, 3),
        difficulty: clampNumber(editDifficulty.value, 0, 10, 3),
        dueAt,
        manualDraft: false,
        notify: editNotify.checked,
        reminders: parseReminders(editReminders.value),
        recurrence: parseRecurrence(editRecurEvery.value, editRecurUnit.value, getWeekdaySelection(editWeekdays), dueAt),
        progress: clampNumber(editProgress.value, 0, 100, 0),
      }, false);
      editor.classList.add("hidden");
      node.classList.remove("editing");
    });

    cancelBtn.addEventListener("click", e => {
      e.preventDefault();
      e.stopPropagation();
      if (task.manualDraft) {
        deleteTask(task.id);
        return;
      }
      editor.classList.add("hidden");
      node.classList.remove("editing");
      save();
    });

    listEl.appendChild(node);
    if (lastEditedId && task.id === lastEditedId) {
      node.classList.add("pulse");
      requestAnimationFrame(() => {
        node.scrollIntoView({ block: "center", behavior: "smooth" });
      });
      setTimeout(() => node.classList.remove("pulse"), 700);
      lastEditedId = null;
    }
  }
  renderEvents();
  renderCalendar();
}

function toLocalInputValue(iso) {
  const d = new Date(iso);
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function normalizeDueInput(value) {
  const trimmed = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return `${trimmed}T23:59`;
  }
  return trimmed;
}

function normalizeFlexibleDate(value) {
  const text = String(value || "").trim();
  if (!text) return "";

  let year;
  let month;
  let day;
  const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const slash = text.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2}|\d{4}))?$/);
  if (iso) {
    [, year, month, day] = iso;
  } else if (slash) {
    [, day, month, year] = slash;
    year = year ? (year.length === 2 ? 2000 + Number(year) : Number(year)) : new Date().getFullYear();
  } else {
    return null;
  }

  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (date.getFullYear() !== Number(year) || date.getMonth() !== Number(month) - 1 || date.getDate() !== Number(day)) return null;
  return toLocalDateKey(date);
}

function normalizeFlexibleDateTime(value, endOfDay = false) {
  const text = String(value || "").trim();
  if (!text) return "";

  if (/^today$/i.test(text)) {
    const today = new Date();
    today.setHours(endOfDay ? 23 : 0, endOfDay ? 59 : 0, 0, 0);
    return today.toISOString();
  }

  let year;
  let month;
  let day;
  let hour;
  let minute;
  const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:T|\s)(\d{1,2}):(\d{2})$/);
  const slash = text.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2}|\d{4}))?(?:\s+(\d{1,2}):(\d{2}))?$/);
  if (iso) {
    [, year, month, day, hour, minute] = iso;
  } else if (slash) {
    [, day, month, year, hour, minute] = slash;
    year = year ? (year.length === 2 ? 2000 + Number(year) : Number(year)) : new Date().getFullYear();
  } else {
    return null;
  }

  hour = hour === undefined ? (endOfDay ? 23 : 0) : Number(hour);
  minute = minute === undefined ? (endOfDay ? 59 : 0) : Number(minute);
  const date = new Date(Number(year), Number(month) - 1, Number(day), hour, minute, 0, 0);
  if (date.getFullYear() !== Number(year) || date.getMonth() !== Number(month) - 1 || date.getDate() !== Number(day)
    || date.getHours() !== hour || date.getMinutes() !== minute) return null;
  return date.toISOString();
}

const MONTH_ABBREVIATIONS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDateTimeForDisplay(iso) {
  const d = new Date(iso);
  const pad = n => String(n).padStart(2, "0");
  return `${pad(d.getDate())} ${MONTH_ABBREVIATIONS[d.getMonth()]} ${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatDateTimeForEditing(iso) {
  const d = new Date(iso);
  const pad = n => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function setDateTimeInputDisplay(inputEl, iso) {
  if (!inputEl) return;
  inputEl.dataset.friendlyDateTime = "true";
  inputEl.dataset.dateValue = iso || "";
  inputEl.value = iso ? formatDateTimeForDisplay(iso) : "";
}

function wireDateTimeInput(inputEl) {
  if (!inputEl) return;
  inputEl.dataset.friendlyDateTime = "true";
  inputEl.addEventListener("focus", () => {
    const iso = inputEl.dataset.dateValue;
    if (!iso) return;
    inputEl.value = formatDateTimeForEditing(iso);
    inputEl.dataset.dateValue = "";
  });
}

function getDateTimeInputValue(inputEl, endOfDay = false) {
  return inputEl.dataset.dateValue || normalizeFlexibleDateTime(inputEl.value, endOfDay);
}

function toLocalDateKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function startOfWeek(d) {
  const s = new Date(d);
  s.setHours(0, 0, 0, 0);
  s.setDate(s.getDate() - s.getDay());
  return s;
}

function nthWeekdayOfMonth(year, month, weekday, nth) {
  const first = new Date(year, month, 1);
  const offset = (weekday - first.getDay() + 7) % 7;
  const day = 1 + offset + (nth - 1) * 7;
  const date = new Date(year, month, day);
  if (date.getMonth() !== month) return null;
  return date;
}

function getNextEventOccurrence(ev, fromDate = new Date()) {
  const baseStart = new Date(ev.eventStart);
  if (!ev.recurrence) return baseStart;
  const untilDate = ev.recurrence.until ? new Date(ev.recurrence.until + "T23:59:59") : null;
  const except = new Set(Array.isArray(ev.recurrence.except) ? ev.recurrence.except : []);
  const durationMs = new Date(ev.eventEnd).getTime() - baseStart.getTime();

  const tryDate = (d) => {
    const occ = new Date(d);
    occ.setHours(baseStart.getHours(), baseStart.getMinutes(), baseStart.getSeconds(), baseStart.getMilliseconds());
    return occ;
  };

  const now = new Date(fromDate);
  if (ev.recurrence.unit === "week") {
    const every = clampNumber(ev.recurrence.every, 1, 2, 1);
    const days = (ev.recurrence.days && ev.recurrence.days.length) ? ev.recurrence.days : [baseStart.getDay()];
    const anchorWeek = startOfWeek(baseStart);
    for (let i = 0; i < 366; i += 1) {
      const d = new Date(now);
      d.setDate(d.getDate() + i);
      if (!days.includes(d.getDay())) continue;
      const weekIndex = Math.round((startOfWeek(d).getTime() - anchorWeek.getTime()) / 604800000);
      if (weekIndex % every !== 0) continue;
      const occStart = tryDate(d);
      if (occStart.getTime() < baseStart.getTime()) continue;
      if (untilDate && occStart.getTime() > untilDate.getTime()) return null;
      if (except.has(toLocalDateKey(occStart))) continue;
      if (occStart.getTime() >= now.getTime()) return occStart;
    }
    return tryDate(now);
  }

  if (ev.recurrence.unit === "month_day") {
    const day = clampNumber(ev.recurrence.day, 1, 31, baseStart.getDate());
    for (let i = 0; i < 24; i += 1) {
      const date = new Date(now.getFullYear(), now.getMonth() + i, day);
      if (date.getMonth() !== (now.getMonth() + i) % 12) continue;
      const occStart = tryDate(date);
      if (occStart.getTime() < baseStart.getTime()) continue;
      if (untilDate && occStart.getTime() > untilDate.getTime()) return null;
      if (except.has(toLocalDateKey(occStart))) continue;
      if (occStart.getTime() >= now.getTime()) return occStart;
    }
  }

  if (ev.recurrence.unit === "month_nth") {
    const nth = clampNumber(ev.recurrence.nth, 1, 4, 1);
    const weekday = clampNumber(ev.recurrence.weekday, 0, 6, baseStart.getDay());
    for (let i = 0; i < 24; i += 1) {
      const y = now.getFullYear();
      const m = now.getMonth() + i;
      const date = nthWeekdayOfMonth(y, m, weekday, nth);
      if (!date) continue;
      const occStart = tryDate(date);
      if (occStart.getTime() < baseStart.getTime()) continue;
      if (untilDate && occStart.getTime() > untilDate.getTime()) return null;
      if (except.has(toLocalDateKey(occStart))) continue;
      if (occStart.getTime() >= now.getTime()) return occStart;
    }
  }

  if (ev.recurrence.unit === "year") {
    const monthIndex = clampNumber(ev.recurrence.month, 0, 11, baseStart.getMonth());
    const day = clampNumber(ev.recurrence.day, 1, 31, baseStart.getDate());
    for (let i = 0; i < 5; i += 1) {
      const y = now.getFullYear() + i;
      const date = new Date(y, monthIndex, day);
      if (date.getMonth() !== monthIndex) continue;
      const occStart = tryDate(date);
      if (occStart.getTime() < baseStart.getTime()) continue;
      if (untilDate && occStart.getTime() > untilDate.getTime()) return null;
      if (except.has(toLocalDateKey(occStart))) continue;
      if (occStart.getTime() >= now.getTime()) return occStart;
    }
  }

  return baseStart;
}

function timeOptions() {
  return { hour: "2-digit", minute: "2-digit" };
}

function setDueTo(inputEl, daysAhead) {
  if (!inputEl) return;
  const d = new Date();
  d.setDate(d.getDate() + Number(daysAhead));
  d.setHours(23, 59, 0, 0);
  const iso = d.toISOString();
  if (inputEl.dataset.friendlyDateTime === "true") setDateTimeInputDisplay(inputEl, iso);
  else inputEl.value = toLocalInputValue(iso);
}

function setDueToNextWeekday(inputEl, weekday) {
  if (!inputEl) return;
  const target = Number(weekday);
  const now = new Date();
  const today = now.getDay();
  let daysAhead = (target - today + 7) % 7;
  if (daysAhead === 0) daysAhead = 7;
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  d.setHours(23, 59, 0, 0);
  const iso = d.toISOString();
  if (inputEl.dataset.friendlyDateTime === "true") setDateTimeInputDisplay(inputEl, iso);
  else inputEl.value = toLocalInputValue(iso);
}

function normalizeDueTimeOnChange(inputEl) {
  if (!inputEl || !inputEl.value) return;
  const val = inputEl.value;
  if (/T00:00$/.test(val)) {
    inputEl.value = val.replace(/T00:00$/, "T23:59");
  }
}

function addCurrentYearToDates(text) {
  const year = String(new Date().getFullYear()).slice(-2);
  return text.replace(/(^|[^\d/])(\d{1,2})\/(\d{1,2})(?=$|[\s-])/g, `$1$2/$3/${year}`);
}

function parseDueFromText(text) {
  const match = text.match(/\(([^)]+)\)\s*$/);
  if (!match) return { text, dueAt: null };
  const content = addCurrentYearToDates(match[1].trim());
  const dateTime = content.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2})\s+(\d{1,2}):(\d{2})$/);
  const dateOnly = content.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2})$/);
  const timeOnly = content.match(/^(\d{1,2}):(\d{2})$/);

  let dueAt = null;
  if (dateTime) {
    const [_, dd, mm, yy, hh, min] = dateTime;
    const yyyy = 2000 + Number(yy);
    const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd), Number(hh), Number(min), 0, 0);
    dueAt = d.toISOString();
  } else if (dateOnly) {
    const [_, dd, mm, yy] = dateOnly;
    const yyyy = 2000 + Number(yy);
    const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd), 23, 59, 0, 0);
    dueAt = d.toISOString();
  } else if (timeOnly) {
    const [_, hh, min] = timeOnly;
    const d = new Date();
    d.setHours(Number(hh), Number(min), 0, 0);
    dueAt = d.toISOString();
  }

  const trimmed = text.replace(/\([^)]+\)\s*$/, "").trim();
  return { text: trimmed, dueAt };
}

function parseEventLine(text) {
  const locationMatch = text.match(/@\s*(.+?)\s*$/);
  const location = locationMatch ? locationMatch[1].trim() : "";
  const eventText = locationMatch ? text.slice(0, locationMatch.index).trim() : text.trim();
  const match = eventText.match(/\(([^)]+)\)\s*$/);
  const content = match ? addCurrentYearToDates(match[1].trim()) : "";
  const dateOnly = content.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2})$/);
  const dateRange = content.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2})\s*-\s*(\d{1,2})\/(\d{1,2})\/(\d{2})$/);
  const shortDateRange = content.match(/^(\d{1,2})\s*-\s*(\d{1,2})\/(\d{1,2})\/(\d{2})$/);
  const dateTime = content.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2})\s+(\d{1,2}):(\d{2})$/);
  const dateTimeRange = content.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2})\s+(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$/);
  const dateTimeToDateTime = content.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2})\s+(\d{1,2}):(\d{2})\s*-\s*(\d{1,2})\/(\d{1,2})\/(\d{2})\s+(\d{1,2}):(\d{2})$/);
  const timeOnly = content.match(/^(\d{1,2}):(\d{2})$/);
  const timeRange = content.match(/^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$/);

  let start = null;
  let end = null;
  if (dateOnly) {
    const [_, dd, mm, yy] = dateOnly;
    const yyyy = 2000 + Number(yy);
    start = new Date(yyyy, Number(mm) - 1, Number(dd), 0, 0, 0, 0);
    end = new Date(yyyy, Number(mm) - 1, Number(dd), 23, 59, 0, 0);
  } else if (dateRange) {
    const [_, dd1, mm1, yy1, dd2, mm2, yy2] = dateRange;
    const y1 = 2000 + Number(yy1);
    const y2 = 2000 + Number(yy2);
    start = new Date(y1, Number(mm1) - 1, Number(dd1), 0, 0, 0, 0);
    end = new Date(y2, Number(mm2) - 1, Number(dd2), 23, 59, 0, 0);
  } else if (shortDateRange) {
    const [_, dd1, dd2, mm, yy] = shortDateRange;
    const yyyy = 2000 + Number(yy);
    start = new Date(yyyy, Number(mm) - 1, Number(dd1), 0, 0, 0, 0);
    end = new Date(yyyy, Number(mm) - 1, Number(dd2), 23, 59, 0, 0);
  } else if (dateTime) {
    const [_, dd, mm, yy, hh, min] = dateTime;
    const yyyy = 2000 + Number(yy);
    start = new Date(yyyy, Number(mm) - 1, Number(dd), Number(hh), Number(min), 0, 0);
    end = new Date(start.getTime() + 30 * 60000);
  } else if (dateTimeRange) {
    const [_, dd, mm, yy, hh1, min1, hh2, min2] = dateTimeRange;
    const yyyy = 2000 + Number(yy);
    start = new Date(yyyy, Number(mm) - 1, Number(dd), Number(hh1), Number(min1), 0, 0);
    end = new Date(yyyy, Number(mm) - 1, Number(dd), Number(hh2), Number(min2), 0, 0);
  } else if (dateTimeToDateTime) {
    const [_, dd1, mm1, yy1, hh1, min1, dd2, mm2, yy2, hh2, min2] = dateTimeToDateTime;
    const y1 = 2000 + Number(yy1);
    const y2 = 2000 + Number(yy2);
    start = new Date(y1, Number(mm1) - 1, Number(dd1), Number(hh1), Number(min1), 0, 0);
    end = new Date(y2, Number(mm2) - 1, Number(dd2), Number(hh2), Number(min2), 0, 0);
  } else if (timeRange) {
    const [_, hh1, min1, hh2, min2] = timeRange;
    const today = new Date();
    start = new Date(today.getFullYear(), today.getMonth(), today.getDate(), Number(hh1), Number(min1), 0, 0);
    end = new Date(today.getFullYear(), today.getMonth(), today.getDate(), Number(hh2), Number(min2), 0, 0);
  } else if (timeOnly) {
    const [_, hh, min] = timeOnly;
    const today = new Date();
    start = new Date(today.getFullYear(), today.getMonth(), today.getDate(), Number(hh), Number(min), 0, 0);
    end = new Date(start.getTime() + 30 * 60000);
  }

  if (!start || !end) {
    const today = new Date();
    const s = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0, 0);
    const e = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 0, 0);
    start = s;
    end = e;
  }
  const trimmed = match ? eventText.replace(/\([^)]+\)\s*$/, "").trim() : eventText;
  return { text: trimmed, start: start.toISOString(), end: end.toISOString(), location };
}

function parseCalendarHeadingLine(text, baseDate = new Date()) {
  const source = text.trim();
  const match = source.match(/^(.*?)\s*\(([^()]*)\)\s*$/);
  const title = (match ? match[1] : source).trim();
  const rule = (match ? match[2] : "").trim();
  if (!title) return null;
  const base = new Date(baseDate);
  base.setHours(0, 0, 0, 0);
  let recurrence = null;
  if (/^\d+$/.test(rule)) {
    recurrence = { unit: "heading_day", every: Math.max(1, Number(rule)) };
  } else if (rule) {
    const [weekdayText, untilText] = rule.split(",").map(part => part.trim());
    const weekdayMap = { su: 0, sun: 0, m: 1, mo: 1, mon: 1, tu: 2, tue: 2, tues: 2, w: 3, we: 3, wed: 3, th: 4, thu: 4, thur: 4, f: 5, fr: 5, fri: 5, sa: 6, sat: 6 };
    const weekday = weekdayMap[weekdayText.toLowerCase()];
    if (weekday !== undefined) {
      recurrence = { unit: "heading_week", weekday };
      if (untilText) recurrence.until = normalizeFlexibleDate(untilText) || null;
    }
  }
  return { text: title, headingDate: toLocalDateKey(base), recurrence };
}

function createCalendarHeading(text, baseDate) {
  const parsed = parseCalendarHeadingLine(text, baseDate);
  if (!parsed) return false;
  tasks.push({ id: uid(), kind: "calendar_heading", createdAt: new Date().toISOString(), ...parsed });
  save();
  renderCalendar();
  return true;
}

function updateCalendarHeading(id, text, baseDate) {
  const heading = tasks.find(t => t.id === id && t.kind === "calendar_heading");
  if (!heading) return;
  if (!text.trim()) {
    tasks = tasks.filter(t => t.id !== id);
  } else {
    const parsed = parseCalendarHeadingLine(text, baseDate);
    if (!parsed) return;
    Object.assign(heading, parsed);
  }
  save();
  renderCalendar();
}

function saveCalendarHeadingsForDay(headings, text, baseDate) {
  const lines = text.split("\n").map(line => line.trim()).filter(Boolean);
  const existing = headings.map(heading => tasks.find(t => t.id === heading.id)).filter(Boolean);
  const count = Math.max(lines.length, existing.length);
  for (let i = 0; i < count; i += 1) {
    if (i < lines.length && i < existing.length) {
      const parsed = parseCalendarHeadingLine(lines[i], baseDate);
      if (parsed) Object.assign(existing[i], parsed);
    } else if (i < lines.length) {
      const parsed = parseCalendarHeadingLine(lines[i], baseDate);
      if (parsed) tasks.push({ id: uid(), kind: "calendar_heading", createdAt: new Date().toISOString(), ...parsed });
    } else {
      tasks = tasks.filter(t => t.id !== existing[i].id);
    }
  }
  save();
  renderCalendar();
}

function formatCalendarHeadingEditor(heading) {
  if (heading.recurrence?.unit === "heading_day") return `${heading.text} (${heading.recurrence.every || 1})`;
  if (heading.recurrence?.unit === "heading_week") {
    const names = ["Su", "M", "Tu", "W", "Th", "F", "Sa"];
    let rule = names[heading.recurrence.weekday] || "M";
    if (heading.recurrence.until) {
      const [year, month, day] = heading.recurrence.until.split("-");
      rule += `, ${day}/${month}`;
      if (Number(year) !== new Date().getFullYear()) rule += `/${year.slice(-2)}`;
    }
    return `${heading.text} (${rule})`;
  }
  return heading.text;
}

function formatDue(date, mode) {
  const now = new Date();
  if (mode === "absolute_date") {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `Due ${y}-${m}-${d}`;
  }

  if (mode === "countdown") {
    const diffMs = date.getTime() - now.getTime();
    const diffMin = Math.round(diffMs / 60000);
    const absMin = Math.abs(diffMin);
    let value;
    let unit;
    if (absMin >= 10080) {
      value = Math.round(diffMin / 10080);
      unit = "week";
    } else if (absMin >= 1440) {
      value = Math.round(diffMin / 1440);
      unit = "day";
    } else if (absMin >= 60) {
      value = Math.round(diffMin / 60);
      unit = "hour";
    } else {
      value = diffMin;
      unit = "minute";
    }
    const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
    return `Due ${rtf.format(value, unit)}`;
  }

  if (mode === "day_date") {
    const fmt = new Intl.DateTimeFormat(undefined, {
      weekday: "long",
      day: "2-digit",
      month: "short",
    });
    return `Due ${fmt.format(date)}`;
  }

  if (mode === "relative") {
    const diffDays = Math.round((date.getTime() - now.getTime()) / 86400000);
    const timeFmt = new Intl.DateTimeFormat(undefined, timeOptions());
    const dateFmt = new Intl.DateTimeFormat(undefined, { month: "short", day: "2-digit" });
    if (diffDays === 0) return `Due Today, ${timeFmt.format(date)} (${dateFmt.format(date)})`;
    if (diffDays === 1) return `Due Tomorrow, ${timeFmt.format(date)} (${dateFmt.format(date)})`;
    if (diffDays === -1) return `Due Yesterday, ${timeFmt.format(date)} (${dateFmt.format(date)})`;
    const weekdayFmt = new Intl.DateTimeFormat(undefined, { weekday: "long" });
    const weekday = weekdayFmt.format(date);
    const prefix = diffDays > 1 && diffDays <= 7 ? "Next" : diffDays < -1 && diffDays >= -7 ? "Last" : "";
    const rel = prefix ? `${prefix} ${weekday}` : weekday;
    return `Due ${rel}, ${timeFmt.format(date)} (${dateFmt.format(date)})`;
  }

  return `Due ${date.toLocaleString()}`;
}

function formatRecurringDue(task) {
  if (!task.recurrence || !task.dueAt) return null;
  const date = new Date(task.dueAt);
  if (Number.isNaN(date.getTime())) return null;
  const recurrence = task.recurrence;
  const every = Math.max(1, Number(recurrence.every) || 1);
  const time = `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  const interval = every === 1 ? "" : `${every} `;

  switch (recurrence.unit) {
    case "day":
      return every === 1 ? `Due ${time}` : `Due every ${interval}days, ${time}`;
    case "week": {
      const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const days = (recurrence.days && recurrence.days.length ? recurrence.days : [date.getDay()])
        .map(Number)
        .filter(day => Number.isInteger(day) && day >= 0 && day < names.length)
        .map(day => names[day]);
      if (days.length === 0) days.push(names[date.getDay()]);
      const dayText = days.join(", ");
      const schedule = every === 1 ? `every ${dayText}` : `every ${every} weeks on ${dayText}`;
      return `Due ${schedule}, ${time}`;
    }
    case "month_end":
      return `Due at the end of every ${interval}month${every === 1 ? "" : "s"}, ${time}`;
    case "month_day":
      return `Due every ${interval}month${every === 1 ? "" : "s"} on day ${date.getDate()}, ${time}`;
    case "year": {
      const month = new Intl.DateTimeFormat(undefined, { month: "long" }).format(date);
      return `Due every ${interval}year${every === 1 ? "" : "s"} on ${month} ${date.getDate()}, ${time}`;
    }
    default:
      return null;
  }
}

function showUndo(text) {
  undoText.textContent = `Deleted: ${text}`;
  undoBar.classList.remove("hidden");
  clearTimeout(undoTimer);
  undoTimer = setTimeout(() => {
    undoBar.classList.add("hidden");
    lastDeleted = null;
  }, 5000);
}

function undoDelete() {
  if (!lastDeleted) return;
  undoLastChange();
  lastDeleted = null;
  undoBar.classList.add("hidden");
}

function handleUndoShortcut(e) {
  if (pinboardInput && e.target === pinboardInput) return;
  if (noteTitle && e.target === noteTitle) return;
  if (noteBody && e.target === noteBody) return;
  if (jotInput && e.target === jotInput) return;
  if (eventJotInput && e.target === eventJotInput) return;
  const key = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && key === "z" && !e.shiftKey) {
    e.preventDefault();
    if (lastDeleted) undoDelete();
    else undoLastChange();
  } else if ((e.ctrlKey || e.metaKey) && (key === "y" || (key === "z" && e.shiftKey))) {
    e.preventDefault();
    redoLastChange();
  }
}

function saveOpenEditor() {
  const editing = document.querySelector(".item.editing");
  if (!editing) return false;
  const save = editing.querySelector(".save");
  if (save) {
    save.click();
    return true;
  }
  return false;
}

function saveAnyOpenEditor() {
  if (document.querySelector(".item.editing")) {
    saveOpenEditor();
    if (document.querySelector(".item.editing")) return false;
  }
  if (document.querySelector(".item.eventEditing")) {
    saveOpenEventEditor();
    if (document.querySelector(".item.eventEditing")) return false;
  }
  return true;
}

function saveOpenEventEditor() {
  const editing = document.querySelector(".item.eventEditing");
  if (!editing) return false;
  const save = editing.querySelector(".evSave");
  if (save) {
    save.click();
    return true;
  }
  return false;
}

function scheduleAll() {
  timers.forEach(t => {
    if (Array.isArray(t)) t.forEach(x => clearTimeout(x));
    else clearTimeout(t);
  });
  timers = new Map();

  if (Notification.permission !== "granted") return;

  const now = Date.now();
  for (const task of tasks) {
    if (!task.notify || !task.dueAt || task.completed) continue;
    const due = new Date(task.dueAt).getTime();
    if (due <= now) continue;
    const reminders = Array.isArray(task.reminders) ? task.reminders : [];
    const scheduleTimes = [0, ...reminders];
    const taskTimers = [];
    for (const minutes of scheduleTimes) {
      const fireAt = due - minutes * 60000;
      if (fireAt <= now) continue;
      const delay = fireAt - now;
      const timer = setTimeout(() => notify(task, minutes), delay);
      taskTimers.push(timer);
    }
    if (taskTimers.length > 0) timers.set(task.id, taskTimers);
  }
}

function extendMarkedTasks() {
  let changed = false;
  const now = Date.now();
  for (const task of tasks) {
    if (!task.marked || !task.dueAt || task.completed) continue;
    const dueDate = new Date(task.dueAt);
    if (dueDate.getTime() > now) continue;
    while (dueDate.getTime() <= now) {
      dueDate.setDate(dueDate.getDate() + 1);
    }
    task.dueAt = dueDate.toISOString();
    changed = true;
  }
  return changed;
}

function refreshRecurringTasks() {
  let changed = false;
  const now = Date.now();
  for (const task of tasks) {
    if (!task.recurrence || !task.completed || !task.dueAt) continue;
    const reopenTime = task.reopenAt ? new Date(task.reopenAt).getTime() : new Date(task.dueAt).getTime();
    if (reopenTime <= now) {
      task.completed = false;
      task.reopenAt = null;
      if (Array.isArray(task.subtasks)) {
        for (const st of task.subtasks) st.done = false;
      }
      task.progress = 0;
      changed = true;
    }
  }
  return changed;
}

function notify(task, minutesBefore) {
  if (Notification.permission !== "granted") return;
  const suffix = minutesBefore ? ` (in ${minutesBefore} min)` : "";
  new Notification("Task due", {
    body: `${task.text}${suffix}`,
    tag: task.id,
  });
}

function initNotifications() {
  if (!("Notification" in window)) {
    showToast("Notifications not supported in this browser.");
    return;
  }

  if (Notification.permission === "granted") {
    showToast("Notifications already enabled.");
    scheduleAll();
    return;
  }

  Notification.requestPermission().then(result => {
    if (result === "granted") {
      showToast("Notifications enabled.");
      scheduleAll();
    } else {
      showToast("Notifications blocked.");
    }
  });
}

function exportData() {
  const payload = { tasks, notes, settings };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "tdbg-backup.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function importData(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      pushUndo();
      if (data.tasks && Array.isArray(data.tasks)) {
        tasks = normalizeTasks(data.tasks);
      }
      if (data.notes && Array.isArray(data.notes)) {
        notes = data.notes;
        activeNoteId = notes.length ? notes[0].id : null;
      }
      if (data.settings) {
        settings = { dueDisplay: "absolute_date", categoryColors: {}, ...data.settings };
      }
      save();
      saveNotes();
      saveSettings();
      scheduleAll();
      render();
      renderNotes();
      showToast("Imported.");
    } catch {
      showToast("Import failed.");
    }
  };
  reader.readAsText(file);
}

function renderNotes() {
  notesList.innerHTML = "";
  if (notes.length === 0) {
    notesList.innerHTML = "<div class='hint'>No notes yet.</div>";
    noteTitle.value = "";
    noteBody.value = "";
    noteStatus.textContent = "";
    return;
  }

  for (const note of notes) {
    const item = document.createElement("div");
    item.className = "noteItem" + (note.id === activeNoteId ? " active" : "");
    item.dataset.id = note.id;
    item.textContent = note.title || "Untitled";
    item.addEventListener("click", () => {
      if (item.dataset.justDragged === "true") {
        delete item.dataset.justDragged;
        return;
      }
      activeNoteId = note.id;
      loadActiveNote();
      renderNotes();
    });
    let holdTimer = null;
    let dragging = false;
    let dropIndicator = null;
    let ghost = null;
    let grabOffsetX = 0;
    let grabOffsetY = 0;
    let targetIndex = -1;
    let fromIndex = -1;
    let otherItems = [];
    let activePointerId = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;

    const updateDrag = (clientX, clientY) => {
      if (ghost) {
        ghost.style.left = `${clientX - grabOffsetX}px`;
        ghost.style.top = `${clientY - grabOffsetY}px`;
      }
      if (clientY < 40 && window.scrollY > 0) {
        window.scrollBy(0, -12);
      } else if (clientY > window.innerHeight - 40) {
        window.scrollBy(0, 12);
      }

      let nextIndex = otherItems.length;
      for (let i = 0; i < otherItems.length; i += 1) {
        const box = otherItems[i].getBoundingClientRect();
        if (clientY < box.top + box.height / 2) {
          nextIndex = i;
          break;
        }
      }
      targetIndex = nextIndex;
      if (!dropIndicator) return;
      if (targetIndex === fromIndex) {
        dropIndicator.classList.add("hidden");
        return;
      }
      dropIndicator.classList.remove("hidden");
      if (targetIndex < fromIndex) {
        const ref = otherItems[targetIndex];
        dropIndicator.style.top = `${ref.offsetTop - 5}px`;
      } else {
        const ref = otherItems[targetIndex - 1];
        dropIndicator.style.top = `${ref.offsetTop + ref.offsetHeight + 3}px`;
      }
    };

    const beginDrag = (clientX, clientY) => {
      if (dragging) return;
      dragging = true;
      clearTimeout(holdTimer);
      holdTimer = null;

      try {
        if (activePointerId !== null) item.setPointerCapture(activePointerId);
      } catch {}

      const allItems = Array.from(notesList.querySelectorAll(".noteItem"));
      fromIndex = allItems.indexOf(item);
      otherItems = allItems.filter(node => node !== item);
      targetIndex = fromIndex;

      const rect = item.getBoundingClientRect();
      grabOffsetX = clientX - rect.left;
      grabOffsetY = clientY - rect.top;

      ghost = item.cloneNode(true);
      ghost.classList.add("noteDragGhost");
      ghost.style.width = `${rect.width}px`;
      ghost.style.left = `${rect.left}px`;
      ghost.style.top = `${rect.top}px`;
      document.body.appendChild(ghost);

      item.classList.add("dragging");
      dropIndicator = document.createElement("div");
      dropIndicator.className = "noteDropIndicator hidden";
      notesList.appendChild(dropIndicator);

      updateDrag(clientX, clientY);
    };

    const cleanupListeners = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", finishDrag);
      window.removeEventListener("pointercancel", finishDrag);
      window.removeEventListener("blur", finishDrag);
    };

    const onPointerMove = e => {
      if (e.pointerId !== activePointerId) return;
      lastX = e.clientX;
      lastY = e.clientY;
      if (!dragging) {
        if (Math.hypot(e.clientX - startX, e.clientY - startY) >= 8) {
          beginDrag(e.clientX, e.clientY);
        }
        return;
      }
      e.preventDefault();
      updateDrag(e.clientX, e.clientY);
    };

    const finishDrag = e => {
      if (e.type !== "blur" && e.pointerId !== activePointerId) return;
      clearTimeout(holdTimer);
      holdTimer = null;
      cleanupListeners();
      try {
        if (activePointerId !== null && item.hasPointerCapture(activePointerId)) {
          item.releasePointerCapture(activePointerId);
        }
      } catch {}
      activePointerId = null;
      if (!dragging) return;
      dragging = false;
      item.classList.remove("dragging");
      ghost?.remove();
      ghost = null;
      dropIndicator?.remove();
      dropIndicator = null;

      item.dataset.justDragged = "true";
      setTimeout(() => {
        delete item.dataset.justDragged;
      }, 0);

      if (targetIndex !== -1 && targetIndex !== fromIndex) {
        const [moved] = notes.splice(fromIndex, 1);
        notes.splice(targetIndex, 0, moved);
        saveNotes();
        renderNotes();
      }
    };

    item.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      holdTimer = setTimeout(() => beginDrag(lastX, lastY), 250);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", finishDrag);
      window.addEventListener("pointercancel", finishDrag);
      window.addEventListener("blur", finishDrag);
    });
    notesList.appendChild(item);
  }

  loadActiveNote();
}

function loadActiveNote() {
  const note = notes.find(n => n.id === activeNoteId);
  if (!note) return;
  noteTitle.value = note.title || "";
  noteBody.value = note.content || "";
}

function saveActiveNote() {
  const note = notes.find(n => n.id === activeNoteId);
  if (!note) return;
  note.title = noteTitle.value.trim();
  note.content = noteBody.value;
  note.updatedAt = new Date().toISOString();
  saveNotes();
  noteStatus.textContent = "Saved";
  setTimeout(() => (noteStatus.textContent = ""), 1200);
  renderNotes();
}

function createNote() {
  const note = { id: uid(), title: "Untitled", content: "", updatedAt: new Date().toISOString() };
  notes.unshift(note);
  activeNoteId = note.id;
  saveNotes();
  renderNotes();
}

function deleteNote() {
  if (!activeNoteId) return;
  notes = notes.filter(n => n.id !== activeNoteId);
  activeNoteId = notes.length ? notes[0].id : null;
  saveNotes();
  renderNotes();
}

function scheduleNoteSave() {
  clearTimeout(saveNoteTimer);
  saveNoteTimer = setTimeout(saveActiveNote, 500);
}

function handleBulletAuto(e) {
  const value = noteBody.value;
  const start = noteBody.selectionStart;
  const lineStart = value.lastIndexOf("\n", start - 1) + 1;
  const line = value.slice(lineStart, start);
  if (e.key === "Tab" && /^\s*[-*]\s+/.test(line)) {
    e.preventDefault();
    const before = value.slice(0, start);
    const after = value.slice(noteBody.selectionEnd);
    noteBody.value = `${before}   ${after}`;
    noteBody.selectionStart = noteBody.selectionEnd = start + 3;
    scheduleNoteSave();
    return;
  }
  if (e.key !== "Enter") return;
  const bulletMatch = line.match(/^\s*[-*]\s+/);
  const numberMatch = line.match(/^\s*(\d+)\.\s+/);
  if (!bulletMatch && !numberMatch) return;
  e.preventDefault();
  let insert = "\n";
  if (numberMatch) {
    const nextNum = Number(numberMatch[1]) + 1;
    insert += line.replace(numberMatch[1], String(nextNum)).match(/^\s*\d+\.\s+/)[0];
  } else {
    insert += bulletMatch[0];
  }
  const before = value.slice(0, start);
  const after = value.slice(noteBody.selectionEnd);
  noteBody.value = before + insert + after;
  const pos = start + insert.length;
  noteBody.selectionStart = noteBody.selectionEnd = pos;
  scheduleNoteSave();
}

function switchTab(targetId) {
  for (const tab of tabs) {
    tab.classList.toggle("active", tab.dataset.page === targetId);
  }
  tasksPage.classList.toggle("hidden", targetId !== "tasksPage");
  if (eventsPage) eventsPage.classList.toggle("hidden", targetId !== "eventsPage");
  notesPage.classList.toggle("hidden", targetId !== "notesPage");
  const calendarPage = document.getElementById("calendarPage");
  if (calendarPage) calendarPage.classList.toggle("hidden", targetId !== "calendarPage");
}

function openCalendarEntry(entry) {
  if (!entry.id) return;
  if (entry.kind === "event") {
    switchTab("eventsPage");
    renderEvents();
  } else {
    selectedCategories.clear();
    if (filterRecurring) filterRecurring.checked = false;
    switchTab("tasksPage");
    render();
  }

  requestAnimationFrame(() => {
    const container = entry.kind === "event"
      ? document.querySelector("#eventsPage")
      : document.querySelector("#tasksPage");
    const item = Array.from(container.querySelectorAll(".item[data-id]")).find(node => node.dataset.id === entry.id);
    if (!item) return;
    item.classList.remove("pulse");
    void item.offsetWidth;
    item.classList.add("pulse", "calendarJump");
    item.scrollIntoView({ block: "center", behavior: "smooth" });
    setTimeout(() => item.classList.remove("pulse", "calendarJump"), 1200);
  });
}

addJotBtn.addEventListener("click", addTasksFromJot);
clearJotBtn.addEventListener("click", () => (jotInput.value = ""));
if (jotInput) {
  jotInput.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      addTasksFromJot();
    }
  });
}
notifyBtn.addEventListener("click", initNotifications);
exportBtn.addEventListener("click", exportData);
importInput.addEventListener("change", e => {
  const file = e.target.files && e.target.files[0];
  if (file) importData(file);
});

sortSelect.addEventListener("change", render);
dueDisplaySelect.addEventListener("change", () => {
  settings.dueDisplay = dueDisplaySelect.value;
  saveSettings();
  render();
});
undoBtn.addEventListener("click", undoDelete);

wireCategorySelect(batchCategorySelect, batchCategoryNew);
wireReminderPresets(batchReminders, batchPresets);
if (filterRecurring) filterRecurring.addEventListener("change", render);

batchRecurUnit.addEventListener("change", () => toggleWeekdays(batchRecurUnit, batchWeekdays));
wireDateTimeInput(batchDue);
batchDue.addEventListener("change", () => normalizeDueTimeOnChange(batchDue));
for (const btn of batchDuePresets) {
  btn.addEventListener("click", () => {
    if (Number(btn.dataset.days) === 0) {
      batchDue.dataset.dateValue = "";
      batchDue.value = "Today";
      return;
    }
    setDueTo(batchDue, btn.dataset.days);
  });
}

for (const tab of tabs) {
  tab.addEventListener("click", () => switchTab(tab.dataset.page));
}

newNoteBtn.addEventListener("click", createNote);
saveNoteBtn.addEventListener("click", saveActiveNote);
deleteNoteBtn.addEventListener("click", deleteNote);
noteTitle.addEventListener("input", scheduleNoteSave);
noteBody.addEventListener("input", scheduleNoteSave);
noteBody.addEventListener("keydown", handleBulletAuto);
document.addEventListener("keydown", handleUndoShortcut);
document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    if (saveOpenEditor()) e.preventDefault();
  }
});
document.addEventListener("click", e => {
  // If any editor is open, clicking outside saves + closes it.
  if (!e.target.closest(".editor")) {
    if (!e.target.closest(".item.editing")) saveOpenEditor();
    if (!e.target.closest(".item.eventEditing")) saveOpenEventEditor();
  }
});

if (dueDisplaySelect) {
  dueDisplaySelect.value = settings.dueDisplay || "absolute_date";
}
if (eventOrderSelect) {
  eventOrderSelect.value = settings.eventOrder || "closest";
  eventOrderSelect.addEventListener("change", () => {
    settings.eventOrder = eventOrderSelect.value;
    saveSettings();
    renderEvents();
  });
}
if (restoreYesterdayBtn) {
  restoreYesterdayBtn.addEventListener("click", restoreYesterdaySnapshot);
}

render();
renderNotes();
scheduleAll();
maybeDailySnapshot();
setInterval(() => {
  const markedChanged = extendMarkedTasks();
  const recurringChanged = refreshRecurringTasks();
  const changed = markedChanged || recurringChanged;
  const editing = document.querySelector(".item.editing");
  if (!editing) {
    if (changed) save();
    if (changed) scheduleAll();
    render();
  }
  maybeDailySnapshot();
}, 300000);
renderCalendar();
renderEvents();

function renderCalendar() {
  if (!calendarGrid || !calLabel) return;
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  calLabel.textContent = calendarMonth.toLocaleString(undefined, { month: "long", year: "numeric" });

  const first = new Date(year, month, 1);
  const startDay = first.getDay();
  const startDate = new Date(year, month, 1 - startDay);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const lastDayOfMonth = new Date(year, month, daysInMonth);
  const trailingDays = lastDayOfMonth.getDay() === 6 ? 7 : (6 - lastDayOfMonth.getDay());
  const totalCells = startDay + daysInMonth + trailingDays;
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + totalCells - 1);
  endDate.setHours(23, 59, 59, 999);

  const daysMap = buildCalendarMap(year, month, startDate, endDate);

  const header = document.createElement("div");
  header.className = "calendarHeader";
  ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].forEach(d => {
    const el = document.createElement("div");
    el.textContent = d;
    header.appendChild(el);
  });

  calendarGrid.innerHTML = "";
  calendarGrid.appendChild(header);

  const daysWrap = document.createElement("div");
  daysWrap.className = "calendarDays";

  const createCalendarEntry = entry => {
    const row = document.createElement("div");
    row.className = "calendarItem"
      + (entry.kind === "event" ? " event" : "")
      + (entry.completed ? " done" : "")
      + (entry.recurrenceGhost ? " recurrenceGhost" : "")
      + (entry.overdue ? " overdue" : "")
      + (entry.marked ? " marked" : "")
      + (entry.overlap ? " overlap" : "");
    row.dataset.id = entry.id || "";
    row.addEventListener("dblclick", () => openCalendarEntry(entry));
    const title = document.createElement("div");
    title.className = "calendarItemTitle";
    title.textContent = entry.text;
    row.appendChild(title);
    if (entry.time) {
      const time = document.createElement("small");
      time.textContent = entry.time;
      row.appendChild(time);
    }
    if (entry.location) {
      const location = document.createElement("small");
      location.className = "calendarLocation";
      location.textContent = `📍 ${entry.location}`;
      row.appendChild(location);
    }
    return row;
  };

  for (let i = 0; i < totalCells; i += 1) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    const key = toLocalDateKey(d);
    const cell = document.createElement("div");
    const todayKey = toLocalDateKey(new Date());
    cell.className = "calendarCell" + (d.getMonth() === month ? "" : " other") + (key === todayKey ? " today" : "");
    const num = document.createElement("div");
    num.className = "dayNum";
    num.textContent = d.getDate();
    cell.appendChild(num);

    const headings = (daysMap.get(key) || []).filter(entry => entry.kind === "heading");
    const headingBox = document.createElement("textarea");
    headingBox.className = "calendarHeadingBox";
    headingBox.rows = Math.max(1, headings.length);
    headingBox.placeholder = "heading (day, til when)";
    headingBox.setAttribute("aria-label", "Calendar headings");
    headingBox.value = headings.map(heading => heading.text).join("\n");
    headingBox.addEventListener("focus", () => {
      headingBox.value = headings.map(heading => heading.editorText || heading.text).join("\n");
    });
    headingBox.addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        headingBox.blur();
      }
    });
    headingBox.addEventListener("blur", () => saveCalendarHeadingsForDay(headings, headingBox.value, d));
    cell.appendChild(headingBox);

    const items = document.createElement("div");
    items.className = "calendarItems";
    const entries = (daysMap.get(key) || []).filter(entry => entry.kind !== "heading").sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const aTime = Number.isFinite(a.timeKey) ? a.timeKey : Number.POSITIVE_INFINITY;
      const bTime = Number.isFinite(b.timeKey) ? b.timeKey : Number.POSITIVE_INFINITY;
      if (aTime !== bTime) return aTime - bTime;
      if (a.kind === b.kind) return 0;
      return a.kind === "event" ? -1 : 1;
    });
    {
      const dayStartMs = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      const dayEndMs = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
      const evs = entries
        .filter(e => e.kind === "event" && Number.isFinite(e.timeKey) && Number.isFinite(e.endKey))
        .map(e => ({ e, s: Math.max(e.timeKey, dayStartMs), f: Math.min(e.endKey, dayEndMs) }));
      for (let a = 0; a < evs.length; a += 1) {
        for (let b = a + 1; b < evs.length; b += 1) {
          if (evs[a].s < evs[b].f && evs[b].s < evs[a].f) {
            evs[a].e.overlap = true;
            evs[b].e.overlap = true;
          }
        }
      }
    }
    let moreBtn = null;
    for (const entry of entries.slice(0, 7)) {
      items.appendChild(createCalendarEntry(entry));
    }
    if (entries.length > 7) {
      const overflow = document.createElement("div");
      overflow.className = "calendarOverflow hidden";
      for (const entry of entries.slice(7)) {
        overflow.appendChild(createCalendarEntry(entry));
      }
      items.appendChild(overflow);

      moreBtn = document.createElement("button");
      moreBtn.type = "button";
      moreBtn.className = "ghost calendarMore";
      moreBtn.textContent = `More (${entries.length - 7})`;
      moreBtn.addEventListener("click", () => {
        const isHidden = overflow.classList.toggle("hidden");
        moreBtn.textContent = isHidden ? `More (${entries.length - 7})` : "Show less";
      });
    }
    cell.appendChild(items);
    if (moreBtn) cell.appendChild(moreBtn);
    daysWrap.appendChild(cell);
  }

  calendarGrid.appendChild(daysWrap);
}

function buildCalendarMap(year, month, rangeStart, rangeEnd) {
  const days = new Map();
  const now = new Date();
  const monthStart = new Date(year, month, 1, 0, 0, 0, 0);
  const monthEnd = new Date(year, month + 1, 0, 23, 59, 59, 999);
  const effectiveStart = rangeStart ? new Date(rangeStart) : new Date(monthStart);
  effectiveStart.setHours(0, 0, 0, 0);
  const effectiveEnd = rangeEnd ? new Date(rangeEnd) : new Date(monthEnd);
  effectiveEnd.setHours(23, 59, 59, 999);
  const rangeStartDay = new Date(effectiveStart);
  rangeStartDay.setHours(0, 0, 0, 0);
  const rangeEndDay = new Date(effectiveEnd);
  rangeEndDay.setHours(0, 0, 0, 0);
  const monthsInRange = [];
  {
    const cursor = new Date(effectiveStart.getFullYear(), effectiveStart.getMonth(), 1);
    const lastMonth = new Date(effectiveEnd.getFullYear(), effectiveEnd.getMonth(), 1);
    while (cursor <= lastMonth) {
      monthsInRange.push({ y: cursor.getFullYear(), m: cursor.getMonth() });
      cursor.setMonth(cursor.getMonth() + 1);
    }
  }
  for (const t of tasks) {
    if (t.kind === "calendar_heading" && t.headingDate) {
      const base = new Date(`${t.headingDate}T00:00:00`);
      for (let d = new Date(rangeStartDay); d <= rangeEndDay; d.setDate(d.getDate() + 1)) {
        if (d.getTime() < base.getTime()) continue;
        const key = toLocalDateKey(d);
        let occurs = toLocalDateKey(d) === t.headingDate;
        if (t.recurrence?.unit === "heading_day") {
          const daysSince = Math.round((d.getTime() - base.getTime()) / 86400000);
          occurs = daysSince >= 0 && daysSince % (t.recurrence.every || 1) === 0;
        } else if (t.recurrence?.unit === "heading_week") {
          occurs = d.getDay() === t.recurrence.weekday;
        }
        if (t.recurrence?.until && key > t.recurrence.until) occurs = false;
        if (occurs) {
          if (!days.has(key)) days.set(key, []);
          days.get(key).push({ kind: "heading", id: t.id, text: t.text, editorText: formatCalendarHeadingEditor(t) });
        }
      }
      continue;
    }
    if (t.kind === "event" && t.eventStart && t.eventEnd) {
      const baseStart = new Date(t.eventStart);
      const baseEnd = new Date(t.eventEnd);
      const durationMs = baseEnd.getTime() - baseStart.getTime();
      const except = new Set(Array.isArray(t.recurrence && t.recurrence.except) ? t.recurrence.except : []);

      const addEventOccurrence = (occStart, occEnd) => {
        const cur = new Date(occStart);
        cur.setHours(0, 0, 0, 0);
        const last = new Date(occEnd);
        last.setHours(0, 0, 0, 0);
        while (cur <= last) {
          const key = toLocalDateKey(cur);
          if (!days.has(key)) days.set(key, []);
          if (!except.has(key)) {
            const temp = { eventStart: occStart.toISOString(), eventEnd: occEnd.toISOString() };
            days.get(key).push({
              kind: "event",
              id: t.id,
              text: t.text,
              completed: false,
              time: formatEventTime(temp, key),
              timeKey: occStart.getTime(),
              endKey: occEnd.getTime(),
              location: t.location || "",
            });
          }
          cur.setDate(cur.getDate() + 1);
        }
      };

      if (t.recurrence) {
        if (t.recurrence.unit === "week") {
          const every = clampNumber(t.recurrence.every, 1, 2, 1);
          const daysOfWeek = (t.recurrence.days && t.recurrence.days.length)
            ? t.recurrence.days
            : [baseStart.getDay()];
          const anchorWeek = startOfWeek(baseStart);
          for (let d = new Date(rangeStartDay); d <= rangeEndDay; d.setDate(d.getDate() + 1)) {
            if (!daysOfWeek.includes(d.getDay())) continue;
            const weekIndex = Math.round((startOfWeek(d).getTime() - anchorWeek.getTime()) / 604800000);
            if (weekIndex % every !== 0) continue;
            const occStart = new Date(d);
            occStart.setHours(baseStart.getHours(), baseStart.getMinutes(), baseStart.getSeconds(), baseStart.getMilliseconds());
            const occEnd = new Date(occStart.getTime() + durationMs);
            if (occStart.getTime() < baseStart.getTime()) continue;
            if (!t.recurrence.until || occStart.getTime() <= new Date(t.recurrence.until + "T23:59:59").getTime()) {
              addEventOccurrence(occStart, occEnd);
            }
          }
        } else {
          const addEventOnDate = date => {
            if (!date) return;
            const occStart = new Date(date);
            occStart.setHours(baseStart.getHours(), baseStart.getMinutes(), baseStart.getSeconds(), baseStart.getMilliseconds());
            const occEnd = new Date(occStart.getTime() + durationMs);
            if (occStart.getTime() < baseStart.getTime()) return;
            if (!t.recurrence.until || occStart.getTime() <= new Date(t.recurrence.until + "T23:59:59").getTime()) {
              addEventOccurrence(occStart, occEnd);
            }
          };

          if (t.recurrence.unit === "month_day") {
            const day = clampNumber(t.recurrence.day, 1, 31, baseStart.getDate());
            for (const { y, m } of monthsInRange) {
              const date = new Date(y, m, day);
              if (date.getMonth() === m) addEventOnDate(date);
            }
          } else if (t.recurrence.unit === "month_nth") {
            const nth = clampNumber(t.recurrence.nth, 1, 4, 1);
            const weekday = clampNumber(t.recurrence.weekday, 0, 6, baseStart.getDay());
            for (const { y, m } of monthsInRange) {
              addEventOnDate(nthWeekdayOfMonth(y, m, weekday, nth));
            }
          } else if (t.recurrence.unit === "year") {
            const monthIndex = clampNumber(t.recurrence.month, 0, 11, baseStart.getMonth());
            const day = clampNumber(t.recurrence.day, 1, 31, baseStart.getDate());
            for (const { y, m } of monthsInRange) {
              if (monthIndex === m) {
                const date = new Date(y, monthIndex, day);
                if (date.getMonth() === monthIndex) addEventOnDate(date);
              }
            }
          }
        }
      } else {
        addEventOccurrence(baseStart, baseEnd);
      }
    } else if (t.dueAt) {
      const pushTaskEntry = (dateObj, completed, overdue) => {
        const key = toLocalDateKey(dateObj);
        if (!days.has(key)) days.set(key, []);
        days.get(key).push({
          kind: "task",
          id: t.id,
          text: t.text,
          completed,
          overdue,
          recurrenceGhost: !!t.recurrenceGhost,
          time: formatTaskTime({ dueAt: dateObj.toISOString() }),
          timeKey: dateObj.getTime(),
          marked: !!t.marked,
        });
      };

      const dueDate = new Date(t.dueAt);
      const isOverdue = !t.completed && dueDate.getTime() < now.getTime();
      if (t.recurrence) {
        if (t.completed && t.originalDueAt && t.originalDueAt !== t.dueAt) {
          const origDate = new Date(t.originalDueAt);
          if (!Number.isNaN(origDate.getTime())) {
            pushTaskEntry(origDate, true, false);
          }
          pushTaskEntry(dueDate, false, dueDate.getTime() < now.getTime());
        } else {
          pushTaskEntry(dueDate, !!t.completed, isOverdue);
        }

        let curIso = t.dueAt;
        const seenKeys = new Set([toLocalDateKey(dueDate)]);
        for (let step = 0; step < 2000; step += 1) {
          const nextIso = t.recurrence.unit === "day"
            ? nextDailyDueFrom(curIso, t.recurrence.every)
            : nextDueDate(curIso, t.recurrence);
          if (!nextIso || nextIso === curIso) break;
          const nextDate = new Date(nextIso);
          if (Number.isNaN(nextDate.getTime()) || nextDate.getTime() > effectiveEnd.getTime()) break;
          const nextKey = toLocalDateKey(nextDate);
          if (!seenKeys.has(nextKey)) {
            seenKeys.add(nextKey);
            if (nextDate.getTime() >= effectiveStart.getTime()) {
              pushTaskEntry(nextDate, false, false);
            }
          }
          curIso = nextIso;
        }
      } else {
        pushTaskEntry(dueDate, !!t.completed, isOverdue);
      }
    }
  }
  return days;
}

function formatTaskTime(t) {
  if (!t.dueAt) return "";
  const d = new Date(t.dueAt);
  return d.toLocaleTimeString([], timeOptions());
}

function formatEventTime(t, key) {
  if (!t.eventStart || !t.eventEnd) return "";
  const start = new Date(t.eventStart);
  const end = new Date(t.eventEnd);
  const dayStart = new Date(key + "T00:00:00");
  const opts = timeOptions();
  const isSameDay = start.getFullYear() === end.getFullYear()
    && start.getMonth() === end.getMonth()
    && start.getDate() === end.getDate();
  const isAllDay = isSameDay
    && start.getHours() === 0 && start.getMinutes() === 0
    && end.getHours() === 23 && end.getMinutes() === 59;
  if (isAllDay) return "All day";

  if (isSameDay) {
    return `${start.toLocaleTimeString([], opts)} - ${end.toLocaleTimeString([], opts)}`;
  }
  const startIsDay = start.getFullYear() === dayStart.getFullYear()
    && start.getMonth() === dayStart.getMonth()
    && start.getDate() === dayStart.getDate();
  const endIsDay = end.getFullYear() === dayStart.getFullYear()
    && end.getMonth() === dayStart.getMonth()
    && end.getDate() === dayStart.getDate();
  if (startIsDay) return `From ${start.toLocaleTimeString([], opts)}`;
  if (endIsDay) return `Until ${end.toLocaleTimeString([], opts)}`;
  return "All day";
}

function addFromEventJot() {
  if (!eventJotInput) return;
  const text = eventJotInput.value;
  if (!text.trim() || /^event:?\s*$/i.test(text.trim())) {
    resetEventJot();
    showToast("Add an event first.");
    return;
  }
  const prev = jotInput.value;
  jotInput.value = text;
  addTasksFromJot();
  resetEventJot();
  jotInput.value = prev;
  renderEvents();
}

function addManualEvent() {
  if (!saveAnyOpenEditor()) return;
  const start = new Date();
  const end = new Date(start.getTime() + 30 * 60000);
  const event = {
    id: uid(),
    text: "New event",
    category: "",
    priority: 3,
    difficulty: 3,
    dueAt: null,
    originalDueAt: null,
    notify: false,
    reminders: [],
    recurrence: null,
    notes: "",
    description: "",
    subtasks: [],
    progress: 0,
    completed: false,
    createdAt: start.toISOString(),
    kind: "event",
    manualDraft: true,
    eventStart: start.toISOString(),
    eventEnd: end.toISOString(),
    location: "",
  };
  pushUndo();
  tasks.push(event);
  save();
  renderEvents();
  renderCalendar();

  const row = Array.from(eventList.children).find(item => item.dataset.id === event.id);
  if (!row) return;
  row.querySelector(".editor").classList.remove("hidden");
  row.classList.add("eventEditing");
  const title = row.querySelector(".evTitle");
  title.focus();
  title.select();
}

function resetEventJot() {
  if (!eventJotInput) return;
  eventJotInput.value = "event:\n";
  eventJotInput.selectionStart = eventJotInput.selectionEnd = eventJotInput.value.length;
}

function renderEvents() {
  if (!eventList) return;
  const events = tasks.filter(t => t.kind === "event");
  const now = new Date();
  const upcoming = [];
  const past = [];
  for (const ev of events) {
    if (!ev.recurrence && ev.eventEnd && new Date(ev.eventEnd).getTime() < now.getTime()) past.push(ev);
    else upcoming.push(ev);
  }

  const order = (settings.eventOrder || "closest");
  const sortByClosest = (a, b) => {
    const aNext = getNextEventOccurrence(a);
    const bNext = getNextEventOccurrence(b);
    const aTime = aNext ? aNext.getTime() : Number.POSITIVE_INFINITY;
    const bTime = bNext ? bNext.getTime() : Number.POSITIVE_INFINITY;
    return aTime - bTime;
  };
  const sortByRecent = (a, b) => (new Date(b.createdAt || b.eventStart).getTime() - new Date(a.createdAt || a.eventStart).getTime());
  const sortFn = order === "recent" ? sortByRecent : sortByClosest;
  upcoming.sort(sortFn);
  past.sort(order === "recent"
    ? sortByRecent
    : (a, b) => new Date(b.eventEnd || b.eventStart).getTime() - new Date(a.eventEnd || a.eventStart).getTime()
  );

  eventList.innerHTML = "";
  if (upcoming.length === 0) {
    eventList.innerHTML = "<div class='hint'>No upcoming events.</div>";
  }

  if (pastEventList) pastEventList.innerHTML = "";
  if (pastEventsTitle && pastEventList) {
    const showPast = past.length > 0;
    pastEventsTitle.classList.toggle("hidden", !showPast);
    pastEventList.classList.toggle("hidden", !showPast);
  }

  const renderEventRow = (ev, container) => {
    const row = document.createElement("div");
    row.className = "item";
    row.dataset.id = ev.id;
    if (!ev.recurrence && ev.eventEnd && new Date(ev.eventEnd).getTime() < Date.now()) {
      row.classList.add("completed");
    }
    row.innerHTML = `
      <div class="itemHead">
        <span class="title eventTitle"></span>
        ${ev.recurrence ? '<div class="warn" aria-label="Recurring event">☆</div>' : ""}
      </div>
      <div class="meta">
        <span class="pill due eventDates"></span>
      </div>
      ${ev.location ? '<div class="meta eventLocationMeta"><span class="pill eventLocation"></span></div>' : ""}
      ${ev.description ? `<div class="eventDescription isCollapsed"></div><button class="ghost eventReadMore hidden" type="button">Read more</button>` : ""}
      <div class="row">
        <button class="ghost evEdit">Edit</button>
        <button class="ghost evDelete">Delete</button>
      </div>
      <div class="editor hidden">
        <input class="evTitle" type="text" />
        <input class="evLocation" type="text" placeholder="Location" />
        <textarea class="evDescription" placeholder="Description"></textarea>
        <div class="form">
          <label>Start
            <input class="evStart" type="text" inputmode="numeric" placeholder="DD/MM[/YY] HH:MM" />
          </label>
          <label>End
            <input class="evEnd" type="text" inputmode="numeric" placeholder="DD/MM[/YY] HH:MM" />
          </label>
        </div>
        <div class="form">
          <label>Recurrence
            <select class="evRecurType">
              <option value="none">None</option>
              <option value="week">Weekly</option>
              <option value="month_day">Monthly (date)</option>
              <option value="month_nth">Monthly (nth weekday)</option>
              <option value="year">Yearly (date)</option>
            </select>
          </label>
        </div>
        <div class="form evUntilWrap hidden">
          <label>Repeat until
            <input class="evUntil" type="text" inputmode="numeric" placeholder="DD/MM[/YY]" />
          </label>
        </div>
        <div class="form evExceptWrap hidden">
          <div class="row space">
            <label>Skip date
              <input class="evExceptDate" type="text" inputmode="numeric" placeholder="DD/MM[/YY]" />
            </label>
            <button type="button" class="ghost evExceptAdd">Skip</button>
          </div>
          <div class="row evExceptList"></div>
        </div>
        <div class="form evWeekWrap hidden">
          <label>Every
            <input class="evRecurEvery" type="number" min="1" max="2" step="1" />
            <span class="hint">week(s)</span>
          </label>
          <div class="weekdays evWeekdays">
            <label><input type="checkbox" data-day="0" />Sun</label>
            <label><input type="checkbox" data-day="1" />Mon</label>
            <label><input type="checkbox" data-day="2" />Tue</label>
            <label><input type="checkbox" data-day="3" />Wed</label>
            <label><input type="checkbox" data-day="4" />Thu</label>
            <label><input type="checkbox" data-day="5" />Fri</label>
            <label><input type="checkbox" data-day="6" />Sat</label>
          </div>
        </div>
        <div class="form evMonthDayWrap hidden">
          <label>Day of month
            <input class="evMonthDay" type="number" min="1" max="31" />
          </label>
        </div>
        <div class="form evMonthNthWrap hidden">
          <label>Week
            <select class="evMonthNth">
              <option value="1">1st</option>
              <option value="2">2nd</option>
              <option value="3">3rd</option>
              <option value="4">4th</option>
            </select>
          </label>
          <label>Weekday
            <select class="evMonthWeekday">
              <option value="0">Sunday</option>
              <option value="1">Monday</option>
              <option value="2">Tuesday</option>
              <option value="3">Wednesday</option>
              <option value="4">Thursday</option>
              <option value="5">Friday</option>
              <option value="6">Saturday</option>
            </select>
          </label>
        </div>
        <div class="form evYearWrap hidden">
          <label>Month
            <select class="evYearMonth">
              <option value="0">January</option>
              <option value="1">February</option>
              <option value="2">March</option>
              <option value="3">April</option>
              <option value="4">May</option>
              <option value="5">June</option>
              <option value="6">July</option>
              <option value="7">August</option>
              <option value="8">September</option>
              <option value="9">October</option>
              <option value="10">November</option>
              <option value="11">December</option>
            </select>
          </label>
          <label>Day
            <input class="evYearDay" type="number" min="1" max="31" />
          </label>
        </div>
        <div class="row">
          <button class="evSave">Save</button>
          <button class="ghost evCancel">Cancel</button>
        </div>
      </div>
    `;
    const editor = row.querySelector(".editor");
    const title = row.querySelector(".evTitle");
    const titleDisplay = row.querySelector(".eventTitle");
    const datesDisplay = row.querySelector(".eventDates");
    const locationDisplay = row.querySelector(".eventLocation");
    const location = row.querySelector(".evLocation");
    const description = row.querySelector(".evDescription");
    const eventDescription = row.querySelector(".eventDescription");
    const readMoreBtn = row.querySelector(".eventReadMore");
    const start = row.querySelector(".evStart");
    const end = row.querySelector(".evEnd");
    const recurType = row.querySelector(".evRecurType");
    const recurEvery = row.querySelector(".evRecurEvery");
    const recurWeekdays = row.querySelector(".evWeekdays");
    const weekWrap = row.querySelector(".evWeekWrap");
    const monthDayWrap = row.querySelector(".evMonthDayWrap");
    const monthNthWrap = row.querySelector(".evMonthNthWrap");
    const monthDay = row.querySelector(".evMonthDay");
    const monthNth = row.querySelector(".evMonthNth");
    const monthWeekday = row.querySelector(".evMonthWeekday");
    const yearWrap = row.querySelector(".evYearWrap");
    const yearMonth = row.querySelector(".evYearMonth");
    const yearDay = row.querySelector(".evYearDay");
    const untilWrap = row.querySelector(".evUntilWrap");
    const untilInput = row.querySelector(".evUntil");
    const exceptWrap = row.querySelector(".evExceptWrap");
    const exceptDate = row.querySelector(".evExceptDate");
    const exceptAdd = row.querySelector(".evExceptAdd");
    const exceptList = row.querySelector(".evExceptList");

    if (eventDescription) eventDescription.textContent = ev.description || "";
    titleDisplay.textContent = ev.text;
    datesDisplay.textContent = `${new Date(ev.eventStart).toLocaleString()} - ${new Date(ev.eventEnd).toLocaleString()}`;
    if (locationDisplay) locationDisplay.textContent = `📍: ${ev.location}`;
    title.value = ev.text;
    location.value = ev.location || "";
    description.value = ev.description || "";
    setDateTimeInputDisplay(start, ev.eventStart);
    setDateTimeInputDisplay(end, ev.eventEnd);
    wireDateTimeInput(start);
    wireDateTimeInput(end);
    recurType.value = "none";
    recurEvery.value = 1;
    monthDay.value = new Date(ev.eventStart).getDate();
    monthNth.value = 1;
    monthWeekday.value = new Date(ev.eventStart).getDay();
    yearMonth.value = new Date(ev.eventStart).getMonth();
    yearDay.value = new Date(ev.eventStart).getDate();
    setWeekdaySelection(recurWeekdays, [new Date(ev.eventStart).getDay()]);

    if (ev.recurrence) {
      if (ev.recurrence.unit === "week") {
        recurType.value = "week";
        recurEvery.value = ev.recurrence.every || 1;
        setWeekdaySelection(recurWeekdays, ev.recurrence.days || []);
      } else if (ev.recurrence.unit === "month_day") {
        recurType.value = "month_day";
        monthDay.value = ev.recurrence.day || new Date(ev.eventStart).getDate();
      } else if (ev.recurrence.unit === "month_nth") {
        recurType.value = "month_nth";
        monthNth.value = ev.recurrence.nth || 1;
        monthWeekday.value = ev.recurrence.weekday ?? new Date(ev.eventStart).getDay();
      } else if (ev.recurrence.unit === "year") {
        recurType.value = "year";
        yearMonth.value = ev.recurrence.month ?? new Date(ev.eventStart).getMonth();
        yearDay.value = ev.recurrence.day || new Date(ev.eventStart).getDate();
      }
      if (ev.recurrence.until) {
        untilInput.value = ev.recurrence.until;
      }
    }

    let exceptDates = Array.isArray(ev.recurrence && ev.recurrence.except) ? ev.recurrence.except.slice() : [];
    const renderExcept = () => {
      if (!exceptList) return;
      exceptList.innerHTML = "";
      const unique = Array.from(new Set(exceptDates.filter(Boolean))).sort();
      exceptDates = unique;
      for (const d of unique) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "ghost";
        b.textContent = `? ${d}`;
        b.addEventListener("click", () => {
          exceptDates = exceptDates.filter(x => x !== d);
          renderExcept();
        });
        exceptList.appendChild(b);
      }
    };
    renderExcept();
    if (exceptAdd) {
      exceptAdd.addEventListener("click", () => {
        if (!exceptDate || !exceptDate.value) return;
        const skipDate = normalizeFlexibleDate(exceptDate.value);
        if (!skipDate) {
          showToast("Use DD/MM, DD/MM/YY, or YYYY-MM-DD for the skip date.");
          exceptDate.focus();
          return;
        }
        exceptDates = [...exceptDates, skipDate];
        exceptDate.value = "";
        renderExcept();
      });
    }

    const toggleRecurUI = () => {
      const type = recurType.value;
      weekWrap.classList.toggle("hidden", type !== "week");
      monthDayWrap.classList.toggle("hidden", type !== "month_day");
      monthNthWrap.classList.toggle("hidden", type !== "month_nth");
      yearWrap.classList.toggle("hidden", type !== "year");
      if (untilWrap) untilWrap.classList.toggle("hidden", type === "none");
      if (exceptWrap) exceptWrap.classList.toggle("hidden", type === "none");
    };
    toggleRecurUI();
    recurType.addEventListener("change", toggleRecurUI);

    const editBtn = row.querySelector(".evEdit");
    const delBtn = row.querySelector(".evDelete");
    const saveBtn = row.querySelector(".evSave");
    const cancelBtn = row.querySelector(".evCancel");

    editBtn.addEventListener("click", () => {
      editor.classList.toggle("hidden");
      row.classList.toggle("eventEditing", !editor.classList.contains("hidden"));
    });
    cancelBtn.addEventListener("click", e => {
      e.preventDefault();
      e.stopPropagation();
      if (ev.manualDraft) {
        delBtn.click();
        return;
      }
      editor.classList.add("hidden");
      row.classList.remove("eventEditing");
    });
    saveBtn.addEventListener("click", () => {
      if (exceptDate && exceptDate.value.trim()) {
        const pendingException = normalizeFlexibleDate(exceptDate.value);
        if (!pendingException) {
          showToast("Use DD/MM, DD/MM/YY, or YYYY-MM-DD for the skip date.");
          exceptDate.focus();
          return;
        }
        exceptDates = [...exceptDates, pendingException];
        exceptDate.value = "";
      }
      const eventStart = getDateTimeInputValue(start, false);
      const eventEnd = getDateTimeInputValue(end, true);
      if (!eventStart || !eventEnd) {
        showToast("Use DD/MM, DD/MM/YY, or YYYY-MM-DD for event dates.");
        (!eventStart ? start : end).focus();
        return;
      }
      const until = recurType.value !== "none" && untilInput && untilInput.value
        ? normalizeFlexibleDate(untilInput.value)
        : "";
      if (recurType.value !== "none" && untilInput && untilInput.value && !until) {
        showToast("Use DD/MM, DD/MM/YY, or YYYY-MM-DD for repeat until.");
        untilInput.focus();
        return;
      }
      pushUndo();
      lastEditedEventId = ev.id;
      ev.text = title.value.trim() || ev.text;
      ev.location = location.value.trim();
      ev.description = description.value.trim();
      ev.eventStart = eventStart;
      ev.eventEnd = eventEnd;
      const baseDate = new Date(ev.eventStart);
      let recurrence = null;
      if (recurType.value === "week") {
        const every = clampNumber(recurEvery.value, 1, 2, 1);
        const days = getWeekdaySelection(recurWeekdays);
        recurrence = {
          unit: "week",
          every,
          days: days.length ? days : [baseDate.getDay()],
        };
      } else if (recurType.value === "month_day") {
        const day = clampNumber(monthDay.value, 1, 31, baseDate.getDate());
        recurrence = { unit: "month_day", day };
      } else if (recurType.value === "month_nth") {
        const nth = clampNumber(monthNth.value, 1, 4, 1);
        const weekday = clampNumber(monthWeekday.value, 0, 6, baseDate.getDay());
        recurrence = { unit: "month_nth", nth, weekday };
      } else if (recurType.value === "year") {
        const month = clampNumber(yearMonth.value, 0, 11, baseDate.getMonth());
        const day = clampNumber(yearDay.value, 1, 31, baseDate.getDate());
        recurrence = { unit: "year", month, day };
      }
      if (recurrence && until) {
        recurrence.until = until;
      }
      if (recurrence && exceptDates.length > 0) {
        recurrence.except = Array.from(new Set(exceptDates.filter(Boolean))).sort();
      }
      ev.recurrence = recurrence;
      ev.manualDraft = false;
      save();
      row.classList.add("pulse");
      setTimeout(() => row.classList.remove("pulse"), 700);
      editor.classList.add("hidden");
      row.classList.remove("eventEditing");
      renderEvents();
      renderCalendar();
    });
    delBtn.addEventListener("click", () => {
      pushUndo();
      tasks = tasks.filter(t => t.id !== ev.id);
      save();
      renderEvents();
      renderCalendar();
    });
    editor.addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        saveBtn.click();
      }
    });
    container.appendChild(row);
    if (eventDescription && readMoreBtn && eventDescription.scrollHeight > eventDescription.clientHeight + 1) {
      readMoreBtn.classList.remove("hidden");
      readMoreBtn.addEventListener("click", () => {
        const expanded = eventDescription.classList.toggle("isExpanded");
        eventDescription.classList.toggle("isCollapsed", !expanded);
        readMoreBtn.textContent = expanded ? "Show less" : "Read more";
      });
    }
    if (lastEditedEventId && ev.id === lastEditedEventId) {
      row.classList.add("pulse");
      requestAnimationFrame(() => {
        row.scrollIntoView({ block: "center", behavior: "smooth" });
      });
      setTimeout(() => row.classList.remove("pulse"), 700);
      lastEditedEventId = null;
    }
  };

  for (const ev of upcoming) renderEventRow(ev, eventList);
  if (pastEventList) {
    for (const ev of past) renderEventRow(ev, pastEventList);
  }
}

if (addEventJotBtn) addEventJotBtn.addEventListener("click", addFromEventJot);
if (clearEventJotBtn) clearEventJotBtn.addEventListener("click", resetEventJot);
if (addManualTaskBtn) {
  addManualTaskBtn.addEventListener("click", e => {
    e.stopPropagation();
    addManualTask();
  });
}
if (addManualEventBtn) {
  addManualEventBtn.addEventListener("click", e => {
    e.stopPropagation();
    addManualEvent();
  });
}
if (addCategoryBtn) addCategoryBtn.addEventListener("click", addCategory);
if (newCategoryName) {
  newCategoryName.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      addCategory();
    }
  });
}
if (eventJotInput && !eventJotInput.value.trim()) resetEventJot();
if (eventJotInput) {
  eventJotInput.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      addFromEventJot();
    }
  });
}
if (calPrev) {
  calPrev.addEventListener("click", () => {
    calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1);
    renderCalendar();
  });
}
if (calToday) {
  calToday.addEventListener("click", () => {
    const now = new Date();
    calendarMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    renderCalendar();
  });
}
if (calNext) {
  calNext.addEventListener("click", () => {
    calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1);
    renderCalendar();
  });
}

if (pinboardInput) {
  pinboardInput.value = pinboard || "";
  pinboardInput.addEventListener("input", () => {
    clearTimeout(pinSaveTimer);
    pinSaveTimer = setTimeout(() => {
      pinboard = pinboardInput.value;
      savePinboard();
    }, 300);
  });
}
if (pinMinBtn) {
  pinMinBtn.addEventListener("click", () => {
    const wrap = pinMinBtn.closest(".pinFloat");
    if (!wrap) return;
    wrap.classList.toggle("minimized");
    pinMinBtn.textContent = wrap.classList.contains("minimized") ? "+" : "-";
  });
}
