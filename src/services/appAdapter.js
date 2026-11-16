// Service adapter for the standalone (non-Base44) version of the app.
//
// - Content (learning modules, clubs) is read from JSON files in /content,
//   bundled into the site at build time. Edit those files to change content.
// - AI features call this site's own /api routes (see server/ai.js).
// - Assessment scoring runs in the browser (shared/assessmentScoring.js).
//
// Results of the AI and assessment calls are wrapped as { data } to match the
// shape the pages already expect.

import modules from '../../content/modules.json';
import clubs from '../../content/clubs.json';
import { calculateAssessmentResults } from '../../shared/assessmentScoring.js';
import { getAssessments } from './localProgress';

/** Sort like the old database API: 'field' ascending, '-field' descending. */
function sortAndLimit(records, sort, limit) {
  let list = [...records];
  if (sort) {
    const desc = sort.startsWith('-');
    const key = desc ? sort.slice(1) : sort;
    list.sort((a, b) => {
      const av = a[key] ?? '';
      const bv = b[key] ?? '';
      if (av < bv) return desc ? 1 : -1;
      if (av > bv) return desc ? -1 : 1;
      return 0;
    });
  }
  if (limit) list = list.slice(0, limit);
  return list;
}

async function postJson(path, payload) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload ?? {}),
  });
  let body = null;
  try {
    body = await res.json();
  } catch {
    // non-JSON error page
  }
  if (!res.ok) {
    const err = new Error(body?.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return { data: body };
}

// --- Content ---

export const content = {
  /** List learning modules, optionally sorted + limited. */
  listModules: async (sort, limit) => sortAndLimit(modules, sort, limit),
  /** List all clubs (used by the assessment club selector). */
  listClubs: async () => sortAndLimit(clubs),
  /** Assessments saved on this device (used by the Insights view). */
  listAssessments: async (sort, limit) => {
    const withDates = getAssessments().map((a) => ({ created_date: a.assessment_date, ...a }));
    return sortAndLimit(withDates, sort, limit);
  },
};

// --- AI ---

export const ai = {
  /** Send a message to the AI Coach and receive { data: { response } }. */
  chatWithCoach: (payload) => postJson('/api/chat-with-coach', payload),
  /** Generate multiple-choice options for a module checkpoint pop quiz. */
  generateCheckpointOptions: (payload) => postJson('/api/checkpoint-options', payload),
};

// --- Assessment processing ---

export const assessment = {
  /** Score a completed assessment and return proficiency results. */
  process: async ({ answers, assessment_date } = {}) => ({
    data: {
      assessment_date: assessment_date || new Date().toISOString().split('T')[0],
      ...calculateAssessmentResults(answers || {}),
    },
  }),
};

// --- File uploads ---
// Not used by any page. Uploads need a storage service (e.g. Vercel Blob,
// Supabase Storage); add one here if a future feature needs it.

const uploadsUnavailable = async () => {
  throw new Error('File uploads are not set up in this version of the app.');
};

export const files = {
  upload: uploadsUnavailable,
  uploadPrivate: uploadsUnavailable,
  signedUrl: uploadsUnavailable,
};
