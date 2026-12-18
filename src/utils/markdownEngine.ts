import {
  IdentityProfile,
  MemoryItem,
  MemorySection,
  TidyProposal,
} from '../types/muse';

export const MEMORY_ABOUT_NOTE =
  "> **About this file.** This is Muse's long-term memory. It holds the facts and preferences Muse has decided are worth keeping about you and your life, gathered from your conversations over time. Muse reads it at the start of each conversation, and a nightly pass keeps it tidy. It reflects Muse's understanding and can be out of date. You can edit anything here, or ask Muse to forget something. This note is not part of the file.";

export const MEMORY_GUIDANCE_COMMENT =
  '<!-- Your curated long-term memory: durable facts, preferences, and commitments. Keep it tight: promote what lasts here, and leave raw day-to-day detail in your daily notes. -->';

export const IDENTITY_ABOUT_NOTE =
  '> **About this file.** This is how Muse describes itself. It records the name you gave Muse, its character, and how it comes across. Muse reads it at the start of each conversation so it stays consistent, and updates it when the two of you change these things together. You can edit it at any time. This note is not part of the file.';

export const IDENTITY_SUBTITLE = '_Fill this in as you figure out who you are._';

const SECTION_LABELS: Record<MemorySection, string> = {
  facts: 'Facts',
  preferences: 'Preferences',
  commitments: 'Commitments',
};

export function serializeMemoryMd(
  memories: MemoryItem[],
  includeAboutNote = false,
): string {
  const lines: string[] = [];

  if (includeAboutNote) {
    lines.push(MEMORY_ABOUT_NOTE, '');
  }

  lines.push('# MEMORY.md', '', MEMORY_GUIDANCE_COMMENT, '');

  const sections: MemorySection[] = ['facts', 'preferences', 'commitments'];

  sections.forEach((section, index) => {
    lines.push(`## ${SECTION_LABELS[section]}`);
    const sectionItems = memories.filter((item) => item.section === section);
    if (sectionItems.length > 0) {
      lines.push('');
      for (const item of sectionItems) {
        let suffix = '';
        if (item.outdated) {
          suffix = ' [needs review]';
        } else if (item.completed && section === 'commitments') {
          suffix = ' [completed]';
        }
        lines.push(`- ${item.text.trim()}${suffix}`);
      }
    }
    if (index < sections.length - 1) {
      lines.push('');
    }
  });

  return lines.join('\n') + '\n';
}

export function parseMemoryMd(raw: string): MemoryItem[] {
  // Normalize single-line pasted skeleton as well as multiline markdown
  const normalized = raw
    .replace(/>\s*\*\*About this file\.\*\*.*?This note is not part of the file\./gs, '')
    .replace(/<!--[\s\S]*?-->/g, '\n')
    .replace(/#\s*MEMORY\.md/gi, '\n# MEMORY.md\n')
    .replace(/##\s*(Facts|Preferences|Commitments)/gi, '\n## $1\n');

  const lines = normalized.split(/\r?\n/);
  let currentSection: MemorySection | null = null;
  const parsed: MemoryItem[] = [];
  const today = new Date().toISOString().slice(0, 10);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const headingMatch = line.match(/^##\s+(Facts|Preferences|Commitments)\s*$/i);
    if (headingMatch) {
      currentSection = headingMatch[1].toLowerCase() as MemorySection;
      continue;
    }

    if (line.startsWith('# ')) continue;
    if (line.startsWith('>')) continue;

    if (currentSection && /^[-*]\s+/.test(line)) {
      let text = line.replace(/^[-*]\s+/, '').trim();
      let outdated = false;
      let completed = false;

      if (/\[needs review\]/i.test(text) || /\[outdated\]/i.test(text)) {
        outdated = true;
        text = text.replace(/\s*\[(needs review|outdated)\]/gi, '').trim();
      }
      if (/\[completed\]/i.test(text) || /\[done\]/i.test(text)) {
        completed = true;
        text = text.replace(/\s*\[(completed|done)\]/gi, '').trim();
      }

      if (text) {
        parsed.push({
          id: `mem-${Math.random().toString(36).slice(2, 9)}`,
          section: currentSection,
          text,
          addedAt: today,
          outdated,
          completed,
          source: 'Markdown edit',
        });
      }
    }
  }

  return parsed;
}

export function serializeIdentityMd(
  identity: IdentityProfile,
  includeAboutNote = false,
): string {
  const lines: string[] = [];

  if (includeAboutNote) {
    lines.push(IDENTITY_ABOUT_NOTE, '');
  }

  const nameVal = identity.name.trim() || '_(what you will be called)_';
  const charVal =
    identity.character.trim() || '_(an AI? a familiar? something stranger?)_';
  const vibeVal =
    identity.vibe.trim() || '_(how you come across: sharp, warm, calm, playful?)_';
  const emojiVal =
    identity.emoji.trim() || '_(your signature, if you want one)_';

  lines.push(
    '# IDENTITY.md',
    '',
    IDENTITY_SUBTITLE,
    '',
    `- **Name:** ${nameVal}`,
    `- **Character:** ${charVal}`,
    `- **Vibe:** ${vibeVal}`,
    `- **Emoji:** ${emojiVal}`,
    '',
  );

  return lines.join('\n');
}

function cleanPlaceholder(value: string): string {
  const trimmed = value.trim();
  if (/^_\(.*\)_$/.test(trimmed)) {
    return '';
  }
  return trimmed;
}

export function parseIdentityMd(raw: string): IdentityProfile {
  const result: IdentityProfile = {
    name: '',
    character: '',
    vibe: '',
    emoji: '',
  };

  const lines = raw.split(/\r?\n/);
  for (const line of lines) {
    const nameMatch = line.match(/^-\s+\*\*Name:\*\*\s*(.*)$/i);
    if (nameMatch) result.name = cleanPlaceholder(nameMatch[1]);

    const charMatch = line.match(/^-\s+\*\*Character:\*\*\s*(.*)$/i);
    if (charMatch) result.character = cleanPlaceholder(charMatch[1]);

    const vibeMatch = line.match(/^-\s+\*\*Vibe:\*\*\s*(.*)$/i);
    if (vibeMatch) result.vibe = cleanPlaceholder(vibeMatch[1]);

    const emojiMatch = line.match(/^-\s+\*\*Emoji:\*\*\s*(.*)$/i);
    if (emojiMatch) result.emoji = cleanPlaceholder(emojiMatch[1]);
  }

  return result;
}

function tokenize(text: string): Set<string> {
  const stopWords = new Set([
    'the',
    'a',
    'an',
    'and',
    'or',
    'to',
    'of',
    'in',
    'on',
    'for',
    'with',
    'is',
    'are',
    'you',
    'your',
    'user',
    'prefers',
    'likes',
  ]);
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w));
  return new Set(words);
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const token of a) {
    if (b.has(token)) intersection++;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function tightenSentence(text: string): string {
  return text
    .replace(/\b(usually tends to|almost always|in general|basically|actually)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, 128)
    .replace(/[,\s]+$/, '');
}

export function generateTidyProposals(memories: MemoryItem[]): TidyProposal[] {
  const proposals: TidyProposal[] = [];
  const usedInDuplicate = new Set<string>();

  // 1. Detect duplicate or overlapping entries within the same section
  for (let i = 0; i < memories.length; i++) {
    const a = memories[i];
    if (usedInDuplicate.has(a.id)) continue;
    const tokensA = tokenize(a.text);

    for (let j = i + 1; j < memories.length; j++) {
      const b = memories[j];
      if (usedInDuplicate.has(b.id)) continue;
      if (a.section !== b.section) continue;

      const tokensB = tokenize(b.text);
      const score = jaccard(tokensA, tokensB);
      if (score >= 0.45) {
        usedInDuplicate.add(a.id);
        usedInDuplicate.add(b.id);
        // Keep the richer / newer phrasing as base
        const kept = b.text.length >= a.text.length ? b.text : a.text;
        proposals.push({
          id: `tidy-dup-${a.id}-${b.id}`,
          kind: 'duplicate',
          title: 'Merge overlapping memories',
          reason: 'Two entries in the same section cover the same topic.',
          targetIds: [a.id, b.id],
          section: a.section,
          beforeTexts: [a.text, b.text],
          afterText: kept,
        });
        break;
      }
    }
  }

  // 2. Outdated / needs-review entries
  for (const item of memories) {
    if (item.outdated) {
      proposals.push({
        id: `tidy-outdated-${item.id}`,
        kind: 'outdated',
        title: 'Forget outdated memory',
        reason: 'Flagged as potentially out of date and ready to clear.',
        targetIds: [item.id],
        section: item.section,
        beforeTexts: [item.text],
        afterText: null,
      });
    }
  }

  // 3. Completed commitments
  for (const item of memories) {
    if (item.section === 'commitments' && item.completed) {
      proposals.push({
        id: `tidy-done-${item.id}`,
        kind: 'completed',
        title: 'Clear completed commitment',
        reason: 'Marked completed; removing keeps MEMORY.md concise.',
        targetIds: [item.id],
        section: item.section,
        beforeTexts: [item.text],
        afterText: null,
      });
    }
  }

  // 4. Overly verbose entries ("Keep it tight")
  for (const item of memories) {
    if (usedInDuplicate.has(item.id) || item.outdated) continue;
    if (item.text.length > 130) {
      const tighter = tightenSentence(item.text);
      if (tighter !== item.text) {
        proposals.push({
          id: `tidy-tighten-${item.id}`,
          kind: 'tighten',
          title: 'Tighten long entry',
          reason: `Currently ${item.text.length} characters; shortening keeps memory scannable.`,
          targetIds: [item.id],
          section: item.section,
          beforeTexts: [item.text],
          afterText: tighter,
        });
      }
    }
  }

  return proposals;
}
