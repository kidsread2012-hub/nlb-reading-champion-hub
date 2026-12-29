// Service adapter for the standalone (non-Base44) version of the app.
//
// - The club list is read from /content (the Learning Hub loads its own content),
//   bundled into the site at build time. Edit those files to change content.
// - The Coach finds stored answers in the browser (see src/lib/coach.js).
// - Assessment scoring runs in the browser (shared/assessmentScoring.js).
//
// Results of the assessment calls are wrapped as { data } to match the
// shape the pages already expect.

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

// --- Content ---

export const content = {
  /** List all clubs (used by the assessment club selector). */
  listClubs: async () => sortAndLimit(clubs),
  /** Assessments saved on this device (used by the Insights view). */
  listAssessments: async (sort, limit) => {
    const withDates = getAssessments().map((a) => ({ created_date: a.assessment_date, ...a }));
    return sortAndLimit(withDates, sort, limit);
  },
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
