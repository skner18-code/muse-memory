export type MemorySection = 'facts' | 'preferences' | 'commitments';

export type WorkspaceTab = 'insights' | 'memory' | 'identity' | 'daily' | 'tidy';

export interface MemoryItem {
  id: string;
  section: MemorySection;
  text: string;
  addedAt: string; // ISO date string YYYY-MM-DD
  verifiedAt?: string; // ISO date string YYYY-MM-DD
  outdated?: boolean;
  completed?: boolean;
  source?: string; // e.g., "Conversation", "Daily note · Nov 21", "Manual edit"
}

export interface IdentityProfile {
  name: string;
  character: string;
  vibe: string;
  emoji: string;
}

export interface DailyNoteEntry {
  id: string;
  text: string;
  timestamp: string; // e.g., "09:15"
  promotedTo?: MemorySection;
  promotedMemoryId?: string;
}

export interface DailyNote {
  id: string;
  date: string; // YYYY-MM-DD
  entries: DailyNoteEntry[];
}

export type TidyProposalKind = 'duplicate' | 'outdated' | 'tighten' | 'completed';

export interface TidyProposal {
  id: string;
  kind: TidyProposalKind;
  title: string;
  reason: string;
  targetIds: string[];
  section: MemorySection;
  beforeTexts: string[];
  afterText: string | null; // null means forget/remove
}

export interface TidyLogEntry {
  id: string;
  ranAt: string; // ISO timestamp
  summary: string;
  changesCount: number;
}

export interface MuseState {
  memories: MemoryItem[];
  identity: IdentityProfile;
  dailyNotes: DailyNote[];
  lastTidyAt: string | null;
  tidyLogs: TidyLogEntry[];
  includeAboutNoteOnExport: boolean;
}
