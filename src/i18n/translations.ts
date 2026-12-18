export type Language = 'en' | 'es';

export interface Translations {
  // Header & Footer
  nav: {
    insights: string;
    memory: string;
    identity: string;
    daily: string;
    tidy: string;
    exportFiles: string;
    switchToLanguage: string;
    languageAria: string;
  };
  footer: {
    workspace: string;
    storedLocally: string;
    lightPaper: string;
    darkSlate: string;
  };
  undo: {
    undo: string;
    dismiss: string;
  };
  about: {
    title: string;
    notPartOfFile: string;
    hide: string;
    read: string;
    memoryBody: string;
    identityBody: string;
  };
  inspector: {
    lines: string;
    words: string;
    cancel: string;
    editRaw: string;
    copied: string;
    copy: string;
    rawEditHint: string;
    syncToWorkspace: string;
    includeAboutInRaw: string;
  };
  memory: {
    subtitle: string;
    entries: string;
    words: string;
    lastNightlyPass: (date: string) => string;
    noNightlyPass: string;
    addMemory: string;
    searchPlaceholder: string;
    clearSearch: string;
    noMatches: (query: string) => string;
    matchedCount: (count: number, isForget: boolean) => string;
    forgetEntry: string;
    forgetAll: (count: number) => string;
    filterAll: (count: number) => string;
    filterFacts: (count: number) => string;
    filterPreferences: (count: number) => string;
    filterCommitments: (count: number) => string;
    filterReview: (count: number) => string;
    newDurableMemory: string;
    composerPlaceholder: (sectionSingular: string) => string;
    charactersKeepTight: (len: number) => string;
    cancel: string;
    saveToSection: (sectionLabel: string) => string;
    emptyTitle: string;
    emptyBody: string;
    addFirstMemory: string;
    noEntriesInSection: (label: string) => string;
    added: (date: string) => string;
    verified: (date: string) => string;
    possiblyOutdated: string;
    completed: string;
    markActive: string;
    markCompleted: string;
    markCurrent: string;
    flagOutdated: string;
    editEntry: string;
    forgetThis: string;
    save: string;
    sections: {
      facts: { label: string; singular: string; description: string };
      preferences: { label: string; singular: string; description: string };
      commitments: { label: string; singular: string; description: string };
    };
  };
  identity: {
    subtitle: string;
    resetFields: string;
    nameLabel: string;
    nameHint: string;
    characterLabel: string;
    characterHint: string;
    characterPlaceholder: string;
    vibeLabel: string;
    vibeHint: string;
    vibePlaceholder: string;
    emojiLabel: string;
    emojiHint: string;
    emojiPlaceholder: string;
    clear: string;
    bootTitle: string;
    bootSubtitle: (name: string) => string;
    noCharacterYet: string;
    tonePrefix: string;
    readingMemory: string;
    currentFacts: (n: number) => string;
    preferencesCount: (n: number) => string;
    activeCommitments: (n: number) => string;
  };
  daily: {
    title: string;
    subtitle: string;
    jumpToDay: string;
    open: string;
    noteCount: (n: number) => string;
    promotedCount: (n: number) => string;
    placeholder: string;
    addDailyNote: string;
    noNotesForDay: (day: string) => string;
    promotedTo: (sec: string) => string;
    promote: string;
    deleteNote: string;
    distillTitle: string;
    cancel: string;
    promoteTo: (sec: string) => string;
  };
  tidy: {
    title: string;
    subtitle: string;
    lastRun: (dt: string) => string;
    neverRun: string;
    proposedCount: (n: number) => string;
    runNightlyPass: (n: number) => string;
    emptyTitle: string;
    emptyBody: string;
    showSkipped: (n: number) => string;
    skip: string;
    forget: string;
    apply: string;
    current: string;
    proposedReplacement: string;
    proposedRemove: string;
    recentPasses: string;
    noPassesYet: string;
    changesCount: (n: number) => string;
    kinds: {
      duplicate: string;
      outdated: string;
      tighten: string;
      completed: string;
    };
    proposalTitles: {
      duplicate: string;
      outdated: string;
      completed: string;
      tighten: string;
    };
    proposalReasons: {
      duplicate: string;
      outdated: string;
      completed: string;
      tighten: (len: number) => string;
    };
  };
  insights: {
    title: string;
    subtitle: string;
    openMemory: string;
    totalMemories: string;
    verified: (n: number) => string;
    flagged: (n: number) => string;
    concisenessBudget: string;
    wordsUnit: string;
    wordsPerEntry: (avg: number) => string;
    dailyNotesLogged: string;
    promoted: (n: number) => string;
    daysCount: (n: number) => string;
    tidyPassQueue: string;
    lastPass: (date: string) => string;
    noPassesYet: string;
    runsCount: (n: number) => string;
    distributionTitle: string;
    distributionSubtitle: string;
    totalCount: (n: number) => string;
    outdatedCount: (n: number) => string;
    completedCount: (n: number) => string;
    viewSection: (label: string) => string;
    recentActivityCounts: string;
    recentActivitySubtitle: string;
    colActivityType: string;
    col7d: string;
    col30d: string;
    colAllTime: string;
    rowAdded: string;
    rowVerified: string;
    rowDaily: string;
    rowPromoted: string;
    rowTidy: string;
    changesInline: (n: number) => string;
    attentionNeeded: string;
    attentionQueue: (n: number) => string;
    attentionFlagged: string;
    reviewTidyPass: (n: number) => string;
    filterNeedsReview: string;
    recentActivityTitle: string;
    latestCount: (n: number) => string;
    noActivityYet: string;
    eventKinds: {
      added: string;
      verified: string;
      daily: string;
      promoted: string;
      tidy: string;
    };
  };
  modal: {
    title: string;
    subtitle: string;
    close: string;
    tabExport: string;
    tabImport: string;
    includeAboutCheckbox: string;
    memorySubtitle: (n: number) => string;
    identityConfigured: (name: string) => string;
    identityBlank: string;
    copy: string;
    copied: string;
    download: string;
    printTitle: string;
    printSubtitle: string;
    printBoth: string;
    printButton: string;
    uploadFile: string;
    pastePlaceholder: (file: string) => string;
    importInto: (file: string) => string;
    presetsTitle: string;
    presetsSubtitle: string;
    loadSample: string;
    confirmBlank: string;
    startBlank: string;
  };
  print: {
    printedOn: (date: string) => string;
    aboutPrefix: string;
    identitySubtitle: string;
    nameLabel: string;
    characterLabel: string;
    vibeLabel: string;
    emojiLabel: string;
    memorySubtitle: string;
    entriesCount: (n: number) => string;
    noEntriesIn: (label: string) => string;
    needsReviewTag: string;
    completedTag: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    nav: {
      insights: 'Insights',
      memory: 'Memory',
      identity: 'Identity',
      daily: 'Daily Notes',
      tidy: 'Tidy Pass',
      exportFiles: 'Export Files',
      switchToLanguage: 'Español',
      languageAria: 'Traducir interfaz a español',
    },
    footer: {
      workspace: 'Muse Workspace',
      storedLocally: 'MEMORY.md & IDENTITY.md stored locally in browser',
      lightPaper: 'Light Paper',
      darkSlate: 'Dark Slate',
    },
    undo: {
      undo: 'Undo',
      dismiss: 'Dismiss',
    },
    about: {
      title: 'About this file',
      notPartOfFile: 'This note is not part of the file',
      hide: 'Hide',
      read: 'Read',
      memoryBody:
        "This is Muse's long-term memory. It holds the facts and preferences Muse has decided are worth keeping about you and your life, gathered from your conversations over time. Muse reads it at the start of each conversation, and a nightly pass keeps it tidy. It reflects Muse's understanding and can be out of date. You can edit anything here, or ask Muse to forget something.",
      identityBody:
        'This is how Muse describes itself. It records the name you gave Muse, its character, and how it comes across. Muse reads it at the start of each conversation so it stays consistent, and updates it when the two of you change these things together. You can edit it at any time.',
    },
    inspector: {
      lines: 'lines',
      words: 'words',
      cancel: 'Cancel',
      editRaw: 'Edit Raw',
      copied: 'Copied',
      copy: 'Copy',
      rawEditHint: 'Edits parse directly into the structured view.',
      syncToWorkspace: 'Sync to Workspace',
      includeAboutInRaw: 'Include "About this file" note in raw output',
    },
    memory: {
      subtitle:
        'Your curated long-term memory: durable facts, preferences, and commitments. Keep it tight—promote what lasts here, and leave raw day-to-day detail in your daily notes.',
      entries: 'entries',
      words: 'words',
      lastNightlyPass: (date) => `Last nightly pass ${date}`,
      noNightlyPass: 'No nightly pass yet',
      addMemory: 'Add Memory',
      searchPlaceholder:
        'Search memories or type "forget coffee", "forget capitol hill"...',
      clearSearch: 'Clear search',
      noMatches: (q) => `No entries match "${q}"`,
      matchedCount: (count, isForget) =>
        `${count} ${count === 1 ? 'entry' : 'entries'} matched${
          isForget ? ' to forget' : ''
        }`,
      forgetEntry: 'Forget Entry',
      forgetAll: (count) => `Forget All ${count}`,
      filterAll: (count) => `All (${count})`,
      filterFacts: (count) => `Facts (${count})`,
      filterPreferences: (count) => `Preferences (${count})`,
      filterCommitments: (count) => `Commitments (${count})`,
      filterReview: (count) => `Needs Review (${count})`,
      newDurableMemory: 'New durable memory',
      composerPlaceholder: (singular) =>
        `Write a concise ${singular} Muse should carry across conversations...`,
      charactersKeepTight: (len) => `${len} characters · Keep it tight`,
      cancel: 'Cancel',
      saveToSection: (label) => `Save to ${label}`,
      emptyTitle: 'MEMORY.md is empty',
      emptyBody:
        'Add durable facts, preferences, or commitments directly, or promote lasting details from your Daily Notes.',
      addFirstMemory: 'Add First Memory',
      noEntriesInSection: (label) => `No entries in ${label} yet.`,
      added: (date) => `Added ${date}`,
      verified: (date) => `Verified ${date}`,
      possiblyOutdated: 'Possibly out of date',
      completed: 'Completed',
      markActive: 'Mark active',
      markCompleted: 'Mark completed',
      markCurrent: 'Mark as still current',
      flagOutdated: 'Flag as possibly outdated',
      editEntry: 'Edit entry',
      forgetThis: 'Ask Muse to forget this',
      save: 'Save',
      sections: {
        facts: {
          label: 'Facts',
          singular: 'fact',
          description: 'Durable facts about you, your life, and ongoing context.',
        },
        preferences: {
          label: 'Preferences',
          singular: 'preference',
          description: 'How you like things done, taste, routines, and boundaries.',
        },
        commitments: {
          label: 'Commitments',
          singular: 'commitment',
          description: 'Ongoing promises, recurring blocks, and active goals.',
        },
      },
    },
    identity: {
      subtitle: 'Fill this in as you figure out who you are.',
      resetFields: 'Reset Fields',
      nameLabel: 'Name',
      nameHint: 'What you will be called.',
      characterLabel: 'Character',
      characterHint: 'An AI? A familiar? Something stranger?',
      characterPlaceholder: "Describe Muse's nature or role...",
      vibeLabel: 'Vibe',
      vibeHint: 'How you come across: sharp, warm, calm, playful?',
      vibePlaceholder: 'Describe tone, cadence, and temperament...',
      emojiLabel: 'Signature Mark / Emoji',
      emojiHint: 'Your signature, if you want one.',
      emojiPlaceholder: 'Optional',
      clear: 'Clear',
      bootTitle: 'Start-of-Conversation Context',
      bootSubtitle: (name) =>
        `What ${name} holds in mind when a new conversation begins.`,
      noCharacterYet: 'has not defined a character yet.',
      tonePrefix: 'Tone:',
      readingMemory: 'Reading MEMORY.md:',
      currentFacts: (n) => `${n} current facts`,
      preferencesCount: (n) => `${n} preferences`,
      activeCommitments: (n) => `${n} active commitments`,
    },
    daily: {
      title: 'Daily Notes',
      subtitle:
        'Leave raw day-to-day detail here so MEMORY.md stays tight. When an observation proves durable, promote it into Facts, Preferences, or Commitments.',
      jumpToDay: 'Jump to or start a day',
      open: 'Open',
      noteCount: (n) => `${n} ${n === 1 ? 'note' : 'notes'}`,
      promotedCount: (n) => `${n} promoted`,
      placeholder:
        'Jot raw conversation context, passing observations, or temporary details...',
      addDailyNote: 'Add Daily Note',
      noNotesForDay: (day) => `No raw notes recorded for ${day}.`,
      promotedTo: (sec) => `Promoted to ${sec}`,
      promote: 'Promote',
      deleteNote: 'Delete daily note',
      distillTitle: 'Distill for MEMORY.md',
      cancel: 'Cancel',
      promoteTo: (sec) => `Promote to ${sec}`,
    },
    tidy: {
      title: 'Nightly Tidy Pass',
      subtitle:
        "Muse's nightly pass keeps MEMORY.md concise by merging overlaps, tightening verbose lines, and clearing flagged or completed entries.",
      lastRun: (dt) => `Last run ${dt}`,
      neverRun: 'Never run',
      proposedCount: (n) =>
        `${n} ${n === 1 ? 'proposed cleanup' : 'proposed cleanups'}`,
      runNightlyPass: (n) => `Run Nightly Pass (${n})`,
      emptyTitle: 'MEMORY.md is tidy',
      emptyBody:
        'No overlapping entries, outdated flags, completed commitments, or overly long lines were found.',
      showSkipped: (n) =>
        `Show ${n} skipped ${n === 1 ? 'proposal' : 'proposals'}`,
      skip: 'Skip',
      forget: 'Forget',
      apply: 'Apply',
      current: 'Current',
      proposedReplacement: 'Proposed replacement (editable)',
      proposedRemove: 'Proposed action: Remove from MEMORY.md',
      recentPasses: 'Recent Passes',
      noPassesYet: 'No tidy passes recorded yet.',
      changesCount: (n) => `${n} ${n === 1 ? 'change' : 'changes'}`,
      kinds: {
        duplicate: 'Overlapping entries',
        outdated: 'Possibly outdated',
        tighten: 'Tighten phrasing',
        completed: 'Completed item',
      },
      proposalTitles: {
        duplicate: 'Merge overlapping memories',
        outdated: 'Forget outdated memory',
        completed: 'Clear completed commitment',
        tighten: 'Tighten long entry',
      },
      proposalReasons: {
        duplicate: 'Two entries in the same section cover the same topic.',
        outdated: 'Flagged as potentially out of date and ready to clear.',
        completed: 'Marked completed; removing keeps MEMORY.md concise.',
        tighten: (len) =>
          `Currently ${len} characters; shortening keeps memory scannable.`,
      },
    },
    insights: {
      title: 'Memory Insights',
      subtitle:
        "Overview of Muse's long-term memory volume, section balance across Facts, Preferences, and Commitments, and recent curation activity.",
      openMemory: 'Open MEMORY.md',
      totalMemories: 'Total Memories',
      verified: (n) => `${n} verified`,
      flagged: (n) => `${n} flagged`,
      concisenessBudget: 'Conciseness Budget',
      wordsUnit: 'words',
      wordsPerEntry: (avg) => `${avg} words/entry avg`,
      dailyNotesLogged: 'Daily Notes Logged',
      promoted: (n) => `${n} promoted`,
      daysCount: (n) => `${n} days`,
      tidyPassQueue: 'Tidy Pass Queue',
      lastPass: (date) => `Last pass ${date}`,
      noPassesYet: 'No passes yet',
      runsCount: (n) => `${n} runs`,
      distributionTitle: 'Distribution by Section',
      distributionSubtitle:
        'Balance across Facts, Preferences, and Commitments in MEMORY.md',
      totalCount: (n) => `${n} total`,
      outdatedCount: (n) => `${n} outdated`,
      completedCount: (n) => `${n} completed`,
      viewSection: (label) => `View ${label}`,
      recentActivityCounts: 'Recent Activity Counts',
      recentActivitySubtitle:
        'Additions, verifications, daily notes, and tidy passes over 7-day and 30-day windows',
      colActivityType: 'Activity Type',
      col7d: 'Last 7 Days',
      col30d: 'Last 30 Days',
      colAllTime: 'All Time',
      rowAdded: 'Memories added',
      rowVerified: 'Memories verified',
      rowDaily: 'Daily notes logged',
      rowPromoted: 'Promoted to MEMORY.md',
      rowTidy: 'Nightly tidy passes',
      changesInline: (n) => `${n} changes`,
      attentionNeeded: 'Attention Needed',
      attentionQueue: (n) =>
        `${n} cleanup ${
          n === 1 ? 'proposal is' : 'proposals are'
        } queued for the next tidy pass.`,
      attentionFlagged: 'Some items are flagged for review.',
      reviewTidyPass: (n) => `Review Tidy Pass (${n})`,
      filterNeedsReview: 'Filter Needs Review',
      recentActivityTitle: 'Recent Activity',
      latestCount: (n) => `Latest ${n}`,
      noActivityYet: 'No activity recorded yet.',
      eventKinds: {
        added: 'Memory added',
        verified: 'Memory verified',
        daily: 'Daily note',
        promoted: 'Promoted',
        tidy: 'Tidy pass',
      },
    },
    modal: {
      title: 'Export & Import Markdown',
      subtitle: "Sync Muse's MEMORY.md and IDENTITY.md files.",
      close: 'Close modal',
      tabExport: 'Export Files',
      tabImport: 'Import / Paste .md',
      includeAboutCheckbox:
        'Include "About this file" blockquote note (normally excluded from the file itself)',
      memorySubtitle: (n) =>
        `${n} entries across Facts, Preferences, Commitments`,
      identityConfigured: (name) => `Configured as ${name}`,
      identityBlank: 'Blank template fields',
      copy: 'Copy',
      copied: 'Copied',
      download: 'Download',
      printTitle: 'Print / Save as PDF',
      printSubtitle: 'Clean archival layout without navigation or buttons.',
      printBoth: 'Both',
      printButton: 'Print / PDF',
      uploadFile: 'Upload .md file',
      pastePlaceholder: (file) => `Paste raw ${file} contents here...`,
      importInto: (file) => `Import into ${file}`,
      presetsTitle: 'Workspace Presets',
      presetsSubtitle: 'Switch between sample memories or blank starter files.',
      loadSample: 'Load Sample',
      confirmBlank: 'Confirm Blank Reset',
      startBlank: 'Start Blank',
    },
    print: {
      printedOn: (date) => `Printed ${date}`,
      aboutPrefix: 'About this file.',
      identitySubtitle: 'Fill this in as you figure out who you are.',
      nameLabel: 'Name',
      characterLabel: 'Character',
      vibeLabel: 'Vibe',
      emojiLabel: 'Emoji',
      memorySubtitle:
        'Your curated long-term memory: durable facts, preferences, and commitments.',
      entriesCount: (n) => `${n} ${n === 1 ? 'entry' : 'entries'}`,
      noEntriesIn: (label) => `No entries in ${label}.`,
      needsReviewTag: '[needs review]',
      completedTag: '[completed]',
    },
  },
  es: {
    nav: {
      insights: 'Resumen',
      memory: 'Memoria',
      identity: 'Identidad',
      daily: 'Notas Diarias',
      tidy: 'Limpieza',
      exportFiles: 'Exportar',
      switchToLanguage: 'English',
      languageAria: 'Switch interface to English',
    },
    footer: {
      workspace: 'Espacio Muse',
      storedLocally:
        'MEMORY.md e IDENTITY.md guardados localmente en el navegador',
      lightPaper: 'Papel Claro',
      darkSlate: 'Pizarra Oscura',
    },
    undo: {
      undo: 'Deshacer',
      dismiss: 'Cerrar',
    },
    about: {
      title: 'Sobre este archivo',
      notPartOfFile: 'Esta nota no forma parte del archivo',
      hide: 'Ocultar',
      read: 'Leer',
      memoryBody:
        'Esta es la memoria a largo plazo de Muse. Guarda los hechos y preferencias que Muse decidió conservar sobre ti y tu vida a lo largo de sus conversaciones. Muse la lee al inicio de cada conversación y una limpieza nocturna la mantiene ordenada. Refleja lo que Muse entiende y puede quedar desactualizada. Puedes editar cualquier cosa aquí o pedirle a Muse que olvide algo.',
      identityBody:
        'Así es como Muse se describe a sí mismo. Registra el nombre que le diste, su carácter y cómo se expresa. Muse lo lee al comienzo de cada conversación para mantener la coherencia, y lo actualiza cuando ambos cambian estas cosas juntos. Puedes editarlo en cualquier momento.',
    },
    inspector: {
      lines: 'líneas',
      words: 'palabras',
      cancel: 'Cancelar',
      editRaw: 'Editar Markdown',
      copied: 'Copiado',
      copy: 'Copiar',
      rawEditHint: 'Los cambios se sincronizan directo con la vista estructurada.',
      syncToWorkspace: 'Sincronizar',
      includeAboutInRaw: 'Incluir la nota "Sobre este archivo" en la salida',
    },
    memory: {
      subtitle:
        'Tu memoria a largo plazo curada: hechos duraderos, preferencias y compromisos. Mantenla breve: promueve aquí lo que perdura y deja el detalle diario en tus notas diarias.',
      entries: 'entradas',
      words: 'palabras',
      lastNightlyPass: (date) => `Última limpieza ${date}`,
      noNightlyPass: 'Sin limpieza nocturna aún',
      addMemory: 'Agregar Memoria',
      searchPlaceholder:
        'Buscar memorias o escribe "olvidar café", "forget capitol hill"...',
      clearSearch: 'Limpiar búsqueda',
      noMatches: (q) => `Ninguna entrada coincide con "${q}"`,
      matchedCount: (count, isForget) =>
        `${count} ${count === 1 ? 'entrada encontrada' : 'entradas encontradas'}${
          isForget ? ' para olvidar' : ''
        }`,
      forgetEntry: 'Olvidar entrada',
      forgetAll: (count) => `Olvidar las ${count}`,
      filterAll: (count) => `Todas (${count})`,
      filterFacts: (count) => `Hechos (${count})`,
      filterPreferences: (count) => `Preferencias (${count})`,
      filterCommitments: (count) => `Compromisos (${count})`,
      filterReview: (count) => `Por revisar (${count})`,
      newDurableMemory: 'Nueva memoria duradera',
      composerPlaceholder: (singular) =>
        `Escribe un ${singular} conciso que Muse deba recordar entre conversaciones...`,
      charactersKeepTight: (len) => `${len} caracteres · Mantenlo breve`,
      cancel: 'Cancelar',
      saveToSection: (label) => `Guardar en ${label}`,
      emptyTitle: 'MEMORY.md está vacío',
      emptyBody:
        'Agrega hechos, preferencias o compromisos duraderos directamente, o promueve detalles relevantes desde tus Notas Diarias.',
      addFirstMemory: 'Agregar Primera Memoria',
      noEntriesInSection: (label) => `Aún no hay entradas en ${label}.`,
      added: (date) => `Agregado ${date}`,
      verified: (date) => `Verificado ${date}`,
      possiblyOutdated: 'Posiblemente desactualizado',
      completed: 'Completado',
      markActive: 'Marcar como activo',
      markCompleted: 'Marcar como completado',
      markCurrent: 'Marcar como vigente',
      flagOutdated: 'Marcar como desactualizado',
      editEntry: 'Editar entrada',
      forgetThis: 'Pedir a Muse que olvide esto',
      save: 'Guardar',
      sections: {
        facts: {
          label: 'Hechos',
          singular: 'hecho',
          description: 'Datos duraderos sobre ti, tu vida y tu contexto actual.',
        },
        preferences: {
          label: 'Preferencias',
          singular: 'preferencia',
          description: 'Cómo prefieres las cosas, gustos, rutinas y límites.',
        },
        commitments: {
          label: 'Compromisos',
          singular: 'compromiso',
          description: 'Promesas continuas, bloques recurrentes y metas activas.',
        },
      },
    },
    identity: {
      subtitle: 'Completa esto conforme descubras quién eres.',
      resetFields: 'Restablecer',
      nameLabel: 'Nombre',
      nameHint: 'Cómo te llamarán.',
      characterLabel: 'Carácter',
      characterHint: '¿Una IA? ¿Un familiar? ¿Algo más extraño?',
      characterPlaceholder: 'Describe la naturaleza o rol de Muse...',
      vibeLabel: 'Vibra / Estilo',
      vibeHint: 'Cómo te expresas: ¿agudo, cálido, tranquilo, juguetón?',
      vibePlaceholder: 'Describe tono, cadencia y temperamento...',
      emojiLabel: 'Firma / Emoji',
      emojiHint: 'Tu firma personal, si quieres una.',
      emojiPlaceholder: 'Opcional',
      clear: 'Limpiar',
      bootTitle: 'Contexto al Iniciar Conversación',
      bootSubtitle: (name) =>
        `Lo que ${name} tiene presente al comenzar una nueva conversación.`,
      noCharacterYet: 'aún no ha definido su carácter.',
      tonePrefix: 'Tono:',
      readingMemory: 'Leyendo MEMORY.md:',
      currentFacts: (n) => `${n} hechos vigentes`,
      preferencesCount: (n) => `${n} preferencias`,
      activeCommitments: (n) => `${n} compromisos activos`,
    },
    daily: {
      title: 'Notas Diarias',
      subtitle:
        'Deja aquí el detalle del día a día para que MEMORY.md se mantenga breve. Cuando una observación perdure, promuévela a Hechos, Preferencias o Compromisos.',
      jumpToDay: 'Ir a un día o iniciar uno nuevo',
      open: 'Abrir',
      noteCount: (n) => `${n} ${n === 1 ? 'nota' : 'notas'}`,
      promotedCount: (n) => `${n} promovidas`,
      placeholder:
        'Anota contexto crudo de conversaciones, observaciones pasajeras o detalles temporales...',
      addDailyNote: 'Agregar Nota Diaria',
      noNotesForDay: (day) => `No hay notas registradas para ${day}.`,
      promotedTo: (sec) => `Promovido a ${sec}`,
      promote: 'Promover',
      deleteNote: 'Eliminar nota diaria',
      distillTitle: 'Destilar para MEMORY.md',
      cancel: 'Cancelar',
      promoteTo: (sec) => `Promover a ${sec}`,
    },
    tidy: {
      title: 'Limpieza Nocturna',
      subtitle:
        'La limpieza nocturna mantiene MEMORY.md conciso fusionando duplicados, acortando líneas extensas y limpiando entradas marcadas o completadas.',
      lastRun: (dt) => `Última ejecución ${dt}`,
      neverRun: 'Nunca ejecutada',
      proposedCount: (n) =>
        `${n} ${n === 1 ? 'limpieza propuesta' : 'limpiezas propuestas'}`,
      runNightlyPass: (n) => `Ejecutar Limpieza (${n})`,
      emptyTitle: 'MEMORY.md está ordenado',
      emptyBody:
        'No se encontraron entradas duplicadas, avisos desactualizados, compromisos completados ni textos demasiado largos.',
      showSkipped: (n) =>
        `Mostrar ${n} ${n === 1 ? 'propuesta omitida' : 'propuestas omitidas'}`,
      skip: 'Omitir',
      forget: 'Olvidar',
      apply: 'Aplicar',
      current: 'Actual',
      proposedReplacement: 'Reemplazo propuesto (editable)',
      proposedRemove: 'Acción propuesta: Eliminar de MEMORY.md',
      recentPasses: 'Limpiezas Recientes',
      noPassesYet: 'Aún no hay limpiezas registradas.',
      changesCount: (n) => `${n} ${n === 1 ? 'cambio' : 'cambios'}`,
      kinds: {
        duplicate: 'Entradas superpuestas',
        outdated: 'Posiblemente desactualizado',
        tighten: 'Acortar redacción',
        completed: 'Elemento completado',
      },
      proposalTitles: {
        duplicate: 'Fusionar memorias repetidas',
        outdated: 'Olvidar memoria desactualizada',
        completed: 'Limpiar compromiso completado',
        tighten: 'Acortar entrada extensa',
      },
      proposalReasons: {
        duplicate: 'Dos entradas en la misma sección cubren el mismo tema.',
        outdated: 'Marcada como desactualizada y lista para limpiar.',
        completed:
          'Marcada como completada; quitarla mantiene MEMORY.md conciso.',
        tighten: (len) =>
          `Tiene ${len} caracteres; acortarla facilita la lectura rápida.`,
      },
    },
    insights: {
      title: 'Resumen de Memoria',
      subtitle:
        'Vista general del volumen de memoria a largo plazo de Muse, distribución entre Hechos, Preferencias y Compromisos, y actividad reciente.',
      openMemory: 'Abrir MEMORY.md',
      totalMemories: 'Total de Memorias',
      verified: (n) => `${n} verificadas`,
      flagged: (n) => `${n} marcadas`,
      concisenessBudget: 'Presupuesto de Concisión',
      wordsUnit: 'palabras',
      wordsPerEntry: (avg) => `${avg} palabras/entrada prom.`,
      dailyNotesLogged: 'Notas Diarias',
      promoted: (n) => `${n} promovidas`,
      daysCount: (n) => `${n} días`,
      tidyPassQueue: 'Cola de Limpieza',
      lastPass: (date) => `Última ${date}`,
      noPassesYet: 'Sin limpiezas aún',
      runsCount: (n) => `${n} ejecuciones`,
      distributionTitle: 'Distribución por Sección',
      distributionSubtitle:
        'Equilibrio entre Hechos, Preferencias y Compromisos en MEMORY.md',
      totalCount: (n) => `${n} en total`,
      outdatedCount: (n) => `${n} desactualizadas`,
      completedCount: (n) => `${n} completados`,
      viewSection: (label) => `Ver ${label}`,
      recentActivityCounts: 'Conteo de Actividad Reciente',
      recentActivitySubtitle:
        'Altas, verificaciones, notas diarias y limpiezas en ventanas de 7 y 30 días',
      colActivityType: 'Tipo de Actividad',
      col7d: 'Últimos 7 Días',
      col30d: 'Últimos 30 Días',
      colAllTime: 'Histórico',
      rowAdded: 'Memorias agregadas',
      rowVerified: 'Memorias verificadas',
      rowDaily: 'Notas diarias registradas',
      rowPromoted: 'Promovidas a MEMORY.md',
      rowTidy: 'Limpiezas nocturnas',
      changesInline: (n) => `${n} cambios`,
      attentionNeeded: 'Atención Requerida',
      attentionQueue: (n) =>
        `${n} ${
          n === 1 ? 'propuesta de limpieza está' : 'propuestas de limpieza están'
        } en cola para la siguiente revisión.`,
      attentionFlagged: 'Hay elementos marcados para revisar.',
      reviewTidyPass: (n) => `Revisar Limpieza (${n})`,
      filterNeedsReview: 'Filtrar Por Revisar',
      recentActivityTitle: 'Actividad Reciente',
      latestCount: (n) => `Últimas ${n}`,
      noActivityYet: 'Aún no hay actividad registrada.',
      eventKinds: {
        added: 'Memoria agregada',
        verified: 'Memoria verificada',
        daily: 'Nota diaria',
        promoted: 'Promovida',
        tidy: 'Limpieza',
      },
    },
    modal: {
      title: 'Exportar e Importar Markdown',
      subtitle: 'Sincroniza los archivos MEMORY.md e IDENTITY.md de Muse.',
      close: 'Cerrar ventana',
      tabExport: 'Exportar Archivos',
      tabImport: 'Importar / Pegar .md',
      includeAboutCheckbox:
        'Incluir la nota "Sobre este archivo" (normalmente excluida del archivo)',
      memorySubtitle: (n) =>
        `${n} entradas entre Hechos, Preferencias y Compromisos`,
      identityConfigured: (name) => `Configurado como ${name}`,
      identityBlank: 'Plantilla en blanco',
      copy: 'Copiar',
      copied: 'Copiado',
      download: 'Descargar',
      printTitle: 'Imprimir / Guardar como PDF',
      printSubtitle: 'Diseño limpio de archivo sin navegación ni botones.',
      printBoth: 'Ambos',
      printButton: 'Imprimir / PDF',
      uploadFile: 'Subir archivo .md',
      pastePlaceholder: (file) => `Pega aquí el contenido de ${file}...`,
      importInto: (file) => `Importar en ${file}`,
      presetsTitle: 'Preajustes del Espacio',
      presetsSubtitle:
        'Cambia entre memorias de ejemplo o archivos iniciales en blanco.',
      loadSample: 'Cargar Ejemplo',
      confirmBlank: 'Confirmar Reinicio en Blanco',
      startBlank: 'Empezar en Blanco',
    },
    print: {
      printedOn: (date) => `Impreso el ${date}`,
      aboutPrefix: 'Sobre este archivo.',
      identitySubtitle: 'Completa esto conforme descubras quién eres.',
      nameLabel: 'Nombre',
      characterLabel: 'Carácter',
      vibeLabel: 'Vibra',
      emojiLabel: 'Emoji',
      memorySubtitle:
        'Tu memoria a largo plazo curada: hechos duraderos, preferencias y compromisos.',
      entriesCount: (n) => `${n} ${n === 1 ? 'entrada' : 'entradas'}`,
      noEntriesIn: (label) => `Sin entradas en ${label}.`,
      needsReviewTag: '[por revisar]',
      completedTag: '[completado]',
    },
  },
};
