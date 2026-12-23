(function (global) {
  'use strict';

  const STORAGE_KEY = 'icoach_ihsan_v2';
  const UNLOCK_KEY = 'icoach_ihsan_pass_session';

  function getDefaultState() {
    return {
      lang: 'ar',
      activeSession: 1,
      activeModule: 1,
      clientMode: false,
      soundEnabled: false,
      // Session 1
      activeGoalIdx: 3,
      activePillarIdx: 0,
      boundaryAnswers: {},
      reframingCaseIdx: 0,
      reframingAnswers: {},
      expandedQuran: { '0': true },
      classifierAnswers: {},
      activeMaslow: 6,
      wheelScores: {
        spiritual: 7, psychological: 6, mental: 6, physical: 6,
        family: 7, social: 6, professional: 8, financial: 7
      },
      showCore4: false,
      activeIceberg: 0,
      icebergLens: 'ihsan',
      activeNeuro: 0,
      neuroStateMode: 'faith',
      evidenceFilter: 'all',
      openEvidence: {},
      copiedId: null,
      activeToolkitTab: 0,
      shiftTheme: 'all',
      // Session 2
      s2IhsanPillar: 0,
      s2IhsanZone: 'center',
      s2RoleIdx: 0,
      s2HatQuiz: {},
      s2PsycheIdx: 0,
      s2WorkshopGroup: 0,
      s2WorkshopNotes: {},
      s2WorkshopReveal: {},
      s2MistakeRevealed: {},
      s2DialogueStep: 0,
      s2DialogueAnswers: {},
      s2StationIdx: 0,
      s2ValStage: 0,
      // Session 3
      s3GrowStage: 0,
      s3MiniWheel: { spirituality: 7, finance: 6, career: 7, health: 6, relationship: 7, social: 6, growth: 7, family: 8 },
      s3GapLevel: 6,
      s3GapSigns: {},
      s3BridgePreset: -1,
      s3BridgeAnchors: {},
      s3AssignedStation: 0,
      s3TriadMode: 'sim',
      s3TriadSimRole: 'coach',
      s3TriadSimTurn: 0,
      s3TriadSimAnswers: {},
      s3TriadSec: 1200,
      s3TriadRunning: false,
      s3ObsChecks: {},
      s3ObsNotes: {},
      // Session 4
      s4Stations: { taqwa: 7, tawakkul: 6, rida: 6, yaqin: 7, taslim: 5, mahabbah: 8, ubudiyyah: 7 },
      s4Values: { sabr: 6, gratitude: 7, husn: 7, rahmah: 8, presence: 5, say: 8 },
      s4Snapshots7: [],
      s4Snapshots6: [],
      s4Compare7Id: '',
      s4Compare6Id: '',
      s4OpenCards: { '0': true },
      s4MicroStation: 'tawakkul',
      s4MicroStep: '',
      s4MicroHabit: '',
      s4MicroWhen: '',
      // Session 5
      s5GoalIdx: 0,
      s5XrayVal: 50,
      s5Flipped: {},
      s5SufferingIdx: 0,
      s5JourneyIdx: 0,
      // Session 6
      s6PermaIdx: 0,
      s6PillarIdx: 0,
      s6CaseIdx: 0,
      s6StepIdx: 0,
      s6DemoChecks: {},
      s6Worksheet: [
        { blessing: '', heart: '', tongue: '', limbs: '', perma: 'P' },
        { blessing: '', heart: '', tongue: '', limbs: '', perma: 'R' },
        { blessing: '', heart: '', tongue: '', limbs: '', perma: 'M' }
      ],
      // Session 7
      s7MedSec: 60,
      s7MedRunning: false,
      s7ReflectNote: '',
      s7Audit: {},
      s7MiniCases: {},
      s7ToolkitTab: 0,
      s7Checklist: {},
      s7BreathPhase: 0,
      s7BreathSec: 4,
      s7BreathRunning: false,
      s7SilenceSec: 5,
      s7SilenceRunning: false,
      s7Reflect: { q1: '', q2: '', q3: '' },
      // Session 8
      s8IceLayer: 3,
      s8LensDilemma: 0,
      s8LensStation: 0,
      s8NetWeak: 'rida',
      s8NetPreset: '',
      s8NetLinks: [
        { from: 'yaqin', to: 'rida', label: 'Yaqin → Rida' },
        { from: 'mahabbah', to: 'taslim', label: 'Mahabbah → Taslim' }
      ],
      s8BookOpen: { '0': true },
      s8BodyZone: 'chest',
      s8LetStep: 0,
      s8LetViewMode: 'guided',
      s8LetIntensityBefore: 7,
      s8LetIntensityAfter: 4,
      s8LetEmotion: '',
      s8LetSurrender: '',
      s8LetNextStep: '',
      s8LetDuration: 30,
      s8LetSec: 30,
      s8LetRunning: false,
      s8DeckIdx: 0,
      s8EmotionLvl: 9,
      s8TargetLvl: 12,
      s8ForceNoNumbers: false,
      s8PatternIdx: 0,
      s8Homework: { situation: '', feeling: '', pattern: 'allow', surrender: '' },
      s8QCat: 0,
      // Session 9
      s9DiltsLvl: 5,
      s9CascadeIdx: 0,
      s9Matrix: {},
      s9IntentionNote: '',
      // Session 10
      s10StageIdx: 0,
      s10CaseAnswers: {},
      // Tools Studio (Coach/Trainer/Admin only)
      activeToolIdx: 0,
      toolsWheelKind: '7',
      toolsPermaIdx: 0,
      toolsPermaScores: { P: 7, E: 6, R: 7, M: 7, A: 6 },
      toolsGratStep: 0,
      toolsLadderLvl: 9,
      toolsLadderShowStations: true,
      toolsPatternTab: 0,
      toolsEmotionQTab: 0,
      toolsGuiltTest: { q1: false, q2: false, q3: false },
      toolsGuiltBefore: 7,
      toolsGuiltAfter: 4,
      toolsGuiltStep: 0,
      toolsPresence: {
        allah: { body: 8, mind: 5, heart: 5 },
        family: { body: 7, mind: 6, heart: 7 },
        self: { body: 6, mind: 6, heart: 6 },
        work: { body: 8, mind: 7, heart: 6 },
        people: { body: 7, mind: 6, heart: 6 }
      },
      toolsPresenceQTab: 0,
      // Platform-wide
      theme: 'light',
      fontSize: 100,
      colorBlindMode: 'none',
      completedModules: {},
      pinnedQuestions: [],
      companionQuery: '',
      companionStation: 'all',
      companionTab: 'search',
      _sbUserId: ''
    };
  }

  function loadState() {
    const defaults = getDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return global.Security.sanitizeState(parsed, defaults);
    } catch (e) {
      return defaults;
    }
  }

  function saveState(state) {
    try {
      const toSave = Object.assign({}, state, {
        s3TriadRunning: false,
        s7MedRunning: false,
        s7BreathRunning: false,
        s7SilenceRunning: false,
        s8LetRunning: false
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (e) {
      // Ignore quota errors gracefully
    }
  }

  function wipeAll() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    try { sessionStorage.removeItem(UNLOCK_KEY); } catch (e) {}
  }

  function getSessionPassphrase() {
    try { return sessionStorage.getItem(UNLOCK_KEY) || ''; } catch (e) { return ''; }
  }

  function setSessionPassphrase(pass) {
    try {
      if (pass) sessionStorage.setItem(UNLOCK_KEY, pass);
      else sessionStorage.removeItem(UNLOCK_KEY);
    } catch (e) {}
  }

  global.Storage = {
    getDefaultState,
    loadState,
    saveState,
    wipeAll,
    getSessionPassphrase,
    setSessionPassphrase
  };
})(window);
