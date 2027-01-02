// Pages that carry guideline links and the author's own text (none on this site yet), and pointers to the sister sites.
import type { Pillar } from './types';

export interface NoteLink { label: string; url: string }
export interface Note { id: string; name: string; pillar: Pillar; blurb: string; icon: string; hue: number; text: string; links: NoteLink[]; more?: NoteLink[] }

export const NOTES: Note[] = [];

/** Where a subject this site leaves out is covered, shown on the topic it belongs to and on the Sources page. */
export const ELSEWHERE: Record<string, { text: string; links: NoteLink[] }> = {
  infarct: { text: 'The bedside side of stroke, from the exam to the scan:', links: [{ label: 'Neuro Master', url: 'https://neuro-master.vercel.app' }] },
  'bacteria-pus': { text: 'The germs themselves, their stains and cultures:', links: [{ label: 'Micropath Master', url: 'https://micropath-master.vercel.app' }] },
  'head-injury': { text: 'Head injury in the first hour:', links: [{ label: 'Emergency Master', url: 'https://emergency-master.vercel.app' }] },
  'muscle-inflammation': { text: 'Myositis and vasculitis as the clinic sees them:', links: [{ label: 'Rheum Master', url: 'https://rheum-master.vercel.app' }] },
  'tumor-syndromes': { text: 'The skin signs of neurofibromatosis and tuberous sclerosis:', links: [{ label: 'Derm Master', url: 'https://derm-master.vercel.app' }] },
};
