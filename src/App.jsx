import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { isSupabaseConfigured, supabase } from "./lib/supabase";

/* ---------------------------------- icons --------------------------------- */

const ICONS = {
  grid: (<><rect x="3.5" y="3.5" width="7" height="7" rx="2" /><rect x="13.5" y="3.5" width="7" height="7" rx="2" /><rect x="3.5" y="13.5" width="7" height="7" rx="2" /><rect x="13.5" y="13.5" width="7" height="7" rx="2" /></>),
  checks: (<><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><path d="m8 12.3 2.7 2.7L16.4 9" /></>),
  calendar: (<><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M8 2.8v4.2M16 2.8v4.2M3.5 10.2h17" /><path d="M8 14h2M12 14h2M8 17h2" /></>),
  target: (<><circle cx="12" cy="12" r="8.6" /><circle cx="12" cy="12" r="4.6" /><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" /></>),
  activity: <path d="M3 12.5h3.7L9.4 5l4.3 14 2.5-6.5H21" />,
  search: (<><circle cx="11" cy="11" r="6.6" /><path d="m15.9 15.9 4.6 4.6" /></>),
  bell: (<><path d="M18 8.6a6 6 0 1 0-12 0c0 6.4-2.4 7.4-2.4 7.4h16.8S18 15 18 8.6Z" /><path d="M10.2 19.8a2.2 2.2 0 0 0 3.6 0" /></>),
  sun: (<><circle cx="12" cy="12" r="4.1" /><path d="M12 2.6v2.1M12 19.3v2.1M4.3 4.3l1.5 1.5M18.2 18.2l1.5 1.5M2.6 12h2.1M19.3 12h2.1M4.3 19.7l1.5-1.5M18.2 5.8l1.5-1.5" /></>),
  moon: <path d="M20.4 13.1A8.5 8.5 0 1 1 10.9 3.6a6.9 6.9 0 0 0 9.5 9.5Z" />,
  arrowRight: (<><path d="M4 12h15.5" /><path d="m13.5 6 6 6-6 6" /></>),
  arrowUpRight: <path d="M7 17 17 7M9.2 7H17v7.8" />,
  plus: <path d="M12 5v14M5 12h14" />,
  x: <path d="m6 6 12 12M18 6 6 18" />,
  chevronDown: <path d="m6 9.5 6 6 6-6" />,
  chevronLeft: <path d="m14.5 6.5-6 5.5 6 5.5" />,
  chevronRight: <path d="m9.5 6.5 6 5.5-6 5.5" />,
  eye: (<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3.2" /></>),
  eyeOff: (<><path d="M4 4l16 16" /><path d="M9.8 5.9A10 10 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.9 3.7M6.5 7.4A16.4 16.4 0 0 0 2.5 12S6 18.5 12 18.5a10 10 0 0 0 4.1-.9" /><path d="M9.9 9.9a3.2 3.2 0 0 0 4.2 4.2" /></>),
  mail: (<><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4.2 7.2 7.8 5.9 7.8-5.9" /></>),
  lock: (<><rect x="4.5" y="10.4" width="15" height="10.1" rx="3" /><path d="M8 10.4V8a4 4 0 0 1 8 0v2.4" /><circle cx="12" cy="15.4" r="1.2" fill="currentColor" stroke="none" /></>),
  user: (<><circle cx="12" cy="8.4" r="4" /><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" /></>),
  shield: (<><path d="M12 3.2 19.5 6v6.1c0 4.7-3.1 8-7.5 8.7-4.4-.7-7.5-4-7.5-8.7V6Z" /><path d="m9 12 2.1 2.1 4.3-4.4" /></>),
  logout: (<><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" /><path d="M10.5 16.5 15 12l-4.5-4.5M15 12H4" /></>),
  sparkles: (<><path d="M12 3.5 13.7 8.3 18.5 10l-4.8 1.7L12 16.5l-1.7-4.8L5.5 10l4.8-1.7Z" /><path d="m18.4 15.6.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7Z" /></>),
  command: <path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" />,
  help: (<><circle cx="12" cy="12" r="8.7" /><path d="M9.7 9.4a2.4 2.4 0 1 1 3.5 2.2c-.9.5-1.2 1-1.2 2" /><circle cx="12" cy="17" r=".9" fill="currentColor" stroke="none" /></>),
  more: (<><circle cx="5.5" cy="12" r="1.2" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" /><circle cx="18.5" cy="12" r="1.2" fill="currentColor" stroke="none" /></>),
  clock: (<><circle cx="12" cy="12" r="8.7" /><path d="M12 7.4V12l3.1 2.1" /></>),
  flame: <path d="M12 21c3.3 0 6-2.6 6-5.9 0-4.2-3.7-6.2-4.8-10.6-.2-.8-1.2-1-1.6-.3C10.5 6 10 8 10.4 10.2 9.2 9.4 8.4 8.2 8 7c-1.5 2-2 3.8-2 5.6C6 18 8.7 21 12 21Z" />,
  trend: (<><path d="m3.5 16.5 5.2-5.2 3.6 3.6 7.2-7.2" /><path d="M14.5 7.7h5v5" /></>),
  check: <path d="m5 12.5 4.6 4.6L19 6.7" />,
  checkCircle: (<><circle cx="12" cy="12" r="8.7" /><path d="m8.5 12.2 2.4 2.4 4.7-4.9" /></>),
  focus: (<><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3" /><circle cx="12" cy="12" r="3.4" /></>),
  layers: (<><path d="m12 3.5 8 4.4-8 4.4-8-4.4Z" /><path d="m4 12.4 8 4.4 8-4.4" /><path d="m4 16.8 8 4.4 8-4.4" /></>),
  camera: (<><path d="M4 8.5h3l1.6-2.6h6.8L17 8.5h3A1.5 1.5 0 0 1 21.5 10v8A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18v-8A1.5 1.5 0 0 1 4 8.5Z" /><circle cx="12" cy="13.5" r="3.6" /></>),
  image: (<><rect x="3.5" y="4.5" width="17" height="15" rx="3" /><circle cx="9" cy="10" r="1.7" /><path d="m5.5 17 4.2-4.2 3.1 3.1 2.2-2.2 3.5 3.3" /></>),
  play: <path d="M8.5 5.8v12.4L18.4 12Z" fill="currentColor" stroke="none" />,
  pause: (<><path d="M9 5.5v13" /><path d="M15 5.5v13" /></>),
  trash: (<><path d="M4.5 7h15" /><path d="M9.5 7V5.4A1.4 1.4 0 0 1 10.9 4h2.2a1.4 1.4 0 0 1 1.4 1.4V7" /><path d="M6.5 7l.9 11.1A2 2 0 0 0 9.4 20h5.2a2 2 0 0 0 2-1.9L17.5 7" /><path d="M10.2 11v5M13.8 11v5" /></>),
  pin: (<><path d="M12 21s6.5-5.4 6.5-10.4a6.5 6.5 0 1 0-13 0C5.5 15.6 12 21 12 21Z" /><circle cx="12" cy="10.4" r="2.4" /></>),
  edit: (<><path d="M4.5 19.5h4L20 8a2.1 2.1 0 0 0-3-3L5.5 16.5Z" /><path d="m14.5 6.5 3 3" /></>),
  wallet: (<><path d="M4 8.3A2.8 2.8 0 0 1 6.8 5.5h10.4A2.8 2.8 0 0 1 20 8.3v7.9a2.8 2.8 0 0 1-2.8 2.8H6.8A2.8 2.8 0 0 1 4 16.2Z" /><path d="M4 9.6h13.1a1.7 1.7 0 0 1 0 3.4h-2.4a1.7 1.7 0 0 1 0-3.4" /><circle cx="16.4" cy="11.3" r=".9" fill="currentColor" stroke="none" /></>),
  home: (<><path d="m4 10.5 8-6.8 8 6.8" /><path d="M6.2 9.4v9.4a1.6 1.6 0 0 0 1.6 1.6h2.7v-5.2h3v5.2h2.7a1.6 1.6 0 0 0 1.6-1.6V9.4" /></>),
  cart: (<><circle cx="9.4" cy="19.2" r="1.3" /><circle cx="17.4" cy="19.2" r="1.3" /><path d="M3.5 4.6h2.1l2.3 10.3a1.6 1.6 0 0 0 1.6 1.3h7.4a1.6 1.6 0 0 0 1.6-1.2l1.6-6.5H6.6" /></>),
  utensils: (<><path d="M7 3.5v6.2a2 2 0 0 0 4 0V3.5M9 3.5v17" /><path d="M16.5 20.5v-17c2 1.2 3 3.5 3 5.9 0 2.1-.9 3.4-3 4.1" /></>),
  bus: (<><rect x="4.5" y="4" width="15" height="13.2" rx="3" /><path d="M4.5 10.4h15M8.2 17.2v2.3M15.8 17.2v2.3" /><path d="M8 7.2h8" /><circle cx="8.4" cy="14" r=".9" fill="currentColor" stroke="none" /><circle cx="15.6" cy="14" r=".9" fill="currentColor" stroke="none" /></>),
  bag: (<><path d="M5.5 8h13l-.9 11.1a2 2 0 0 1-2 1.9H8.4a2 2 0 0 1-2-1.9Z" /><path d="M9 8V6.6a3 3 0 0 1 6 0V8" /></>),
  receipt: (<><path d="M6 3.5h12v17l-2.4-1.6-2.4 1.6-1.2-1.2-1.2 1.2-2.4-1.6-2.4 1.6Z" /><path d="M9 8h6M9 11.5h6M9 15h3.5" /></>),
  heart: <path d="M12 20.2s-7.4-4.4-7.4-9.6A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.4 3c0 5.2-7.4 9.6-7.4 9.6Z" />,
  alert: (<><path d="M10.3 4.3 3.2 17.2a2 2 0 0 0 1.8 3h14a2 2 0 0 0 1.8-3L13.7 4.3a2 2 0 0 0-3.4 0Z" /><path d="M12 9.2v4.6" /><circle cx="12" cy="17.1" r=".95" fill="currentColor" stroke="none" /></>)
};

function Icon({ name, size = 18, strokeWidth = 1.6, className = "" }) {
  const px = Math.max(12, Math.round(size * 1.18));
  return (
    <svg
      className={`icon ${className}`.trim()}
      width={px}
      height={px}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

/* --------------------------------- helpers -------------------------------- */

const WORKSPACE_KEY = "vyro.workspace.v1:";
const WORKSPACE_META_KEY = "vyro.workspace.meta.v1:";
const CLOUD_STATE_KEY = "vyro_workspace";
const CLOUD_THEME_KEY = "vyro_theme";
const LEGACY_TASKS_KEY = "vyro-demo-tasks";
const DEFAULT_GOAL = 120;

const DEFAULT_PROFILE = { name: "", role: "", location: "", bio: "", goal: DEFAULT_GOAL, avatar: "" };

const blankWorkspace = () => ({
  createdAt: new Date().toISOString(),
  tasks: [],
  habits: [],
  focus: {},
  log: {},
  budget: { limits: {}, expenses: [], currency: "INR" },
  profile: { ...DEFAULT_PROFILE }
});

const NAV = [
  { id: "overview", label: "Overview", icon: "grid" },
  { id: "tasks", label: "Tasks", icon: "checks" },
  { id: "calendar", label: "Calendar", icon: "calendar" },
  { id: "habits", label: "Habits", icon: "target" },
  { id: "budget", label: "Budget", icon: "wallet" },
  { id: "insights", label: "Insights", icon: "activity" }
];

const PAGE_LABEL = { overview: "Overview", tasks: "Tasks", calendar: "Calendar", habits: "Habits", budget: "Budget", insights: "Insights", profile: "Profile", help: "Help" };

const MOBILE_NAV = [
  { id: "overview", label: "Home", icon: "grid" },
  { id: "tasks", label: "Tasks", icon: "checks" },
  { id: "habits", label: "Habits", icon: "target" },
  { id: "budget", label: "Budget", icon: "wallet" },
  { id: "insights", label: "Insights", icon: "activity" },
  { id: "profile", label: "Profile", icon: "user" }
];

const SUPPORT_EMAIL = "support@vyro.app";

const HELP_TOPICS = [
  { icon: "sparkles", title: "Getting started", text: "Add a first task, set a focus goal and let the day start clean.", page: "overview" },
  { icon: "checks", title: "Tasks & calendar", text: "Capture, prioritise and schedule what matters today.", page: "tasks" },
  { icon: "clock", title: "Focus sessions", text: "Start a quiet timer from the focus card on your overview.", page: "overview" },
  { icon: "target", title: "Habits & streaks", text: "Check in daily — a task, habit or focus session keeps the streak.", page: "habits" },
  { icon: "wallet", title: "Budget", text: "Set a monthly limit, log expenses and switch currency.", page: "budget" },
  { icon: "shield", title: "Privacy & sync", text: "Private by default; sign in to carry your space across devices.", page: "profile" }
];

const HELP_FAQS = [
  { q: "Is VYRO free to use?", a: "Yes. VYRO is free to start — no card required. Create an account and your workspace is ready in under a minute." },
  { q: "Where is my data stored?", a: "By default your workspace is saved in this browser on this device. When you're signed in with cloud sync available, it's also stored securely with your account so it follows you to other devices." },
  { q: "Does my workspace sync across devices?", a: "When you're signed in and sync is on, your tasks, habits, focus history, budget, profile and theme travel with your account. Otherwise everything stays on this device." },
  { q: "How does the daily streak work?", a: "Any active day counts: complete at least one task, finish a focus session, or check off a habit. Your streak continues while consecutive days stay active." },
  { q: "How do I change my profile photo?", a: "Open Profile, choose Upload (or drop a photo), then drag and zoom inside the circle and press Use photo. Your photo appears as a circle across VYRO." },
  { q: "Can I switch between dark and light?", a: "Yes — use the sun and moon toggle in the top bar, sidebar or on the landing page. Your choice is remembered, and follows your account when sync is on." },
  { q: "Which currencies does the budget support?", a: "The budget works in INR and USD. Use the currency switch on the Budget page — amounts convert automatically." },
  { q: "How do I delete my account?", a: "Open Profile and scroll to the danger zone. Deleting removes your account and everything in it — tasks, habits, focus history, budget and settings — permanently." },
  { q: "How do I contact support?", a: `Email ${SUPPORT_EMAIL} with what you were doing and what you expected. We read every message.` }
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function pad(n) {
  return String(n).padStart(2, "0");
}

function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function lastNDates(count) {
  const out = [];
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(base);
    d.setDate(d.getDate() - i);
    out.push(d);
  }
  return out;
}

function fmtDuration(mins) {
  const m = Math.max(0, Math.round(mins || 0));
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return h ? `${h}h ${pad(rest)}m` : `${m}m`;
}

function fmtClock(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds));
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}

const plural = (n, word) => `${word}${Number(n) === 1 ? "" : "s"}`;

function initialsFor(name = "") {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "V";
}

function activityFor(data, key) {
  const focus = data.focus?.[key] || 0;
  const tasks = data.log?.[key]?.tasks || 0;
  const habits = data.habits.filter((h) => h.log?.[key]).length;
  return { focus, tasks, habits, active: focus > 0 || tasks > 0 || habits > 0 };
}

function activityLevel(activity) {
  if (!activity.active) return 0;
  const score = activity.focus + activity.tasks * 10 + activity.habits * 5;
  if (score >= 60) return 4;
  if (score >= 30) return 3;
  if (score >= 15) return 2;
  return 1;
}

function streakInfo(data) {
  const isActive = (date) => activityFor(data, dateKey(date)).active;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  if (!isActive(cursor)) cursor.setDate(cursor.getDate() - 1);
  let current = 0;
  while (isActive(cursor)) {
    current += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  let best = current;
  let run = 0;
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - 364);
  for (let i = 0; i < 365; i++) {
    const day = new Date(start);
    day.setDate(start.getDate() + i);
    if (isActive(day)) {
      run += 1;
      best = Math.max(best, run);
    } else {
      run = 0;
    }
  }
  return { current, best };
}

function habitStreak(habit) {
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  if (!habit.log?.[dateKey(cursor)]) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (habit.log?.[dateKey(cursor)]) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

function normalizeWorkspace(parsed) {
  if (!parsed || typeof parsed !== "object") return blankWorkspace();
  return {
    ...blankWorkspace(),
    ...parsed,
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
    habits: Array.isArray(parsed.habits) ? parsed.habits : [],
    focus: parsed.focus && typeof parsed.focus === "object" ? parsed.focus : {},
    log: parsed.log && typeof parsed.log === "object" ? parsed.log : {},
    budget: {
      limits: parsed.budget?.limits && typeof parsed.budget.limits === "object" ? parsed.budget.limits : {},
      expenses: Array.isArray(parsed.budget?.expenses) ? parsed.budget.expenses : [],
      currency: parsed.budget?.currency === "USD" ? "USD" : "INR"
    },
    profile: { ...DEFAULT_PROFILE, ...(parsed.profile || {}) }
  };
}

function loadWorkspace(uid) {
  try {
    const raw = localStorage.getItem(WORKSPACE_KEY + uid);
    return raw ? normalizeWorkspace(JSON.parse(raw)) : blankWorkspace();
  } catch {
    return blankWorkspace();
  }
}

function localSavedAt(uid) {
  const value = Number(localStorage.getItem(WORKSPACE_META_KEY + uid));
  return Number.isFinite(value) ? value : 0;
}

function bytesToBase64(bytes) {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(value) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function packWorkspace(workspace, savedAt) {
  const json = JSON.stringify({ ...workspace, profile: { ...workspace.profile, avatar: "" } });
  if (typeof CompressionStream === "function" && typeof btoa === "function") {
    try {
      const gzipped = await new Response(
        new Blob([json]).stream().pipeThrough(new CompressionStream("gzip"))
      ).arrayBuffer();
      return { v: 1, savedAt, gz: bytesToBase64(new Uint8Array(gzipped)) };
    } catch { /* fall back to plain JSON */ }
  }
  return { v: 1, savedAt, json };
}

async function unpackWorkspace(envelope) {
  if (!envelope || typeof envelope !== "object") return null;
  try {
    if (typeof envelope.gz === "string") {
      const text = await new Response(
        new Blob([base64ToBytes(envelope.gz)]).stream().pipeThrough(new DecompressionStream("gzip"))
      ).text();
      return { savedAt: Number(envelope.savedAt) || 0, workspace: normalizeWorkspace(JSON.parse(text)) };
    }
    if (typeof envelope.json === "string") {
      return { savedAt: Number(envelope.savedAt) || 0, workspace: normalizeWorkspace(JSON.parse(envelope.json)) };
    }
  } catch {
    return null;
  }
  return null;
}

function genId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const CROP_VIEW = 240;

function validateAvatarFile(file) {
  if (!file || !file.type || !file.type.startsWith("image/")) return "Choose an image file such as JPG or PNG.";
  if (file.size > 6 * 1024 * 1024) return "Keep the image under 6 MB.";
  return "";
}

function AvatarCropper({ file, onApply, onCancel, notify }) {
  const [image, setImage] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const canvasRef = useRef(null);
  const dragRef = useRef(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    let cancelled = false;
    img.onload = () => {
      if (cancelled) return;
      setImage(img);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      if (cancelled) return;
      notify("error", "That image couldn't be read.");
      onCancel();
    };
    img.src = url;
    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onCancel(); };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, []);

  const coverScale = (img, z) => (CROP_VIEW / Math.min(img.naturalWidth, img.naturalHeight)) * z;

  const clampOffset = (img, z, next) => {
    const s = coverScale(img, z);
    const maxX = Math.max(0, (img.naturalWidth * s - CROP_VIEW) / 2);
    const maxY = Math.max(0, (img.naturalHeight * s - CROP_VIEW) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, next.x)),
      y: Math.min(maxY, Math.max(-maxY, next.y))
    };
  };

  useEffect(() => {
    if (!image) return;
    setOffset((current) => clampOffset(image, zoom, current));
  }, [image, zoom]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.round(CROP_VIEW * dpr);
    if (canvas.width !== px) {
      canvas.width = px;
      canvas.height = px;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, CROP_VIEW, CROP_VIEW);
    const s = coverScale(image, zoom);
    const w = image.naturalWidth * s;
    const h = image.naturalHeight * s;
    ctx.drawImage(image, CROP_VIEW / 2 + offset.x - w / 2, CROP_VIEW / 2 + offset.y - h / 2, w, h);
  }, [image, zoom, offset]);

  const onPointerDown = (e) => {
    if (!image) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, origin: offset };
  };

  const onPointerMove = (e) => {
    if (!dragRef.current || !image) return;
    const { startX, startY, origin } = dragRef.current;
    setOffset(clampOffset(image, zoom, { x: origin.x + e.clientX - startX, y: origin.y + e.clientY - startY }));
  };

  const onPointerUp = (e) => {
    dragRef.current = null;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const apply = () => {
    if (!image) return;
    const out = 320;
    const ratio = out / CROP_VIEW;
    const canvas = document.createElement("canvas");
    canvas.width = out;
    canvas.height = out;
    const ctx = canvas.getContext("2d");
    const s = coverScale(image, zoom) * ratio;
    const w = image.naturalWidth * s;
    const h = image.naturalHeight * s;
    ctx.drawImage(image, out / 2 + offset.x * ratio - w / 2, out / 2 + offset.y * ratio - h / 2, w, h);
    onApply(canvas.toDataURL("image/jpeg", 0.88));
  };

  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div className="crop-modal" role="dialog" aria-modal="true" aria-labelledby="crop-title">
        <h2 id="crop-title">Crop your photo</h2>
        <p>Drag to reposition, slide to zoom. Your photo is shown as a circle across VYRO.</p>
        <div className="crop-stage">
          <canvas
            ref={canvasRef}
            className="crop-canvas"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          />
        </div>
        <label className="crop-zoom">
          <span>Zoom</span>
          <input
            type="range"
            min="1"
            max="3"
            step="0.01"
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Zoom"
          />
          <b>{Math.round(zoom * 100)}%</b>
        </label>
        <div className="crop-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel} autoFocus>Cancel</button>
          <button type="button" className="btn btn-primary" onClick={apply} disabled={!image}>
            Use photo <Icon name="check" size={14} />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

function useCountUp(target, duration = 1100) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf = 0;
    let start = 0;
    const tick = (t) => {
      if (!start) start = t;
      const p = Math.min((t - start) / duration, 1);
      setValue(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

function useMedia(query) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatch(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return match;
}

function smoothLine(points) {
  if (points.length < 2) return "";
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`;
  }
  return d;
}

/* ------------------------------- shared bits ------------------------------ */

function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark"><img src="/vyro-mark.png" alt="" /></span>
      <span className="brand-word">VYRO</span>
    </div>
  );
}

function ThemeSwitch({ theme, onToggle, className = "" }) {
  return (
    <button
      type="button"
      className={`theme-switch ${className}`.trim()}
      data-mode={theme}
      onClick={onToggle}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={theme === "dark" ? "Light mode" : "Dark mode"}
    >
      <span className="theme-track">
        <span className="theme-thumb" />
        <span className="theme-icon sun"><Icon name="sun" size={12} /></span>
        <span className="theme-icon moon"><Icon name="moon" size={12} /></span>
      </span>
    </button>
  );
}

function Toast({ notice, onClose }) {
  const icon = notice.type === "success" ? "checkCircle" : notice.type === "error" ? "help" : "sparkles";
  useEffect(() => {
    const id = setTimeout(() => onClose(), 4200);
    return () => clearTimeout(id);
  }, [notice]);
  return (
    <div className={`toast ${notice.type}`} role="status">
      <span className="toast-icon"><Icon name={icon} size={17} /></span>
      <p>{notice.text}</p>
      <button onClick={onClose} aria-label="Dismiss"><Icon name="x" size={14} /></button>
    </div>
  );
}

function Avatar({ src, name, size, className = "" }) {
  return (
    <span className={`avatar ${className}`.trim()} style={size ? { width: size, height: size } : undefined}>
      {src ? <img src={src} alt="" /> : <span>{initialsFor(name)}</span>}
    </span>
  );
}

function EmptyState({ icon, title, text, action }) {
  return (
    <div className="empty-state">
      <span className="empty-ic"><Icon name={icon} size={18} /></span>
      <b>{title}</b>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

function Sparkline({ data, width = 92, height = 32, fill = false }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * width,
    height - 3 - ((v - min) / span) * (height - 8)
  ]);
  const line = smoothLine(pts);
  const last = pts[pts.length - 1];
  return (
    <svg className="spark" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      {fill && <path d={`${line} L${width},${height} L0,${height} Z`} className="spark-area" />}
      <path d={line} className="spark-line" pathLength="1" />
      <circle cx={last[0]} cy={last[1]} r="2.1" className="spark-dot" />
    </svg>
  );
}

function StatCard({ label, icon, value, suffix, sub, delta, data, delay = 0 }) {
  const animated = useCountUp(value);
  return (
    <article className="stat reveal" style={{ animationDelay: `${delay}ms` }}>
      <div className="stat-head">
        <span className="stat-label">{label}</span>
        <span className="stat-icon"><Icon name={icon} size={15} /></span>
      </div>
      <div className="stat-value">
        <strong>{Math.round(animated).toLocaleString()}</strong>
        {suffix && <small>{suffix}</small>}
      </div>
      <div className="stat-foot">
        <span className="stat-sub">
          {delta && <span className="delta"><Icon name="arrowUpRight" size={11} />{delta}</span>}
          {sub}
        </span>
        <Sparkline data={data} />
      </div>
    </article>
  );
}

/* --------------------------------- charts --------------------------------- */

function FocusChart({ focus }) {
  const [range, setRange] = useState("7D");
  const [hover, setHover] = useState(null);
  const compact = useMedia("(max-width: 640px)");
  const W = compact ? 400 : 760;
  const H = compact ? 230 : 260;
  const PL = compact ? 10 : 46;
  const PR = compact ? 6 : 12;
  const PT = compact ? 12 : 18;
  const PB = compact ? 28 : 30;
  const plotW = W - PL - PR;
  const plotH = H - PT - PB;

  const series = useMemo(() => {
    const days = range === "7D" ? 7 : 30;
    return lastNDates(days).map((d) => focus[dateKey(d)] || 0);
  }, [range, focus]);

  const labels = useMemo(() => {
    const days = range === "7D" ? 7 : 30;
    return lastNDates(days).map((d) => d.toLocaleDateString(undefined, { month: "short", day: "numeric" }));
  }, [range]);

  const total = series.reduce((a, b) => a + b, 0);
  const peak = Math.max(...series);
  const max = Math.max(30, Math.ceil(peak / 30) * 30);
  const pts = series.map((v, i) => [PL + (i * plotW) / (series.length - 1), PT + (1 - v / max) * plotH]);
  const line = smoothLine(pts);
  const area = `${line} L${pts[pts.length - 1][0]},${H - PB} L${PL},${H - PB} Z`;
  const gridVals = [max, (max * 2) / 3, max / 3, 0];
  const tickIdx = series.map((_, i) => i).filter((i) => range === "7D" || i % 6 === 0 || i === series.length - 1);
  const empty = peak === 0;

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const idx = Math.round(((x - PL) / plotW) * (series.length - 1));
    setHover(Math.max(0, Math.min(series.length - 1, idx)));
  };

  const hp = hover === null ? null : pts[hover];
  const tipAlign = hover === null ? "" : hover <= 1 ? "start" : hover >= series.length - 2 ? "end" : "";

  return (
    <section className="panel chart-panel reveal">
      <header className="panel-head chart-head">
        <div>
          <h3>Focus time</h3>
          <div className="chart-total">
            <strong>{fmtDuration(total)}</strong>
            <span>{range === "7D" ? "last 7 days" : "last 30 days"}</span>
          </div>
        </div>
        <div className="range-switch" role="group" aria-label="Chart range">
          <span className="range-thumb" data-pos={range === "7D" ? "0" : "1"} />
          <button type="button" className={range === "7D" ? "on" : ""} onClick={() => { setRange("7D"); setHover(null); }}>7D</button>
          <button type="button" className={range === "30D" ? "on" : ""} onClick={() => { setRange("30D"); setHover(null); }}>30D</button>
        </div>
      </header>
      <div className="chart-body" onMouseMove={handleMove} onMouseLeave={() => setHover(null)}>
        <svg key={range} className="chart-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Focus time over the last ${range === "7D" ? "7" : "30"} days`}>
          <defs>
            <linearGradient id="focusFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.18" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          {gridVals.map((v, i) => {
            const y = PT + (i * plotH) / 3;
            return (
              <g key={i}>
                <line x1={PL} y1={y} x2={W - PR} y2={y} className="grid-line" />
                <text x={PL - 10} y={y + 3} className="axis-label y-axis" textAnchor="end">{Math.round(v)}m</text>
              </g>
            );
          })}
          <path d={area} fill="url(#focusFill)" className="chart-area" />
          <path d={line} className="chart-line" pathLength="1" />
          {tickIdx.map((i, n) => (
            <text
              key={i}
              x={pts[i][0]}
              y={H - 8}
              className={`axis-label ${n % 2 === 1 && n !== tickIdx.length - 1 ? "tick-alt" : ""}`.trim()}
              textAnchor={i === 0 ? "start" : i === series.length - 1 ? "end" : "middle"}
            >
              {labels[i]}
            </text>
          ))}
          {hp && (
            <g>
              <line x1={hp[0]} y1={PT} x2={hp[0]} y2={H - PB} className="hover-line" />
              <circle cx={hp[0]} cy={hp[1]} r="10" className="hover-halo" />
              <circle cx={hp[0]} cy={hp[1]} r="3.6" className="hover-core" />
            </g>
          )}
        </svg>
        {empty && !hp && (
          <div className="chart-empty">
            <span><Icon name="focus" size={14} /></span>
            Start a focus session to see your rhythm
          </div>
        )}
        {hp && (
          <div className={`chart-tip ${tipAlign}`.trim()} style={{ left: `${(hp[0] / W) * 100}%`, top: `${(hp[1] / H) * 100}%` }}>
            <span>{labels[hover]}</span>
            <b>{series[hover]} min</b>
          </div>
        )}
      </div>
      <footer className="chart-foot">
        <span className="legend"><i className="legend-dot" /> Focus minutes</span>
        <span className="chart-hint">{empty ? "No time logged yet" : "Hover for daily detail"}</span>
      </footer>
    </section>
  );
}

function CompletionPanel({ completed, total, bestDay }) {
  const percent = total ? Math.round((completed / total) * 100) : 0;
  const [live, setLive] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setLive(percent));
    return () => cancelAnimationFrame(id);
  }, [percent]);

  return (
    <section className="panel completion-panel reveal">
      <header className="panel-head">
        <div><h3>Completion</h3><p>Today's priorities</p></div>
        <span className="panel-badge">{completed} / {total}</span>
      </header>
      <div className="donut-wrap">
        <svg viewBox="0 0 140 140" className="donut" aria-hidden="true">
          <circle cx="70" cy="70" r="56" className="donut-track" />
          <circle cx="70" cy="70" r="47" className="donut-inner" />
          <circle
            cx="70" cy="70" r="56"
            className="donut-value"
            pathLength="100"
            strokeDasharray="100"
            style={{ strokeDashoffset: 100 - live }}
          />
        </svg>
        <div className="donut-center">
          <strong>{Math.round(live)}<i>%</i></strong>
          <span>complete</span>
        </div>
      </div>
      <div className="completion-rows">
        <div><span><i className="dot solid" /> Completed</span><b>{completed}</b></div>
        <div><span><i className="dot hollow" /> Remaining</span><b>{total - completed}</b></div>
        <div><span><i className="dot hollow" /> Best day</span><b>{bestDay || "—"}</b></div>
      </div>
      <p className="completion-note">
        {!total ? "Add your first task to start tracking completion." : percent >= 80 ? "Strong finish — you're nearly there." : percent > 0 ? "Steady progress. Keep the momentum." : "Check off your first task to begin."}
      </p>
    </section>
  );
}

function WeeklyBars({ data }) {
  const dates = lastNDates(7);
  const values = dates.map((d) => data.log?.[dateKey(d)]?.tasks || 0);
  const labels = dates.map((d) => d.toLocaleDateString(undefined, { weekday: "short" }));
  const max = Math.max(...values, 1);
  const weekTotal = values.reduce((a, b) => a + b, 0);
  const avg = (weekTotal / 7).toFixed(1);
  const best = weekTotal ? values.indexOf(Math.max(...values)) : -1;
  return (
    <section className="panel bars-panel reveal">
      <header className="panel-head">
        <div><h3>Weekly output</h3><p>Tasks completed each day</p></div>
        <span className="panel-badge"><Icon name="checks" size={12} /> {weekTotal} done</span>
      </header>
      <div className="bar-chart" role="img" aria-label="Tasks completed over the last seven days">
        {values.map((v, i) => (
          <div className="bar-col" key={i}>
            <span className="bar-tip">{v}</span>
            <div className="bar-track">
              <div
                className={`bar-fill ${best === i ? "is-best" : ""}`.trim()}
                style={{ height: v ? `${Math.max((v / max) * 100, 8)}%` : "3px", animationDelay: `${i * 70}ms` }}
              />
            </div>
            <span className={`bar-label ${i === 6 ? "is-today" : ""}`}>{labels[i].slice(0, 2)}</span>
          </div>
        ))}
      </div>
      <footer className="bars-foot">
        <div><span>Best day</span><b>{best >= 0 ? (best === 6 ? "Today" : labels[best]) : "—"}</b></div>
        <div><span>Daily average</span><b>{avg}</b></div>
      </footer>
    </section>
  );
}

function ConsistencyPanel({ data, streak }) {
  const cells = useMemo(() => {
    return lastNDates(126).map((d) => {
      const key = dateKey(d);
      const activity = activityFor(data, key);
      return {
        level: activityLevel(activity),
        label: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        activity
      };
    });
  }, [data]);

  const activeDays = cells.filter((c) => c.activity.active).length;
  const focusTotal = cells.reduce((a, c) => a + c.activity.focus, 0);

  return (
    <section className="panel heatmap-panel reveal">
      <header className="panel-head">
        <div><h3>Consistency</h3><p>Activity over the last 18 weeks</p></div>
        <span className="panel-badge">
          <Icon name="flame" size={12} /> {streak.current ? `${streak.current}-day streak` : "No activity yet"}
        </span>
      </header>
      <div className="heatmap-body">
        <div className="heatmap" role="img" aria-label="Daily activity heatmap">
          {cells.map((c, i) => (
            <span
              key={i}
              className="hm-cell"
              data-level={c.level}
              style={{ animationDelay: `${(i % 36) * 14}ms` }}
              title={`${c.label} · ${c.activity.focus} min focus · ${c.activity.tasks} tasks · ${c.activity.habits} habits`}
            />
          ))}
        </div>
        <div className="heatmap-side">
          <div className="hm-stat"><b>{activeDays}</b><span>{plural(activeDays, "active day")}</span></div>
          <div className="hm-stat"><b>{fmtDuration(focusTotal)}</b><span>focus time</span></div>
          <div className="hm-legend">
            Less
            {[0, 1, 2, 3, 4].map((l) => <i key={l} data-level={l} />)}
            More
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ focus timer ------------------------------- */

function FocusTimer({ todayFocus, goal, onLog, notify }) {
  const [preset, setPreset] = useState(25);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const target = preset * 60;
  const remaining = Math.max(target - elapsed, 0);
  const progress = target ? Math.min(100, (elapsed / target) * 100) : 0;
  const goalPct = goal ? Math.min(100, Math.round((todayFocus / goal) * 100)) : 0;

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (running && elapsed >= target) {
      setRunning(false);
      setElapsed(0);
      onLog(preset);
    }
  }, [elapsed, running, target, preset]);

  const start = () => {
    if (elapsed >= target) setElapsed(0);
    setRunning(true);
  };

  const finish = () => {
    if (!elapsed) {
      notify("info", "Start the timer first — then finish to log your minutes.");
      return;
    }
    const mins = Math.max(1, Math.round(elapsed / 60));
    setRunning(false);
    setElapsed(0);
    onLog(mins);
  };

  const changePreset = (next) => {
    if (running) return;
    setPreset(next);
    setElapsed(0);
  };

  return (
    <section className="focus-strip reveal" style={{ animationDelay: "30ms" }}>
      <div className="focus-id">
        <span className={`focus-orb ${running ? "is-running" : ""}`.trim()} style={{ "--p": goalPct }}>
          <Icon name="focus" size={17} />
        </span>
        <div className="focus-id-meta">
          <b>Focus session</b>
          <small>{fmtDuration(todayFocus)} of {fmtDuration(goal)} today</small>
        </div>
      </div>

      <div className="focus-presets" role="group" aria-label="Session length">
        {[15, 25, 50].map((p) => (
          <button key={p} type="button" className={preset === p ? "on" : ""} onClick={() => changePreset(p)} disabled={running}>
            {p}m
          </button>
        ))}
      </div>

      <div className={`focus-clock ${running ? "is-running" : ""}`.trim()}>
        <b>{fmtClock(remaining)}</b>
        <span>{running ? "Focusing" : elapsed ? "Paused" : "Ready"}</span>
        <i className="focus-clock-bar"><span style={{ width: `${progress}%` }} /></i>
      </div>

      <div className="focus-controls">
        <button type="button" className="btn btn-primary" onClick={running ? () => setRunning(false) : start}>
          <Icon name={running ? "pause" : "play"} size={14} />
          {running ? "Pause" : elapsed ? "Resume" : "Start"}
        </button>
        <button type="button" className="btn btn-ghost" onClick={finish} disabled={!elapsed}>
          <Icon name="check" size={15} />
          Finish
        </button>
      </div>
    </section>
  );
}

/* --------------------------------- pages ---------------------------------- */

function Overview({
  data, profile, displayName, query, newTask, setNewTask, onAdd, onToggle, onRemove,
  quickAddRef, streak, onLogFocus, notify, onOpenCalendar, onOpenBudget
}) {
  const today = dateKey();
  const doneTasks = data.tasks.filter((t) => t.done).length;
  const doneToday = data.log?.[today]?.tasks || 0;
  const focusToday = data.focus?.[today] || 0;
  const habitToday = data.habits.filter((h) => h.log?.[today]).length;
  const habitsTotal = data.habits.length;
  const goal = profile.goal || DEFAULT_GOAL;

  const days7 = lastNDates(7);
  const focus7 = days7.map((d) => data.focus?.[dateKey(d)] || 0);
  const tasks7 = days7.map((d) => data.log?.[dateKey(d)]?.tasks || 0);
  const habits7 = days7.map((d) => data.habits.filter((h) => h.log?.[dateKey(d)]).length);
  const activity7 = days7.map((d) => {
    const a = activityFor(data, dateKey(d));
    return a.focus + a.tasks * 10 + a.habits * 5;
  });

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const focusYesterday = data.focus?.[dateKey(yesterday)] || 0;
  const focusDelta = focusToday > 0 && focusYesterday > 0
    ? `${focusToday >= focusYesterday ? "+" : "−"}${Math.abs(focusToday - focusYesterday)}m`
    : null;
  const remainingHabits = Math.max(0, habitsTotal - habitToday);

  const weekly = tasks7.reduce((a, b) => a + b, 0);
  const bestIdx = weekly ? tasks7.indexOf(Math.max(...tasks7)) : -1;
  const bestDay = bestIdx === 6 ? "Today" : bestIdx >= 0 ? days7[bestIdx].toLocaleDateString(undefined, { weekday: "short" }) : "—";

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const todayLong = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  const todayShort = new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  const active = data.tasks.length > 0 || data.habits.length > 0 || focusToday > 0;

  const currency = currencyOf(data);
  const budgetKey = monthKeyOf();
  const monthExpenses = (data.budget?.expenses || []).filter((e) => String(e.date || "").slice(0, 7) === budgetKey);
  const budgetLimit = Number(data.budget?.limits?.[budgetKey]) || 0;
  const budgetSpent = monthExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const budgetLeft = budgetLimit - budgetSpent;
  const budgetPct = budgetLimit > 0 ? Math.min(100, Math.round((budgetSpent / budgetLimit) * 100)) : 0;

  const focusQuickAdd = () => {
    quickAddRef.current?.focus();
    document.getElementById("tasks-panel")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="view" key="overview">
      <section className="hero reveal">
        <div className="hero-text">
          <div className="eyebrow"><span className="pulse-dot"><i /><i /><i /></span> OVERVIEW · {todayLong.toUpperCase()}</div>
          <h1>{greeting}, <span>{displayName}</span>.</h1>
          <p>{active ? "Here's the shape of your week — a quieter way to see what matters." : "A fresh start. Add a task or start a focus session to begin."}</p>
        </div>
        <div className="hero-actions">
          <button type="button" className="date-chip" onClick={onOpenCalendar}>
            <Icon name="calendar" size={15} /> {todayShort}
          </button>
          <button type="button" className="btn btn-primary" onClick={focusQuickAdd}>
            <Icon name="plus" size={15} /> New task
          </button>
        </div>
      </section>

      <FocusTimer todayFocus={focusToday} goal={goal} onLog={onLogFocus} notify={notify} />

      <section className="stats-grid">
        <StatCard
          label="Tasks completed"
          icon="checkCircle"
          value={doneTasks}
          suffix={` / ${data.tasks.length}`}
          delta={doneToday ? `+${doneToday}` : null}
          sub={data.tasks.length ? "today's list" : "no tasks yet"}
          data={tasks7}
          delay={40}
        />
        <StatCard
          label="Focus time"
          icon="clock"
          value={focusToday}
          suffix=" min today"
          delta={focusDelta}
          sub={focusYesterday > 0 ? "vs yesterday" : focusToday > 0 ? "logged today" : "start a session"}
          data={focus7}
          delay={110}
        />
        <StatCard
          label="Habits tracked"
          icon="target"
          value={habitToday}
          suffix={` / ${habitsTotal}`}
          sub={habitsTotal ? `${remainingHabits} remaining today` : "add your first habit"}
          data={habits7}
          delay={180}
        />
        <StatCard
          label="Current streak"
          icon="flame"
          value={streak.current}
          suffix={` ${plural(streak.current, "day")}`}
          sub={streak.current ? `best: ${streak.best} ${plural(streak.best, "day")}` : "day one starts today"}
          data={activity7}
          delay={250}
        />
      </section>

      <section className="panel budget-glance reveal" style={{ animationDelay: "110ms" }}>
        <div className="budget-glance-main">
          <div className="bg-label"><Icon name="wallet" size={14} /> Budget · {monthTitle(budgetKey)}</div>
          <div className="budget-glance-amount">
            <strong className={budgetLeft < 0 ? "neg" : ""}>{budgetLimit > 0 ? formatMoney(budgetLeft, currency) : "—"}</strong>
            <span>{budgetLimit > 0 ? `left of ${formatMoney(budgetLimit, currency)}` : "No limit set for this month"}</span>
          </div>
          <div
            className={`budget-track ${budgetLeft < 0 ? "over" : ""}`.trim()}
            role="progressbar"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow={budgetPct}
            aria-label="Budget used"
          >
            <span style={{ width: `${budgetPct}%` }} />
          </div>
        </div>
        <div className="budget-glance-side">
          <div className="bg-facts">
            <div><span>Spent</span><b>{formatMoney(budgetSpent, currency)}</b></div>
            <div><span>Remaining</span><b className={budgetLeft < 0 ? "neg" : ""}>{budgetLimit > 0 ? formatMoney(Math.max(0, budgetLeft), currency) : "—"}</b></div>
            <div><span>Expenses</span><b>{monthExpenses.length}</b></div>
          </div>
          <button type="button" className="btn btn-ghost bg-open" onClick={onOpenBudget}>
            {budgetLimit > 0 ? "Open budget" : "Set budget"} <Icon name="arrowRight" size={14} />
          </button>
        </div>
      </section>

      <section className="charts-row">
        <FocusChart focus={data.focus} />
        <CompletionPanel completed={doneTasks} total={data.tasks.length} bestDay={bestDay} />
      </section>

      <section className="lower-row">
        <TasksPanel
          tasks={data.tasks}
          completed={doneTasks}
          query={query}
          newTask={newTask}
          setNewTask={setNewTask}
          onAdd={onAdd}
          onToggle={onToggle}
          onRemove={onRemove}
          inputRef={quickAddRef}
        />
        <WeeklyBars data={data} />
      </section>

      <ConsistencyPanel data={data} streak={streak} />
    </div>
  );
}

function TasksPanel({ tasks, completed, query, newTask, setNewTask, onAdd, onToggle, onRemove, inputRef }) {
  const visible = tasks.filter((t) => t.title.toLowerCase().includes(query.trim().toLowerCase()));
  const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  return (
    <section className="panel tasks-panel reveal" id="tasks-panel">
      <header className="panel-head">
        <div>
          <h3>Today's priorities</h3>
          <p>{tasks.length ? `${completed} of ${tasks.length} complete` : "A blank page — add your first task."}</p>
        </div>
        <span className="panel-icon"><Icon name="sparkles" size={15} /></span>
      </header>
      <form className="quick-add" onSubmit={onAdd}>
        <Icon name="plus" size={16} />
        <input
          ref={inputRef}
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="Add a task for today…"
          aria-label="New task"
        />
        <button type="submit" className="quick-add-btn" aria-label="Add task" disabled={!newTask.trim()}>
          <Icon name="arrowRight" size={15} />
        </button>
      </form>
      {query.trim() && <div className="filter-note"><Icon name="search" size={12} /> Filtering by “{query}”</div>}
      <div className="task-list">
        {visible.map((task) => (
          <div className={`task-item ${task.done ? "is-done" : ""}`.trim()} key={task.id}>
            <label className="task-main">
              <input type="checkbox" checked={task.done} onChange={() => onToggle(task.id)} />
              <span className="task-check"><Icon name="check" size={11} strokeWidth={2.6} /></span>
              <span className="task-title">{task.title}</span>
            </label>
            <button type="button" className="task-remove" onClick={() => onRemove(task.id)} aria-label={`Remove ${task.title}`}>
              <Icon name="x" size={12} />
            </button>
          </div>
        ))}
        {!visible.length && (
          <div className="task-empty">
            {query.trim() ? "Nothing matches that search." : "No tasks yet — write one above."}
          </div>
        )}
      </div>
      <footer className="task-foot">
        <div className="progress-track"><span style={{ width: `${percent}%` }} /></div>
        <div className="task-foot-row"><span>{percent}% done</span><span>Saved on this device</span></div>
      </footer>
    </section>
  );
}

function TasksPage({ data, query, newTask, setNewTask, onAdd, onToggle, onRemove, onClear, notify }) {
  const [filter, setFilter] = useState("all");
  const total = data.tasks.length;
  const completed = data.tasks.filter((t) => t.done).length;
  const q = query.trim().toLowerCase();
  const visible = data.tasks.filter((t) => {
    const matchesQuery = t.title.toLowerCase().includes(q);
    const matchesFilter = filter === "all" || (filter === "open" ? !t.done : t.done);
    return matchesQuery && matchesFilter;
  });
  const percent = total ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="view" key="tasks">
      <section className="page-head reveal">
        <div>
          <div className="eyebrow"><span className="pulse-dot"><i /><i /><i /></span> WORKSPACE · TASKS</div>
          <h1>Tasks</h1>
          <p className="page-sub">{total ? `${completed} complete · ${total - completed} open` : "Your list is clean. Add the first thing that matters."}</p>
        </div>
        <div className="page-actions">
          <div className="seg" role="group" aria-label="Filter tasks">
            {[["all", "All"], ["open", "Open"], ["done", "Done"]].map(([id, label]) => (
              <button key={id} type="button" className={filter === id ? "on" : ""} onClick={() => setFilter(id)}>{label}</button>
            ))}
          </div>
          {completed > 0 && (
            <button type="button" className="btn btn-ghost" onClick={() => { onClear(); notify("success", `Cleared ${completed} completed task${completed === 1 ? "" : "s"}.`); }}>
              <Icon name="trash" size={14} /> Clear done
            </button>
          )}
        </div>
      </section>

      <section className="panel tasks-page-panel reveal" style={{ animationDelay: "60ms" }}>
        <form className="task-add-bar" onSubmit={onAdd}>
          <span className="task-add-ic"><Icon name="plus" size={17} /></span>
          <input
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="What needs doing? Press Enter to add…"
            aria-label="New task"
          />
          <button type="submit" className="btn btn-primary" disabled={!newTask.trim()}>
            Add task <Icon name="arrowRight" size={14} />
          </button>
        </form>

        {q && <div className="filter-note"><Icon name="search" size={12} /> Filtering by “{query}”</div>}

        <div className="task-list task-list-full">
          {visible.map((task) => {
            const added = task.createdAt ? new Date(task.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "";
            return (
              <div className={`task-item ${task.done ? "is-done" : ""}`.trim()} key={task.id}>
                <label className="task-main">
                  <input type="checkbox" checked={task.done} onChange={() => onToggle(task.id)} />
                  <span className="task-check"><Icon name="check" size={11} strokeWidth={2.6} /></span>
                  <span className="task-title">{task.title}</span>
                </label>
                <span className="task-date">{task.done ? "Done" : added}</span>
                <button type="button" className="task-remove" onClick={() => onRemove(task.id)} aria-label={`Remove ${task.title}`}>
                  <Icon name="x" size={12} />
                </button>
              </div>
            );
          })}
          {!visible.length && (
            <EmptyState
              icon={q ? "search" : total ? "checks" : "sparkles"}
              title={q ? "No matching tasks" : total ? "Nothing here" : "No tasks yet"}
              text={q ? "Try a different search term." : total ? "Try another filter or add a new task above." : "Add your first task above — small steps count."}
            />
          )}
        </div>

        <footer className="task-foot">
          <div className="progress-track"><span style={{ width: `${percent}%` }} /></div>
          <div className="task-foot-row"><span>{percent}% done</span><span>{total} task{total === 1 ? "" : "s"} · saved locally</span></div>
        </footer>
      </section>
    </div>
  );
}

function CalendarPage({ data }) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selected, setSelected] = useState(() => dateKey());
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const offset = new Date(year, month, 1).getDay();
  const todayKey = dateKey();
  const monthLabel = cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" });

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= totalDays; d++) cells.push(new Date(year, month, d));

  const selectedDate = parseKey(selected);
  const selectedActivity = activityFor(data, selected);
  const selectedTasks = data.tasks.filter((t) => t.completedAt && dateKey(new Date(t.completedAt)) === selected);
  const selectedHabits = data.habits.filter((h) => h.log?.[selected]);
  const extraDone = Math.max(0, selectedActivity.tasks - selectedTasks.length);

  const shiftMonth = (delta) => setCursor(new Date(year, month + delta, 1));
  const goToday = () => {
    const now = new Date();
    setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelected(dateKey(now));
  };

  return (
    <div className="view" key="calendar">
      <section className="page-head reveal">
        <div>
          <div className="eyebrow"><span className="pulse-dot"><i /><i /><i /></span> WORKSPACE · CALENDAR</div>
          <h1>Calendar</h1>
          <p className="page-sub">A day-by-day record of what you focused on and finished.</p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-ghost" onClick={goToday}>Today</button>
        </div>
      </section>

      <div className="calendar-layout">
        <section className="panel calendar-panel reveal" style={{ animationDelay: "50ms" }}>
          <header className="cal-head">
            <button type="button" className="icon-btn" onClick={() => shiftMonth(-1)} aria-label="Previous month"><Icon name="chevronLeft" size={16} /></button>
            <h3>{monthLabel}</h3>
            <button type="button" className="icon-btn" onClick={() => shiftMonth(1)} aria-label="Next month"><Icon name="chevronRight" size={16} /></button>
          </header>
          <div className="cal-weekdays">
            {WEEKDAYS.map((d) => <span key={d}>{d.slice(0, 3)}</span>)}
          </div>
          <div className="cal-grid">
            {cells.map((date, i) => {
              if (!date) return <span className="cal-blank" key={`b${i}`} />;
              const key = dateKey(date);
              const a = activityFor(data, key);
              return (
                <button
                  type="button"
                  key={key}
                  className={`cal-cell ${key === todayKey ? "is-today" : ""} ${key === selected ? "is-selected" : ""} ${a.active ? "has-activity" : ""}`.trim()}
                  onClick={() => setSelected(key)}
                  aria-label={`${date.toLocaleDateString(undefined, { month: "long", day: "numeric" })} — ${a.focus} minutes focus, ${a.tasks} tasks`}
                  title={`${a.focus} min focus · ${a.tasks} tasks · ${a.habits} habits`}
                >
                  <span className="cal-day">{date.getDate()}</span>
                  <span className="cal-dots">
                    {a.tasks > 0 && <i data-kind="tasks" />}
                    {a.focus > 0 && <i data-kind="focus" />}
                    {a.habits > 0 && <i data-kind="habits" />}
                  </span>
                </button>
              );
            })}
          </div>
          <footer className="cal-legend">
            <span><i data-kind="tasks" /> Tasks</span>
            <span><i data-kind="focus" /> Focus</span>
            <span><i data-kind="habits" /> Habits</span>
          </footer>
        </section>

        <section className="panel cal-detail reveal" style={{ animationDelay: "90ms" }}>
          <header className="panel-head">
            <div>
              <h3>{selectedDate.toLocaleDateString(undefined, { weekday: "long" })}</h3>
              <p>{selectedDate.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}</p>
            </div>
            <span className="panel-badge">{selected === todayKey ? "Today" : "Log"}</span>
          </header>

          <div className="cal-stats">
            <div><b>{selectedActivity.focus}</b><span>min focus</span></div>
            <div><b>{selectedActivity.tasks}</b><span>tasks done</span></div>
            <div><b>{selectedActivity.habits}</b><span>habits kept</span></div>
          </div>

          {(selectedTasks.length > 0 || selectedHabits.length > 0) ? (
            <ul className="cal-list">
              {selectedTasks.map((t) => (
                <li key={t.id}><span className="cal-list-ic"><Icon name="check" size={11} strokeWidth={2.4} /></span><span>{t.title}</span></li>
              ))}
              {selectedHabits.map((h) => (
                <li key={h.id}><span className="cal-list-ic"><Icon name="target" size={11} /></span><span>{h.name}</span></li>
              ))}
              {extraDone > 0 && <li className="cal-list-extra"><span className="cal-list-ic"><Icon name="checks" size={11} /></span><span>{extraDone} cleared task{extraDone === 1 ? "" : "s"}</span></li>}
            </ul>
          ) : (
            <EmptyState icon="calendar" title="A quiet day" text={selected === todayKey ? "Complete a task, keep a habit or run a focus session to fill today." : "Nothing was logged on this day."} />
          )}
        </section>
      </div>
    </div>
  );
}

function HabitsPage({ data, onAddHabit, onToggleHabit, onRemoveHabit, notify }) {
  const [name, setName] = useState("");
  const today = dateKey();
  const days = lastNDates(7);
  const checkedToday = data.habits.filter((h) => h.log?.[today]).length;

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddHabit(name.trim());
    setName("");
  };

  return (
    <div className="view" key="habits">
      <section className="page-head reveal">
        <div>
          <div className="eyebrow"><span className="pulse-dot"><i /><i /><i /></span> WORKSPACE · HABITS</div>
          <h1>Habits</h1>
          <p className="page-sub">Small, repeatable actions — checked off one day at a time.</p>
        </div>
        <div className="page-actions">
          <span className="panel-badge"><Icon name="target" size={12} /> {checkedToday} / {data.habits.length} today</span>
        </div>
      </section>

      <section className="panel reveal" style={{ animationDelay: "40ms" }}>
        <form className="habit-add" onSubmit={submit}>
          <span className="task-add-ic"><Icon name="target" size={16} /></span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name a habit — e.g. Read 20 minutes…" aria-label="New habit" />
          <button type="submit" className="btn btn-primary" disabled={!name.trim()}>
            Add habit <Icon name="plus" size={14} />
          </button>
        </form>

        {data.habits.length ? (
          <div className="habits-grid">
            {data.habits.map((habit, index) => {
              const streak = habitStreak(habit);
              const weekCount = days.filter((d) => habit.log?.[dateKey(d)]).length;
              return (
                <article className="habit-card" key={habit.id} style={{ animationDelay: `${index * 45}ms` }}>
                  <header className="habit-head">
                    <div>
                      <b>{habit.name}</b>
                      <small>{streak ? `${streak}-day streak` : "Start your streak today"}</small>
                    </div>
                    <button type="button" className="task-remove" onClick={() => { onRemoveHabit(habit.id); notify("success", `Removed “${habit.name}”.`); }} aria-label={`Remove ${habit.name}`}>
                      <Icon name="trash" size={13} />
                    </button>
                  </header>
                  <div className="habit-days">
                    {days.map((d) => {
                      const key = dateKey(d);
                      const active = !!habit.log?.[key];
                      return (
                        <button
                          type="button"
                          key={key}
                          className={`habit-day ${active ? "on" : ""} ${key === today ? "is-today" : ""}`.trim()}
                          onClick={() => onToggleHabit(habit.id, key)}
                          aria-pressed={active}
                          aria-label={`${habit.name} on ${d.toLocaleDateString(undefined, { weekday: "long" })}`}
                        >
                          <small>{d.toLocaleDateString(undefined, { weekday: "narrow" })}</small>
                          <span className="habit-day-dot">{active ? <Icon name="check" size={10} strokeWidth={2.8} /> : <i />}</span>
                        </button>
                      );
                    })}
                  </div>
                  <footer className="habit-foot">
                    <span>{weekCount} of 7 this week</span>
                    <div className="habit-mini-track"><span style={{ width: `${Math.round((weekCount / 7) * 100)}%` }} /></div>
                  </footer>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="habit-empty-wrap">
            <EmptyState
              icon="target"
              title="No habits yet"
              text="Add one small routine above. Then check it off each day — your streak starts the moment you do."
            />
          </div>
        )}
      </section>
    </div>
  );
}

function HabitRates({ habits }) {
  const days = lastNDates(30);
  return (
    <section className="panel habit-rate-panel reveal">
      <header className="panel-head">
        <div><h3>Habit consistency</h3><p>Check-ins over the last 30 days</p></div>
        <span className="panel-badge">{habits.length} habit{habits.length === 1 ? "" : "s"}</span>
      </header>
      {habits.length ? (
        <div className="habit-rates">
          {habits.map((habit) => {
            const checks = days.filter((d) => habit.log?.[dateKey(d)]).length;
            const pct = Math.round((checks / days.length) * 100);
            return (
              <div className="habit-rate" key={habit.id}>
                <div className="habit-rate-head"><b>{habit.name}</b><span>{checks} / 30 days</span></div>
                <div className="rate-track"><span style={{ width: `${pct}%` }} /></div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState icon="target" title="No habits to measure" text="Create a habit and its 30-day consistency shows up here." />
      )}
    </section>
  );
}

const BUDGET_CATEGORIES = [
  { id: "Housing", icon: "home" },
  { id: "Groceries", icon: "cart" },
  { id: "Dining", icon: "utensils" },
  { id: "Transport", icon: "bus" },
  { id: "Shopping", icon: "bag" },
  { id: "Bills", icon: "receipt" },
  { id: "Health", icon: "heart" },
  { id: "Fun", icon: "play" },
  { id: "Other", icon: "more" }
];

const categoryIcon = (name) => (BUDGET_CATEGORIES.find((c) => c.id === name) || BUDGET_CATEGORIES[BUDGET_CATEGORIES.length - 1]).icon;

const monthKeyOf = (date = new Date()) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;

function monthTitle(key) {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

const INR_PER_USD = 83;

const CURRENCIES = {
  INR: { symbol: "₹", label: "INR", hint: "Indian rupee" },
  USD: { symbol: "$", label: "USD", hint: "US dollar · converted at ₹83 per $1" }
};

const currencyOf = (data) => (data.budget?.currency === "USD" ? "USD" : "INR");

const toDisplayMoney = (inr, currency) => {
  const n = Number(inr) || 0;
  return currency === "USD" ? Math.round((n / INR_PER_USD) * 100) / 100 : Math.round(n);
};

const fromDisplayMoney = (value, currency) => {
  const n = Number(value) || 0;
  return currency === "USD" ? (n * INR_PER_USD) : n;
};

function formatMoney(value, currency = "INR") {
  const inr = Number(value) || 0;
  if (currency === "USD") {
    const usd = inr / INR_PER_USD;
    return `${usd < 0 ? "-" : ""}$${Math.abs(usd).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `${inr < 0 ? "-" : ""}₹${Math.round(Math.abs(inr)).toLocaleString("en-IN")}`;
}

function Dropdown({ value, onChange, options, icon, ariaLabel, className = "" }) {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState("down");
  const wrapRef = useRef(null);
  const menuRef = useRef(null);
  const btnRef = useRef(null);
  const current = options.find((o) => o.value === value) || options[0];
  const showIcons = options.some((o) => o.icon);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (!wrapRef.current?.contains(e.target)) setOpen(false); };
    document.addEventListener("pointerdown", close);
    const frame = requestAnimationFrame(() => {
      const menu = menuRef.current;
      const button = btnRef.current?.getBoundingClientRect();
      if (menu && button) {
        const spaceBelow = window.innerHeight - button.bottom - 8;
        const spaceAbove = button.top - 8;
        setPlacement(spaceBelow < menu.offsetHeight && spaceAbove > spaceBelow ? "up" : "down");
      }
      const selected = menu?.querySelector('[aria-selected="true"]') || menu?.querySelector(".dropdown-option");
      selected?.focus();
    });
    return () => { document.removeEventListener("pointerdown", close); cancelAnimationFrame(frame); };
  }, [open]);

  const onMenuKey = (e) => {
    if (e.key === "Escape") { e.preventDefault(); setOpen(false); btnRef.current?.focus(); return; }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const items = [...(menuRef.current?.querySelectorAll(".dropdown-option") || [])];
    if (!items.length) return;
    const at = items.indexOf(document.activeElement);
    const next =
      e.key === "Home" ? items[0]
        : e.key === "End" ? items[items.length - 1]
          : items[(at + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length];
    next.focus();
  };

  return (
    <div className={`dropdown ${className}`.trim()} ref={wrapRef}>
      <button
        ref={btnRef}
        type="button"
        className={`dropdown-btn ${open ? "open" : ""}`.trim()}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOpen(true); }
        }}
      >
        {icon && <Icon name={icon} size={15} />}
        <span className="dropdown-value">{current?.label ?? current?.id}</span>
        <Icon name="chevronDown" size={13} className="dropdown-caret" />
      </button>
      {open && (
        <ul className={`dropdown-menu ${placement}`} role="listbox" aria-label={ariaLabel} ref={menuRef} onKeyDown={onMenuKey}>
          {options.map((o) => {
            const selected = o.value === value;
            return (
              <li key={o.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className="dropdown-option"
                  onClick={() => { onChange(o.value); setOpen(false); btnRef.current?.focus(); }}
                >
                  {showIcons && <span className="dd-ic"><Icon name={o.icon || "more"} size={14} /></span>}
                  <span className="dd-label">{o.label}</span>
                  {selected && <Icon name="check" size={13} className="dd-check" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function BudgetPage({ data, currency, onSetCurrency, onSetLimit, onAddExpense, onRemoveExpense, notify }) {
  const [offset, setOffset] = useState(0);
  const [limitDraft, setLimitDraft] = useState("");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Groceries");

  const today = new Date();
  const todayKey = dateKey(today);
  const viewDate = useMemo(() => new Date(today.getFullYear(), today.getMonth() + offset, 1), [offset]);
  const key = monthKeyOf(viewDate);
  const isCurrent = key === monthKeyOf(today);
  const [date, setDate] = useState(todayKey);

  const limits = data.budget?.limits || {};
  const limit = Number(limits[key]) || 0;
  const expenses = useMemo(() => (data.budget?.expenses || [])
    .filter((e) => String(e.date || "").slice(0, 7) === key)
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")) || String(b.createdAt || "").localeCompare(String(a.createdAt || ""))), [data.budget?.expenses, key]);

  const spent = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const left = limit - spent;
  const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
  const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
  const daysLeft = isCurrent ? daysInMonth - today.getDate() + 1 : 0;
  const perDay = daysLeft > 0 ? Math.max(0, left) / daysLeft : 0;
  const cats = BUDGET_CATEGORIES
    .map((c) => ({ ...c, total: expenses.filter((e) => e.category === c.id).reduce((sum, e) => sum + (Number(e.amount) || 0), 0) }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);

  useEffect(() => {
    setLimitDraft(limit ? String(toDisplayMoney(limit, currency)) : "");
  }, [key, limit, currency]);

  useEffect(() => {
    setDate(key === monthKeyOf() ? dateKey() : `${key}-01`);
  }, [key]);

  const saveLimit = (e) => {
    e.preventDefault();
    const value = Number(limitDraft);
    if (!Number.isFinite(value) || value < 0) return notify("error", "Enter a monthly budget of 0 or more.");
    const inr = Math.round(fromDisplayMoney(value, currency));
    onSetLimit(key, inr);
    notify("success", `${monthTitle(key)} budget set to ${formatMoney(inr, currency)}.`);
  };

  const addExpense = (e) => {
    e.preventDefault();
    const value = Number(amount);
    if (!title.trim()) return notify("error", "Give the expense a short name.");
    if (!Number.isFinite(value) || value <= 0) return notify("error", "Enter an amount greater than zero.");
    const inr = Math.round(fromDisplayMoney(value, currency) * 100) / 100;
    onAddExpense({
      id: genId(),
      title: title.trim(),
      amount: inr,
      category,
      date,
      createdAt: new Date().toISOString()
    });
    setTitle("");
    setAmount("");
    notify("success", `Logged ${formatMoney(inr, currency)} for ${title.trim()}.`);
  };

  return (
    <div className="view" key="budget">
      <section className="page-head reveal">
        <div>
          <div className="eyebrow"><span className="pulse-dot"><i /><i /><i /></span> WORKSPACE · BUDGET</div>
          <h1>Budget</h1>
          <p className="page-sub">Set a monthly limit, log what you spend, and always know what's left.</p>
        </div>
        <div className="page-actions">
          <div className="seg currency-seg" role="group" aria-label="Display currency">
            {Object.keys(CURRENCIES).map((code) => (
              <button
                key={code}
                type="button"
                className={currency === code ? "on" : ""}
                onClick={() => onSetCurrency(code)}
                title={CURRENCIES[code].hint}
                aria-pressed={currency === code}
              >
                <span className="cs-sym" aria-hidden="true">{CURRENCIES[code].symbol}</span>
                <span className="cs-code">{code}</span>
              </button>
            ))}
          </div>
          <div className="month-nav">
            <button type="button" className="icon-btn" onClick={() => setOffset((o) => o - 1)} aria-label="Previous month">
              <Icon name="chevronLeft" size={16} />
            </button>
            <div className="month-nav-label">
              <b>{monthTitle(key)}</b>
              <button type="button" className="month-today" onClick={() => setOffset(0)} disabled={isCurrent}>
                {isCurrent ? "This month" : "Jump to this month"}
              </button>
            </div>
            <button type="button" className="icon-btn" onClick={() => setOffset((o) => o + 1)} aria-label="Next month">
              <Icon name="chevronRight" size={16} />
            </button>
          </div>
        </div>
      </section>

      <section className="budget-hero reveal" style={{ animationDelay: "40ms" }}>
        <div className="budget-hero-main">
          <div className="budget-remaining">
            <small>{limit > 0 ? "Money left" : "No budget set yet"}</small>
            <strong className={left < 0 ? "neg" : ""}>{formatMoney(limit > 0 ? left : 0, currency)}</strong>
            <span>{limit > 0 ? `of ${formatMoney(limit, currency)} for ${monthTitle(key)}` : "Set a monthly limit to start tracking what's left"}</span>
          </div>
          <div className={`budget-track ${left < 0 ? "over" : ""}`.trim()} role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={limit ? pct : 0} aria-label="Budget used">
            <span style={{ width: `${pct}%` }} />
          </div>
          <div className="budget-facts">
            <div><span>Spent</span><b>{formatMoney(spent, currency)}</b></div>
            <div><span>Remaining</span><b className={left < 0 ? "neg" : ""}>{limit > 0 ? formatMoney(left, currency) : "—"}</b></div>
            {isCurrent ? (
              <div><span>Safe to spend / day</span><b>{limit > 0 && daysLeft > 0 ? formatMoney(perDay, currency) : "—"}</b></div>
            ) : (
              <div><span>Days in month</span><b>{daysInMonth}</b></div>
            )}
            <div><span>Expenses</span><b>{expenses.length}</b></div>
          </div>
        </div>

        <aside className="budget-side">
          <div className="budget-ring" style={{ "--p": pct }} aria-hidden="true">
            <div className="budget-ring-inner"><strong>{pct}<i>%</i></strong><span>used</span></div>
          </div>
          <form className="budget-limit" onSubmit={saveLimit}>
            <label htmlFor="monthly-budget">Monthly budget</label>
            <div className="budget-limit-row">
              <span>{CURRENCIES[currency].symbol}</span>
              <input
                id="monthly-budget"
                type="number"
                min="0"
                step={currency === "USD" ? "0.01" : "10"}
                inputMode="decimal"
                placeholder="0"
                value={limitDraft}
                onChange={(e) => setLimitDraft(e.target.value)}
              />
              <button type="submit" className="btn">Save</button>
            </div>
            <small>{limit > 0 ? `${formatMoney(spent, currency)} of ${formatMoney(limit, currency)} used` : "Set an amount to track money left."}</small>
          </form>
        </aside>
      </section>

      <section className="panel budget-add reveal" style={{ animationDelay: "90ms" }}>
        <header className="panel-head">
          <div><h3>Add an expense</h3><p>Logged expenses update your balance instantly.</p></div>
          <span className="panel-badge"><Icon name="wallet" size={12} /> {monthTitle(key)}</span>
        </header>
        <form className="budget-form" onSubmit={addExpense}>
          <label className="budget-field grow">
            <Icon name="edit" size={15} />
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Expense name — e.g. Weekly groceries" aria-label="Expense name" />
          </label>
          <label className="budget-field">
            <span className="budget-affix">{CURRENCIES[currency].symbol}</span>
            <input type="number" min="0" step={currency === "USD" ? "0.01" : "1"} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" aria-label="Expense amount" />
          </label>
          <Dropdown
            className="budget-dropdown"
            value={category}
            onChange={setCategory}
            options={BUDGET_CATEGORIES.map((c) => ({ value: c.id, label: c.id, icon: c.icon }))}
            icon={categoryIcon(category)}
            ariaLabel="Expense category"
          />
          <label className="budget-field">
            <Icon name="calendar" size={15} />
            <input
              type="date"
              value={date}
              min={`${key}-01`}
              max={`${key}-${pad(daysInMonth)}`}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Expense date"
            />
          </label>
          <button type="submit" className="btn btn-primary" disabled={!title.trim() || !(Number(amount) > 0)}>
            Add expense <Icon name="plus" size={14} />
          </button>
        </form>
      </section>

      <div className="budget-grid">
        <section className="panel reveal" style={{ animationDelay: "140ms" }}>
          <header className="panel-head">
            <div><h3>Expenses</h3><p>{expenses.length ? `${expenses.length} ${expenses.length === 1 ? "entry" : "entries"} in ${monthTitle(key)}` : "Nothing logged this month"}</p></div>
            <span className="panel-badge">{formatMoney(spent, currency)}</span>
          </header>
          {expenses.length ? (
            <ul className="expense-list">
              {expenses.map((expense, index) => (
                <li className="expense-row" key={expense.id} style={{ animationDelay: `${index * 35}ms` }}>
                  <span className="expense-ic"><Icon name={categoryIcon(expense.category)} size={15} /></span>
                  <div className="expense-meta">
                    <b>{expense.title}</b>
                    <small>
                      {expense.category}
                      {expense.date && ` · ${new Date(`${expense.date}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`}
                    </small>
                  </div>
                  <b className="expense-amount">{formatMoney(expense.amount, currency)}</b>
                  <button
                    type="button"
                    className="task-remove"
                    onClick={() => { onRemoveExpense(expense.id); notify("success", `Removed “${expense.title}”.`); }}
                    aria-label={`Remove ${expense.title}`}
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon="wallet" title="No expenses yet" text="Add your first expense above — your money-left balance updates as you go." />
          )}
        </section>

        <section className="panel reveal" style={{ animationDelay: "190ms" }}>
          <header className="panel-head">
            <div><h3>Where it goes</h3><p>Spending by category</p></div>
          </header>
          {cats.length ? (
            <div className="budget-cats">
              {cats.map((c) => (
                <div className="budget-cat" key={c.id}>
                  <div className="budget-cat-head">
                    <span><Icon name={c.icon} size={13} /> {c.id}</span>
                    <b>{formatMoney(c.total, currency)}</b>
                  </div>
                  <div className="budget-cat-track">
                    <span style={{ width: `${Math.max(4, Math.round((c.total / cats[0].total) * 100))}%` }} />
                  </div>
                  <small>{Math.round((c.total / spent) * 100)}% of spending</small>
                </div>
              ))}
            </div>
          ) : (
            <p className="budget-note">No spending to break down yet. Log an expense and the categories appear here.</p>
          )}
          {cats.length > 0 && (
            <div className="budget-insight">
              <Icon name="trend" size={15} />
              <span>Biggest this month: <b>{cats[0].id}</b> at {formatMoney(cats[0].total, currency)}.</span>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function InsightsPage({ data, streak }) {
  const days30 = lastNDates(30);
  const focus30 = days30.map((d) => data.focus?.[dateKey(d)] || 0);
  const tasks30 = days30.map((d) => data.log?.[dateKey(d)]?.tasks || 0);
  const activity30 = days30.map((d) => {
    const a = activityFor(data, dateKey(d));
    return a.focus + a.tasks * 10 + a.habits * 5;
  });
  const focusTotal = focus30.reduce((a, b) => a + b, 0);
  const tasksTotal = tasks30.reduce((a, b) => a + b, 0);
  const activeDays = days30.filter((d) => activityFor(data, dateKey(d)).active).length;
  const days7 = lastNDates(7);
  const activity7 = days7.map((d) => {
    const a = activityFor(data, dateKey(d));
    return a.focus + a.tasks * 10 + a.habits * 5;
  });

  return (
    <div className="view" key="insights">
      <section className="page-head reveal">
        <div>
          <div className="eyebrow"><span className="pulse-dot"><i /><i /><i /></span> WORKSPACE · INSIGHTS</div>
          <h1>Insights</h1>
          <p className="page-sub">Patterns from your real activity — nothing simulated.</p>
        </div>
      </section>

      <section className="stats-grid">
        <StatCard label="Focus · 30 days" icon="clock" value={focusTotal} suffix=" min" sub={activeDays ? `${activeDays} ${plural(activeDays, "active day")}` : "no sessions yet"} data={focus30} delay={40} />
        <StatCard label="Tasks completed" icon="checkCircle" value={tasksTotal} suffix="" sub="in the last 30 days" data={tasks30} delay={110} />
        <StatCard label="Active days" icon="calendar" value={activeDays} suffix=" / 30" sub="days with activity" data={activity30} delay={180} />
        <StatCard label="Best streak" icon="flame" value={streak.best} suffix={` ${plural(streak.best, "day")}`} sub={streak.current ? `${streak.current} going now` : "personal best"} data={activity7} delay={250} />
      </section>

      <section className="charts-row">
        <FocusChart focus={data.focus} />
        <WeeklyBars data={data} />
      </section>

      <ConsistencyPanel data={data} streak={streak} />

      <HabitRates habits={data.habits} />
    </div>
  );
}

function HelpCenter({ onNavigate }) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const faqs = needle
    ? HELP_FAQS.filter((item) => `${item.q} ${item.a}`.toLowerCase().includes(needle))
    : HELP_FAQS;

  return (
    <div className="help-body">
      <label className="input-wrap help-search">
        <Icon name="search" size={15} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search help — e.g. streak, sync, budget"
          aria-label="Search help"
        />
      </label>

      {!needle && (
        <div className="help-topics">
          {HELP_TOPICS.map((topic) => {
            const content = (
              <>
                <span className="help-topic-ic"><Icon name={topic.icon} size={15} /></span>
                <b>{topic.title}</b>
                <p>{topic.text}</p>
              </>
            );
            return onNavigate ? (
              <button type="button" key={topic.title} className="help-topic" onClick={() => onNavigate(topic.page)}>{content}</button>
            ) : (
              <div key={topic.title} className="help-topic">{content}</div>
            );
          })}
        </div>
      )}

      <div className="help-faqs">
        {faqs.map((item) => (
          <details className="faq" key={item.q}>
            <summary><span>{item.q}</span><Icon name="plus" size={14} /></summary>
            <p>{item.a}</p>
          </details>
        ))}
        {!faqs.length && (
          <div className="help-empty">
            No answers match “{query.trim()}”. Try another word, or <a href={`mailto:${SUPPORT_EMAIL}`}>email support</a> and we'll help.
          </div>
        )}
      </div>

      <div className="help-contact">
        <span className="help-contact-ic"><Icon name="help" size={16} /></span>
        <div><b>Still stuck?</b><p>Send us a note and we'll get back within one working day.</p></div>
        <a className="btn btn-soft" href={`mailto:${SUPPORT_EMAIL}?subject=VYRO%20help`}>
          <Icon name="mail" size={13} /> Email support
        </a>
      </div>
    </div>
  );
}

function HelpPage({ onNavigate }) {
  return (
    <div className="view" key="help">
      <section className="page-head reveal">
        <div>
          <div className="eyebrow"><span className="pulse-dot"><i /><i /><i /></span> SUPPORT · HELP CENTRE</div>
          <h1>How can we help?</h1>
          <p className="page-sub">Short answers about your workspace, your data and the details that make VYRO feel yours.</p>
        </div>
        <span className="date-chip"><Icon name="help" size={14} /> Answers in plain language</span>
      </section>

      <section className="settings-card help-card reveal" style={{ animationDelay: "40ms" }}>
        <HelpCenter onNavigate={onNavigate} />
      </section>
    </div>
  );
}

function LandingHelp({ onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, []);

  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="help-modal" role="dialog" aria-modal="true" aria-labelledby="help-title">
        <div className="help-modal-head">
          <div>
            <div className="eyebrow">HELP CENTRE</div>
            <h2 id="help-title">How can we help?</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close help">
            <Icon name="x" size={15} />
          </button>
        </div>
        <HelpCenter />
      </div>
    </div>,
    document.body
  );
}

function ProfilePage({
  session, data, profile, streak, theme, onToggleTheme, onSaveProfile, onAvatar, onRemoveAvatar, onSignOut,
  onDeleteAccount, syncEnabled, notify
}) {
  const [form, setForm] = useState(() => ({
    name: profile.name || "",
    role: profile.role || "",
    location: profile.location || "",
    bio: profile.bio || "",
    goal: Number(profile.goal) || DEFAULT_GOAL
  }));
  const [drag, setDrag] = useState(false);
  const [cropFile, setCropFile] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    setForm((f) => (f.name ? f : { ...f, name: profile.name || "" }));
  }, [profile.name]);

  useEffect(() => {
    if (!confirmOpen) return undefined;
    const onKey = (e) => { if (e.key === "Escape" && !deleting) setConfirmOpen(false); };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [confirmOpen, deleting]);

  const joined = new Date(session.user.created_at || data.createdAt || Date.now())
    .toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });

  const focusTotal = Object.values(data.focus || {}).reduce((a, b) => a + (Number(b) || 0), 0);
  const tasksDone = Object.values(data.log || {}).reduce((a, b) => a + (Number(b?.tasks) || 0), 0);
  const habitsKept = data.habits.reduce((a, h) => a + Object.values(h.log || {}).filter(Boolean).length, 0);

  const handleFile = (file) => {
    if (!file) return;
    const problem = validateAvatarFile(file);
    if (problem) {
      notify("error", problem);
      return;
    }
    setCropFile(file);
  };

  const applyCrop = (url) => {
    setCropFile(null);
    onAvatar(url);
    notify("success", "Profile photo updated.");
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const submit = (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      notify("error", "Please keep at least 2 characters in your name.");
      return;
    }
    onSaveProfile({
      name: form.name.trim(),
      role: form.role.trim(),
      location: form.location.trim(),
      bio: form.bio.trim(),
      goal: Number(form.goal) || DEFAULT_GOAL
    });
  };

  const reset = () => {
    setForm({
      name: profile.name || "",
      role: profile.role || "",
      location: profile.location || "",
      bio: profile.bio || "",
      goal: Number(profile.goal) || DEFAULT_GOAL
    });
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await onDeleteAccount();
    } catch (error) {
      setDeleting(false);
      setConfirmOpen(false);
      notify("error", error?.message || "Could not delete your account. Please try again.");
    }
  };

  return (
    <div className="view" key="profile">
      <section className="page-head reveal">
        <div>
          <div className="eyebrow"><span className="pulse-dot"><i /><i /><i /></span> ACCOUNT · PROFILE</div>
          <h1>Your profile</h1>
          <p className="page-sub">How you appear across VYRO — and the details that shape your workspace.</p>
        </div>
        <span className="date-chip"><Icon name="shield" size={14} /> {syncEnabled ? "Synced to your account" : "Saved on this device"}</span>
      </section>

      <div className="profile-grid">
        <aside className="profile-side">
          <section className="settings-card profile-identity reveal" style={{ animationDelay: "30ms" }}>
            <input ref={fileRef} id="avatar-input" type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; handleFile(f); }} />
            <label
              htmlFor="avatar-input"
              className={`avatar-drop ${drag ? "is-drag" : ""}`.trim()}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragEnter={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDrag(false); }}
              onDrop={onDrop}
              title="Upload a profile photo"
            >
              <Avatar src={profile.avatar} name={profile.name} className="avatar-xl" />
              <span className="avatar-overlay"><Icon name="camera" size={20} /><b>Change photo</b></span>
            </label>
            <div className="avatar-actions">
              <label htmlFor="avatar-input" className="btn btn-soft"><Icon name="image" size={14} /> Upload</label>
              {profile.avatar && (
                <button type="button" className="btn btn-ghost" onClick={onRemoveAvatar}>
                  <Icon name="trash" size={14} /> Remove
                </button>
              )}
            </div>
            <h2>{profile.name || "Your name"}</h2>
            <p className="profile-role">{profile.role || "Add a role in your details"}</p>
            <span className="profile-joined"><Icon name="calendar" size={13} /> Member since {joined}</span>
            <div className="profile-stats">
              <div><b>{tasksDone}</b><span>tasks done</span></div>
              <div><b>{fmtDuration(focusTotal)}</b><span>focused</span></div>
              <div><b>{data.habits.length}</b><span>habits</span></div>
              <div><b>{streak.current}</b><span>day streak</span></div>
            </div>
            <p className="profile-photo-note"><Icon name="image" size={12} /> Any image, up to 6 MB — cropped to a circle.</p>
          </section>

          <section className="settings-card reveal" style={{ animationDelay: "80ms" }}>
            <h3>Account</h3>
            <div className="settings-line"><span>Email</span><b>{session.user.email}</b></div>
            <div className="settings-line"><span>Member since</span><b>{joined}</b></div>
            <div className="settings-line"><span>Data</span><b>{habitsKept} habit check-ins</b></div>
            <div className="settings-line"><span>Cloud sync</span><b>{syncEnabled ? "On · all devices" : "Off · this device"}</b></div>
            <button type="button" className="btn btn-ghost account-signout" onClick={onSignOut}>
              <Icon name="logout" size={15} /> Sign out
            </button>
          </section>

          <section className="settings-card reveal" style={{ animationDelay: "120ms" }}>
            <div className="settings-row">
              <div><b>Appearance</b><small>Switch between dark and light.</small></div>
              <ThemeSwitch theme={theme} onToggle={onToggleTheme} />
            </div>
          </section>

          <section className="settings-card danger-zone reveal" style={{ animationDelay: "160ms" }}>
            <div className="danger-head">
              <span className="danger-badge"><Icon name="alert" size={15} /></span>
              <div>
                <h3>Danger zone</h3>
                <p>Permanently remove your account and everything in it.</p>
              </div>
            </div>
            <p className="danger-note">Tasks, habits, focus history, budget and settings will be deleted. This cannot be undone.</p>
            <button type="button" className="btn btn-danger" onClick={() => setConfirmOpen(true)}>
              <Icon name="trash" size={15} /> Delete account
            </button>
          </section>
        </aside>

        <form className="settings-card profile-form reveal" style={{ animationDelay: "60ms" }} onSubmit={submit}>
          <div className="settings-section">
            <h3>Personal details</h3>
            <p>This is how your workspace greets you.</p>
            <div className="form-grid">
              <label className="field">
                <span className="field-label">Full name</span>
                <span className="input-wrap">
                  <Icon name="user" size={16} />
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" autoComplete="name" />
                </span>
              </label>
              <label className="field">
                <span className="field-label">Email address</span>
                <span className="input-wrap">
                  <Icon name="mail" size={16} />
                  <input value={session.user.email || ""} readOnly aria-readonly="true" />
                </span>
              </label>
              <label className="field">
                <span className="field-label">Role</span>
                <span className="input-wrap">
                  <Icon name="layers" size={16} />
                  <input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Designer, founder, student…" />
                </span>
              </label>
              <label className="field">
                <span className="field-label">Location</span>
                <span className="input-wrap">
                  <Icon name="pin" size={16} />
                  <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City or time zone" autoComplete="address-level2" />
                </span>
              </label>
            </div>
          </div>

          <div className="settings-section">
            <h3>About you</h3>
            <p>A short line for context — what are you working toward?</p>
            <span className="area-wrap">
              <textarea
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                maxLength={160}
                rows={3}
                placeholder="Building calm, consistent systems for my work and life."
              />
            </span>
            <span className="area-count">{form.bio.length} / 160</span>
          </div>

          <div className="settings-section">
            <h3>Focus goal</h3>
            <p>Your daily target for focused minutes.</p>
            <label className="field">
              <span className="field-label">Minutes per day</span>
              <Dropdown
                className="profile-dropdown"
                value={form.goal}
                onChange={(goal) => setForm({ ...form, goal })}
                options={[
                  { value: 60, label: "1 hour" },
                  { value: 90, label: "1 hour 30 minutes" },
                  { value: 120, label: "2 hours" },
                  { value: 180, label: "3 hours" },
                  { value: 240, label: "4 hours" }
                ]}
                icon="clock"
                ariaLabel="Daily focus goal"
              />
            </label>
          </div>

          <div className="profile-actions">
            <button type="button" className="btn btn-ghost" onClick={reset}>Reset</button>
            <button type="submit" className="btn btn-primary">Save changes <Icon name="check" size={15} /></button>
          </div>
        </form>
      </div>

      {cropFile && (
        <AvatarCropper
          file={cropFile}
          onApply={applyCrop}
          onCancel={() => setCropFile(null)}
          notify={notify}
        />
      )}

      {confirmOpen && createPortal(
        <div
          className="modal-backdrop"
          onMouseDown={(e) => { if (e.target === e.currentTarget && !deleting) setConfirmOpen(false); }}
        >
          <div className="confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-title" aria-describedby="delete-desc">
            <span className="confirm-icon"><Icon name="alert" size={22} /></span>
            <h2 id="delete-title">Delete your account?</h2>
            <p id="delete-desc">Every task, habit, focus session, expense and setting will be permanently deleted. Your progress cannot be recovered.</p>
            <div className="confirm-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setConfirmOpen(false)} disabled={deleting} autoFocus>
                Cancel
              </button>
              <button type="button" className="btn btn-danger" onClick={confirmDelete} disabled={deleting}>
                {deleting ? <><span className="btn-spinner" /> Deleting…</> : <><Icon name="trash" size={14} /> Delete everything</>}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

/* -------------------------------- workspace ------------------------------- */

function Workspace({ session, theme, onToggleTheme, notify, onSignOut, syncEnabled, initialPage = "overview" }) {
  const uid = session.user.id;
  const [data, setData] = useState(() => loadWorkspace(uid));
  const [cloudReady, setCloudReady] = useState(!syncEnabled);
  const deletingRef = useRef(false);
  const [remoteProfile, setRemoteProfile] = useState(null);
  const [page, setPage] = useState(initialPage);
  const [newTask, setNewTask] = useState("");
  const [query, setQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [unread, setUnread] = useState(true);

  const notifRef = useRef(null);
  const searchRef = useRef(null);
  const quickAddRef = useRef(null);

  const today = dateKey();
  const doneToday = data.log?.[today]?.tasks || 0;
  const streak = useMemo(() => streakInfo(data), [data]);

  const profile = useMemo(() => ({
    ...data.profile,
    name: data.profile.name || remoteProfile?.full_name || session.user.user_metadata?.full_name || session.user.email?.split("@")[0] || "",
  }), [data.profile, remoteProfile, session.user]);

  const displayName = profile.name ? profile.name.charAt(0).toUpperCase() + profile.name.slice(1) : "friend";

  useEffect(() => {
    if (!syncEnabled || !supabase) { setCloudReady(true); return undefined; }
    let alive = true;
    const envelope = supabase.auth.currentUser?.user_metadata?.[CLOUD_STATE_KEY]
      ?? session.user.user_metadata?.[CLOUD_STATE_KEY];
    unpackWorkspace(envelope).then((remote) => {
      if (!alive) return;
      if (remote && remote.savedAt > localSavedAt(uid)) {
        setData((current) => ({
          ...remote.workspace,
          profile: { ...remote.workspace.profile, avatar: current.profile.avatar || remote.workspace.profile.avatar || "" }
        }));
        try { localStorage.setItem(WORKSPACE_META_KEY + uid, String(remote.savedAt)); } catch { /* ignore */ }
      }
      // If a saved envelope exists but cannot be read, keep syncing paused instead of overwriting it.
      if (!envelope || remote) setCloudReady(true);
    });
    return () => { alive = false; };
  }, [uid, syncEnabled]);

  useEffect(() => {
    if (deletingRef.current) return undefined;
    try { localStorage.setItem(WORKSPACE_KEY + uid, JSON.stringify(data)); } catch { /* storage full or blocked */ }
    if (!syncEnabled || !supabase || !cloudReady) return undefined;
    const savedAt = Date.now();
    try { localStorage.setItem(WORKSPACE_META_KEY + uid, String(savedAt)); } catch { /* ignore */ }
    const id = setTimeout(async () => {
      if (deletingRef.current) return;
      try {
        const envelope = await packWorkspace(data, savedAt);
        await supabase.auth.updateUser({ data: { [CLOUD_STATE_KEY]: envelope } });
      } catch { /* offline: the local copy stays authoritative */ }
    }, 1400);
    return () => clearTimeout(id);
  }, [data, uid, cloudReady, syncEnabled]);

  const deleteAccount = async () => {
    deletingRef.current = true;
    let removed = false;
    if (syncEnabled && supabase) {
      try {
        const { error } = await supabase.rpc("vyro_delete_account");
        removed = !error;
      } catch { /* the SQL helper is optional */ }
      if (!removed) {
        try {
          const { error } = await supabase.functions.invoke("delete-account");
          removed = !error;
        } catch { /* the edge function is optional */ }
      }
      if (!removed) {
        try { await supabase.auth.updateUser({ data: { [CLOUD_STATE_KEY]: null, [CLOUD_THEME_KEY]: null } }); } catch { /* ignore */ }
      }
    }
    try {
      localStorage.removeItem(WORKSPACE_KEY + uid);
      localStorage.removeItem(WORKSPACE_META_KEY + uid);
      localStorage.removeItem(LEGACY_TASKS_KEY);
    } catch { /* ignore */ }
    setData(blankWorkspace());
    await onSignOut(removed ? "Your account has been deleted." : "Your data was deleted. To remove the login too, run supabase/stage-3-delete-account.sql once.");
  };

  useEffect(() => {
    try { localStorage.removeItem(LEGACY_TASKS_KEY); } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    let alive = true;
    if (!supabase) return () => { alive = false; };
    supabase.from("profiles").select("id, full_name, email").eq("id", uid).maybeSingle()
      .then(({ data: row }) => { if (alive) setRemoteProfile(row || null); });
    return () => { alive = false; };
  }, [uid]);

  useEffect(() => {
    document.title = `VYRO — ${PAGE_LABEL[page]}`;
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [page]);

  useEffect(() => {
    if (!notifOpen) return undefined;
    const onDown = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [notifOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape" && document.activeElement === searchRef.current) {
        setQuery("");
        searchRef.current.blur();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const addTask = (e) => {
    e.preventDefault();
    const title = newTask.trim();
    if (!title) return;
    const now = new Date().toISOString();
    setData((d) => ({
      ...d,
      tasks: [{ id: genId(), title, done: false, createdAt: now, completedAt: null }, ...d.tasks]
    }));
    setNewTask("");
  };

  const toggleTask = (id) => {
    setData((d) => {
      const task = d.tasks.find((t) => t.id === id);
      if (!task) return d;
      const now = new Date();
      const nowKey = dateKey(now);
      const logKey = task.completedAt ? dateKey(new Date(task.completedAt)) : nowKey;
      const log = { ...d.log };
      if (!task.done) {
        log[nowKey] = { ...(log[nowKey] || {}), tasks: (log[nowKey]?.tasks || 0) + 1 };
      } else {
        log[logKey] = { ...(log[logKey] || {}), tasks: Math.max(0, (log[logKey]?.tasks || 0) - 1) };
      }
      return {
        ...d,
        log,
        tasks: d.tasks.map((t) => t.id === id ? { ...t, done: !t.done, completedAt: t.done ? null : now.toISOString() } : t)
      };
    });
  };

  const removeTask = (id) => setData((d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== id) }));

  const clearCompleted = () => setData((d) => ({ ...d, tasks: d.tasks.filter((t) => !t.done) }));

  const logFocus = (mins) => {
    const key = dateKey();
    setData((d) => ({ ...d, focus: { ...d.focus, [key]: (d.focus?.[key] || 0) + mins } }));
    notify("success", `Logged ${mins} min of focus.`);
  };

  const addHabit = (name) => {
    setData((d) => ({
      ...d,
      habits: [...d.habits, { id: genId(), name, createdAt: new Date().toISOString(), log: {} }]
    }));
    notify("success", `Habit “${name}” added.`);
  };

  const toggleHabit = (habitId, key) => {
    setData((d) => ({
      ...d,
      habits: d.habits.map((h) => h.id === habitId ? { ...h, log: { ...h.log, [key]: !h.log?.[key] } } : h)
    }));
  };

  const removeHabit = (habitId) => setData((d) => ({ ...d, habits: d.habits.filter((h) => h.id !== habitId) }));

  const setBudgetLimit = (key, value) => setData((d) => ({
    ...d,
    budget: { ...d.budget, limits: { ...(d.budget?.limits || {}), [key]: value } }
  }));

  const addExpense = (expense) => setData((d) => ({
    ...d,
    budget: { ...d.budget, expenses: [expense, ...(d.budget?.expenses || [])] }
  }));

  const removeExpense = (id) => setData((d) => ({
    ...d,
    budget: { ...d.budget, expenses: (d.budget?.expenses || []).filter((e) => e.id !== id) }
  }));

  const setBudgetCurrency = (currency) => setData((d) => ({
    ...d,
    budget: { ...d.budget, currency: currency === "USD" ? "USD" : "INR" }
  }));

  const saveProfile = async (values) => {
    setData((d) => ({ ...d, profile: { ...d.profile, ...values } }));
    if (supabase) {
      try {
        await supabase.from("profiles").update({ full_name: values.name }).eq("id", uid);
        await supabase.auth.updateUser({ data: { full_name: values.name } });
      } catch { /* keep the local copy if the network is unavailable */ }
    }
    notify("success", "Profile updated.");
  };

  const updateAvatar = (avatar) => {
    setData((d) => ({ ...d, profile: { ...d.profile, avatar } }));
    notify("success", "Profile photo updated.");
  };

  const removeAvatar = () => {
    setData((d) => ({ ...d, profile: { ...d.profile, avatar: "" } }));
    notify("success", "Profile photo removed.");
  };

  const openCalendar = () => setPage("calendar");

  const notifications = useMemo(() => {
    const items = [];
    if (doneToday > 0) items.push({ icon: "checkCircle", title: `${doneToday} task${doneToday === 1 ? "" : "s"} completed today`, text: "Momentum looks good. Keep it going.", time: "Today" });
    if (streak.current >= 2) items.push({ icon: "flame", title: `${streak.current}-day streak`, text: "You've shown up consistently. Keep the rhythm.", time: "Today" });
    if (!data.tasks.length && !data.habits.length) items.push({ icon: "target", title: "Build your first habit", text: "Pick one small routine and check it off today.", time: "Tip" });
    items.push({ icon: "sparkles", title: "Welcome to VYRO", text: "Your workspace is ready for you.", time: "Now" });
    return items.slice(0, 3);
  }, [doneToday, streak.current, data.tasks.length, data.habits.length]);

  const pageNode = page === "tasks" ? (
    <TasksPage
      data={data}
      query={query}
      newTask={newTask}
      setNewTask={setNewTask}
      onAdd={addTask}
      onToggle={toggleTask}
      onRemove={removeTask}
      onClear={clearCompleted}
      notify={notify}
    />
  ) : page === "calendar" ? (
    <CalendarPage data={data} />
  ) : page === "habits" ? (
    <HabitsPage data={data} onAddHabit={addHabit} onToggleHabit={toggleHabit} onRemoveHabit={removeHabit} notify={notify} />
  ) : page === "budget" ? (
    <BudgetPage
      data={data}
      currency={currencyOf(data)}
      onSetCurrency={setBudgetCurrency}
      onSetLimit={setBudgetLimit}
      onAddExpense={addExpense}
      onRemoveExpense={removeExpense}
      notify={notify}
    />
  ) : page === "insights" ? (
    <InsightsPage data={data} streak={streak} />
  ) : page === "help" ? (
    <HelpPage onNavigate={setPage} />
  ) : page === "profile" ? (
    <ProfilePage
      session={session}
      data={data}
      profile={profile}
      streak={streak}
      theme={theme}
      onToggleTheme={onToggleTheme}
      onSaveProfile={saveProfile}
      onAvatar={updateAvatar}
      onRemoveAvatar={removeAvatar}
      onSignOut={onSignOut}
      onDeleteAccount={deleteAccount}
      syncEnabled={syncEnabled}
      notify={notify}
    />
  ) : (
    <Overview
      data={data}
      profile={profile}
      displayName={displayName}
      query={query}
      newTask={newTask}
      setNewTask={setNewTask}
      onAdd={addTask}
      onToggle={toggleTask}
      onRemove={removeTask}
      quickAddRef={quickAddRef}
      streak={streak}
      onLogFocus={logFocus}
      notify={notify}
      onOpenCalendar={openCalendar}
      onOpenBudget={() => setPage("budget")}
    />
  );

  return (
    <main className="app">
      <div className="app-bg" aria-hidden="true" />

      <aside className="sidebar">
        <div className="sidebar-top"><Brand /></div>

        <div className="workspace">
          <span className="ws-avatar"><Icon name="layers" size={13} /></span>
          <span className="ws-meta"><b>Personal</b><small>Private workspace</small></span>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="nav">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${page === item.id ? "active" : ""}`.trim()}
              aria-current={page === item.id ? "page" : undefined}
              onClick={() => setPage(item.id)}
            >
              <Icon name={item.icon} size={17} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="nav-label">ACCOUNT</div>
        <nav className="nav">
          <button
            type="button"
            className={`nav-item ${page === "profile" ? "active" : ""}`.trim()}
            aria-current={page === "profile" ? "page" : undefined}
            onClick={() => setPage("profile")}
          >
            <Icon name="user" size={17} />
            <span>Profile</span>
          </button>
          <button
            type="button"
            className={`nav-item ${page === "help" ? "active" : ""}`.trim()}
            aria-current={page === "help" ? "page" : undefined}
            onClick={() => setPage("help")}
          >
            <Icon name="help" size={17} />
            <span>Help</span>
          </button>
        </nav>

        <div className="streak-card">
          <div className="streak-ring" style={{ "--p": Math.min(100, Math.round((streak.current / 30) * 100)) }}><span>{streak.current}</span></div>
          <div><b>{streak.current ? "On a roll" : "Start your streak"}</b><small>{streak.current ? `${streak.current}-day streak. Keep going.` : "Finish a task or focus today."}</small></div>
        </div>

        <div className="sidebar-foot">
          <div className="user-card">
            <button type="button" className="user-open" onClick={() => setPage("profile")} aria-label="Open profile">
              <Avatar src={profile.avatar} name={profile.name} />
              <span className="user-meta"><b>{displayName}</b><small>{session.user.email}</small></span>
            </button>
            <button type="button" className="icon-btn" onClick={onSignOut} title="Sign out" aria-label="Sign out"><Icon name="logout" size={16} /></button>
          </div>
          <div className="theme-row">
            <span>Appearance</span>
            <span className="theme-row-state">{theme === "dark" ? "Dark" : "Light"}</span>
            <ThemeSwitch theme={theme} onToggle={onToggleTheme} />
          </div>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="crumbs"><span>Workspace</span><i /><b>{PAGE_LABEL[page]}</b></div>
          <div className="top-actions">
            <div className="search-box">
              <Icon name="search" size={15} />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") setPage("tasks"); }}
                placeholder="Search tasks…"
                aria-label="Search tasks"
              />
            </div>
            <ThemeSwitch theme={theme} onToggle={onToggleTheme} className="top-theme" />
            <button type="button" className="icon-btn top-help" onClick={() => setPage("help")} title="Help centre" aria-label="Help centre">
              <Icon name="help" size={17} />
            </button>
            <div className="bell-wrap" ref={notifRef}>
              <button
                type="button"
                className="icon-btn"
                aria-label="Notifications"
                aria-expanded={notifOpen}
                onClick={() => { setNotifOpen((v) => !v); setUnread(false); }}
              >
                <Icon name="bell" size={17} />
                {unread && <span className="bell-dot" />}
              </button>
              {notifOpen && (
                <div className="popover">
                  <div className="popover-head"><b>Notifications</b><span>Today</span></div>
                  {notifications.map((n, i) => (
                    <div className="notif" key={i}>
                      <span className="notif-ic"><Icon name={n.icon} size={14} /></span>
                      <div className="notif-meta"><b>{n.title}</b><p>{n.text}</p></div>
                      <small>{n.time}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button type="button" className="avatar-btn" onClick={() => setPage("profile")} aria-label="Open profile">
              <Avatar src={profile.avatar} name={profile.name} className="avatar-top" />
            </button>
          </div>
        </header>

        <div className="content">
          {pageNode}
          <footer className="footer-note">
            <Icon name="shield" size={13} />
            <span>Signed in as <b>{session.user.email}</b> · data saved on this device</span>
            <span className="footer-tag">VYRO · PERSONAL OS</span>
          </footer>
        </div>
      </div>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {MOBILE_NAV.map((item) => (
          <button key={item.id} type="button" className={page === item.id ? "on" : ""} onClick={() => setPage(item.id)}>
            <Icon name={item.icon} size={18} /><span>{item.label}</span>
          </button>
        ))}
      </nav>
    </main>
  );
}

/* ---------------------------------- app ----------------------------------- */

const LOADING_STEPS = ["Preparing your space", "Syncing your workspace", "Almost ready"];

/* --------------------------------- landing -------------------------------- */

const LANDING_TERMS = [
  {
    title: "Using VYRO",
    body: "VYRO is a personal workspace for plans, tasks, habits, focus and budgets. You may use it for lawful, personal purposes — your own projects, plans and routines."
  },
  {
    title: "Your account",
    body: "Keep your login details private and accurate. You are responsible for activity that happens under your account; tell us promptly if you believe it has been compromised."
  },
  {
    title: "Your content",
    body: "Everything you create stays yours. We store and sync it only to run your workspace — never to sell it, profile you, or build advertising from it."
  },
  {
    title: "Privacy & security",
    body: "Authentication and sync are handled securely by Supabase. We collect only what is needed to keep your space working, and you can delete your account and data at any time from Settings."
  },
  {
    title: "Acceptable use",
    body: "No unlawful, harmful or abusive activity, no attempts to disrupt or reverse-engineer the service, and no automated scraping or resale of VYRO."
  },
  {
    title: "Changes & availability",
    body: "VYRO evolves, so features may change or pause. We aim for high availability and provide the service “as is”. Continued use after an update means you accept the revised terms."
  }
];

const LANDING_VALUES = [
  { icon: "layers", title: "Clarity over clutter", text: "Only what moves your day forward." },
  { icon: "shield", title: "Private by default", text: "Your space belongs to you, always." },
  { icon: "flame", title: "Momentum over intensity", text: "Small steps that quietly compound." },
  { icon: "sparkles", title: "Craft in every detail", text: "Calm type, honest motion, no noise." }
];

function AccountMenu({ profile, onOpen, onOpenProfile, onSignOut }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const display = profile.name ? profile.name.charAt(0).toUpperCase() + profile.name.slice(1) : "You";

  return (
    <div className="account-wrap" ref={ref}>
      <button
        type="button"
        className="account-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen((v) => !v)}
      >
        <Avatar src={profile.avatar} name={profile.name} />
        <Icon name="chevronDown" size={13} />
      </button>
      {open && (
        <div className="account-menu" role="menu">
          <div className="account-head">
            <Avatar src={profile.avatar} name={profile.name} />
            <span className="account-id">
              <b>{display}</b>
              <small>{profile.email}</small>
            </span>
          </div>
          <button type="button" role="menuitem" className="account-row" onClick={() => { setOpen(false); onOpen(); }}>
            <Icon name="grid" size={15} />
            <span>Open your space</span>
            <Icon name="arrowRight" size={14} className="account-go" />
          </button>
          <button type="button" role="menuitem" className="account-row" onClick={() => { setOpen(false); onOpenProfile(); }}>
            <Icon name="user" size={15} />
            <span>Profile & settings</span>
          </button>
          <span className="account-sep" />
          <button type="button" role="menuitem" className="account-row" onClick={() => { setOpen(false); onSignOut(); }}>
            <Icon name="logout" size={15} />
            <span>Sign out</span>
          </button>
        </div>
      )}
    </div>
  );
}

function Landing({ session, theme, onToggleTheme, onGetStarted, onSignIn, onOpenWorkspace, onOpenProfile, onSignOut }) {
  const rootRef = useRef(null);
  const [activeSection, setActiveSection] = useState("");
  const [helpOpen, setHelpOpen] = useState(false);

  const profile = useMemo(() => {
    if (!session?.user) return null;
    const local = loadWorkspace(session.user.id).profile;
    return {
      name: local.name || session.user.user_metadata?.full_name || session.user.email?.split("@")[0] || "",
      avatar: local.avatar || session.user.user_metadata?.avatar_url || "",
      email: session.user.email || ""
    };
  }, [session]);

  useEffect(() => {
    document.title = "VYRO — Your Life. One Space.";
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const targets = Array.from(el.querySelectorAll("[data-reveal]"));
    if (!targets.length) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      targets.forEach((node) => node.classList.add("is-in"));
      return undefined;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    targets.forEach((node) => io.observe(node));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const ids = ["inside", "what", "terms"];
    let frame = 0;
    const sync = () => {
      frame = 0;
      const probe = window.innerHeight * 0.42;
      let current = "";
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= probe) current = id;
      });
      setActiveSection(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(sync); };
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const jump = (id) => (event) => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    setActiveSection(id);
    const smooth = !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  };

  const scrollTop = (event) => {
    event.preventDefault();
    const smooth = !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <main className="landing" ref={rootRef}>
      <div className="landing-bg" aria-hidden="true" />

      <header className="landing-nav">
        <div className="landing-nav-inner">
          <a className="landing-brand" href="#top" onClick={scrollTop} aria-label="VYRO home">
            <Brand />
          </a>

          <nav className="landing-links" aria-label="Sections">
            <a href="#inside" onClick={jump("inside")} className={activeSection === "inside" ? "is-active" : undefined} aria-current={activeSection === "inside" ? "true" : undefined}>The space</a>
            <a href="#what" onClick={jump("what")} className={activeSection === "what" ? "is-active" : undefined} aria-current={activeSection === "what" ? "true" : undefined}>What is VYRO</a>
            <a href="#terms" onClick={jump("terms")} className={activeSection === "terms" ? "is-active" : undefined} aria-current={activeSection === "terms" ? "true" : undefined}>Terms</a>
          </nav>

          <div className="landing-nav-actions">
            <ThemeSwitch theme={theme} onToggle={onToggleTheme} />
            {profile ? (
              <AccountMenu
                profile={profile}
                onOpen={onOpenWorkspace}
                onOpenProfile={onOpenProfile}
                onSignOut={onSignOut}
              />
            ) : (
              <>
                <button type="button" className="nav-signin" onClick={onSignIn}>Sign in</button>
                <button type="button" className="btn btn-primary nav-cta" onClick={onGetStarted}>
                  Get started
                  <Icon name="arrowRight" size={13} />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-copy">
          <div className="eyebrow reveal"><span className="pulse-dot"><i /><i /><i /></span> YOUR PERSONAL OPERATING SYSTEM</div>
          <h1 className="landing-title reveal" style={{ animationDelay: "60ms" }}>
            Your whole life,<br /><em>in one quiet space.</em>
          </h1>
          <p className="landing-lede reveal" style={{ animationDelay: "120ms" }}>
            VYRO brings your plans, tasks, habits, focus and money into one monochrome
            workspace — built to keep you clear, calm and moving forward.
          </p>

          <div className="landing-actions reveal" style={{ animationDelay: "180ms" }}>
            <button type="button" className="primary-btn landing-cta" onClick={onGetStarted}>
              Get started
              <Icon name="arrowRight" size={16} />
            </button>
            <button type="button" className="ghost-link" onClick={jump("inside")}>
              Explore the space
              <Icon name="chevronDown" size={13} />
            </button>
          </div>

          <ul className="landing-trust reveal" style={{ animationDelay: "240ms" }}>
            <li><Icon name="check" size={11} strokeWidth={2.4} /> Free to start</li>
            <li><Icon name="check" size={11} strokeWidth={2.4} /> Private by design</li>
            <li><Icon name="check" size={11} strokeWidth={2.4} /> No card required</li>
          </ul>
        </div>

        <div className="landing-visual reveal" style={{ animationDelay: "220ms" }}>
          <div className="hv-aura" aria-hidden="true" />
          <article className="hv-window" aria-hidden="true">
            <header className="hv-chrome">
              <span className="hv-lights"><i /><i /><i /></span>
              <span className="hv-url">vyro.app / today</span>
              <span className="hv-live"><i /> Synced</span>
            </header>
            <div className="hv-body">
              <aside className="hv-side">
                <div className="hv-brand"><img src="/vyro-mark.png" alt="" /><b>VYRO</b></div>
                <div className="hv-nav">
                  <span className="on"><Icon name="grid" size={11} /> Today</span>
                  <span><Icon name="checks" size={11} /> Tasks</span>
                  <span><Icon name="focus" size={11} /> Focus</span>
                  <span><Icon name="target" size={11} /> Habits</span>
                  <span><Icon name="activity" size={11} /> Insights</span>
                </div>
                <div className="hv-streak">
                  <span className="hv-ring" style={{ "--p": 40 }}><b>12</b></span>
                  <span className="hv-streak-meta"><b>Day streak</b><small>Keep it gentle.</small></span>
                </div>
              </aside>
              <div className="hv-main">
                <div className="hv-head">
                  <div><span className="hv-kicker">TODAY</span><b>Everything, in one place.</b></div>
                  <span className="hv-chip"><Icon name="clock" size={10} /> 4h 32m</span>
                </div>
                <div className="hv-stats">
                  <div><span>Focus</span><b>4h 32m</b><span className="hv-bar"><span style={{ width: "72%" }} /></span></div>
                  <div><span>On track</span><b>86%</b><span className="hv-bar"><span style={{ width: "86%" }} /></span></div>
                  <div><span>Streak</span><b>12 days</b><span className="hv-bar"><span style={{ width: "55%" }} /></span></div>
                </div>
                <div className="hv-chart">
                  <div className="hv-chart-head"><span>Focused time</span><span>This week</span></div>
                  <div className="hv-spark"><Sparkline data={[46, 62, 54, 78, 66, 92, 74, 96, 84]} width={430} height={84} fill /></div>
                </div>
                <div className="hv-tasks">
                  <div className="hv-task done"><span className="hv-check"><Icon name="check" size={8} strokeWidth={2.8} /></span><span>Review today’s priorities</span><small>08:30</small></div>
                  <div className="hv-task"><span className="hv-check" /><span>Deep work — product outline</span><small>10:00</small></div>
                  <div className="hv-task"><span className="hv-check" /><span>Evening walk, no phone</span><small>18:30</small></div>
                </div>
              </div>
            </div>
          </article>
          <div className="hv-float hv-float-focus" aria-hidden="true">
            <span className="hv-mini-ring"><b>24</b></span>
            <span><b>Focus session</b><small>Deep work · 25 min</small></span>
          </div>
          <div className="hv-float hv-float-sync" aria-hidden="true">
            <i /><span>Inbox clear</span>
          </div>
        </div>
      </section>

      <div className="landing-strip reveal" style={{ animationDelay: "300ms" }}>
        <span>One workspace</span><i />
        <span>Zero clutter</span><i />
        <span>Private by default</span><i />
        <span>Yours to delete, anytime</span>
      </div>

      <section className="landing-section landing-inside" id="inside">
        <div className="section-head" data-reveal>
          <div>
            <div className="eyebrow"><span className="pulse-dot"><i /><i /><i /></span> THE SPACE</div>
            <h2>Everything your day needs.<br /><em>Nothing it doesn’t.</em></h2>
          </div>
          <p>Three quiet layers that work together — so planning, focusing and reflecting take minutes, not evenings.</p>
        </div>

        <div className="feature-grid">
          <article className="feature-card" data-reveal>
            <span className="feature-ic"><Icon name="checks" size={17} /></span>
            <h3>Plan, without the noise</h3>
            <p>A single list for what matters today. Drag it around, finish it, let it go.</p>
            <div className="fc-visual fc-tasks" aria-hidden="true">
              <div className="fc-task done"><span className="fc-tick"><Icon name="check" size={8} strokeWidth={2.8} /></span><span>Morning pages</span><small>Done</small></div>
              <div className="fc-task"><span className="fc-tick" /><span>Deep work — product outline</span><small>10:00</small></div>
              <div className="fc-task"><span className="fc-tick" /><span>Call Maya about the trip</span><small>15:30</small></div>
            </div>
          </article>

          <article className="feature-card" data-reveal style={{ "--d": "80ms" }}>
            <span className="feature-ic"><Icon name="focus" size={17} /></span>
            <h3>Protect your focus</h3>
            <p>A quiet timer with gentle presets. Start, breathe, come back to yourself.</p>
            <div className="fc-visual fc-focus" aria-hidden="true">
              <span className="fc-ring"><b>24:00</b><small>DEEP WORK</small></span>
              <div className="fc-presets"><span>15</span><span className="on">25</span><span>50</span></div>
            </div>
          </article>

          <article className="feature-card" data-reveal style={{ "--d": "160ms" }}>
            <span className="feature-ic"><Icon name="activity" size={17} /></span>
            <h3>See your progress</h3>
            <p>Streaks, focus hours and gentle insights — evidence that small steps add up.</p>
            <div className="fc-visual fc-insights" aria-hidden="true">
              <div className="fc-bars">
                {[38, 56, 44, 72, 64, 88, 76].map((h, i) => (
                  <span key={i} style={{ height: `${h}%`, animationDelay: `${i * 70}ms` }} />
                ))}
              </div>
              <div className="fc-insights-foot"><b>+18%</b><span>vs last week</span></div>
            </div>
          </article>
        </div>
      </section>

      <section className="landing-what" id="what">
        <div className="what-inner">
          <div className="what-copy" data-reveal>
            <div className="eyebrow"><span className="pulse-dot"><i /><i /><i /></span> WHAT IS VYRO</div>
            <h2>One quiet system for the whole of your life.</h2>
            <p>
              VYRO is a personal operating system — a monochrome space where plans, tasks,
              habits, focus and money live together. No dashboards fighting for attention,
              no features you will never use. Just a clear view of your day, and the
              momentum to keep it.
            </p>
            <p>It is built on a simple belief: when your tools are quiet, your thinking gets louder.</p>

            <div className="what-values">
              {LANDING_VALUES.map((value) => (
                <div className="value" key={value.title}>
                  <span className="value-ic"><Icon name={value.icon} size={15} /></span>
                  <span><b>{value.title}</b><small>{value.text}</small></span>
                </div>
              ))}
            </div>
          </div>

          <figure className="what-plate" data-reveal style={{ "--d": "120ms" }}>
            <span className="plate-ghost" aria-hidden="true">V</span>
            <div className="plate-head">
              <img src="/vyro-mark.png" alt="" />
              <span>MANIFESTO · 01</span>
            </div>
            <blockquote>“A calm place for the things that matter — and nowhere for the noise.”</blockquote>
            <figcaption>Your life. One space.</figcaption>
            <div className="plate-facts">
              <div><b>One</b><span>workspace</span></div>
              <div><b>Zero</b><span>clutter</span></div>
              <div><b>Private</b><span>by default</span></div>
            </div>
          </figure>
        </div>
      </section>

      <section className="landing-section landing-terms" id="terms">
        <div className="terms-inner">
          <div className="terms-head" data-reveal>
            <div className="eyebrow">TERMS OF SERVICE</div>
            <h2>Clear terms,<br /><em>in plain language.</em></h2>
            <p>
              Using VYRO means agreeing to a short, fair set of rules. This is the summary;
              the full agreement governs your use of the service.
            </p>
            <span className="terms-updated"><Icon name="clock" size={12} /> Last updated — November 2026</span>
            <span className="terms-note"><Icon name="shield" size={13} /> Questions? Reach us from the Help section inside your workspace.</span>
          </div>

          <div className="terms-list">
            {LANDING_TERMS.map((term, index) => (
              <article className="term" key={term.title} data-reveal style={{ "--d": `${index * 40}ms` }}>
                <span className="term-num">{String(index + 1).padStart(2, "0")}</span>
                <div><h3>{term.title}</h3><p>{term.body}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-final">
        <div className="final-inner" data-reveal>
          <div className="eyebrow"><span className="pulse-dot"><i /><i /><i /></span> YOUR LIFE. ONE SPACE.</div>
          <h2>Begin with a <em>calmer day.</em></h2>
          <p>Everything you need to stay clear, focused and moving — ready in under a minute.</p>
          <div className="final-actions">
            <button type="button" className="primary-btn final-btn" onClick={onGetStarted}>
              {profile ? "Open your space" : "Get started"}
              <Icon name="arrowRight" size={16} />
            </button>
            {!profile && (
              <button type="button" className="final-signin" onClick={onSignIn}>
                I already have an account
                <Icon name="arrowRight" size={13} />
              </button>
            )}
          </div>
          <small>Free to start · No card required · Your data stays yours</small>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="footer-inner">
          <div className="footer-top">
            <div className="footer-brand">
              <Brand />
              <p>Your life, one space. A monochrome personal operating system for plans, habits and focus.</p>
            </div>

            <div className="footer-col">
              <b>Product</b>
              <a href="#inside" onClick={jump("inside")}>The space</a>
              <a href="#what" onClick={jump("what")}>What is VYRO</a>
              <button type="button" onClick={onGetStarted}>{profile ? "Open your space" : "Get started"}</button>
            </div>

            <div className="footer-col">
              <b>Help</b>
              <button type="button" onClick={() => setHelpOpen(true)}>Help centre</button>
              <a href="#inside" onClick={jump("inside")}>Getting started</a>
              <a href={`mailto:${SUPPORT_EMAIL}`}>Contact support</a>
            </div>

            <div className="footer-col">
              <b>Legal</b>
              <a href="#terms" onClick={jump("terms")}>Terms of Service</a>
              <a href="#terms" onClick={jump("terms")}>Data & privacy</a>
            </div>

            <div className="footer-col">
              <b>Account</b>
              {profile ? (
                <>
                  <button type="button" onClick={onOpenProfile}>Profile & settings</button>
                  <button type="button" onClick={onSignOut}>Sign out</button>
                </>
              ) : (
                <>
                  <button type="button" onClick={onSignIn}>Sign in</button>
                  <button type="button" onClick={onGetStarted}>Create account</button>
                </>
              )}
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 VYRO. All rights reserved.</span>
            <span className="footer-motto">YOUR LIFE. ONE SPACE.</span>
            <span className="footer-credit">Designed by <b>Rajit</b></span>
          </div>
        </div>
      </footer>

      {helpOpen && <LandingHelp onClose={() => setHelpOpen(false)} />}
    </main>
  );
}

function LoadingScreen() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setStep((s) => Math.min(s + 1, LOADING_STEPS.length - 1)), 560);
    return () => clearInterval(id);
  }, []);
  return (
    <main className="loading-screen" aria-busy="true">
      <div className="loader-grid" aria-hidden="true" />
      <div className="loader-stage" aria-hidden="true">
        <div className="loader-mark">
          <img src="/vyro-mark.png" alt="" />
          <span className="loader-scan" />
        </div>
      </div>
      <div className="loader-word" aria-hidden="true">
        <span>V</span><span>Y</span><span>R</span><span>O</span>
      </div>
      <div className="loader-track" aria-hidden="true"><span /></div>
      <p className="loader-status" role="status"><span key={step}>{LOADING_STEPS[step]}</span></p>
      <footer className="loader-foot" aria-hidden="true"><span>VYRO</span><i /><span>Personal operating system</span></footer>
    </main>
  );
}

function App() {
  const previewSession = import.meta.env.DEV && new URLSearchParams(window.location.search).has("preview");
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("vyro-theme");
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark";
  });
  const [session, setSession] = useState(previewSession ? { user: { id: "preview", email: "alex@vyro.app", user_metadata: { full_name: "Alex Morgan" } } } : null);
  const [checking, setChecking] = useState(!previewSession);
  const [bootReady, setBootReady] = useState(previewSession);
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [name, setName] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const [view, setView] = useState(previewSession ? "app" : "home");
  const [workspacePage, setWorkspacePage] = useState("overview");

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  const openWorkspace = (page = "overview") => {
    setWorkspacePage(page);
    setView("app");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const openAuth = (nextMode) => {
    setMode(nextMode);
    setNotice(null);
    setView("auth");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  useEffect(() => {
    if (previewSession) return undefined;
    const id = setTimeout(() => setBootReady(true), 1750);
    return () => clearTimeout(id);
  }, [previewSession]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("vyro-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#08080b" : "#f7f7f9");
  }, [theme]);

  useEffect(() => {
    if (previewSession || !session) return;
    const remote = session.user?.user_metadata?.[CLOUD_THEME_KEY];
    if ((remote === "light" || remote === "dark") && remote !== theme) setTheme(remote);
  }, [session?.user?.id]);

  useEffect(() => {
    if (previewSession || !supabase || !session) return undefined;
    const id = setTimeout(() => {
      supabase.auth.updateUser({ data: { [CLOUD_THEME_KEY]: theme } }).catch(() => {});
    }, 1000);
    return () => clearTimeout(id);
  }, [theme, session?.user?.id, previewSession]);

  useEffect(() => {
    if (previewSession) return;
    let alive = true;
    if (!supabase) { setChecking(false); return; }
    supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (error) setNotice({ type: "error", text: error.message });
      setSession(data?.session ?? null);
      setChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  const notify = (type, text) => setNotice({ type, text });

  const submitAuth = async (event) => {
    event.preventDefault();
    if (!isSupabaseConfigured) return notify("error", "Add your Supabase URL and publishable key to the .env file first.");
    if (mode === "signup") {
      if (name.trim().length < 2) return notify("error", "Please tell us your name.");
      if (password.length < 8) return notify("error", "Use at least 8 characters for your password.");
      if (password !== confirm) return notify("error", "Your passwords don't match yet.");
      if (!agreed) return notify("error", "Please accept the terms to create your account.");
    } else if (!password) {
      return notify("error", "Enter your password to continue.");
    }
    setBusy(true); setNotice(null);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: name.trim() } }
        });
        if (error) throw error;
        if (data.session) {
          notify("success", "Your account is ready. Welcome to VYRO!");
          openWorkspace();
        } else {
          notify("success", "Account created. Check your inbox and confirm your email before signing in.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        notify("success", "Welcome back. You're signed in.");
        openWorkspace();
      }
    } catch (error) {
      notify("error", error.message || "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  };

  const resetPassword = async () => {
    if (!email.trim()) return notify("error", "Enter your email address first.");
    if (!isSupabaseConfigured) return notify("error", "Configure Supabase in your .env file first.");
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin
    });
    setBusy(false);
    notify(error ? "error" : "success", error?.message || "Password reset link sent. Check your inbox.");
  };

  const signOut = async (message) => {
    if (previewSession) { window.location.href = window.location.pathname; return; }
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        try { await supabase.auth.signOut({ scope: "local" }); } catch { /* ignore */ }
        if (typeof message !== "string") {
          notify("error", error.message);
          return;
        }
      }
    }
    notify("success", typeof message === "string" ? message : "You have been signed out.");
    setView("home");
    setWorkspacePage("overview");
  };

  const passwordScore = [
    password.length >= 8,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password)
  ].filter(Boolean).length;
  const strengthLabel = passwordScore >= 4 ? "Strong" : passwordScore === 3 ? "Good" : passwordScore === 2 ? "Fair" : "Weak";

  useEffect(() => {
    if (view === "auth") document.title = "VYRO — Sign in";
  }, [view]);

  useEffect(() => {
    if (view === "auth" && session) setView("app");
  }, [view, session]);

  if (checking || !bootReady) {
    return <LoadingScreen />;
  }

  if (view === "app" && session) {
    return (
      <>
        <Workspace
          key={`${session.user.id}:${workspacePage}`}
          session={session}
          theme={theme}
          onToggleTheme={toggleTheme}
          notify={notify}
          onSignOut={signOut}
          syncEnabled={!previewSession && Boolean(supabase)}
          initialPage={workspacePage}
        />
        {notice && <Toast notice={notice} onClose={() => setNotice(null)} />}
      </>
    );
  }

  if (view === "auth" && !session) {
    const todayShort = new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
    return (
      <main className="auth-shell">
        <div className="auth-bg" aria-hidden="true" />
        <header className="auth-top">
          <Brand />
          <div className="auth-top-right">
            <button type="button" className="auth-back" onClick={() => { setView("home"); setNotice(null); }}>
              <Icon name="chevronLeft" size={13} /> Back to home
            </button>
            <ThemeSwitch theme={theme} onToggle={toggleTheme} />
          </div>
        </header>

        <section className="auth-layout">
          <div className="auth-intro">
            <div className="eyebrow"><span className="pulse-dot"><i /><i /><i /></span> YOUR PERSONAL OPERATING SYSTEM</div>
            <h1 className="auth-title">Your life,<br /><em>in one space.</em></h1>
            <p className="auth-lede">
              Plans, projects, habits and ideas — gathered into one quiet, considered workspace.
              A calmer way to stay in control of what matters.
            </p>

            <div className="preview-card reveal" style={{ animationDelay: "140ms" }}>
              <div className="preview-top">
                <div>
                  <span className="preview-kicker">TODAY</span>
                  <b>{todayShort}</b>
                </div>
                <span className="live-pill"><span /> Live preview</span>
              </div>
              <div className="preview-stats">
                <div><b>4h 32m</b><small>Focus</small></div>
                <div><b>86%</b><small>On track</small></div>
                <div><b>12</b><small>Day streak</small></div>
              </div>
              <div className="preview-chart">
                <Sparkline data={[54, 72, 60, 88, 74, 96, 84, 104]} width={400} height={78} fill />
              </div>
              <div className="preview-tasks">
                <div className="preview-task"><span className="preview-check done"><Icon name="check" size={9} strokeWidth={2.6} /></span> Review today’s priorities</div>
                <div className="preview-task"><span className="preview-check" /> Make time for focused work</div>
              </div>
            </div>

            <ul className="auth-points">
              <li><span className="point-icon"><Icon name="layers" size={15} /></span><span><b>One clear overview</b><small>Your day without the clutter.</small></span></li>
              <li><span className="point-icon"><Icon name="shield" size={15} /></span><span><b>Private by design</b><small>Your account stays yours.</small></span></li>
              <li><span className="point-icon"><Icon name="focus" size={15} /></span><span><b>Built for momentum</b><small>Small steps, real progress.</small></span></li>
            </ul>
          </div>

          <div className="auth-panel reveal" style={{ animationDelay: "80ms" }}>
            <div className="auth-tabs" data-mode={mode}>
              <span className="tab-thumb" />
              <button type="button" className={mode === "login" ? "on" : ""} onClick={() => { setMode("login"); setNotice(null); }}>Sign in</button>
              <button type="button" className={mode === "signup" ? "on" : ""} onClick={() => { setMode("signup"); setNotice(null); }}>Create account</button>
            </div>

            <div className="auth-form-head">
              <span className="form-kicker">{mode === "login" ? "WELCOME BACK" : "GET STARTED — FREE"}</span>
              <h2>{mode === "login" ? "Sign in to VYRO" : "Create your space"}</h2>
              <p>{mode === "login" ? "Pick up exactly where you left off." : "Your personal operating system, in under a minute."}</p>
            </div>

            {!isSupabaseConfigured && (
              <div className="inline-alert"><Icon name="help" size={15} /> Supabase isn't configured yet. Add your project details to <code>.env</code>.</div>
            )}

            <form className="auth-form" onSubmit={submitAuth}>
              {mode === "signup" && (
                <label className="field">
                  <span className="field-label">Your name</span>
                  <span className="input-wrap">
                    <Icon name="user" size={16} />
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder="How should we call you?" required autoComplete="name" />
                  </span>
                </label>
              )}

              <label className="field">
                <span className="field-label">Email address</span>
                <span className="input-wrap">
                  <Icon name="mail" size={16} />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required autoComplete="email" />
                </span>
              </label>

              <label className="field">
                <span className="field-label">Password</span>
                <span className="input-wrap">
                  <Icon name="lock" size={16} />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
                    required
                    minLength={mode === "signup" ? 8 : undefined}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                  />
                  <button type="button" className="field-action" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>
                    <Icon name={showPassword ? "eyeOff" : "eye"} size={16} />
                  </button>
                </span>
              </label>

              {mode === "signup" && (
                <>
                  <div className="strength" aria-hidden={!password}>
                    <div className="strength-bar">
                      {[0, 1, 2, 3].map((i) => (
                        <span
                          key={i}
                          className="strength-seg"
                          style={{
                            background: password && i < passwordScore ? "var(--text)" : "var(--line)",
                            opacity: password && i < passwordScore ? 0.35 + passwordScore * 0.16 : 1
                          }}
                        />
                      ))}
                    </div>
                    <span className="strength-label">{password ? strengthLabel : "Password strength"}</span>
                  </div>
                  <label className="field">
                    <span className="field-label">Confirm password</span>
                    <span className="input-wrap">
                      <Icon name="lock" size={16} />
                      <input
                        type={showPassword ? "text" : "password"}
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        placeholder="Repeat your password"
                        required
                        autoComplete="new-password"
                      />
                    </span>
                  </label>
                  <label className="check-line">
                    <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                    <span className="check-box"><Icon name="check" size={10} strokeWidth={2.6} /></span>
                    <span>I agree to the <b>Terms of Service</b> and <b>Privacy Policy</b>.</span>
                  </label>
                </>
              )}

              {mode === "login" && (
                <button type="button" className="text-action forgot" onClick={resetPassword} disabled={busy}>Forgot password?</button>
              )}

              <button className="primary-btn" type="submit" disabled={busy}>
                {busy ? <><span className="btn-spinner" /> Please wait…</> : <>{mode === "login" ? "Sign in" : "Create account"}<Icon name="arrowRight" size={16} /></>}
              </button>
            </form>

            <div className="auth-switch">
              {mode === "login" ? "New to VYRO?" : "Already have an account?"}
              <button
                type="button"
                className="text-action"
                onClick={() => { setMode(mode === "login" ? "signup" : "login"); setNotice(null); }}
              >
                {mode === "login" ? "Create an account" : "Sign in"}
              </button>
            </div>

            <div className="secure-note"><Icon name="shield" size={13} /> Secure authentication powered by Supabase</div>
          </div>
        </section>

        <footer className="auth-footer">
          <span>© 2026 VYRO</span>
          <span>YOUR LIFE. ONE SPACE.</span>
        </footer>

        {notice && <Toast notice={notice} onClose={() => setNotice(null)} />}
      </main>
    );
  }

  return (
    <>
      <Landing
        session={session}
        theme={theme}
        onToggleTheme={toggleTheme}
        onGetStarted={() => (session ? openWorkspace() : openAuth("signup"))}
        onSignIn={() => openAuth("login")}
        onOpenWorkspace={() => openWorkspace()}
        onOpenProfile={() => openWorkspace("profile")}
        onSignOut={() => { signOut(); }}
      />
      {notice && <Toast notice={notice} onClose={() => setNotice(null)} />}
    </>
  );
}

export default App;
