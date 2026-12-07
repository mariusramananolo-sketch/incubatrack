import { INITIAL_APP_DATA } from '../data/mock';
import { AppDataState, ThemeMode } from '../types';

const DATA_STORAGE_KEY = 'incubatrack_data_v1';
const THEME_STORAGE_KEY = 'incubatrack_theme';

export function loadAppData(): AppDataState {
  try {
    const raw = localStorage.getItem(DATA_STORAGE_KEY);
    if (!raw) {
      return structuredClone(INITIAL_APP_DATA);
    }
    const parsed = JSON.parse(raw) as Partial<AppDataState>;
    return {
      programs: parsed.programs ?? structuredClone(INITIAL_APP_DATA.programs),
      team: parsed.team ?? structuredClone(INITIAL_APP_DATA.team),
      applications: parsed.applications ?? structuredClone(INITIAL_APP_DATA.applications),
      entrepreneurs: parsed.entrepreneurs ?? structuredClone(INITIAL_APP_DATA.entrepreneurs),
      journeys: parsed.journeys ?? structuredClone(INITIAL_APP_DATA.journeys),
      sessions: parsed.sessions ?? structuredClone(INITIAL_APP_DATA.sessions),
      objectives: parsed.objectives ?? structuredClone(INITIAL_APP_DATA.objectives),
      evaluations: parsed.evaluations ?? structuredClone(INITIAL_APP_DATA.evaluations),
      documents: parsed.documents ?? structuredClone(INITIAL_APP_DATA.documents),
      activities: parsed.activities ?? structuredClone(INITIAL_APP_DATA.activities),
      settings: parsed.settings ?? structuredClone(INITIAL_APP_DATA.settings),
    };
  } catch {
    return structuredClone(INITIAL_APP_DATA);
  }
}

export function saveAppData(state: AppDataState): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : 'Capacité de stockage local dépassée.',
    };
  }
}

export function resetAppData(): AppDataState {
  const fresh = structuredClone(INITIAL_APP_DATA);
  saveAppData(fresh);
  return fresh;
}

export function loadThemeMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
  } catch {
    // noop
  }
  return 'light';
}

export function saveThemeMode(mode: ThemeMode): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // noop
  }
}
