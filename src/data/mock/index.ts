import { AppDataState } from '../../types';
import { MOCK_APPLICATIONS } from './applications';
import {
  MOCK_ACTIVITIES,
  MOCK_DOCUMENTS,
  MOCK_EVALUATIONS,
  MOCK_OBJECTIVES,
  MOCK_SESSIONS,
} from './coachingObjectivesDocs';
import { MOCK_ENTREPRENEURS, MOCK_JOURNEYS } from './entrepreneursAndJourneys';
import { DEFAULT_SETTINGS, MOCK_PROGRAMS, MOCK_TEAM } from './teamAndPrograms';

export { APPLICATION_CRITERIA_LABELS } from './applications';
export { DEFAULT_STAGE_TEMPLATES } from './teamAndPrograms';

export const INITIAL_APP_DATA: AppDataState = {
  programs: MOCK_PROGRAMS,
  team: MOCK_TEAM,
  applications: MOCK_APPLICATIONS,
  entrepreneurs: MOCK_ENTREPRENEURS,
  journeys: MOCK_JOURNEYS,
  sessions: MOCK_SESSIONS,
  objectives: MOCK_OBJECTIVES,
  evaluations: MOCK_EVALUATIONS,
  documents: MOCK_DOCUMENTS,
  activities: MOCK_ACTIVITIES,
  settings: DEFAULT_SETTINGS,
};
