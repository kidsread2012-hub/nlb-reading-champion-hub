// Learning Hub progress. Like localProgress.js it stays in this browser: no
// account, no personal data and nothing sent to a server.
//
// Shape: { version, activeModuleId, modules: { [moduleId]: {
//   done: [screenId], lastScreen: screenId, checks: [screenId], solved: [questionId],
//   completedDate } } }
//
// `version` comes from modules.json. Raising it there starts everyone afresh.

const KEY = 'nlb_hub_progress';

const NEW_MODULE = { done: [], lastScreen: null, checks: [], solved: [], completedDate: null };
const add = (list, item) => (list.includes(item) ? list : [...list, item]);

export function loadHubProgress(version) {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved?.version === version && saved.modules) return saved;
  } catch {
    // Unreadable or blocked storage: start with nothing saved.
  }
  return { version, activeModuleId: null, modules: {} };
}

export function saveHubProgress(progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Storage is full or blocked: progress lasts for this visit only.
  }
}

/* ---------- Changes: each returns a new progress object ---------- */

function change(progress, moduleId, patch) {
  const current = { ...NEW_MODULE, ...progress.modules[moduleId] };
  return {
    ...progress,
    activeModuleId: moduleId,
    modules: { ...progress.modules, [moduleId]: { ...current, ...patch(current) } },
  };
}

export const visitScreen = (p, moduleId, screenId) =>
  change(p, moduleId, () => ({ lastScreen: screenId }));

export const finishScreen = (p, moduleId, screenId) =>
  change(p, moduleId, (m) => ({ done: add(m.done, screenId) }));

export const finishCheck = (p, moduleId, screenId) =>
  change(p, moduleId, (m) => ({ checks: add(m.checks, screenId) }));

export const solveQuestion = (p, moduleId, questionId) =>
  change(p, moduleId, (m) => ({ solved: add(m.solved, questionId) }));

/** Lets a learner go through a check again. The completed check still counts. */
export const clearQuestions = (p, moduleId, questionIds) =>
  change(p, moduleId, (m) => ({ solved: m.solved.filter((id) => !questionIds.includes(id)) }));

export const markModule = (p, moduleId, complete) =>
  change(p, moduleId, () => ({ completedDate: complete ? new Date().toISOString() : null }));

/* ---------- Derived values ---------- */

export function getModuleState(module, progress) {
  const saved = progress.modules[module.id];
  const checks = module.screens.filter((s) => s.type === 'check');
  return {
    status: saved?.completedDate ? 'completed' : saved ? 'in_progress' : 'not_started',
    completedDate: saved?.completedDate ?? null,
    done: module.screens.filter((s) => saved?.done.includes(s.id)).length,
    total: module.screens.length,
    checksDone: checks.filter((s) => saved?.checks.includes(s.id)).length,
    checksTotal: checks.length,
  };
}

/** The screen a learner last had open in a module, or its first screen. */
export function getLastScreen(module, progress) {
  const last = progress.modules[module.id]?.lastScreen;
  return module.screens.find((s) => s.id === last) || module.screens[0];
}

/** Where "Resume" goes: the last opened module, or the next unfinished one. */
export function getResumePoint(modules, progress) {
  const unfinished = (m) => getModuleState(m, progress).status !== 'completed';
  const active = modules.findIndex((m) => m.id === progress.activeModuleId);
  const module =
    modules.slice(Math.max(active, 0)).find(unfinished) || modules.find(unfinished);
  return module ? { module, screen: getLastScreen(module, progress) } : null;
}

export const isCourseComplete = (modules, progress) =>
  modules
    .filter((m) => m.required)
    .every((m) => getModuleState(m, progress).status === 'completed');
