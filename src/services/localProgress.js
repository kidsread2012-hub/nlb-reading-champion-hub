// Device-local progress store for the prototype.
// All volunteer progress lives in localStorage on this device — no database
// writes, no user accounts. This module is the "progress adapter"; a different
// backend (e.g. a real database) would provide a drop-in replacement with the
// same exported function signatures.

const KEYS = {
  ASSESSMENTS: 'nlb_assessments',
  COACH_SESSIONS: 'nlb_coach_sessions',
  COACH_CONVERSATIONS: 'nlb_coach_conversations',
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

function uid(prefix) {
  return prefix + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
}

/* ---------- Assessments ---------- */

export function getAssessments() {
  return read(KEYS.ASSESSMENTS, []);
}

export function addAssessment(a) {
  const list = getAssessments();
  const record = { ...a, id: uid('a_'), created_date: new Date().toISOString() };
  list.unshift(record);
  write(KEYS.ASSESSMENTS, list);
  return record;
}

/* ---------- Coach sessions & conversations ---------- */

export function getCoachSessions() {
  return read(KEYS.COACH_SESSIONS, []);
}

export function addCoachSession(session) {
  const list = getCoachSessions();
  const now = new Date().toISOString();
  const record = { ...session, id: uid('s_'), created_date: now, updated_date: now };
  list.unshift(record);
  write(KEYS.COACH_SESSIONS, list);
  return record;
}

export function deleteCoachSession(id) {
  let list = getCoachSessions().filter((s) => s.id !== id);
  write(KEYS.COACH_SESSIONS, list);
  const convos = read(KEYS.COACH_CONVERSATIONS, {});
  delete convos[id];
  write(KEYS.COACH_CONVERSATIONS, convos);
}

function touchCoachSession(id) {
  if (!id) return;
  const list = getCoachSessions();
  const idx = list.findIndex((s) => s.id === id);
  if (idx >= 0) {
    list[idx].updated_date = new Date().toISOString();
    write(KEYS.COACH_SESSIONS, list);
  }
}

export function getCoachConversation(sessionId) {
  const convos = read(KEYS.COACH_CONVERSATIONS, {});
  return convos[sessionId] || [];
}

export function addCoachMessage(sessionId, msg) {
  const convos = read(KEYS.COACH_CONVERSATIONS, {});
  const arr = convos[sessionId] || [];
  arr.push({ ...msg, created_date: new Date().toISOString() });
  convos[sessionId] = arr;
  write(KEYS.COACH_CONVERSATIONS, convos);
  touchCoachSession(sessionId);
  return arr;
}
