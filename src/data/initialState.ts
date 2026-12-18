import { MuseState } from '../types/muse';

export const INITIAL_MUSE_STATE: MuseState = {
  memories: [
    {
      id: 'mem-1',
      section: 'facts',
      text: 'Based in Seattle (Pacific Time) and works primarily on design systems and creative tooling.',
      addedAt: '2026-10-14',
      verifiedAt: '2026-11-20',
      source: 'Conversation · Oct 14',
    },
    {
      id: 'mem-2',
      section: 'facts',
      text: 'Has a greyhound named Juniper who walks early every morning before 7:30 AM.',
      addedAt: '2026-10-28',
      verifiedAt: '2026-11-18',
      source: 'Daily note · Oct 28',
    },
    {
      id: 'mem-3',
      section: 'facts',
      text: 'Usually works from the Capitol Hill apartment office on Mondays and Wednesdays.',
      addedAt: '2026-09-02',
      outdated: true,
      source: 'Conversation · Sep 2',
    },
    {
      id: 'mem-4',
      section: 'preferences',
      text: 'Prefers concise, direct answers without preamble, filler apologies, or bullet-list padding.',
      addedAt: '2026-10-03',
      verifiedAt: '2026-11-22',
      source: 'Conversation · Oct 3',
    },
    {
      id: 'mem-5',
      section: 'preferences',
      text: 'Drinks iced oat matcha in the mornings and avoids caffeine after 2:00 PM.',
      addedAt: '2026-11-05',
      verifiedAt: '2026-11-19',
      source: 'Daily note · Nov 5',
    },
    {
      id: 'mem-6',
      section: 'preferences',
      text: 'Prefers iced matcha lattes in the morning instead of drip coffee.',
      addedAt: '2026-11-12',
      source: 'Conversation · Nov 12',
    },
    {
      id: 'mem-7',
      section: 'preferences',
      text: 'Likes TypeScript code samples kept strictly typed with minimal external dependencies, and usually tends to prefer plain functional React components over heavy class abstractions when prototyping new interfaces.',
      addedAt: '2026-11-16',
      source: 'Conversation · Nov 16',
    },
    {
      id: 'mem-8',
      section: 'commitments',
      text: 'Publish one personal essay or field note on the last Sunday of every month.',
      addedAt: '2026-11-01',
      verifiedAt: '2026-11-24',
      source: 'Conversation · Nov 1',
    },
    {
      id: 'mem-9',
      section: 'commitments',
      text: 'Keep deep-focus writing blocks protected Tuesday and Thursday from 8:00 to 10:30 AM.',
      addedAt: '2026-11-10',
      source: 'Daily note · Nov 10',
    },
    {
      id: 'mem-10',
      section: 'commitments',
      text: 'Renew passport before the December studio residency trip.',
      addedAt: '2026-10-19',
      completed: true,
      source: 'Daily note · Oct 19',
    },
  ],
  identity: {
    name: 'Mus meta',
    character: 'An AI thinking partner',
    vibe: 'Crisp, direct, and lightly playful.',
    emoji: '§✦',
  },
  dailyNotes: [
    {
      id: 'day-2026-11-25',
      date: '2026-11-25',
      entries: [
        {
          id: 'dn-1',
          timestamp: '08:40',
          text: 'Mentioned moving studio sessions to Ballard coworking on Mondays and Wednesdays starting next week.',
        },
        {
          id: 'dn-2',
          timestamp: '14:15',
          text: 'Asked for shorter weekly reading digests — max three links with one-sentence takeaways.',
        },
        {
          id: 'dn-3',
          timestamp: '18:05',
          text: 'Wrapped up the winter typography critique; feels ready to draft November essay on Sunday.',
        },
      ],
    },
    {
      id: 'day-2026-11-24',
      date: '2026-11-24',
      entries: [
        {
          id: 'dn-4',
          timestamp: '09:30',
          text: 'Picked up passport renewal from the downtown office — all set for December travel.',
        },
        {
          id: 'dn-5',
          timestamp: '16:20',
          text: 'Reaffirmed preference for plain Markdown exports with clean YAML-free headings.',
          promotedTo: 'preferences',
        },
      ],
    },
    {
      id: 'day-2026-11-21',
      date: '2026-11-21',
      entries: [
        {
          id: 'dn-6',
          timestamp: '11:10',
          text: 'Rainy morning walk with Juniper along Discovery Park trail before starting client review.',
        },
      ],
    },
  ],
  lastTidyAt: '2026-11-25T02:00:00',
  tidyLogs: [
    {
      id: 'log-1',
      ranAt: '2026-11-25T02:00:00',
      summary: 'Verified 4 durable entries and archived 1 expired travel note.',
      changesCount: 2,
    },
  ],
  includeAboutNoteOnExport: false,
};

export const BLANK_MUSE_STATE: MuseState = {
  memories: [],
  identity: {
    name: '',
    character: '',
    vibe: '',
    emoji: '',
  },
  dailyNotes: [
    {
      id: `day-${new Date().toISOString().slice(0, 10)}`,
      date: new Date().toISOString().slice(0, 10),
      entries: [],
    },
  ],
  lastTidyAt: null,
  tidyLogs: [],
  includeAboutNoteOnExport: false,
};
